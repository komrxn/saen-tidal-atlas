import '@fontsource-variable/manrope/wght.css';
import './style.css';
import { animate, onScroll } from 'animejs';
import { createTerrain } from './terrain.js';
import { initFields } from './fields.js';

import scanIcon from '../assets/icons/scan-line.svg';
import wavesIcon from '../assets/icons/waves.svg';
import boxIcon from '../assets/icons/box.svg';
import rotateIcon from '../assets/icons/rotate-ccw.svg';
import playIcon from '../assets/icons/play.svg';
import pauseIcon from '../assets/icons/pause.svg';
import dropletIcon from '../assets/icons/droplet.svg';
import landmarkIcon from '../assets/icons/landmark.svg';
import lampIcon from '../assets/icons/lamp.svg';
import volumeIcon from '../assets/icons/volume-2.svg';
import closeIcon from '../assets/icons/x.svg';
import leftIcon from '../assets/icons/chevron-left.svg';
import rightIcon from '../assets/icons/chevron-right.svg';

const icons = {
  scan: scanIcon, waves: wavesIcon, box: boxIcon, rotate: rotateIcon, play: playIcon, pause: pauseIcon, droplet: dropletIcon, landmark: landmarkIcon, lamp: lampIcon, volume: volumeIcon, close: closeIcon, left: leftIcon, right: rightIcon,
};

function setIcon(node, name) {
  node.innerHTML = icons[name] ?? '';
  node.setAttribute('aria-hidden', 'true');
}
for (const icon of document.querySelectorAll('[data-icon]')) setIcon(icon, icon.dataset.icon);

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const shaderFields = initFields(motion);
const terrain = createTerrain(document.querySelector('#terrain'), document.querySelector('#caldera'), motion);
const sceneList = [...document.querySelectorAll('[data-scene]')];
const topbar = document.querySelector('.topbar');
const chapterMenu = document.querySelector('.chapter-menu');
const rail = document.querySelector('.scroll-rail');
for (const chapter of sceneList) {
  const link = document.createElement('a');
  link.href = `#${chapter.id}`;
  const label = document.createElement('span');
  label.textContent = chapter.dataset.scene;
  link.setAttribute('aria-label', label.textContent);
  link.append(label);
  rail.append(link);
}
const navLinks = [...document.querySelectorAll('.main-nav a, .chapter-menu a, .scroll-rail a')];
chapterMenu.addEventListener('click', event => {
  if (event.target.closest('a')) chapterMenu.open = false;
});
chapterMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape' && chapterMenu.open) {
    chapterMenu.open = false;
    chapterMenu.querySelector('summary').focus();
  }
});
document.addEventListener('click', event => {
  if (!chapterMenu.contains(event.target)) chapterMenu.open = false;
});

function initAtmosphere(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dust = Array.from({length: 54}, () => ({
    x: Math.random(),
    y: Math.random(),
    distance: .22 + Math.random() * .75,
    light: Math.random() * .65 + .35,
    drift: .12 + Math.random() * .25,
  }));
  let dimensions = {width: 0, height: 0, pixel: 1};
  let progress = 0;
  let pointer = [0, 0];
  let frame;
  let active = true;

  function render(now) {
    frame = undefined;
    if (!active || motion.matches) return;
    const {width, height, pixel} = dimensions;
    if (width && height) {
      ctx.setTransform(pixel, 0, 0, pixel, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (const {x, y, distance, light, drift} of dust) {
        const depth = 1 + progress * (1 - distance) * 1.9;
        const dx = (x - .5) * width * depth + width / 2 + pointer[0] * 18 * (1 - distance);
        const fy = ((y + 2 - (now * .000012 * drift) % 1) % 1 - .5) * height;
        const dy = fy * depth + height / 2 - progress * 48 * (1 - distance) + pointer[1] * 12 * (1 - distance);
        const strength = light * (.22 + (1 - distance) * .17);
        ctx.beginPath();
        ctx.fillStyle = `rgba(185, 253, 221, ${strength})`;
        ctx.arc(dx, dy, (.48 + (1 - distance) * 1.6) * depth, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    frame = requestAnimationFrame(render);
  }
  function update() {
    if (active && !motion.matches && frame === undefined) frame = requestAnimationFrame(render);
  }
  new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    const pixel = Math.min(devicePixelRatio, 1.5);
    dimensions = {width, height, pixel};
    canvas.width = Math.round(width * pixel);
    canvas.height = Math.round(height * pixel);
    update();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { active = entry.isIntersecting; update(); }).observe(hero);
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    pointer = [(event.clientX - bounds.left) / bounds.width - .5, (event.clientY - bounds.top) / bounds.height - .5];
  });
  hero.addEventListener('pointerleave', () => { pointer = [0, 0]; });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      cancelAnimationFrame(frame);
      frame = undefined;
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);
    } else update();
  });
  return value => { progress = value; };
}
const drift = initAtmosphere(document.querySelector('#particles'));

