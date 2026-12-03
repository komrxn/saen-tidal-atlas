import './progression.css';
import {branches, chapters, nodes} from './development-data.js';

const metrics = [
  {id:'culture', title:'Culture', tint:'#efaf9d', icon:'M3 6c3-4 6 4 9 0s6 4 9 0M3 12c3-4 6 4 9 0s6 4 9 0M3 18c3-4 6 4 9 0s6 4 9 0', meaning:'How far Saen’s shared customs, institutions and civic rights reach.'},
  {id:'wealth', title:'Wealth', tint:'#eac187', icon:'M3 18h18M6 15V9m6 6V5m6 10v-4M3 21h18', meaning:'The strength of production, trade and the public reserves that sustain them.'},
  {id:'military', title:'Military', tint:'#f1a981', icon:'m12 3 7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Zm0 4v9m-3-6h6', meaning:'Military power, including coastal patrols, mobilization and the ability to defend crossings.'},
  {id:'knowledge', title:'Knowledge', tint:'#aac8f2', icon:'M3 5h5c2 0 4 2 4 3v12c0-2-2-3-4-3H3V5Zm18 0h-5c-2 0-4 2-4 3v12c0-2 2-3 4-3h5V5Z', meaning:'How well observations and records can be collected, preserved and shared.'},
];

const readings = {
  origins: {values:[6, 5, 3, 4], context:'Tev keeps its drinking water and winter stores above the tide.'},
  stone: {values:[13, 8, 4, 9], context:'One warning line tells fishing crews across the shore when to leave.'},
  bronze: {values:[23, 27, 12, 16], context:'Bronze hoists and three specialized harbors increase the volume of trade.'},
  culture: {values:[39, 36, 14, 25], context:'The three towns adopt a shared measure and calendar.'},
  storm: {values:[51, 24, 11, 28], context:'The storm destroys stores and boats. Passage rights and the annual vigil spread across the towns.'},
  science: {values:[58, 37, 15, 48], context:'Recorded voices last long enough for residents to challenge the official account.'},
  threshold: {values:[64, 49, 20, 61], context:'Two gauge logs guide the inland freight route and grain reserves.'},
  machine: {values:[66, 70, 29, 68], context:'Steam freight and repair cooperatives raise output while porters lose shifts.'},
  war: {values:[76, 42, 57, 65], context:'The blockade lowers trade and cuts exchange. Coastal mobilization grows, and the Harbor Accord extends civilian relief.'},
  electric: {values:[81, 64, 39, 77], context:'Saen demobilizes. A common grid lifts production and adds independent backup signals.'},
  network: {values:[88, 81, 43, 91], context:'Public readings broaden access. The Signal Rights charter protects personal records.'},
  today: {values:[92, 86, 37, 95], context:'Saen pilots living spillways. The council still has to choose what the next storm budget will fund.'},
};

const chapterIndex = new Map(chapters.map(({id}, index) => [id, index]));
const branchById = new Map(branches.map((branch, index) => [branch.id, {...branch, y:20 + index * 29}]));
const nodeById = new Map(nodes.map(node => [node.id, node]));
const chapterX = index => 15 + index * 34;

const chapterRoutes = {
  stone: ['spring', 'step'],
  bronze: ['spring', 'harbors', 'hoists'],
  culture: ['spring', 'step', 'common'],
  storm: ['common', 'passage', 'vigil'],
  science: ['common', 'witness', 'archive'],
  threshold: ['archive', 'gauges', 'freight'],
  machine: ['freight', 'steam', 'repair'],
  war: ['common', 'passage', 'accord'],
  electric: ['passage', 'accord', 'grid'],
  network: ['accord', 'signal', 'network'],
  today: ['signal', 'network', 'spillways'],
};

