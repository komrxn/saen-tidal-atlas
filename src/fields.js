import * as THREE from 'three';
import { LUMINA_FRAGMENT_SHADER } from './threeui/emerald.ts';
import { CORE_UPLINK_FRAGMENT_SHADER } from './threeui/matrix.ts';
import { VELOX_FRAGMENT_SHADER } from './threeui/liquid.ts';
import { RIBBON_FIELD_FRAGMENT_SHADER } from './threeui/ribbon.ts';
import { STREAM_CONVERGENCE_FRAGMENT_SHADER } from './threeui/stream.ts';
import { BELL_FIELD_FRAGMENT_SHADER } from './threeui/bell.ts';

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fields = {
  emerald: { fragment: LUMINA_FRAGMENT_SHADER, tint: [.38, .82, .62], settings: {u_wave_scale: .82, u_variation: 1.03, u_glow: 1.4, u_vignette: 1.1} },
  matrix: { fragment: CORE_UPLINK_FRAGMENT_SHADER, tint: [.53, .93, .63], settings: {uGridScale: 16, uMouseAmount: .055, uPulseSpeed: .36, uRadius: .94, uOpacity: .85} },
  liquid: { fragment: VELOX_FRAGMENT_SHADER, tint: [.95, .68, .27], settings: {u_morph: .53, u_noise_scale: .86, u_mouse_amount: .12, u_metal: .9, u_camera: 6.5} },
  ribbon: { fragment: RIBBON_FIELD_FRAGMENT_SHADER, tint: [.56, .93, .69] },
  stream: { fragment: STREAM_CONVERGENCE_FRAGMENT_SHADER, tint: [.45, .82, .76], settings: {u_interactive_fidelity: .72} },
  bell: { fragment: BELL_FIELD_FRAGMENT_SHADER, tint: [.86, .7, .4] },
};

function makeMaterial({fragment, tint, settings = {}}) {
  const resolution = {value: new THREE.Vector2(1, 1)};
  const pointer = {value: new THREE.Vector2(.5, .5)};
  const pointerPixels = {value: new THREE.Vector2(.5, .5)};
  const time = {value: 0};
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader: `
      ${fragment.replace(/void main\s*\(\s*\)/, 'void renderField()')}
      uniform vec3 exhibitTint;
      void main() {
        renderField();
        vec4 original = gl_FragColor;
        float light = dot(original.rgb, vec3(.23, .66, .11));
        gl_FragColor = vec4(exhibitTint * clamp(light * 1.45, 0.0, 1.0), original.a);
      }
    `,
    uniforms: {
      exhibitTint: {value: new THREE.Vector3(...tint)},
      u_resolution: resolution, u_res: resolution, uResolution: resolution, resolution,
      u_mouse: pointerPixels, uMouse: pointer, pointer,
      time, u_time: time, uTime: time, u_strike: {value: 1},
      ...Object.fromEntries(Object.entries(settings).map(([key, value]) => [key, {value}])),
    },
    depthTest: false, depthWrite: false,
  });
}

export function initFields(motion) {
  const fieldsOnPage = [...document.querySelectorAll('[data-shader]')];
  const active = new Set();
  const state = new Map();
  let renderer;
  let mesh;
  let frame;
  let last = 0;
  let lost = false;
  let signalTime = -Infinity;

  function startRenderer() {
    const source = document.createElement('canvas');
    const context = source.getContext('webgl2', {antialias: false, alpha: true, powerPreference: 'low-power'});
    if (!context) return false;
    try { renderer = new THREE.WebGLRenderer({canvas: source, context, alpha: true}); }
    catch { return false; }
    renderer.setClearColor(0, 0);
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    mesh.frustumCulled = false;
    source.addEventListener('webglcontextlost', () => {
      lost = true;
      for (const {canvas} of state.values()) canvas.remove();
    }, {once: true});
    return true;
  }
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  function render(now) {
    frame = undefined;
    if (motion.matches || !active.size || lost) return;
    if (!renderer) {
      if (!startRenderer()) { lost = true; return; }
      scene.add(mesh);
    }
    if (now - last > 32) {
      last = now;
      for (const node of active) {
        const entry = state.get(node);
        if (!entry) continue;
        const {canvas, ctx, material, pointer} = entry;
        const w = node.clientWidth, h = node.clientHeight;
        if (w < 1 || h < 1) continue;
        const scale = Math.min(.57, 640 / w, 370 / h);
        const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        if (renderer.domElement.width !== width || renderer.domElement.height !== height) renderer.setSize(width, height, false);
        const uniforms = material.uniforms;
        uniforms.resolution.value.set(width, height);
        uniforms.time.value = now / 1000;
        uniforms.pointer.value.set(pointer.x, pointer.y);
        if (node.dataset.shader === 'liquid') uniforms.u_mouse.value.set(pointer.x - .5, pointer.y - .5);
        else uniforms.u_mouse.value.set(pointer.x * width, pointer.y * height);
        if (node.dataset.shader === 'bell') {
          const elapsed = now - signalTime;
          uniforms.u_strike.value = elapsed >= 0 && elapsed < 1260 ? (elapsed % 420) / 420 : 1;
        }
        mesh.material = material;
        renderer.render(scene, camera);
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(renderer.domElement, 0, 0);
      }
    }
    frame = requestAnimationFrame(render);
  }
  function schedule() {
    if (frame === undefined && active.size && !motion.matches && !lost) frame = requestAnimationFrame(render);
  }
  const visibility = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) { active.delete(target); continue; }
      if (!state.has(target)) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        state.set(target, {canvas, ctx, material: makeMaterial(fields[target.dataset.shader]), pointer: {x: .5, y: .5}});
        target.append(canvas);
      }
      active.add(target);
    }
    schedule();
  }, {threshold: .04});
  for (const field of fieldsOnPage) {
    visibility.observe(field);
    field.parentElement.addEventListener('pointermove', event => {
      const entry = state.get(field);
      if (!entry || event.pointerType !== 'mouse') return;
      const rect = field.getBoundingClientRect();
      entry.pointer.x = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1);
      entry.pointer.y = THREE.MathUtils.clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
    });
  }
  motion.addEventListener('change', () => {
    if (!motion.matches) schedule();
  });
  return {
    ring() { signalTime = performance.now() + 80; schedule(); },
    quiet() { signalTime = -Infinity; },
  };
}
