import * as THREE from 'three';

const radius = 8.72;
const start = 1.53;
const end = 5.93;
const steps = 104;
const lowWater = -.28;
const waterScale = .16;
const initialView = { turn: .64, lift: .62 };

function ridge(theta) {
  return .39 * Math.sin(theta * 4.1) + .25 * Math.cos(theta * 9.2) + .18 * Math.sin(theta * 17);
}

function point(r, theta, y) {
  return new THREE.Vector3(r * Math.cos(theta), y, .79 * r * Math.sin(theta));
}

function makeRim() {
  const colors = ['#36524a','#425b51','#677967','#50665b','#364941','#738475','#435a4d','#798879','#4e6758','#334840','#5f7468','#42594c','#293e38','#283b34'];
  const bands = [
    [4.05,-.91],[4.43,-.66],[4.56,.19],[4.91,.21],
    [5.02,.52],[5.48,.55],[5.62,.86],[6.1,.91],
    [6.28,1.23],[6.89,1.35],[7.04,1.68],[7.49,2.61],
    [8.19,2.51],[8.47,1.31],[8.61,-1.28],
  ];
  const vertices = [];
  const vertexColors = [];
  const rows = bands.map(([r, y], band) => Array.from({length: steps + 1}, (_, i) => {
    const theta = start + (end - start) * i / steps;
    const edge = Math.min(1, .36 + Math.sin(i / steps * Math.PI) * 3.2);
    const jagged = band > 10 ? ridge(theta) * (band === 11 ? 1.65 : 1.23) : ridge(theta) * .045;
    const swell = band > 10 ? .13 * Math.sin(theta * 20) : .035 * Math.sin(theta * 14);
    return point(r + swell, theta, (y + jagged) * edge);
  }));
  function triangle(a, b, c, color) {
    for (const v of [a, b, c]) {
      vertices.push(v.x, v.y, v.z);
      vertexColors.push(color.r, color.g, color.b);
    }
  }
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < steps; i++) {
      const a = rows[j][i], b = rows[j + 1][i], c = rows[j][i + 1], d = rows[j + 1][i + 1];
      const color = new THREE.Color(colors[j]).multiplyScalar(.91 + .16 * (.5 + .5 * Math.sin(i * 61 + j * 67)));
      triangle(a, c, b, color);
      triangle(b, c, d, color.clone().multiplyScalar(.87 + .13 * Math.sin(i * 14 + j)));
    }
  }
  for (const i of [0, steps]) {
    for (let j = 0; j < rows.length - 1; j++) {
      const a = rows[j][i], b = rows[j + 1][i];
      const underA = a.clone().setY(-1.29), underB = b.clone().setY(-1.29);
      const color = new THREE.Color(colors[j]).multiplyScalar(.78);
      triangle(a, b, underA, color);
      triangle(b, underB, underA, color);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(vertexColors, 3));
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({vertexColors: true, roughness: .91, side: THREE.DoubleSide}));
}

