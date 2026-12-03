import * as THREE from 'three';

const plates = {
  home: ['FIELD RECORD', 'The high stair', 'NEAP TIDE'],
  origins: ['EASTERN TALREN', 'The spring at Tev', 'SHORE SURVEY'],
  stone: ['BASALT WORKS', 'The third step', 'TIDE MARK'],
  bronze: ['LANDING REGISTER', 'The bronze hoist', 'CARGO'],
  culture: ['MARKET RECORD', 'One measure', 'THREE SHORES'],
  storm: ['MEMORIAL RECORD', 'The empty step', 'KEEP CLEAR'],
  science: ['WITNESS REGISTER', 'The open archive', 'VE · LU · TA'],
  threshold: ['GAUGE STATION', 'The eastern line', 'HIGH WATER'],
  machine: ['YARD REGISTER', 'The repair hall', 'RAIL & STEAM'],
  war: ['OUTER ROADS', 'The relief crossing', 'HARBOR RECORD'],
  electric: ['GRID STATION', 'The open grid', 'LOCAL ALARM'],
  network: ['RELAY STATION', 'The right to a signal', 'OPEN CHANNEL'],
  today: ['COASTAL SURVEY', 'The living spillway', 'YEAR 824'],
};
const plants = ['olive', 'reed', 'reed', 'olive', 'gold', 'bare', 'olive', 'reed', 'bare', 'bare', 'olive', 'reed', 'gold'];
const colors = {
  olive: ['#365452', '#678275', '#8c9b78'],
  reed: ['#435b56', '#738477', '#a0a98b'],
  gold: ['#4f5140', '#869173', '#c6a96a'],
  bare: ['#343d3a', '#6f7461', '#8a8c71'],
};
const plane = new THREE.PlaneGeometry(1, 1);
const leafShape = new THREE.SphereGeometry(1, 5, 3);
const rope = new THREE.LineBasicMaterial({color:'#687167', transparent:true, opacity:.82});
const rigging = new THREE.LineBasicMaterial({color:'#9aaea7', transparent:true, opacity:.7});
const bulb = new THREE.MeshBasicMaterial({color:'#e8c88b'});
const bulbGeometry = new THREE.SphereGeometry(.13, 7, 5);

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function branchTexture(kind, seed) {
  const [bark, green, highlight] = colors[kind];
  const next = rng(seed);
  return canvasTexture(768, 512, ctx => {
    ctx.lineCap = 'round';
    function twig(x, y, length, angle, width, depth) {
      const endX = x + Math.cos(angle) * length;
      const endY = y + Math.sin(angle) * length;
      const bend = (next() - .5) * length * .52;
      const middleX = (x + endX) * .5;
      const middleY = (y + endY) * .5 + bend;
      const dx = Math.sin(angle) * width * .5;
      const dy = -Math.cos(angle) * width * .5;
      const skin = ctx.createLinearGradient(middleX - dx, middleY - dy, middleX + dx, middleY + dy);
      skin.addColorStop(0, '#182926');
      skin.addColorStop(.48, bark);
      skin.addColorStop(1, kind === 'bare' ? '#6b6e54' : '#6e8064');
      ctx.beginPath();
      ctx.moveTo(x + dx, y + dy);
      ctx.quadraticCurveTo(middleX + dx * .67, middleY + dy * .67, endX, endY);
      ctx.quadraticCurveTo(middleX - dx * .67, middleY - dy * .67, x - dx, y - dy);
      ctx.closePath();
      ctx.fillStyle = skin;
      ctx.fill();
      if (width > 6) {
        ctx.save();
        ctx.clip();
        for (let i = 0; i < 8; i++) {
          const spread = (next() - .5) * 2;
          const reach = .25 + next() * .7;
          ctx.strokeStyle = i % 2 ? '#abb99830' : '#1425208c';
          ctx.lineWidth = .4 + next();
          ctx.beginPath();
          ctx.moveTo(x + dx * spread, y + dy * spread);
          ctx.quadraticCurveTo(middleX + dx * spread * .32, middleY + dy * spread * .42,
            x + (endX - x) * reach, y + (endY - y) * reach + 2 * reach * (1 - reach) * bend);
          ctx.stroke();
        }
        ctx.restore();
      }
      if (depth) {
        for (let i = 1; i <= 3; i++) {
          const along = i / 3.3;
          twig(x + along * (endX - x), y + along * (endY - y) + 2 * along * (1 - along) * bend,
            length * (.35 + next() * .23), angle + (i % 2 ? -1 : 1) * (.3 + next() * .65), width * .43, depth - 1);
        }
      }
      if (depth < 2 && kind !== 'bare') {
        for (let i = 0; i < 6; i++) {
          const at = .47 + i * .10;
          const direction = angle + (i % 2 ? -.66 : .93) + (next() - .5) * .48;
          const leafLength = (kind === 'reed' ? 48 : 36) * (.37 + next() * .65);
          ctx.save();
          ctx.translate(x + at * (endX - x), y + at * (endY - y) + 2 * at * (1 - at) * bend);
          ctx.rotate(direction);
          const gradient = ctx.createLinearGradient(0, -12, 0, 10);
          gradient.addColorStop(0, highlight);
          gradient.addColorStop(.48, green);
          gradient.addColorStop(1, bark);
          const width = leafLength * (kind === 'reed' ? .14 : .32);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(leafLength * .43, -width, leafLength, -2);
          ctx.quadraticCurveTo(leafLength * .51, width * .74, 0, 0);
          ctx.fillStyle = gradient;
          ctx.fill();
          ctx.restore();
        }
      }
    }
    twig(-47, 133 + next() * 76, 640, -.09 + next() * .26, 26, 3);
    twig(-31, 152, 558, .47, 15, 3);
    twig(-28, 160, 361, -.53, 11, 2);
  });
}

