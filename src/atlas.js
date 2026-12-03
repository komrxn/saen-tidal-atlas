import './atlas.css';
import {branches, chapters, decisions, nodes, periods, regions} from './development-data.js';
import {mountCalderaShot} from './terrain.js';

const $ = id => document.getElementById(id);
const nodeById = new Map(nodes.map(node => [node.id, node]));
const chapterById = new Map(chapters.map(chapter => [chapter.id, chapter]));
const branchById = new Map(branches.map(branch => [branch.id, branch]));
const xmlns = 'http://www.w3.org/2000/svg';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, className) {
  const control = element('button', className, label);
  control.type = 'button';
  return control;
}

function chapterLink(id, label, className) {
  const link = element('a', className, label);
  link.href = `#${id}`;
  link.dataset.chapterLink = '';
  return link;
}

export function initAtlas(getChapter, playEffect, focusChapter) {
  const dialog = $('saen-atlas');
  const tabs = [...dialog.querySelectorAll('[data-atlas-tab]')];
  const board = $('tree-board');
  const links = $('tree-links');
  const eraChoice = $('tree-era');
  const entryButtons = [...document.querySelectorAll('[data-panel]')];
  const treeButtons = new Map();
  const caseButtons = new Map();
  const regionButtons = new Map();
  const picked = new Map();
  let activeTab = 'tree';
  let lens = 824;
  let inspected = 'step';
  let activeCase = decisions[0];
  let activeRegion = regions[0];
  let returnFocus;
  let jumpTarget;
  let labModel;
  const height = $('lab-height');
  const orbit = $('lab-orbit');
  const canvas = $('lab-canvas');
  const accounts = [
    {id:'ve', label:'ve · I saw it', account:'“I watched the third step go under before I heard the bell.” — The quay keeper'},
    {id:'lu', label:'lu · Recorded', account:'“Third step marked wet. Bell logged nine minutes later.” — Extract from the harbour register'},
    {id:'ta', label:'ta · I heard it', account:'“My uncle said the lower market closed early. I was on the upper road.” — A neighbour'},
  ];
  const witnessButtons = new Map();
  for (const entry of accounts) {
    const control = button(entry.label);
    control.addEventListener('click', () => showAccount(entry));
    $('witness-options').append(control);
    witnessButtons.set(entry.id, control);
  }
  function showAccount(entry) {
    $('witness-account').textContent = entry.account;
    witnessButtons.forEach((control, id) => control.setAttribute('aria-pressed', String(id === entry.id)));
  }
  showAccount(accounts[0]);

  board.append(element('div', 'tree-band', 'Branches'));
  periods.forEach(period => board.append(element('div', 'tree-band', period)));
  for (const branch of branches) {
    const label = element('div', 'branch-name');
    const glyph = element('span', '', branch.glyph);
    glyph.setAttribute('aria-hidden', 'true');
    label.style.setProperty('--lane', branch.tint);
    label.append(glyph, element('strong', '', branch.title));
    board.append(label);
    periods.forEach((_, index) => {
      const slot = element('div', 'tree-slot');
      for (const entry of nodes.filter(node => node.branch === branch.id && node.period === index)) {
        const control = button('', 'tree-node');
        control.style.setProperty('--lane', branch.tint);
        control.dataset.milestone = entry.id;
        control.append(element('span', '', entry.date), element('strong', '', entry.title));
        control.addEventListener('click', () => {
          inspect(entry.id);
          playEffect('node');
        });
        treeButtons.set(entry.id, control);
        slot.append(control);
      }
      board.append(slot);
    });
  }

  eraChoice.append(new Option('All eras', 'all'));
  for (const chapter of chapters) eraChoice.append(new Option(chapter.title, chapter.id));
  function setLens(chapter) {
    eraChoice.value = chapterById.has(chapter) ? chapter : 'all';
    lens = chapterById.get(chapter)?.year ?? 824;
    treeButtons.forEach((control, id) => {
      const date = nodeById.get(id).year;
      control.classList.toggle('is-future', date > lens);
      control.classList.toggle('is-current', eraChoice.value !== 'all' && nodeById.get(id).chapter === chapter);
    });
  }

  function drawLinks() {
    if (!dialog.open || activeTab !== 'tree') return;
    const bounds = board.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    links.setAttribute('width', bounds.width);
    links.setAttribute('height', bounds.height);
    links.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    const paths = [];
    for (const node of nodes) {
      const end = treeButtons.get(node.id).getBoundingClientRect();
      for (const parent of node.needs) {
        const start = treeButtons.get(parent).getBoundingClientRect();
        const x1 = start.right - bounds.left;
        const y1 = start.top + start.height / 2 - bounds.top;
        const x2 = end.left - bounds.left;
        const y2 = end.top + end.height / 2 - bounds.top;
        const middle = (x1 + x2) / 2;
        const path = document.createElementNS(xmlns, 'path');
        const active = node.id === inspected || parent === inspected;
        path.setAttribute('class', active ? 'tree-link is-active' : 'tree-link');
        path.setAttribute('d', x2 > x1
          ? `M ${x1} ${y1} C ${middle} ${y1}, ${middle} ${y2}, ${x2} ${y2}`
          : `M ${x1} ${y1} C ${x1 + 16} ${y1 + 30}, ${x2 - 16} ${y2 - 30}, ${x2} ${y2}`);
        paths.push(path);
      }
    }
    links.replaceChildren(...paths);
  }

  function revealNode(id) {
    const viewport = board.parentElement;
    const control = treeButtons.get(id);
    const boardBounds = board.getBoundingClientRect();
    const tile = control.getBoundingClientRect();
    const x = tile.left - boardBounds.left;
    const y = tile.top - boardBounds.top;
    if (x < viewport.scrollLeft || x + tile.width > viewport.scrollLeft + viewport.clientWidth) {
      viewport.scrollLeft = Math.max(0, x - 12);
    }
    if (y < viewport.scrollTop || y + tile.height > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTop = Math.max(0, y - 18);
    }
  }

  function inspect(id, reveal = false) {
    const item = nodeById.get(id);
    if (!item) return;
    inspected = id;
    treeButtons.forEach((control, nodeId) => control.setAttribute('aria-pressed', String(id === nodeId)));
    $('tree-node-stamp').textContent = `${branchById.get(item.branch).title} · ${item.date}`;
    $('tree-node-title').textContent = item.title;
    $('tree-investment').textContent = item.investment;
    $('tree-effect').textContent = item.effect;
    $('tree-cost').textContent = item.cost;
    $('tree-jump').href = `#${item.chapter}`;
    $('witness-desk').hidden = item.id !== 'archive' && item.id !== 'witness';
    const list = $('tree-prerequisites');
    if (!item.needs.length) {
      list.textContent = 'Founding milestone';
    } else {
      list.replaceChildren(...item.needs.map(key => {
        const control = button(nodeById.get(key).title);
        control.addEventListener('click', () => {
          inspect(key, true);
          treeButtons.get(key).focus({preventScroll:true});
        });
        return control;
      }));
    }
    if (reveal && dialog.open && activeTab === 'tree') requestAnimationFrame(() => revealNode(id));
    drawLinks();
  }

  eraChoice.addEventListener('change', () => {
    setLens(eraChoice.value);
    const first = nodes.find(node => node.chapter === eraChoice.value);
    if (first) inspect(first.id, true);
  });
  new ResizeObserver(drawLinks).observe(board);

  for (const entry of decisions) {
    const control = button(entry.label);
    control.addEventListener('click', () => showCase(entry));
    caseButtons.set(entry.id, control);
    $('case-list').append(control);
  }

  function updateOutcome(choice) {
    $('case-impact-title').textContent = choice ? choice.beneficiary : 'Choose a policy';
    $('case-impact-copy').textContent = choice ? choice.consequence : 'Try an option to see who benefits first and who carries the cost.';
    $('case-scale').hidden = !choice;
    $('case-meters').replaceChildren(...(choice ? activeCase.axes.map((name, index) => {
      const row = element('div', 'meter-row');
      const meter = element('meter');
      const score = choice.scores[index];
      meter.min = 0;
      meter.max = 5;
      meter.value = score;
      meter.setAttribute('aria-label', name);
      row.append(element('span', '', name), meter, element('output', '', `${score}/5`));
      return row;
    }) : []));
  }

  function showCase(entry) {
    activeCase = entry;
    caseButtons.forEach((control, id) => control.setAttribute('aria-pressed', String(id === entry.id)));
    $('case-date').textContent = entry.date;
    $('case-title').textContent = entry.title;
    $('case-situation').textContent = entry.situation;
    $('case-canonical').textContent = entry.canonical;
    const fieldset = $('case-choices');
    const saved = entry.choices.find(choice => choice.id === picked.get(entry.id));
    fieldset.replaceChildren(element('legend', '', 'Make a choice'), ...entry.choices.map(choice => {
      const label = element('label', 'decision-option');
      const radio = element('input');
      radio.type = 'radio';
      radio.name = 'saen-policy';
      radio.value = choice.id;
      radio.checked = choice === saved;
      radio.addEventListener('change', () => {
        picked.set(entry.id, choice.id);
        updateOutcome(choice);
      });
      label.append(radio, element('span', '', choice.title));
      return label;
    }));
    updateOutcome(saved);
  }

  for (const region of regions) {
    const control = button(region.title, 'world-pin');
    control.style.left = `${region.x}%`;
    control.style.top = `${region.y}%`;
    control.style.setProperty('--region', region.tint);
    control.addEventListener('click', () => showRegion(region));
    regionButtons.set(region.id, control);
    $('world-pins').append(control);
  }

  function showRegion(region) {
    activeRegion = region;
    regionButtons.forEach((control, id) => control.setAttribute('aria-pressed', String(id === region.id)));
    $('world-place').textContent = region.place;
    $('world-name').textContent = region.title;
    $('world-trade').textContent = region.trade;
    $('world-war').textContent = region.war;
    $('world-treaty').textContent = region.treaty;
  }

  $('atlas-chapter-list').append(...chapters.map((chapter, index) => {
    const link = chapterLink(chapter.id, undefined, '');
    link.append(element('span', 'atlas-kicker', `${String(index + 1).padStart(2, '0')} · ${chapter.date}`),
      element('strong', '', chapter.title), element('small', '', chapter.cue));
    return link;
  }));

  function paintLab() {
    if (activeTab !== 'tides' || !dialog.open) return;
    if (labModel === undefined) {
      labModel = mountCalderaShot(canvas);
      if (!labModel) {
        canvas.hidden = true;
        $('lab-fallback').hidden = false;
        orbit.disabled = true;
      }
    }
    const water = Number(height.value);
    $('lab-height-label').textContent = `+${water.toFixed(1)} m`;
    $('lab-status').textContent = water < 3 ? 'Lower passage open.' : water < 8
      ? 'Lower passage flooded. Take the high route.' : 'The surge is reaching the usual housing level.';
    if (labModel) labModel(Number(orbit.value) / 100, water);
    else $('lab-flood-sheet').style.height = `${water / 8.4 * 60}%`;
  }

  height.addEventListener('input', paintLab);
  orbit.addEventListener('input', paintLab);
  for (const preset of dialog.querySelectorAll('[data-water]')) {
    preset.addEventListener('click', () => {
      height.value = preset.dataset.water;
      paintLab();
      playEffect('tide');
    });
  }
  let drag;
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    drag = {x:event.clientX, angle:Number(orbit.value)};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag) return;
    orbit.value = Math.max(0, Math.min(100, drag.angle + (event.clientX - drag.x) * .45));
    paintLab();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  canvas.addEventListener('webglcontextlost', () => {
    labModel = null;
    canvas.hidden = true;
    $('lab-fallback').hidden = false;
    orbit.disabled = true;
    paintLab();
  }, {once: true});
  new ResizeObserver(paintLab).observe(document.querySelector('.lab-view'));

  function activate(tab) {
    activeTab = tab;
    for (const control of tabs) {
      const selected = control.dataset.atlasTab === tab;
      control.setAttribute('aria-selected', String(selected));
      control.tabIndex = selected ? 0 : -1;
      $(control.getAttribute('aria-controls')).hidden = !selected;
    }
    if (tab === 'tree') requestAnimationFrame(drawLinks);
    if (tab === 'tides') requestAnimationFrame(paintLab);
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => activate(tab.dataset.atlasTab));
    tab.addEventListener('keydown', event => {
      const next = {ArrowLeft:(index + tabs.length - 1) % tabs.length, ArrowRight:(index + 1) % tabs.length, Home:0, End:tabs.length - 1}[event.key];
      if (next === undefined) return;
      event.preventDefault();
      activate(tabs[next].dataset.atlasTab);
      tabs[next].focus();
    });
  }

  for (const trigger of entryButtons) trigger.hidden = false;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-panel]');
    const request = trigger?.dataset.panel;
    const tab = tabs.find(control => control.dataset.atlasTab === request);
    if (!tab || dialog.open) return;
    returnFocus = trigger;
    const current = getChapter();
    if (request === 'tree') {
      const suggested = nodeById.get(trigger.dataset.node);
      const entry = suggested ?? nodes.find(node => node.chapter === current);
      setLens(chapterById.has(current) ? current : suggested?.chapter ?? 'all');
      inspect(entry?.id ?? inspected);
    }
    if (request === 'decisions') showCase(decisions.find(entry => entry.id === trigger.dataset.case) ?? activeCase);
    if (request === 'world') showRegion(regions.find(region => region.id === trigger.dataset.region) ?? activeRegion);
    activate(request);
    dialog.showModal();
    document.documentElement.classList.add('atlas-lock');
    dialog.scrollTop = 0;
    tab.focus({preventScroll:true});
    playEffect(trigger.dataset.node ? 'node' : 'open');
    if (request === 'tree') requestAnimationFrame(() => revealNode(inspected));
  });

  dialog.querySelector('[data-atlas-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const anchor = event.target.closest('[data-chapter-link]');
    if (!anchor?.hash || !chapterById.has(anchor.hash.slice(1))) return;
    event.preventDefault();
    jumpTarget = anchor.hash;
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('atlas-lock');
    playEffect('close');
    if (jumpTarget) {
      const id = jumpTarget.slice(1);
      const stage = $(id);
      window.location.hash = id;
      stage.scrollIntoView({block:'start'});
      focusChapter(id);
      jumpTarget = undefined;
    } else if (returnFocus) {
      returnFocus.focus({preventScroll:true});
    }
  });

  setLens('all');
  inspect('step');
  showCase(decisions[0]);
  showRegion(regions[0]);
}
