import '@fontsource-variable/manrope/wght.css';
import './style.css';
import {animate} from 'animejs';
import {createFilmFields} from './fields.js';
import {mountTalrenMap} from './map-shot.jsx';
import {mountCalderaShot} from './terrain.js';
import {initAtlas} from './atlas.js';
import './spatial.css';
import {createSpatialJourney} from './spatial-journey.js';
import {initProgression} from './progression.js';
import {initSound} from './sound.js';
import {createPaletteSampler, cssPaletteColor} from './film-palette.js';

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const current = document.querySelector('#current-era');
const journeyCanvas = document.querySelector('#journey-canvas');
const position = document.querySelector('#film-position');
const progress = document.querySelector('#film-progress');
const stages = [...document.querySelectorAll('.shot')].map(node => ({
  node,
  frame: node.querySelector('.shot-frame'),
  plate: node.querySelector('[data-plate="primary"]'),
  secondary: node.querySelector('[data-plate="secondary"]'),
  map: node.querySelector('[data-plate="map"]'),
  art: node.querySelector('.stair-glyph, .trade-route, .engraving'),
  traces: [...node.querySelectorAll('.step-draw, .trade-trace, .sound-trace')],
  captions: [...node.querySelectorAll('[data-beat]')],
  shader: node.querySelector('[data-field]'),
  location: node.querySelector('.shot-location'),
  sample: {push: 0, fade: 0},
  move: null,
  last: -1,
}));
const projection = document.querySelector('#story-projection');
const story = stages.map(({node, frame, captions}) => {
  const layer = document.createElement('div');
  layer.className = 'projected-chapter';
  layer.dataset.chapter = node.id;
  layer.hidden = true;
  projection.append(layer);
  const pieces = [...frame.querySelectorAll('.composition, .intro-footer, .scene-actions')]
    .map(piece => {
      const anchor = document.createComment('story');
      piece.before(anchor);
      return {piece, anchor};
    });
  return {layer, pieces, captions};
});
const development = initProgression(document.querySelector('#film-progression'));
const sound = initSound(document.querySelector('#sound-toggle'));
const samplePalette = createPaletteSampler(stages.map(stage => stage.node.id));
const rootStyle = document.documentElement.style;

const directions = {
  home: [25, -32, .24],
  origins: [-42, -19, .22],
  stone: [-58, 24, .21],
  bronze: [-43, -30, .22],
  culture: [22, -25, .2],
  storm: [-40, -12, .29],
  science: [-40, 16, .24],
  threshold: [35, -38, .22],
  machine: [-45, 18, .20],
  war: [-42, -16, .26],
  electric: [-38, -24, .22],
  network: [-35, 15, .19],
  today: [26, -24, .19],
};

const modelShot = document.querySelector('.model-shot');
const modelCanvas = document.querySelector('#film-model');
const waterLabel = document.querySelector('#film-water');
const introFooter = document.querySelector('.intro-footer');
const embersRoot = document.querySelector('.ember-field');
const embers = Array.from({length: 24}, (_, i) => {
  const spark = document.createElement('b');
  const x = Math.sin(i * 13.7) * .5 + .5;
  const y = Math.sin(i * 27.2 + 9) * .5 + .5;
  spark.style.setProperty('--x', `${59 + x * 36}%`);
  spark.style.setProperty('--y', `${50 + y * 29}%`);
  spark.style.setProperty('--size', `${2 + x * 2.4}px`);
  embersRoot.append(spark);
  return {spark, x, y};
});
const updateField = createFilmFields();

let mapFrame;
let modelFrame;
let scheduled = false;
let activeIndex = -1;
let lastHeight = 0;
let lastWidth = 0;
let journey;
let spatialActive = false;
let lastJourney = -1;
let lastPalette;
let reloadJourney = false;

const clamp = value => Math.max(0, Math.min(value, 1));
const mix = (start, end, amount) => start + (end - start) * amount;
function easeBetween(value, from, to) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

function copyFrame(node, opacity, shift, scale = 1) {
  node.style.opacity = opacity.toFixed(4);
  node.style.transform = `translate3d(0,${shift.toFixed(2)}px,0) scale(${scale.toFixed(4)})`;
}