function makeWater() {
  const geometry = new THREE.CircleGeometry(radius * .985, 112);
  geometry.rotateX(-Math.PI / 2);
  geometry.scale(1, 1, .79);
  const material = new THREE.ShaderMaterial({
    uniforms: { time: {value: 0}, closed: {value: 0} },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 spot;
      varying vec3 eye;
      void main() {
        spot = position;
        vec4 positionWorld = modelMatrix * vec4(position, 1.0);
        eye = cameraPosition - positionWorld.xyz;
        gl_Position = projectionMatrix * viewMatrix * positionWorld;
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform float closed;
      varying vec3 spot;
      varying vec3 eye;
      void main() {
        vec2 p = spot.xz;
        float a = sin(4.0*p.x + 3.8*p.y + time*1.03 + .62*sin(p.y*5.6));
        float b = sin(-5.3*p.x + 6.0*p.y - time*.84 + .54*sin(p.x*7.4));
        float wave = pow(max(0.0, .72*a + .28*b), 6.0);
        float fresnel = pow(1.0 - abs(normalize(eye).y), 2.0);
        vec3 water = mix(vec3(.095,.36,.30), vec3(.16,.52,.42), closed);
        vec3 color = water + wave*vec3(.10,.20,.16) + fresnel*vec3(.04,.11,.10);
        float contour = length(vec2(p.x, p.y/.79));
        float rim = smoothstep(8.38, 8.59, contour);
        gl_FragColor = vec4(mix(color, vec3(.34,.66,.54), rim*.4), .78 + fresnel*.13);
      }
    `,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 3;
  return mesh;
}

function makeArchitecture(group) {
  const pieces = [];
  const beige = ['#b1a580','#9e9c83','#807d62','#b6b49a','#908772'];
  const districts = [
    {theta: 4.43, size: 18, tone: '#e8d295'},
    {theta: 2.21, size: 12, tone: '#6ef0cc'},
    {theta: 3.13, size: 14, tone: '#f7ad80'},
  ];
  let randomIndex = 0;
  const random = () => {
    const value = Math.sin(++randomIndex * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  function block(r, theta, y, width, height, depth, color) {
    pieces.push({position: point(r, theta, y), width, height, depth, theta, color});
  }
  for (const {theta, size, tone} of districts) {
    for (let row = 0; row < 3; row++) {
      const r = 5.27 + row * .63;
      const base = [.55, .91, 1.32][row];
      for (let i = 0; i < size; i++) {
        if (random() < .14) continue;
        const angle = theta + (i - size / 2) * .033 + random() * .01;
        const height = .14 + random() * .31;
        const width = .12 + random() * .14;
        const depth = .11 + random() * .06;
        const color = beige[Math.floor(random() * beige.length)];
        block(r, angle, base + height / 2, width, height, depth, color);
        if (i % 3 === 0) block(r, angle, base + height + .023, width * .9, .045, depth * 1.1, color);
        if (i % 4 === 0) block(r - depth * .52, angle, base + height * .62, .029, .042, .018, '#ffdd9c');
      }
    }
    for (let dock = -1; dock <= 1; dock++) {
      const angle = theta + dock * .112;
      block(4.51, angle, .192, .108, .52, .095, '#6f7060');
      block(4.73, angle, .224, .15, .065, .69, '#9d8b6d');
      block(4.91, angle - .023, .4, .04, .45, .04, '#d7c4a1');
    }
    const base = point(6.36, theta, 1.58);
    const stem = new THREE.BufferGeometry().setFromPoints([base, base.clone().add(new THREE.Vector3(0, .81, 0))]);
    group.add(new THREE.Line(stem, new THREE.LineBasicMaterial({color: tone, transparent: true, opacity: .75})));
    const marker = new THREE.Mesh(new THREE.SphereGeometry(.084, 12, 10), new THREE.MeshBasicMaterial({color: tone}));
    marker.position.copy(base).y += .82;
    group.add(marker);
  }
  for (let i = 0; i < 72; i++) {
    const theta = 1.8 + i * .055;
    block(5.8, theta, .91, .32, .047, .16, '#a0a58b');
    if (i % 3 === 0) block(5.77, theta, .76, .085, .3, .14, '#6f7e70');
  }
  const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({roughness: .79}), pieces.length);
  const dummy = new THREE.Object3D();
  pieces.forEach(({position, theta, width, height, depth, color}, i) => {
    dummy.position.copy(position);
    dummy.rotation.y = Math.PI / 2 - theta;
    dummy.scale.set(width, height, depth);
    dummy.updateMatrix();
    buildings.setMatrixAt(i, dummy.matrix);
    buildings.setColorAt(i, new THREE.Color(color));
  });
  group.add(buildings);
}

function schematic(canvas, panel, reset) {
  canvas.hidden = false;
  panel.querySelector('#terrain').hidden = true;
  panel.querySelector('.model-hint').hidden = true;
  reset.hidden = true;
  panel.querySelector('.model-heading').lastChild.textContent = ' Schematic of Un Caldera';
  const ctx = canvas.getContext('2d');
  let tide = .7;
  const draw = () => {
    if (!ctx || !canvas.clientWidth) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    const shore = [[.08,.28],[.15,.28],[.18,.36],[.24,.36],[.27,.48],[.33,.48],[.35,.59],[.43,.59],[.46,.69],[.56,.69],[.6,.59],[.65,.59],[.67,.48],[.73,.48],[.76,.36],[.82,.36],[.85,.28],[.92,.28]];
    const level = (.67 - tide * .040) * h;
    const sea = ctx.createLinearGradient(0, level, 0, h * .73);
    sea.addColorStop(0, '#61cab0');
    sea.addColorStop(1, '#133e35');
    ctx.fillStyle = sea;
    ctx.fillRect(w * .08, level, w * .84, h * .1 + h * .67 - level);
    ctx.beginPath();
    shore.forEach(([x,y], i) => i ? ctx.lineTo(w * x, h * y) : ctx.moveTo(w * x, h * y));
    ctx.lineTo(w * .92, h * .78);
    ctx.lineTo(w * .08, h * .78);
    ctx.closePath();
    ctx.fillStyle = '#29433a';
    ctx.fill();
    ctx.strokeStyle = '#819e8e';
    ctx.stroke();
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(w * .3, h * .55);
    ctx.lineTo(w * .7, h * .55);
    ctx.strokeStyle = '#cafa9a';
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const resize = new ResizeObserver(draw);
  resize.observe(panel);
  draw();
  return { setWater(value) { tide = value; draw(); }, setDepth() {} };
}

export function createTerrain(canvas, panel, motion) {
  const reset = document.querySelector('#reset-view');
  const fallback = () => schematic(document.querySelector('#terrain-fallback'), panel, reset);
  const context = canvas.getContext('webgl2', {antialias: true, alpha: true});
  if (!context) return fallback();

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({canvas, context, alpha: true, antialias: true});
  } catch {
    return fallback();
  }
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 100);
  const land = new THREE.Group();
  scene.add(land, new THREE.HemisphereLight('#d7fff0', '#4d6157', 2.0));
  const key = new THREE.DirectionalLight('#e4ffeb', 2.25);
  key.position.set(3, 7, 5);
  scene.add(key);
  const side = new THREE.DirectionalLight('#91decf', 1.35);
  side.position.set(1, 4, -6);
  scene.add(side);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * .96, .66, 112), new THREE.MeshStandardMaterial({color: '#304b42', roughness: .88}));
  base.position.y = -1.42;
  base.scale.z = .79;
  land.add(base, makeRim());
  makeArchitecture(land);
  const water = makeWater();
  land.add(water);

  const target = {...initialView, water: lowWater + .7 * waterScale, depth: 0};
  const current = {...target};
  let paused = true;
  let frame;
  let time = 0;
  let previous = 0;
  let drag;
  let replacement;
  let value = .7;

  function render(now = 0) {
    const elapsed = previous ? Math.min(now - previous, 35) : 16;
    previous = now;
    const blend = motion.matches ? 1 : 1 - Math.pow(.87, elapsed / 16);
    for (const prop of Object.keys(target)) current[prop] += (target[prop] - current[prop]) * blend;
    const turn = current.turn + current.depth * .19;
    const camRadius = (camera.aspect < 1.4 ? Math.max(23.4, 27 / Math.max(camera.aspect, .75)) : 21.8) - current.depth * 3.1;
    camera.position.set(camRadius * Math.sin(turn), camRadius * current.lift, camRadius * Math.cos(turn));
    camera.lookAt(0, .19, 0);
    water.position.y = current.water;
    if (!motion.matches) time += elapsed / 1000;
    water.material.uniforms.time.value = time;
    water.material.uniforms.closed.value = current.water >= lowWater + 3 * waterScale - .0001 ? 1 : 0;
    renderer.render(scene, camera);
  }
  function tick(now) {
    frame = undefined;
    if (paused || replacement) return;
    render(now);
    if (!motion.matches) frame = requestAnimationFrame(tick);
  }
  function update() {
    if (!paused && !frame && !replacement) frame = requestAnimationFrame(tick);
  }
  const resize = new ResizeObserver(([entry]) => {
    const {width, height} = entry.contentRect;
    if (width < 1 || height < 1) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    update();
  });
  resize.observe(panel);
  const presence = new IntersectionObserver(([entry]) => {
    paused = !entry.isIntersecting;
    if (paused) previous = 0;
    else update();
  }, {rootMargin: '100px'});
  presence.observe(panel);
  motion.addEventListener('change', update);

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = {x: event.clientX, y: event.clientY, turn: target.turn, lift: target.lift};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    target.turn = drag.turn - (event.clientX - drag.x) * .009;
    target.lift = THREE.MathUtils.clamp(drag.lift + (event.clientY - drag.y) * .003, .27, 1.16);
    update();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = undefined; });
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') target.turn += .15;
    if (event.key === 'ArrowRight') target.turn -= .15;
    if (event.key === 'ArrowUp') target.lift = Math.min(1.16, target.lift + .09);
    if (event.key === 'ArrowDown') target.lift = Math.max(.27, target.lift - .09);
    update();
  });
  reset.addEventListener('click', () => { Object.assign(target, initialView); update(); });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    resize.disconnect();
    presence.disconnect();
    cancelAnimationFrame(frame);
    replacement = fallback();
    replacement.setWater(value);
  }, {once: true});
  return {
    setWater(level) {
      value = level;
      if (replacement) replacement.setWater(level);
      else { target.water = lowWater + (level + (Math.abs(level - 3) < .0001 ? .0001 : 0)) * waterScale; update(); }
    },
    setDepth(depth) { target.depth = depth; update(); },
  };
}
