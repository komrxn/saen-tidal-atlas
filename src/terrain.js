import * as THREE from 'three';

const radius = 8.72;
const start = 1.53;
const end = 5.93;
const steps = 104;
const lowWater = -.28;
const waterScale = .16;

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

export function mountCalderaShot(canvas) {
  const context = canvas.getContext('webgl2', {antialias: true, alpha: true});
  if (!context) return null;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({canvas, context, alpha: true, antialias: true}); }
  catch { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
  const land = new THREE.Group();
  scene.add(land, new THREE.HemisphereLight('#d7fff0', '#88775c', 2.12));
  const key = new THREE.DirectionalLight('#eaffea', 2.1);
  key.position.set(3, 7, 5);
  scene.add(key);
  const side = new THREE.DirectionalLight('#8bdbc5', 1.2);
  side.position.set(1, 4, -6);
  scene.add(side);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius * .96, .66, 112),
    new THREE.MeshStandardMaterial({color: '#29453c', roughness: .88}),
  );
  base.position.y = -1.42;
  base.scale.z = .79;
  land.add(base, makeRim());
  makeArchitecture(land);
  const water = makeWater();
  land.add(water);
  let previousWidth = 0;
  let previousHeight = 0;
  let lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; }, {once: true});

  return (frame, level) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (lost || !width || !height) return;
    if (width !== previousWidth || height !== previousHeight) {
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      previousWidth = width;
      previousHeight = height;
    }
    const turn = .16 + frame * .65;
    const distance = Math.max(21, 24 / Math.max(camera.aspect, .75)) + (1 - frame) * 4;
    camera.position.set(distance * Math.sin(turn), distance * (.51 + frame * .27), distance * Math.cos(turn));
    camera.lookAt(0, .14, 0);
    water.position.y = lowWater + level * waterScale;
    water.material.uniforms.closed.value = level >= 3 ? 1 : 0;
    water.material.uniforms.time.value = frame * 8;
    renderer.render(scene, camera);
  };
}