function drawShot(stage, p, width) {
  const id = stage.node.id;
  const [x, y, zoom] = directions[id];
  const mobile = width < 601;
  if (!stage.move) {
    stage.move = animate(stage.sample, {
      push: {from: 0, to: 1, ease: 'inOutSine'},
      fade: {from: 0, to: 1, ease: 'linear'},
      duration: 1000,
      autoplay: false,
    });
  }
  stage.move.seek(p * 1000, true);
  const {push, fade} = stage.sample;
  const drift = mobile ? .49 : 1;
  stage.frame.style.setProperty('--cut', (easeBetween(fade, .88, 1) * (id === 'today' ? .2 : .46)).toFixed(3));
  stage.plate.style.transform = `translate3d(${x * push * drift}px,${y * push * drift}px,0) scale(${1.025 + push * zoom})`;
  stage.node.dataset.frame = (p * 1000).toFixed(0);

  if (stage.map) {
    const exit = easeBetween(fade, .59, .84);
    if (spatialActive) stage.map.style.setProperty('--map-alpha',(1 - exit).toFixed(3));
    else stage.map.style.opacity = (1 - exit).toFixed(3);
    stage.plate.style.opacity = exit.toFixed(3);
    if (stage.location) stage.location.style.opacity = exit.toFixed(3);
    mapFrame ??= mountTalrenMap(document.querySelector('#map-composition'));
    mapFrame(clamp(fade / .68));
  }
  if (stage.secondary) {
    const dissolve = easeBetween(fade, .37, .68);
    copyFrame(stage.secondary, dissolve, -21 + 26 * push, 1.16 - push * .13);
  }
  if (stage.art) {
    const appearance = easeBetween(fade, .18, .38);
    const sketch = easeBetween(fade, .24, .76);
    copyFrame(stage.art, appearance * (mobile ? .76 : 1), 19 * (1 - appearance));
    stage.traces.forEach(path => { path.style.strokeDashoffset = (1 - sketch).toFixed(4); });
  }
  if (id === 'bronze') {
    embers.forEach(({spark, x: a, y: b}) => {
      const light = easeBetween(fade, .12 + b * .17, .37 + b * .14) * (1 - easeBetween(fade, .79, 1));
      spark.style.opacity = (light * (.28 + a * .72)).toFixed(3);
      spark.style.transform = `translate3d(${push * (a - .45) * 112}px,${-push * (46 + b * 147)}px,0)`;
    });
  }
  if (id === 'threshold' && fade >= .27) {
    if (modelFrame === undefined) modelFrame = mountCalderaShot(modelCanvas);
    if (modelFrame) {
      const dissolve = easeBetween(fade, .3, .57);
      const tide = easeBetween(fade, .44, .85);
      stage.plate.style.opacity = mix(1, .31, dissolve).toFixed(3);
      modelShot.style.opacity = dissolve.toFixed(3);
      const level = mix(.7, 6.8, tide);
      waterLabel.textContent = `+${level.toFixed(1)} m`;
      modelFrame(tide, level);
    }
  } else if (id === 'threshold') {
    stage.plate.style.opacity = '1';
    modelShot.style.opacity = '0';
  }
  if (stage.shader && !spatialActive) {
    updateField(stage.shader, fade);
    if (id === 'storm' || id === 'war') stage.shader.style.opacity = (.38 * (1 - easeBetween(fade, .35, .7))).toFixed(3);
  }
}

let visibleBeat = -1;
let projectedIndex = -1;
let pendingFocus;
function showStory(index, phase) {
  if (index !== projectedIndex) {
    const focused = document.activeElement;
    if (story[projectedIndex]?.layer.contains(focused)) {
      document.querySelector('.film-nav [data-panel="chapters"]').focus({preventScroll: true});
    }
    if (projectedIndex >= 0) story[projectedIndex].layer.hidden = true;
    story[index].layer.hidden = false;
    projectedIndex = index;
    visibleBeat = -1;
  }
  const {layer, captions} = story[index];
  const cut = stages[index].map ? .63 : .51;
  const beat = captions.length > 1 && phase >= cut ? 1 : 0;
  if (beat === visibleBeat) return;
  if (captions[visibleBeat]?.contains(document.activeElement)) {
    document.querySelector('.film-nav [data-panel="chapters"]').focus({preventScroll: true});
  }
  captions.forEach((caption, i) => { caption.hidden = i !== beat; });
  layer.dataset.beat = beat + 1;
  visibleBeat = beat;
}

function focusChapter(id) {
  pendingFocus = id;
  requestFrame();
}

function applyChapterFocus(index) {
  const stage = stages[index];
  if (stage.node.id !== pendingFocus) return;
  const caption = motion.matches ? stage.captions[0] : stage.captions[visibleBeat];
  const heading = caption.querySelector('h1, h2, h3');
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
  pendingFocus = undefined;
}

