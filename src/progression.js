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
const branchById = new Map(branches.map(branch => [branch.id, branch]));
const nodeById = new Map(nodes.map(node => [node.id, node]));
const chapterMilestones = {
  origins: 'spring',
  stone: 'step',
  bronze: 'hoists',
  culture: 'common',
  storm: 'vigil',
  science: 'archive',
  threshold: 'freight',
  machine: 'steam',
  war: 'accord',
  electric: 'grid',
  network: 'network',
  today: 'spillways',
};

export function initProgression(root) {
  root.innerHTML = `
    <div class="progression-stat-grid" role="group" aria-label="Civilization indices out of 100"></div>
    <button class="progression-milestone" type="button" data-panel="tree">
      <span class="progression-milestone-mark" aria-hidden="true"></span>
      <strong></strong><span class="progression-open" aria-hidden="true">↗</span>
    </button>
    <p class="progression-stat-detail" id="progression-stat-detail" hidden><strong></strong><span></span><small></small></p>`;

  const grid = root.querySelector('.progression-stat-grid');
  const detail = root.querySelector('.progression-stat-detail');
  const milestone = root.querySelector('.progression-milestone');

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

  document.addEventListener('click', event => {
    if (!selectedMetric || event.target.closest('.progression-stat, .progression-stat-detail')) return;
    closeDetail();
  });

  function closeDetail() {
    selectedMetric = undefined;
    for (const {button} of controls) button.setAttribute('aria-expanded', 'false');
    showDetail();
  }

  root.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !selectedMetric) return;
    const control = controls.find(item => item.metric === selectedMetric);
    closeDetail();
    control.button.focus({preventScroll:true});
  });

  function setChapter(id) {
    if (id === activeChapter) return;
    activeChapter = id;
    const era = chapterIndex.get(id);
    root.hidden = era === undefined;
    if (root.hidden) {
      closeDetail();
      return;
    }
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

    const node = nodeById.get(chapterMilestones[id]);
    milestone.dataset.node = node.id;
    milestone.querySelector('strong').textContent = node.title;
    milestone.setAttribute('aria-label', `Inspect ${node.title} in the development tree`);
    milestone.style.setProperty('--branch', branchById.get(node.branch).tint);
    showDetail();
  }

  return {setChapter};
}