function recordTexture(id) {
  const [line, title, footer] = plates[id];
  return canvasTexture(512, 316, ctx => {
    const tone = ctx.createLinearGradient(0, 0, 512, 316);
    tone.addColorStop(0, '#294345');
    tone.addColorStop(1, '#102326');
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, 512, 316);
    ctx.strokeStyle = '#8c9d84';
    ctx.lineWidth = 2;
    ctx.strokeRect(13, 13, 486, 290);
    ctx.strokeStyle = '#8c9d8477';
    ctx.strokeRect(23, 23, 466, 270);
    ctx.font = '18px monospace';
    ctx.fillStyle = '#d8c29a';
    ctx.fillText(line, 42, 68);
    ctx.font = '39px Georgia';
    ctx.fillStyle = '#f5e5c6';
    ctx.fillText(title, 42, 133, 428);
    ctx.strokeStyle = '#bba672';
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      ctx.moveTo(42, 170 + i * 10);
      ctx.bezierCurveTo(205, 145 + i * 25, 282, 235 - i * 18, 468, 177 + i * 17);
    }
    ctx.stroke();
    ctx.font = '16px monospace';
    ctx.fillText(footer, 42, 262);
  });
}

function art(map, width, height) {
  const mesh = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
    map, transparent: true, alphaTest: .09, side: THREE.DoubleSide, depthWrite: false,
  }));
  mesh.scale.set(width, height, 1);
  return mesh;
}

function dressCrossing(group, regime) {
  const flags = regime === 'culture' || regime === 'today';
  const wires = ['machine', 'electric', 'network'].includes(regime);
  if (!flags && !wires) return [];
  const cloth = new THREE.PlaneGeometry(.63, .98);
  const fabric = ['#a58559','#596f68','#885f4d'].map(color => new THREE.MeshStandardMaterial({
    color, roughness:.92, side:THREE.DoubleSide,
  }));
  const ribbons = [];
  for (const side of [-1, 1]) {
    const span = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(side * 13.4, 11, 13.6),
      new THREE.Vector3(side * 9.4, 8.3, 14.2),
      new THREE.Vector3(side * 4.3, 9.8, 15),
    );
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(span.getPoints(20)), flags ? rope : rigging));
    for (let i = 0; i < 4; i++) {
      const detail = new THREE.Mesh(flags ? cloth : bulbGeometry, flags ? fabric[i % fabric.length] : bulb);
      detail.position.copy(span.getPoint(.17 + i * .2));
      detail.position.y -= flags ? .46 : .14;
      group.add(detail);
      if (flags) ribbons.push(detail);
    }
  }
  return ribbons;
}