const effects = [];
function setScrollEffects() {
  for (const {animation, observer} of effects.splice(0)) {
    animation.revert();
    observer.revert();
  }
  terrain.setDepth(0);
  drift(0);
  if (motion.matches) return;
  const scrollEffect = (object, values, options) => {
    const observer = onScroll({...options, sync: .58});
    const animation = animate(object, {...values, ease: 'linear', duration: 900, autoplay: observer});
    effects.push({animation, observer});
  };
  scrollEffect(document.querySelector('.hero-depth'), {scale: {from: 1, to: 1.19}, y: {from: 0, to: 146}}, {
    target: hero, enter: 'top+=72 top', leave: 'top bottom',
  });
  const depth = {value: 0};
  scrollEffect(depth, {value: 1, onRender: () => drift(depth.value)}, {
    target: hero, enter: 'top+=72 top', leave: 'top bottom',
  });
  const dolly = {value: 0};
  scrollEffect(dolly, {value: 1, onRender: () => terrain.setDepth(dolly.value)}, {
    target: document.querySelector('.model'), enter: 'bottom top', leave: 'top bottom',
  });
  for (const image of document.querySelectorAll('.depth-image')) {
    scrollEffect(image, {y: {from: -20, to: 22}}, {
      target: image.parentElement, enter: 'bottom top', leave: 'top bottom',
    });
  }
  const reading = {value: 0};
  scrollEffect(reading, {value: 1, onRender: () => topbar.style.setProperty('--read', reading.value)}, {
    target: document.querySelector('main'), enter: 'top+=72 top', leave: 'bottom bottom',
  });
}
setScrollEffects();
motion.addEventListener('change', setScrollEffects);

