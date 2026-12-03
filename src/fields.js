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

export function createFilmFields() {
  const state = new WeakMap();
  const scene = new THREE.Scene();
  const camera = new THREE.Camera();
  let renderer;
  let mesh;
  let unavailable = false;

  function prepare() {
    const source = document.createElement('canvas');
    const context = source.getContext('webgl2', {antialias: false, alpha: true, powerPreference: 'low-power'});
    if (!context) return false;
    try { renderer = new THREE.WebGLRenderer({canvas: source, context, alpha: true}); }
    catch { return false; }
    renderer.setClearColor(0, 0);
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    mesh.frustumCulled = false;
    scene.add(mesh);
    source.addEventListener('webglcontextlost', () => { unavailable = true; }, {once: true});
    return true;
  }

  return (node, frame) => {
    if (unavailable || !node.clientWidth || !node.clientHeight) return;
    if (!renderer && !prepare()) { unavailable = true; return; }
    if (!state.has(node)) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      if (!context) return;
      state.set(node, {canvas, context, material: makeMaterial(fields[node.dataset.field])});
      node.append(canvas);
    }
    const {canvas, context, material} = state.get(node);
    const w = node.clientWidth, h = node.clientHeight;
    const scale = Math.min(.54, 640 / w, 360 / h);
    const width = Math.max(1, Math.round(w * scale)), height = Math.max(1, Math.round(h * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (renderer.domElement.width !== width || renderer.domElement.height !== height) renderer.setSize(width, height, false);
    const uniforms = material.uniforms;
    uniforms.resolution.value.set(width, height);
    uniforms.time.value = frame * 7;
    uniforms.pointer.value.set(.32 + frame * .34, .5);
    if (node.dataset.field === 'liquid') uniforms.u_mouse.value.set(-.2 + frame * .4, .05);
    else uniforms.u_mouse.value.set(width * (.39 + frame * .22), height * .53);
    if (node.dataset.field === 'bell') uniforms.u_strike.value = frame;
    mesh.material = material;
    renderer.render(scene, camera);
    context.clearRect(0, 0, width, height);
    context.drawImage(renderer.domElement, 0, 0);
  };
}