function refresh() {
  scheduled = false;
  const height = window.innerHeight, width = window.innerWidth;
  const changedSize = height !== lastHeight || width !== lastWidth;
  lastHeight = height;
  lastWidth = width;
  const rects = stages.map(({node}) => node.getBoundingClientRect());
  const range = document.documentElement.scrollHeight - height;
  progress.style.transform = `scaleX(${range > 0 ? clamp(window.scrollY / range) : 0})`;

  const guide = height * .42;
  const inView = rects.findIndex(rect => rect.top <= guide && rect.bottom > guide);
  const index = inView < 0 ? stages.length - 1 : inView;
  if (index >= 0 && index !== activeIndex) {
    activeIndex = index;
    const title = stages[index].node.dataset.era;
    current.textContent = index ? title : 'A place on the high stair';
    position.textContent = index ? `${String(index).padStart(2, '0')} / ${String(stages.length - 1).padStart(2, '0')}` : 'PROLOGUE';
    development.setChapter(stages[index].node.id);
    sound.setChapter(stages[index].node.id);
  }
  const activeFrame = stages[index].frame;
  const chapterPhase = clamp(-rects[index].top / Math.max(rects[index].height - activeFrame.clientHeight, 1));
  if (!motion.matches) showStory(index, chapterPhase);
  applyChapterFocus(index);
  const sceneIndex = Math.max(0, rects.findLastIndex(rect => rect.top <= 0));
  const rect = rects[sceneIndex];
  const cameraTravel = Math.min(stages.length - .46, sceneIndex + clamp(-rect.top / Math.max(rect.height, 1)));
  const palettePosition = motion.matches ? index + .5 : cameraTravel;
  const palette = samplePalette(palettePosition);
  const {from, to, amount} = palette;
  if (from !== lastPalette?.from || amount !== lastPalette?.amount) {
    rootStyle.setProperty('--film-accent', cssPaletteColor(from.accent, to.accent, amount));
    rootStyle.setProperty('--film-grade', cssPaletteColor(from.light, to.light, amount));
    lastPalette = palette;
  }
  if (motion.matches) return;
  projection.classList.toggle('over-footer', rects.at(-1).bottom < height - 18);
  if (spatialActive) {
    if (Math.abs(cameraTravel - lastJourney) > .0001 || changedSize || reloadJourney) {
      lastJourney = cameraTravel;
      reloadJourney = false;
      journeyCanvas.dataset.travel = cameraTravel.toFixed(4);
      journey(cameraTravel, width, height, palette);
    }
  }
  for (const [i, stage] of stages.entries()) {
    const {top, bottom, height: sectionHeight} = rects[i];
    if (top > height + 64 || bottom < -64) continue;
    const span = Math.max(sectionHeight - stage.frame.clientHeight, 1);
    const p = clamp(-top / span);
    if (spatialActive) {
      const arriving = 1 - easeBetween(Math.max(top,0), 0, height * .34);
      const departing = 1 - easeBetween(Math.max(-top - span,0), 0, height * .27);
      stage.frame.style.setProperty('--chapter-presence',(arriving * departing).toFixed(4));
    }
    if (Math.abs(p - stage.last) < .0001 && !changedSize) continue;
    stage.last = p;
    drawShot(stage, p, width);
  }
}

function requestFrame() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(refresh);
}

function setMode() {
  document.documentElement.classList.toggle('film-active', !motion.matches);
  if (!motion.matches && journey === undefined) {
    journey = createSpatialJourney(journeyCanvas, stages, () => {
      reloadJourney = true;
      requestFrame();
    }, () => {
      journey = null;
      setMode();
    });
  }
  spatialActive = Boolean(journey) && !motion.matches;
  document.documentElement.classList.toggle('spatial-active', spatialActive);
  journeyCanvas.hidden = !spatialActive;
  projection.hidden = motion.matches;
  projectedIndex = visibleBeat = -1;
  for (const {layer, pieces, captions} of story) {
    layer.hidden = true;
    for (const {piece, anchor} of pieces) {
      if (motion.matches) anchor.after(piece);
      else layer.append(piece);
    }
    for (const caption of captions) caption.hidden = false;
  }
  lastJourney = -1;
  for (const stage of stages) {
    stage.last = -1;
    if (!motion.matches) continue;
    stage.frame.style.removeProperty('--cut');
    for (const node of [stage.plate, stage.secondary, stage.map, stage.art, stage.shader, stage.location, ...stage.captions]) {
      node?.removeAttribute('style');
    }
  }
  if (motion.matches) {
    introFooter.removeAttribute('style');
    modelShot.removeAttribute('style');
  }
  requestFrame();
}

window.addEventListener('scroll', requestFrame, {passive: true});
window.addEventListener('resize', requestFrame, {passive: true});
window.addEventListener('pageshow', requestFrame);
window.addEventListener('hashchange', () => {
  const id = window.location.hash.slice(1);
  if (stages.some(stage => stage.node.id === id)) focusChapter(id);
});
motion.addEventListener('change', setMode);
initAtlas(() => stages[activeIndex]?.node.id ?? 'home', sound.effect, focusChapter);
setMode();
