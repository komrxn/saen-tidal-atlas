const FADE_SECONDS = 0.48;
const LOOK_AHEAD = 0.24;
const SCHEDULE_INTERVAL = 75;

// Each arrangement returns to the same three-note figure. Times and lengths are in beats.
const SCORES = {
  home: {
    beat: 1.14, root: 50, voice: 'reed', bass: [0, -5], air: 230,
    melody: [[1, 0, 2.6], [5, 7, 2.2], [9, 3, 3.6], [14, 2, 1.4]],
  },
  origins: {
    beat: 0.82, root: 62, voice: 'reed', bass: [0, -5], air: 460,
    melody: [[0, 0, 1.8], [2.5, 7, 1.35], [5, 3, 2.5], [9, 2, 0.9], [10.5, 0, 2.7], [14.5, -5, 1.15]],
  },
  stone: {
    beat: 0.65, root: 62, voice: 'wood', bass: [0, -2], air: 310,
    melody: [[0, 0, 0.28], [2, 0, 0.2], [3.5, 7, 0.25], [5, 3, 0.35], [8, 5, 0.28], [11, 3, 0.38], [13.5, 2, 0.22], [15, 0, 0.3]],
    pulse: [1, 4, 6, 9, 12, 14],
  },
  bronze: {
    beat: 0.76, root: 62, voice: 'bronze', bass: [0, -5], air: 540,
    melody: [[0, 0, 1.7], [2.5, 7, 1.45], [5, 3, 1.7], [8, -2, 1.45], [10, 5, 1.35], [12.5, 2, 1.3], [14.5, 0, 1.15]],
    pulse: [4, 11],
  },
  culture: {
    beat: 0.67, root: 65, voice: 'strings', bass: [0, -5], air: 360,
    melody: [[0, 0, 1.2], [2, 7, 1.4], [4, 4, 1.6], [6, 9, 0.9], [7.5, 7, 0.8], [9, 5, 1.2], [11, 4, 1.2], [13, 2, 1.1], [14.5, 0, 1.55]],
    harmony: [[0, -5, 2], [4, 0, 2], [8, -3, 2.3], [12, -5, 2.2]],
  },
  storm: {
    beat: 1.05, root: 50, voice: 'horn', bass: [0, 1], air: 640,
    melody: [[0, 0, 2.3], [4, 6, 1.6], [6, 3, 2.65], [12, 1, 2.8]],
    pulse: [2, 3.35, 7.8, 10, 10.55, 14],
  },
  science: {
    beat: 0.75, root: 67, voice: 'glass', bass: [0, -5], air: 280,
    melody: [[0, 0, 1.4], [1.5, 7, 1.3], [4, 3, 1.8], [6.5, 10, 1.1], [8.5, 5, 1.4], [10, 2, 1.4], [12, 7, 1.4], [14, 0, 1.55]],
    harmony: [[3, -5, 1.6], [9, -3, 1.6], [13, -5, 1.4]],
  },
  threshold: {
    beat: 0.94, root: 55, voice: 'reed', bass: [0, -2], air: 390,
    melody: [[0, 0, 1.6], [3, 7, 1.7], [5.5, 3, 2.4], [10, 10, 1.9], [13, 7, 2.5]],
    pulse: [2, 4, 6, 8, 10, 12, 14],
  },
  machine: {
    beat: 0.51, root: 50, voice: 'engine', bass: [0, -5], air: 320,
    melody: [[0, 0, 0.95], [1.5, 7, 0.65], [4, 3, 1.2], [6, 0, 0.9], [8, -5, 0.8], [9.5, 2, 0.7], [12, 5, 1.15], [14, 3, 1.75]],
    pulse: [0.5, 2, 3, 4.5, 6.5, 8.5, 10, 11, 12.5, 14.5],
  },
  war: {
    beat: 1.1, root: 48, voice: 'horn', bass: [0, -4], air: 190,
    melody: [[0, 0, 3.1], [4, 7, 2.5], [7.5, 3, 3.1], [13, 2, 2.1]],
    harmony: [[8, -5, 4]],
  },
  electric: {
    beat: 0.62, root: 64, voice: 'current', bass: [0, -5], air: 660,
    melody: [[0, 0, 1.1], [2, 7, 1.45], [4, 3, 2.4], [7, 2, 1.1], [8.5, 5, 1.2], [10.5, 9, 1.1], [12, 7, 1.3], [14, 0, 1.7]],
    harmony: [[0, -5, 3.4], [4, 0, 3.4], [8, -3, 3.4], [12, -5, 3.4]],
  },
  network: {
    beat: 0.55, root: 66, voice: 'signal', bass: [0, -5], air: 850,
    melody: [[0, 0, 0.8], [1.5, 7, 1], [3, 3, 1.1], [5, 10, 0.8], [7, 5, 0.55], [8, 2, 0.8], [10, 7, 1.1], [11.75, 3, 0.65], [13, 2, 0.8], [14.5, 0, 0.9]],
    harmony: [[2.5, -5, 0.85], [6, 0, 0.85], [10, -3, 0.85], [13.5, -5, 1.15]],
  },
  today: {
    beat: 0.88, root: 62, voice: 'reed', bass: [0, -5], air: 430,
    melody: [[0, 0, 2], [2.5, 7, 1.6], [5, 3, 2.5], [8.5, 5, 1.7], [11.2, 7, 1.8], [14, 0, 1.9]],
    harmony: [[1.5, -5, 2.4], [5, 0, 2.7], [8.5, -3, 2.2], [12, -5, 2.8]],
  },
};