function svgElement(name, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function buildRoutes(svg) {
  const guides = svgElement('g', {class:'progression-guide', 'aria-hidden':'true'});
  for (const {y} of branchById.values()) {
    guides.append(svgElement('path', {d:`M 4 ${y} H 400`}));
  }
  for (let index = 0; index < chapters.length; index++) {
    const x = chapterX(index);
    guides.append(svgElement('path', {d:`M ${x} 8 V 118`}));
  }
  const cursor = svgElement('path', {class:'progression-route-cursor', d:'M 0 8 V 118', 'aria-hidden':'true'});
  svg.append(guides, cursor);

  const positions = new Map(nodes.map(node => {
    const era = chapterIndex.get(node.chapter);
    const branch = branchById.get(node.branch);
    const neighbors = nodes.filter(item => item.chapter === node.chapter && item.branch === node.branch);
    const offset = neighbors.indexOf(node) - (neighbors.length - 1) / 2;
    return [node.id, {era, x:chapterX(era) + offset * 15, y:branch.y, tint:branch.tint}];
  }));
  const edges = [];
  for (const node of nodes) {
    const end = positions.get(node.id);
    for (const prerequisite of node.needs) {
      const start = positions.get(prerequisite);
      const middle = (start.x + end.x) / 2;
      const d = `M ${start.x} ${start.y} C ${middle} ${start.y} ${middle} ${end.y} ${end.x} ${end.y}`;
      const group = svgElement('g', {class:'progression-route-edge', 'aria-hidden':'true', 'data-from':prerequisite, 'data-to':node.id, color:end.tint});
      group.append(svgElement('path', {d}), svgElement('path', {d, class:'progression-route-draw', pathLength:'1'}));
      svg.append(group);
      edges.push({element:group, era:end.era});
    }
  }

  const marks = [];
  const ordered = [...positions].sort(([, a], [, b]) => a.x - b.x || a.y - b.y);
  for (const [id, {era, x, y, tint}] of ordered) {
    const title = nodeById.get(id).title;
    const group = svgElement('g', {
      class:'progression-route-mark', 'data-route-node':id, 'data-panel':'tree', 'data-node':id,
      role:'button', tabindex:'-1', 'aria-label':`Inspect ${title}`, color:tint, transform:`translate(${x} ${y})`,
    });
    const tooltip = svgElement('title', {});
    tooltip.textContent = title;
    group.append(
      tooltip,
      svgElement('circle', {r:'10', class:'progression-route-hit'}),
      svgElement('circle', {r:'7.5', class:'progression-route-halo'}),
      svgElement('path', {d:'M 0 -3.8 L 3.8 0 L 0 3.8 L -3.8 0 Z', class:'progression-route-core'}),
    );
    svg.append(group);
    marks.push({element:group, era});
  }

  const compact = matchMedia('(max-width: 850px)');
  let tabStop;
  function setTabStop(position) {
    tabStop?.setAttribute('tabindex', '-1');
    tabStop = position;
    tabStop?.setAttribute('tabindex', compact.matches ? '-1' : '0');
  }

  function setGraphAccessibility() {
    svg.setAttribute('aria-hidden', String(compact.matches));
    setTabStop(tabStop);
  }

  svg.addEventListener('focusin', event => {
    if (event.target.matches('.progression-route-mark')) setTabStop(event.target);
  });
  svg.addEventListener('keydown', event => {
    const index = marks.findIndex(mark => mark.element === event.target);
    if (index < 0) return;
    const step = {ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1}[event.key];
    if (step) {
      event.preventDefault();
      marks[(index + step + marks.length) % marks.length].element.focus({preventScroll:true});
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.target.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    }
  });
  compact.addEventListener('change', setGraphAccessibility);
  setGraphAccessibility();

  return era => {
    cursor.setAttribute('transform', `translate(${chapterX(era)} 0)`);
    for (const route of [...edges, ...marks]) {
      route.element.dataset.state = route.era === era ? 'current' : route.era < era ? 'history' : 'future';
    }
    if (!svg.contains(document.activeElement)) setTabStop(marks.find(mark => mark.era === era)?.element);
  };
}

function makeRouteLink(id) {
  const node = nodeById.get(id);
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.panel = 'tree';
  button.dataset.node = id;
  button.style.setProperty('--branch', branchById.get(node.branch).tint);
  button.textContent = node.title;
  return button;
}

function makeMilestone(node) {
  const branch = branchById.get(node.branch);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'progression-milestone';
  button.dataset.panel = 'tree';
  button.dataset.node = node.id;
  button.style.setProperty('--branch', branch.tint);
  button.innerHTML = '<span class="progression-milestone-mark" aria-hidden="true"></span><span class="progression-milestone-copy"><small></small><strong></strong></span><span class="progression-open" aria-hidden="true">↗</span>';
  button.querySelector('small').textContent = branch.title;
  button.querySelector('strong').textContent = node.title;
  return button;
}

export function initProgression(root) {
  root.setAttribute('aria-labelledby', 'progression-heading');
  root.innerHTML = `
    <section class="progression-stats" aria-labelledby="progression-heading">
      <header class="progression-overline"><h2 id="progression-heading">Saen in numbers</h2><span>0–100 index</span></header>
      <div class="progression-stat-grid"></div>
      <p class="progression-stat-detail" id="progression-stat-detail" hidden><strong></strong><span></span><small></small></p>
    </section>
    <section class="progression-routes" aria-labelledby="progression-route-heading">
      <header class="progression-overline"><h3 id="progression-route-heading">Development routes</h3><button type="button" class="progression-tree-link" data-panel="tree">Open tree <span aria-hidden="true">↗</span></button></header>
      <div class="progression-milestones" role="group" aria-label="Milestones of this chapter"></div>
      <div class="progression-map">
        <svg viewBox="0 0 404 127" class="progression-route-graph" role="group" aria-label="Development milestones. Use arrow keys to explore and Enter to inspect."></svg>
        <div class="progression-chronology" aria-hidden="true"><span>2400 BR</span><span>Year 824</span></div>
      </div>
      <ul class="progression-legend" aria-label="Development branches"></ul>
      <div class="progression-chain" role="group" aria-label="Prerequisite path" hidden></div>
    </section>`;

  const grid = root.querySelector('.progression-stat-grid');
  const detail = root.querySelector('.progression-stat-detail');
  const milestones = root.querySelector('.progression-milestones');
  const chain = root.querySelector('.progression-chain');
  const markChapter = buildRoutes(root.querySelector('.progression-route-graph'));
  const legend = root.querySelector('.progression-legend');
  for (const branch of branches) {
    const label = document.createElement('li');
    label.style.setProperty('--branch', branch.tint);
    label.textContent = branch.title;
    legend.append(label);
  }

  let activeChapter;
  let selectedMetric;

  function showDetail() {
    const reading = readings[activeChapter];
    detail.hidden = !selectedMetric || !reading;
    if (detail.hidden) return;
    detail.querySelector('strong').textContent = `${selectedMetric.title} index`;
    detail.querySelector('span').textContent = selectedMetric.meaning;
    detail.querySelector('small').textContent = reading.context;
  }

  const controls = metrics.map(metric => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'progression-stat';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', detail.id);
    button.style.setProperty('--metric', metric.tint);
    button.innerHTML = `
      <span class="progression-stat-name"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${metric.icon}"/></svg>${metric.title}</span>
      <span class="progression-stat-reading"><strong></strong><small></small></span>`;
    button.addEventListener('click', () => {
      selectedMetric = selectedMetric === metric ? undefined : metric;
      for (const control of controls) control.button.setAttribute('aria-expanded', String(control.metric === selectedMetric));
      showDetail();
    });
    grid.append(button);
    return {metric, button, value:button.querySelector('strong'), delta:button.querySelector('small')};
  });

  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !selectedMetric) return;
    const control = controls.find(item => item.metric === selectedMetric);
    control.button.click();
    control.button.focus({preventScroll:true});
  });

  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function setTravel(phase) {
    const travel = motion.matches ? 1 : Math.max(0, Math.min(1, phase));
    root.style.setProperty('--route-draw', (1 - travel * .94 - .06).toFixed(3));
    root.style.setProperty('--route-drift', `${(travel * 8).toFixed(2)}px`);
  }

  function setChapter(id) {
    if (id === activeChapter) return;
    activeChapter = id;
    const era = chapterIndex.get(id);
    root.hidden = era === undefined;
    if (root.hidden) return;
    const {values} = readings[id];
    const previous = era > 0 ? readings[chapters[era - 1].id].values : values;

    for (const [index, {button, value, delta}] of controls.entries()) {
      const score = values[index];
      const change = score - previous[index];
      value.textContent = String(score);
      delta.textContent = era === 0 ? '–' : `${change > 0 ? '+' : change < 0 ? '−' : ''}${Math.abs(change)}`;
      delta.dataset.direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
      delta.setAttribute('aria-label', era === 0 ? 'No earlier reading' : `${change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change'} ${Math.abs(change)} from previous chapter`);
      button.style.setProperty('--reading', `${score}%`);
    }

    milestones.replaceChildren(...nodes.filter(node => node.chapter === id).map(makeMilestone));
    milestones.scrollLeft = 0;
    const route = chapterRoutes[id] ?? [];
    chain.replaceChildren(...route.map(makeRouteLink));
    chain.hidden = route.length === 0;
    markChapter(era);
    showDetail();
  }

  return {setChapter, setTravel};
}