const navigation = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of navLinks) {
      if (link.getAttribute('href') === `#${entry.target.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}, {rootMargin: '-21% 0px -65% 0px'});
sceneList.forEach(section => navigation.observe(section));

const tide = document.querySelector('#tide');
const tideState = document.querySelector('#tide-state');
const level = document.querySelector('#level');
const levelValue = level.firstChild;
const hour = document.querySelector('#hour');
const play = document.querySelector('#tide-play');
const cursor = document.querySelector('#graph-cursor');
const graph = document.querySelector('.tide-graph path');
const number = new Intl.NumberFormat('en', {maximumFractionDigits: 1});
let tideCycle;
let tideClock = Number(tide.value);
let lastHourText = '';

function heightAt(time) {
  return 3 * (1 - Math.cos(time / 18 * 2 * Math.PI));
}
graph.setAttribute('d', Array.from({length: 61}, (_, index) => {
  const fraction = index / 60;
  return `${index ? 'L' : 'M'}${fraction * 300} ${63 - heightAt(fraction * 18) / 6 * 53}`;
}).join(' '));

function showTide(time) {
  tideClock = time;
  const height = heightAt(time);
  const closed = height >= 3 - 1e-8;
  const levelText = `+${number.format(height)} `;
  if (levelValue.nodeValue !== levelText) levelValue.nodeValue = levelText;
  if (tideState.dataset.closed !== String(closed)) {
    tideState.dataset.closed = String(closed);
    tideState.textContent = closed ? 'Lower passage flooded' : 'Lower passage open';
  }
  const hourText = `${number.format(time)} h`;
  if (hourText !== lastHourText) {
    hour.textContent = hourText;
    tide.setAttribute('aria-valuetext', `${hourText}, water ${levelText}m`);
    lastHourText = hourText;
  }
  const x = (time / 18 * 300).toFixed(2);
  cursor.setAttribute('x1', x);
  cursor.setAttribute('x2', x);
  tide.style.setProperty('--fill', `${time / 18 * 100}%`);
  terrain.setWater(height);
}
showTide(tideClock);
function stopTide() {
  if (!tideCycle) return;
  tideCycle.cancel();
  tideCycle = undefined;
  play.setAttribute('aria-pressed', 'false');
  play.lastElementChild.textContent = 'Run the tide';
  setIcon(play.firstElementChild, 'play');
}
tide.addEventListener('input', () => { stopTide(); showTide(Number(tide.value)); });
play.addEventListener('click', () => {
  if (tideCycle) { stopTide(); return; }
  const time = {value: tideClock === 18 ? 0 : tideClock};
  play.setAttribute('aria-pressed', 'true');
  play.lastElementChild.textContent = 'Pause the tide';
  setIcon(play.firstElementChild, 'pause');
  tideCycle = animate(time, {
    value: 18,
    duration: (18 - time.value) * 480,
    ease: 'linear',
    onRender: () => {
      tide.value = String(time.value);
      showTide(motion.matches ? Number(tide.value) : time.value);
    },
    onComplete: stopTide,
  });
});

for (const group of document.querySelectorAll('[data-tabs]')) {
  const tabs = [...group.querySelectorAll('[role=tab]')];
  const tablist = group.querySelector('[role=tablist]');
  function activate(next) {
    tabs.forEach((tab, index) => {
      const active = index === next;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute('aria-controls'));
      const changed = active && panel.hidden;
      panel.hidden = !active;
      if (changed && !motion.matches) animate(panel, {opacity: {from: .55, to: 1}, duration: 230, ease: 'outQuad'});
    });
  }
  tabs.forEach((tab, index) => tab.addEventListener('click', () => activate(index)));
  tablist.addEventListener('keydown', event => {
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;
    const vertical = group.classList.contains('decision') && matchMedia('(max-width: 640px)').matches;
    const nextKey = vertical ? 'ArrowDown' : 'ArrowRight';
    const previousKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    let next;
    if (event.key === nextKey || (tablist.classList.contains('map-markers') && event.key === 'ArrowDown')) next = (current + 1) % tabs.length;
    else if (event.key === previousKey || (tablist.classList.contains('map-markers') && event.key === 'ArrowUp')) next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    activate(next);
    tabs[next].focus();
  });
}

const signal = document.querySelector('#signal');
const signalStatus = document.querySelector('#signal-status');
const signalCopy = signalStatus.textContent;
let audio;
let bellTimer;
let signalRun;
let bellNotes = [];

function stopSignal(message = signalCopy) {
  clearTimeout(bellTimer);
  signalRun = undefined;
  shaderFields.quiet();
  for (const note of bellNotes) {
    try { note.stop(); } catch { /* The oscillator already ended. */ }
  }
  bellNotes = [];
  signal.setAttribute('aria-pressed', 'false');
  signal.lastElementChild.textContent = 'Hear the market signal';
  signalStatus.textContent = message;
}

signal.addEventListener('click', async () => {
  if (signalRun) { stopSignal(); return; }
  const run = Symbol();
  signalRun = run;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio ??= new Audio();
    if (audio.state !== 'running') await audio.resume();
    if (signalRun !== run) return;
    signal.setAttribute('aria-pressed', 'true');
    signal.lastElementChild.textContent = 'Stop the signal';
    signalStatus.textContent = 'Playing three short strikes.';
    shaderFields.ring();
    for (const delay of [0, .42, .84]) {
      const start = audio.currentTime + .08 + delay;
      for (const [frequency, volume, tail] of [[207, .19, .86], [462, .075, .45], [714, .054, .3], [1089, .035, .22]]) {
        const note = audio.createOscillator();
        const envelope = audio.createGain();
        note.frequency.value = frequency;
        envelope.gain.setValueAtTime(.0001, start);
        envelope.gain.exponentialRampToValueAtTime(volume, start + .012);
        envelope.gain.exponentialRampToValueAtTime(.0001, start + tail);
        note.connect(envelope).connect(audio.destination);
        note.start(start);
        note.stop(start + tail + .02);
        bellNotes.push(note);
      }
    }
    bellTimer = setTimeout(() => stopSignal(), 1900);
  } catch {
    stopSignal('Audio is unavailable in this browser. The signal is three short bell strikes.');
  }
});

const startButtons = [...document.querySelectorAll('[data-start]')];
let presentationTrigger;
const presentBar = document.querySelector('.present-bar');
const presentStatus = document.querySelector('#present-status');
const prev = document.querySelector('#present-prev');
const next = document.querySelector('#present-next');
let currentScene = -1;
let originalScroll;

function presentTo(index) {
  if (!sceneList[index]) return;
  stopTide();
  if (signalRun) stopSignal();
  currentScene = index;
  sceneList.forEach((scene, position) => scene.classList.toggle('present-active', position === index));
  prev.disabled = index === 0;
  next.disabled = index === sceneList.length - 1;
  presentStatus.textContent = `${index + 1} / ${sceneList.length} · ${sceneList[index].dataset.scene}`;
  scrollTo({top: 0, behavior: 'instant'});
  sceneList[index].querySelector('h1,h2').focus({preventScroll: true});
  if (!motion.matches) animate(sceneList[index].querySelector('.wrap'), {opacity: {from: .6, to: 1}, duration: 280, ease: 'outQuad'});
}

function closePresentation() {
  stopTide();
  if (signalRun) stopSignal();
  currentScene = -1;
  sceneList.forEach(scene => scene.classList.remove('present-active'));
  document.body.classList.remove('presenting');
  presentBar.hidden = true;
  scrollTo({top: originalScroll, behavior: 'instant'});
  presentationTrigger.focus({preventScroll: true});
}

for (const trigger of startButtons) {
  trigger.addEventListener('click', () => {
    presentationTrigger = trigger;
    originalScroll = scrollY;
    document.body.classList.add('presenting');
    presentBar.hidden = false;
    presentTo(0);
  });
}
prev.addEventListener('click', () => presentTo(currentScene - 1));
next.addEventListener('click', () => presentTo(currentScene + 1));
document.querySelector('#present-close').addEventListener('click', closePresentation);
function showAnchor(event) {
  if (currentScene < 0) return;
  const href = event.currentTarget.getAttribute('href');
  const index = sceneList.findIndex(scene => href === `#${scene.id}`);
  if (index < 0) return;
  event.preventDefault();
  presentTo(index);
}
document.querySelector('.hero-actions a[href="#world"]').addEventListener('click', showAnchor);
document.addEventListener('keydown', event => {
  if (currentScene < 0 || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'Escape') { event.preventDefault(); closePresentation(); return; }
  if (event.target.closest('input, button, a, summary, [role=tab], [role=tabpanel], canvas, [contenteditable]')) return;
  if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
    event.preventDefault();
    presentTo(currentScene + (event.key === 'ArrowLeft' || (event.key === ' ' && event.shiftKey) ? -1 : 1));
  }
});

for (const plate of document.querySelectorAll('.tilt-card')) {
  plate.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType !== 'mouse') return;
    const {left, top, width, height} = plate.getBoundingClientRect();
    plate.style.setProperty('--tilt-x', `${((event.clientX - left) / width - .5) * 9}deg`);
    plate.style.setProperty('--tilt-y', `${((event.clientY - top) / height - .5) * -8}deg`);
  });
  plate.addEventListener('pointerleave', () => {
    plate.style.removeProperty('--tilt-x');
    plate.style.removeProperty('--tilt-y');
  });
}