const VOICES = {
  bass: {wave: 'sine', attack: 0.85, release: 1.4, level: 0.075},
  reed: {wave: 'sine', attack: 0.24, release: 0.56, level: 0.085, overtone: [2, 0.13]},
  wood: {wave: 'sine', attack: 0.014, release: 0.15, level: 0.073, overtone: [3.02, 0.16]},
  bronze: {wave: 'sine', attack: 0.018, release: 0.8, level: 0.08, overtone: [2.76, 0.22]},
  strings: {wave: 'triangle', attack: 0.025, release: 0.56, level: 0.061, overtone: [2, 0.13]},
  horn: {wave: 'sine', attack: 0.58, release: 0.94, level: 0.079, overtone: [2, 0.29]},
  glass: {wave: 'sine', attack: 0.035, release: 0.91, level: 0.057, overtone: [3.5, 0.14]},
  engine: {wave: 'triangle', attack: 0.08, release: 0.29, level: 0.077, overtone: [2, 0.10]},
  current: {wave: 'sine', attack: 0.14, release: 0.46, level: 0.065, overtone: [1.995, 0.32]},
  signal: {wave: 'sine', attack: 0.032, release: 0.33, level: 0.066, overtone: [2, 0.1]},
};

const CUES = {
  open: [[0, 67], [0.09, 74]],
  close: [[0, 67], [0.07, 62]],
  node: [[0, 72], [0.06, 79]],
};

function noteEvents(notes, voice, beat, root, strength, pan) {
  return notes.map(([step, interval, length], index) => ({
    time: step * beat, duration: length * beat, pitch: root + interval, voice, strength,
    pan: index % 2 ? -pan : pan,
  }));
}

function arrange(score) {
  const {beat, root, voice, melody, bass, air, pulse = [], harmony = []} = score;
  const events = [
    ...noteEvents(melody, voice, beat, root, 1, 0.19),
    ...noteEvents(harmony, 'glass', beat, root, 0.46, -0.34),
    ...noteEvents(bass.map((note, index) => [index * 8, note, 7.8]), 'bass', beat, root - 24, 1, 0),
    ...[0, 5, 10, 14].map(step => ({
      time: step * beat, duration: 1.35, noise: air, strength: 0.046,
    })),
    ...pulse.map((step, index) => ({
      time: step * beat, duration: 0.14, noise: 920 + (index % 3) * 350, strength: 0.04,
    })),
  ];
  return events.sort((a, b) => a.time - b.time);
}

function makeNoise(context) {
  const buffer = context.createBuffer(1, Math.floor(context.sampleRate * 1.6), context.sampleRate);
  const samples = buffer.getChannelData(0);
  let state = 173809305;
  for (let index = 0; index < samples.length; index++) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    samples[index] = state / 2147483648 - 1;
  }
  return buffer;
}

function envelope(context, target, gain, time, attack, duration, release, plucked = false) {
  const node = context.createGain();
  node.gain.setValueAtTime(0.0001, time);
  const peakTime = time + attack;
  node.gain.linearRampToValueAtTime(gain, peakTime);
  const decayTime = time + Math.max(duration, attack + 0.01);
  if (plucked) node.gain.exponentialRampToValueAtTime(gain * 0.26, decayTime);
  else node.gain.setValueAtTime(gain, decayTime);
  node.gain.exponentialRampToValueAtTime(0.0001, decayTime + release);
  node.connect(target);
  return {node, end: decayTime + release};
}

function playTone(context, target, event, time) {
  const voice = VOICES[event.voice];
  const pitch = 440 * 2 ** ((event.pitch - 69) / 12);
  const pan = event.pan && typeof context.createStereoPanner === 'function'
    ? context.createStereoPanner()
    : null;
  if (pan) {
    pan.pan.value = event.pan;
    pan.connect(target);
  }
  const partials = [[1, 1], ...(voice.overtone ? [voice.overtone] : [])];
  for (const [ratio, level] of partials) {
    const oscillator = context.createOscillator();
    oscillator.type = ratio === 1 ? voice.wave : 'sine';
    oscillator.frequency.value = pitch * ratio;
    const {node, end} = envelope(
      context, pan || target, voice.level * event.strength * level, time,
      voice.attack, event.duration, voice.release, voice.attack < 0.1,
    );
    oscillator.connect(node);
    oscillator.start(time);
    oscillator.stop(end);
    oscillator.onended = () => {
      oscillator.disconnect();
      node.disconnect();
      if (pan && ratio === 1) pan.disconnect();
    };
  }
}