export function createJourneyLayers(gates, stages) {
  const branchMaps = new Map(Object.keys(colors).map((kind, i) => [kind, branchTexture(kind, 88 + i * 143)]));
  const foot = new THREE.CylinderGeometry(.13, .23, 2.8, 6);
  const ferrule = new THREE.MeshStandardMaterial({color: '#6c5e42', metalness: .55, roughness: .47});
  const districts = gates.map(({group}, index) => {
    const seed = rng(919 + index * 521);
    const stage = stages[index].node.id;
    const kind = plants[index];
    const mirror = index % 2 === 0 ? 1 : -1;
    const hangs = [-1, 1, mirror].map((side, row) => {
      const width = row === 2 ? 13 : 9.4;
      const branch = art(branchMaps.get(row === 2 ? ['bare', 'olive', 'gold'][index % 3] : kind), side * width, width * .66);
      branch.position.set(side * (row === 2 ? 8.2 : 9.7), row === 2 ? 8.4 : 5.2 + row * 1.5, [15.5, 10.4, 3.8][row]);
      branch.rotation.set((seed() - .5) * .22, side * -.18, side * [-.18, .20, -.36][row]);
      branch.material.opacity = row === 2 ? .86 : .96;
      group.add(branch);
      return {branch, side, angle: branch.rotation.z};
    });
    const label = art(recordTexture(stage), 5.8, 3.58);
    label.material.side = THREE.FrontSide;
    label.position.set(mirror * 6.3, 3.05 + (index % 3) * .36, 9.1);
    label.rotation.set(.04, mirror * -.29, mirror * .08);
    const post = new THREE.Mesh(foot, ferrule);
    post.position.set(label.position.x, .27, label.position.z - .13);
    group.add(post, label);

    const rain = stage === 'storm';
    const sparks = stage === 'bronze' || stage === 'machine';
    const count = rain ? 64 : kind === 'bare' ? 25 : 38;
    const material = new THREE.MeshBasicMaterial({
      color: rain ? '#abc3c8' : sparks ? '#f4a25c' : kind === 'bare' ? '#b9ba9f' : colors[kind][2],
      transparent: true, opacity: .83, depthWrite: false,
    });
    const flecks = new THREE.InstancedMesh(leafShape, material, count);
    flecks.frustumCulled = false;
    group.add(flecks);
    const seeds = Array.from({length:count}, () => [seed(),seed(),seed(),seed()]);
    return {gate:gates[index], hangs, label, flecks, seeds, rain, sparks, ribbons:dressCrossing(group, stage)};
  });
  const sample = new THREE.Object3D();
  return (travel, eye) => {
    for (const [index, district] of districts.entries()) {
      if (!district.gate.near) continue;
      const {hangs, label, flecks, seeds, rain, sparks, ribbons} = district;
      const local = travel - index;
      const distance = eye.distanceTo(district.gate.group.position);
      for (const [i, {branch, angle, side}] of hangs.entries()) {
        branch.rotation.z = angle + Math.sin(local * 2.9 + i * 1.5) * side * .11;
      }
      for (const [i, ribbon] of ribbons.entries()) {
        ribbon.rotation.x = Math.sin(local * 4.7 + i * .82) * .42;
        ribbon.rotation.z = Math.cos(local * 3.1 + i) * .15;
      }
      label.material.opacity = THREE.MathUtils.smoothstep(distance, 6, 15);
      for (const [i, [a,b,c,d]] of seeds.entries()) {
        sample.position.set((a - .5) * 18 + Math.sin(local * 1.9 + c * 9) * (1.2 + d),
          1.4 + b * 9 + Math.sin(d * 6 + local * 4) * .57 - local * (rain ? 5.3 : sparks ? -2.6 : 1.4),
          2 + c * 21);
        if (rain) {
          sample.rotation.set(0, 0, .27);
          sample.scale.set(.008, .18 + b * .26, .008);
        } else {
          sample.rotation.set(a * 5 + local * 3, b * 8 + local * 2, d * 4 + local * 4.5);
          sample.scale.set(.035 + a * (sparks ? .026 : .09), .012 + b * .022, .02 + c * .046);
        }
        sample.updateMatrix();
        flecks.setMatrixAt(i, sample.matrix);
      }
      flecks.instanceMatrix.needsUpdate = true;
    }
  };
}
