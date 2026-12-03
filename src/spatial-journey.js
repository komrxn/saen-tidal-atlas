import * as THREE from 'three';
import {createJourneyLayers} from './journey-layers.js';

const scale = 34;
const horizon = 0x0a171b;
// The shoreline bends around the caldera, climbs to the freight works, then drops back to the water.
const shoreline = [
  [0,5.8], [-12,1.0], [7,1.7], [12,7.0], [-9,5.4], [-16,-.1], [3,-.4],
  [13,5.5], [5,10.2], [-13,6.4], [-3,1.2], [12,3.4], [1,9.1], [-10,11.7],
];
const tracking = [
  [1.4,.2], [-2.1,-.8], [2.7,.9], [-2.4,1.4], [2.6,-1.1], [-2.8,-.9], [2.1,1.3],
  [-2.6,1.9], [2.7,.8], [-2.8,-1.3], [2.4,-.4], [-2.2,.9], [1.9,1.45],
];
const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = value => Math.min(1, Math.max(0, value));
function ease(from, to, value) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

function seedRandom(start) {
  let seed = start;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function stoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const rng = seedRandom(1218);
  ctx.fillStyle = '#657273';
  ctx.fillRect(0, 0, 256, 256);
  for (const size of [46, 21, 8, 3]) {
    for (let i = 0; i < 700 * Math.sqrt(8 / size); i++) {
      const x = rng() * 256, y = rng() * 256;
      ctx.fillStyle = rng() > .44 ? `rgba(185,196,192,${rng() * .18})` : `rgba(11,21,24,${rng() * .23})`;
      ctx.beginPath();
      ctx.ellipse(x, y, size * (.12 + rng()), size * (.1 + rng() * .51), -.61, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 27; i++) {
    const y = rng() * 256;
    ctx.strokeStyle = `rgba(22,31,33,${.12 + rng() * .28})`;
    ctx.lineWidth = 1 + rng() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(72,y + rng() * 10);
    ctx.lineTo(147,y + rng() * 7);
    ctx.lineTo(256,y);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function lampTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext('2d');
  const falloff = ctx.createRadialGradient(48,48,0,48,48,48);
  falloff.addColorStop(0, 'rgba(255,226,165,1)');
  falloff.addColorStop(.12, 'rgba(255,197,104,.71)');
  falloff.addColorStop(.37, 'rgba(247,147,62,.25)');
  falloff.addColorStop(1, 'rgba(218,111,54,0)');
  ctx.fillStyle = falloff;
  ctx.fillRect(0,0,96,96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function archWindow(radius, rise, shoulder, bottom) {
  const shape = new THREE.Shape();
  shape.moveTo(-radius, bottom);
  shape.lineTo(radius,bottom);
  shape.lineTo(radius,shoulder);
  shape.absellipse(0, shoulder, radius, rise, 0, Math.PI, false);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 30);
}

function archBlock(radius, rise, shoulder, start, end) {
  const shape = new THREE.Shape();
  const xs = (a, rim) => Math.cos(a)*(radius + rim);
  const ys = (a, rim) => shoulder + Math.sin(a)*(rise + rim);
  shape.moveTo(xs(start,0), ys(start,0));
  for (let i = 1; i <= 4; i++) {
    const a = THREE.MathUtils.lerp(start,end,i/4);
    shape.lineTo(xs(a,0), ys(a,0));
  }
  for (let i = 4; i >= 0; i--) {
    const a = THREE.MathUtils.lerp(start,end,i/4);
    shape.lineTo(xs(a,1.17),ys(a,1.17));
  }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {depth:1.64, bevelEnabled:true, bevelSize:.025, bevelThickness:.045, bevelSegments:1});
}

function surfaceBetween(route, span, offset, pieces) {
  const vertices = [], uv = [], indices = [];
  const across = vector(0,0,0);
  for (let i = 0; i <= pieces; i++) {
    const t = i / pieces;
    const center = route.getPoint(t);
    const forward = route.getTangent(t);
    across.set(-forward.z, 0, forward.x).normalize().multiplyScalar(span);
    for (const sign of [-1,1]) vertices.push(center.x + across.x*sign,center.y+offset,center.z+across.z*sign);
    uv.push(0,i*.52,1,i*.52);
    if (i < pieces) {
      const a = i * 2;
      indices.push(a,a+1,a+2,a+1,a+3,a+2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  return geometry;
}

function createWater() {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms:{time:{value:0}, night:{value:new THREE.Color(horizon)}, tint:{value:new THREE.Color(0xffffff)}},
    vertexShader:`
      varying vec3 place;
      varying float distanceFromEye;
      void main() {
        place = position;
        vec4 at = modelViewMatrix * vec4(position,1.0);
        distanceFromEye = -at.z;
        gl_Position = projectionMatrix * at;
      }
    `,
    fragmentShader:`
      uniform float time;
      uniform vec3 night;
      uniform vec3 tint;
      varying vec3 place;
      varying float distanceFromEye;
      void main() {
        vec2 u = place.xz;
        float wave = sin(u.y * 2.5 + u.x * .62 + time*.92 + sin(u.x*.46)*1.2);
        float ripple = sin(u.y*.9 - u.x*.28 + time*.51 + sin(u.y*.29)*1.53);
        float edge = pow(max(0.0, .5 + .5*wave*ripple), 7.0);
        float center = sin(u.y*.087 + 1.4) * 4.0;
        float reflection = exp(-abs(abs(u.x-center)-12.)*.44);
        vec3 color = vec3(.013,.039,.049) + edge*vec3(.011,.075,.083);
        color += reflection*edge*vec3(.19,.073,.028);
        float fog = 1.0-exp(-pow(max(0.,distanceFromEye)*.036,2.0));
        gl_FragColor = vec4(mix(color*tint,night,fog),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}

function normalizeWindow(texture, image, imageRatio) {
  const ratio = image.naturalWidth / image.naturalHeight;
  if (ratio > imageRatio) {
    texture.repeat.set(imageRatio / ratio,1);
    texture.offset.x = (1-texture.repeat.x)*.5;
  } else {
    texture.repeat.set(1, ratio / imageRatio);
    texture.offset.y = (1-texture.repeat.y)*.52;
  }
}

function setWindow(gate, plane, image, invalidate) {
  if (plane.userData.texture || plane.userData.pending || !gate.near) return;
  function finish() {
    plane.userData.pending=false;
    if (!gate.near || !image.naturalWidth) return;
    const texture = new THREE.Texture(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    normalizeWindow(texture,image,gate.imageRatio);
    texture.needsUpdate = true;
    plane.userData.texture=texture;
    plane.material.map=texture;
    plane.material.color.set('#ffffff');
    plane.material.needsUpdate=true;
    invalidate();
  }
  if (image.complete && image.naturalWidth) finish();
  else {
    plane.userData.pending = true;
    image.loading = 'eager';
    image.addEventListener('load', finish, {once:true});
    image.addEventListener('error', () => {plane.userData.pending = false;}, {once:true});
  }
}

function placeSpots(gate, texture) {
  const material = new THREE.SpriteMaterial({map:texture, color:'#ffe2a0', transparent:true, depthWrite:false,
    blending:THREE.AdditiveBlending, opacity:.83, fog:true});
  const metal = new THREE.MeshStandardMaterial({color:'#39352d', metalness:.45, roughness:.55});
  const flame = new THREE.MeshBasicMaterial({color:'#ffb45e', fog:true});
  for (const side of [-1,1]) {
    const x = side * (gate.radius + .62);
    const bracket = new THREE.Mesh(new THREE.CylinderGeometry(.15,.28,.44,7),metal);
    bracket.position.set(x,3.3,2.1);
    const light = new THREE.Mesh(new THREE.BoxGeometry(.18,.29,.18),flame);
    light.position.set(x,3.6,2.13);
    const glow = new THREE.Sprite(material);
    glow.position.set(x,3.69,2.33);
    glow.scale.set(5.2,5.2,1);
    gate.group.add(bracket,light,glow);
  }
}

function makeGate(scene, route, stages, index, materials, geometry, sprite) {
  const group = new THREE.Group();
  const progress = (index + .65) / stages.length;
  const point = route.getPoint(progress);
  const direction = route.getTangent(progress);
  group.position.set(point.x, point.y - 4.44, point.z);
  group.rotation.y = Math.atan2(-direction.x,-direction.z);
  scene.add(group);
  const rng = seedRandom(404+index*79);
  const {radius,rise,shoulder,window,arch}=geometry;

  for (const [n, slice] of arch.entries()) {
    const block = new THREE.Mesh(slice, materials[n % materials.length]);
    block.position.z = .15;
    group.add(block);
  }
  for (const side of [-1,1]) {
    for (let i = 0; i < 7; i++) {
      const breadth = 1.8 + rng()*.8;
      const block = new THREE.Mesh(geometry.block,materials[i%materials.length]);
      block.scale.set(breadth, 1.35 + rng()*.18, 2.4 + rng()*.9);
      block.position.set(side*(radius+breadth*.46 + rng()*.16),.73+i*1.35,1.1-rng()*.25);
      block.rotation.z=(rng()-.5)*.019;
      group.add(block);
    }
    const embankment=new THREE.Mesh(geometry.rock,materials[0]);
    embankment.position.set(side*(radius+5),3.3,-1.5);
    embankment.scale.set(5.6,8.6,5.6);
    embankment.rotation.set(rng()*.4,rng()*2,rng()*.42);
    group.add(embankment);
    for (let j=0;j<3;j++) {
      const rock=new THREE.Mesh(geometry.rock,materials[j%materials.length]);
      const x=side*(7.3+rng()*3.1+j*1.4);
      rock.position.set(x,-.85+rng()*.8,7+j*2.9+rng()*5.6);
      rock.scale.set(1.2+rng()*2,1.2+rng()*2.4,1.2+rng()*2);
      rock.rotation.set(rng()*2,rng()*3,rng()*2);
      group.add(rock);
    }
  }

  const picture = new THREE.Mesh(window,new THREE.MeshBasicMaterial({color:'#183439', transparent:true, depthWrite:false, opacity:.001, side:THREE.FrontSide, fog:true}));
  picture.position.z=-.05;
  const source = [stages[index].plate.querySelector('img')];
  let overlay;
  if (stages[index].secondary) {
    overlay=new THREE.Mesh(window,new THREE.MeshBasicMaterial({color:'#ffffff', transparent:true, depthWrite:false, opacity:0, side:THREE.FrontSide, fog:true}));
    overlay.position.z=.011;
    source.push(stages[index].secondary.querySelector('img'));
    group.add(overlay);
  }
  group.add(picture);
  const gate={group, radius, planes:overlay?[picture,overlay]:[picture], images:source,imageRatio:radius*2/(rise+shoulder-.12),near:false};
  placeSpots(gate,sprite);
  return gate;
}

function makeDebris(scene, route) {
  const rng = seedRandom(1301);
  const vertices = [];
  for (let i = 0; i < 700; i++) {
    const point = route.getPoint(rng());
    vertices.push(point.x + (rng()-.5)*35, point.y+(rng()-.5)*22, point.z+(rng()-.5)*10);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  const material=new THREE.PointsMaterial({color:'#a3c2b7',size:.085,transparent:true,opacity:.4,depthWrite:false,fog:true});
  const mote = new THREE.Points(geometry,material);
  scene.add(mote);
  return mote;
}

export function createSpatialJourney(canvas, stages, invalidate, onLoss) {
  let renderer;
  try {
    const gl = canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
    if (!gl) return null;
    renderer = new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true});
  } catch { return null; }
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(horizon);
  scene.fog = new THREE.FogExp2(horizon,.029);
  const camera = new THREE.PerspectiveCamera(51,1,.12,162);
  const steps=stages.length;
  const points=shoreline.map(([x,y], index) => vector(x, y, 5 - index * scale));
  const route = new THREE.CatmullRomCurve3(points,false,'catmullrom',.49);
  const fill = new THREE.HemisphereLight('#c7dfdf','#2d3227',2.02);
  scene.add(fill);
  const sky = new THREE.DirectionalLight('#a0c8d0', 1.36);
  sky.position.set(-8, 15,3);
  const copper = new THREE.PointLight('#ffbe79',38,22,1.75);
  scene.add(sky,copper);

  const rockMap=stoneTexture();
  const hues=['#627d80','#788681','#4d646b','#516b69'];
  const stone = hues.map(color=>new THREE.MeshStandardMaterial({map:rockMap,color,roughness:.91,metalness:.08}));
  const walkMap=rockMap.clone();
  walkMap.needsUpdate=true;
  walkMap.repeat.x=3.7;
  const walkway = new THREE.Mesh(surfaceBetween(route,6.1,-4.41,steps*12),
    new THREE.MeshStandardMaterial({map:walkMap,color:'#556f74',roughness:.95,side:THREE.DoubleSide}));
  const water=new THREE.Mesh(surfaceBetween(route,54,-5.4,steps*8),createWater());
  scene.add(walkway,water);
  const geometry={radius:13.25,rise:5.6,shoulder:8.8,block:new THREE.BoxGeometry(1,1,1),rock:new THREE.IcosahedronGeometry(1,1)};
  geometry.window=archWindow(geometry.radius, geometry.rise, geometry.shoulder,.12);
  const pos=geometry.window.getAttribute('position');
  const windowUV=[];
  for (let i=0;i<pos.count;i++) windowUV.push((pos.getX(i)+geometry.radius)/(geometry.radius*2), (pos.getY(i)-.12)/(geometry.shoulder+geometry.rise-.12));
  geometry.window.setAttribute('uv',new THREE.Float32BufferAttribute(windowUV,2));
  geometry.arch=Array.from({length:17},(_,index)=>archBlock(geometry.radius,geometry.rise,geometry.shoulder,index/17*Math.PI+.004,(index+1)/17*Math.PI-.004));
  const sprite=lampTexture();
  const gates=stages.map((_,index)=>makeGate(scene,route,stages,index,stone,geometry,sprite));
  const updateLayers = createJourneyLayers(gates, stages);
  const motes=makeDebris(scene,route);
  const point=vector(0,0,0), aim=vector(0,0,0);
  const tint = new THREE.Color();
  const white = new THREE.Color(0xffffff);
  const glaze = new THREE.Color();
  function blendColor(target, from, to, amount) {
    target.set(from).lerp(tint.set(to), amount);
  }
  let previousWidth=0, previousHeight=0, unavailable=false;
  canvas.addEventListener('webglcontextlost',event=>{ event.preventDefault(); unavailable=true; onLoss(); },{once:true});

  return (position, viewportWidth, viewportHeight, palette) => {
    if (unavailable || viewportHeight < 1 || viewportWidth < 1) return;
    const shape = viewportWidth / viewportHeight;
    if (viewportWidth!==previousWidth || viewportHeight!==previousHeight) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, shape<.83?1.18:1.54));
      renderer.setSize(viewportWidth,viewportHeight,false);
      camera.aspect=shape;
      camera.fov=shape < .83 ? 62 : 49;
      camera.updateProjectionMatrix();
      previousWidth=viewportWidth;
      previousHeight=viewportHeight;
    }
    const progress=clamp(position/steps);
    const index=Math.min(steps-1,Math.floor(position));
    const phase=position-index;
    route.getPoint(progress,point);
    route.getPoint(Math.min(progress+.029,1),aim);
    const [truck, crane] = tracking[index];
    const bend = Math.sin(phase * Math.PI) ** 2;
    const width = shape < .83 ? .58 : 1;
    point.x += truck * bend * width;
    point.y += crane * bend;
    aim.x += (truck * .47 * Math.sin(phase * Math.PI * 2) + (position < .75 ? 1.1 * (1 - position / .75) : 0)) * width;
    aim.y += .83 + crane * .3 * bend;
    camera.position.copy(point);
    camera.lookAt(aim);
    camera.rotateZ(truck * bend * .013);
    canvas.dataset.camera = camera.position.toArray().map(value => value.toFixed(3)).join(',');
    const gateAhead = gates[Math.min(index + (position%1 > .68 ? 1 : 0),steps-1)];
    copper.position.set(point.x-3,point.y+1.4,Math.min(point.z-7,gateAhead.group.position.z+6));
    const {from, to, amount} = palette;
    blendColor(scene.background, from.horizon, to.horizon, amount);
    scene.fog.color.copy(scene.background);
    water.material.uniforms.night.value.copy(scene.background);
    blendColor(sky.color, from.light, to.light, amount);
    fill.color.copy(sky.color).lerp(white, .35);
    water.material.uniforms.tint.value.copy(white).lerp(sky.color, .41);
    glaze.copy(white).lerp(sky.color, .23);
    blendColor(copper.color, from.lamp, to.lamp, amount);
    water.material.uniforms.time.value=position*1.72;
    motes.position.x=Math.sin(position*.6)*1.6;
    motes.position.y=Math.sin(position*.6)*.57;
    for(let i=0;i<gates.length;i++){
      const gate=gates[i];
      const distance=point.z-gate.group.position.z;
      const near=distance>-16 && distance<119;
      gate.group.visible=near;
      if (!near) {
        if (gate.near) for (const plane of gate.planes) {
          plane.userData.texture?.dispose();
          plane.userData.texture=undefined;
          plane.material.map=null;
          plane.material.needsUpdate=true;
          plane.material.color.set('#183439');
        }
        gate.near=false;
        continue;
      }
      gate.near=true;
      const open=ease(.78,8.9,distance);
      const local=position-i;
      for (const [n,plane] of gate.planes.entries()) {
        setWindow(gate,plane,gate.images[n],invalidate);
        if (plane.material.map) plane.material.color.copy(glaze);
        const blend = n ? ease(.3,.63,local) : 1;
        plane.visible=distance>.7 && open*blend>.009;
        plane.material.opacity=open*blend;
      }
    }
    updateLayers(position, point);
    renderer.render(scene,camera);
  };
}