function playNoise(context, buffer, target, event, time) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = event.noise;
  filter.Q.value = 0.55;
  const attack = Math.min(0.36, event.duration * 0.24);
  const {node, end} = envelope(context, target, event.strength, time, attack, event.duration * 0.7, event.duration * 0.29);
  source.connect(filter);
  filter.connect(node);
  source.start(time);
  source.stop(end);
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    node.disconnect();
  };
}

export function initSound(button) {
  const audioContext = window.AudioContext || window.webkitAudioContext;
  const label = button?.querySelector('.sound-label');
  let chapter = 'home';
  let context, master, noise, track;
  let enabled = false;
  let generation = 0;
  let scheduleTimer, chapterTimer, suspendTimer;
  let lastEffect = -Infinity;

  function paintButton(available = true) {
    if (!button) return;
    const text = available ? (enabled ? 'Sound on' : 'Sound off') : 'Sound unavailable';
    button.hidden = false;
    button.setAttribute('aria-label', available ? 'Sound' : text);
    button.setAttribute('aria-pressed', String(enabled));
    button.disabled = !available;
    if (label) label.textContent = text;
  }

  function playing() {
    return enabled && !document.hidden && context?.state === 'running';
  }

  function retireTrack() {
    if (!track) return;
    const bus = track.bus;
    track = null;
    bus.gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS / 5);
    setTimeout(() => bus.disconnect(), FADE_SECONDS * 1000);
  }

  function schedule() {
    if (!playing() || !track) return;
    const now = context.currentTime;
    const elapsedLoops = Math.floor((now - track.start) / track.duration);
    if (elapsedLoops > 0) {
      track.start += elapsedLoops * track.duration;
      track.next = 0;
    }
    let time = track.start + track.events[track.next].time;
    while (time <= now + LOOK_AHEAD) {
      const event = track.events[track.next];
      if (time >= now - 0.035) {
        const start = Math.max(time, now + 0.006);
        if (event.noise) playNoise(context, noise, track.bus, event, start);
        else playTone(context, track.bus, event, start);
      }
      track.next++;
      if (track.next === track.events.length) {
        track.next = 0;
        track.start += track.duration;
      }
      time = track.start + track.events[track.next].time;
    }
    scheduleTimer = setTimeout(schedule, SCHEDULE_INTERVAL);
  }

  function startChapter(withCue = false) {
    if (!playing() || track?.id === chapter) return;
    clearTimeout(scheduleTimer);
    retireTrack();
    const score = SCORES[chapter];
    const now = context.currentTime;
    const bus = context.createGain();
    bus.gain.value = 0;
    bus.gain.setTargetAtTime(1, now, FADE_SECONDS / 4);
    bus.connect(master);
    track = {
      id: chapter, bus, events: arrange(score), duration: score.beat * 16,
      start: now + 0.035, next: 0,
    };
    schedule();
    if (withCue) {
      playNoise(context, noise, bus, {noise: Math.max(360, score.air), strength: 0.075, duration: 0.52}, now);
    }
  }

  async function start() {
    const request = ++generation;
    clearTimeout(suspendTimer);
    try {
      if (!context) {
        context = new audioContext();
        master = context.createGain();
        master.gain.value = 0;
        master.connect(context.destination);
        noise = makeNoise(context);
      }
      // This call must begin within the button click on the first visit.
      await context.resume();
      if (request !== generation || !playing()) return;
      master.gain.setTargetAtTime(0.44, context.currentTime, 0.06);
      startChapter();
    } catch {
      if (request !== generation) return;
      enabled = false;
      stop(true);
      paintButton(false);
    }
  }

  function stop(immediately = false) {
    const request = ++generation;
    clearTimeout(scheduleTimer);
    clearTimeout(chapterTimer);
    clearTimeout(suspendTimer);
    if (!context) return;
    retireTrack();
    master?.gain.setTargetAtTime(0, context.currentTime, 0.024);
    const suspend = () => {
      if (request === generation) void context.suspend().catch(() => {});
    };
    if (immediately) suspend();
    else suspendTimer = setTimeout(suspend, 130);
  }

  paintButton(typeof audioContext === 'function');
  if (button && typeof audioContext === 'function') {
    button.addEventListener('click', () => {
      enabled = !enabled;
      paintButton();
      if (enabled) void start();
      else stop();
    });
    document.addEventListener('visibilitychange', () => {
      if (!enabled) return;
      if (document.hidden) stop(true);
      else void start();
    });
  }

  return {
    setChapter(id) {
      if (!Object.hasOwn(SCORES, id) || id === chapter) return;
      chapter = id;
      if (!playing()) return;
      clearTimeout(chapterTimer);
      chapterTimer = setTimeout(() => startChapter(true), 110);
    },
    effect(kind) {
      if (!playing() || !track) return;
      const now = context.currentTime;
      if (now - lastEffect < 0.11) return;
      lastEffect = now;
      if (kind === 'tide') {
        playNoise(context, noise, track.bus, {noise: 730, strength: 0.085, duration: 0.62}, now);
        return;
      }
      if (!Object.hasOwn(CUES, kind)) return;
      for (const [delay, pitch] of CUES[kind]) {
        playTone(context, track.bus, {voice: 'glass', pitch, duration: 0.11, strength: 0.78}, now + delay);
      }
    },
  };
}
