// The world: a small archipelago built like a paper architectural model, standing in a mirror sea.
// Every island is one chapter of the site. No external models or textures: everything is built here.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2;
const V3 = THREE.Vector3;
const H = 1.5; // height of an island's top surface above the water
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const DPR = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  renderer.setPixelRatio(DPR);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 2400);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0xffffff, 80, 420);

  /* ---------- theme plumbing: every colour and intensity that changes between day and night ---------- */
  const themers = [];
  let night = 0, nightTarget = 0;
  function themedColor(day, nightHex) {
    const c = new THREE.Color(day), d = new THREE.Color(day), n = new THREE.Color(nightHex);
    themers.push(t => c.copy(d).lerp(n, t));
    return c;
  }
  const themedValue = (fn) => themers.push(fn);

  /* ---------- materials ---------- */
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0, ...o });
  const M = {
    paper: std(0xf6f5f2),
    paper2: std(0xeceae6),
    paper3: std(0xe1e0dd),
    soft: std(0xc9ccd3),
    ink: std(0x1c1c21, { roughness: 0.55 }),
    gold: std(0xc9a55a, { roughness: 0.35, metalness: 0.9 }),
    steel: std(0xbfc3cb, { roughness: 0.3, metalness: 0.95 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: 0xf2f2f5, metalness: 1, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.1, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [120, 520], envMapIntensity: 1.5 }),
    gloss: new THREE.MeshPhysicalMaterial({ color: 0x15151a, metalness: 0.2, roughness: 0.25, clearcoat: 1 }),
    line: new THREE.MeshBasicMaterial({ color: 0x1c1c21 }),
    wire: new THREE.LineBasicMaterial({ color: 0x1c1c21 }),
    window: std(0x26262c, { roughness: 0.4, emissive: 0xffd6a0, emissiveIntensity: 0 }),
    lamp: std(0xfffbf0, { emissive: 0xfff0cc, emissiveIntensity: 0.6 })
  };
  M.line.color = themedColor(0x1c1c21, 0xe8eeff);
  M.wire.color = themedColor(0x1c1c21, 0xdfe7ff);
  themedValue(t => { M.window.emissiveIntensity = t * 2.2; M.lamp.emissiveIntensity = lerp(0.6, 2.4, t); });

  // windows for towers: a tiny generated texture that only lights up at night
  function windowTexture(seed) {
    const c = document.createElement('canvas'); c.width = 32; c.height = 128;
    const g = c.getContext('2d'), r = rng(seed);
    g.fillStyle = '#000'; g.fillRect(0, 0, 32, 128);
    for (let y = 4; y < 124; y += 6) for (let x = 3; x < 30; x += 6) { if (r() > 0.42) { g.fillStyle = r() > 0.5 ? '#ffe2b0' : '#cfe0ff'; g.fillRect(x, y, 3, 3.5); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t;
  }
  M.tower = std(0xd3d6dc, { roughness: 0.6, emissive: 0xffffff, emissiveMap: windowTexture(7), emissiveIntensity: 0 });
  themedValue(t => { M.tower.emissiveIntensity = t * 1.8; });

  /* ---------- small builders ---------- */
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
  }
  // box and cylinder sit ON y (their base is at y), which makes stacking readable
  const box = (p, w, h, d, mat, x = 0, y = 0, z = 0) => mesh(p, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
  const cyl = (p, rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 28) => mesh(p, new THREE.CylinderGeometry(rt, rb, h, seg), mat, x, y + h / 2, z);
  const cone = (p, r, h, mat, x = 0, y = 0, z = 0, seg = 28) => mesh(p, new THREE.ConeGeometry(r, h, seg), mat, x, y + h / 2, z);
  const ball = (p, r, mat, x = 0, y = 0, z = 0, seg = 32) => mesh(p, new THREE.SphereGeometry(r, seg, seg / 2), mat, x, y, z);
  const rbox = (p, w, h, d, r, mat, x = 0, y = 0, z = 0) => mesh(p, new RoundedBoxGeometry(w, h, d, 4, r), mat, x, y + h / 2, z);
  function tube(p, pts, r, mat, closed = false) {
    const curve = pts instanceof THREE.Curve ? pts : new THREE.CatmullRomCurve3(pts, closed);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, r, 8, closed), mat); m.castShadow = true; p.add(m); return m;
  }
  function ring(p, r, t, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, t, 8, 160), mat); m.position.set(x, y, z); p.add(m); return m;
  }

  function blobShape(r, seed, n = 10, jitter = 0.15) {
    const rnd = rng(seed), pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU, rr = r * (1 - jitter + rnd() * jitter * 2); pts.push(new V3(Math.cos(a) * rr, 0, Math.sin(a) * rr)); }
    const c = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    return new THREE.Shape(c.getPoints(90).map(p => new THREE.Vector2(p.x, p.z)));
  }
  // an island is a stack of contour layers, like a topographic model cut from card
  function island(parent, x, z, r, seed, layers = 3) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    islands.push({ g, r: r * (1 + (layers - 1) * 0.11) * 1.08 });
    const rnd = rng(seed * 31 + 5);
    const mats = [M.paper, M.paper2, M.paper3];
    for (let i = 0; i < layers; i++) {
      const top = H * (1 - i * 0.36), s = 1 + i * 0.11, depth = top + 1.4;
      const geo = new THREE.ExtrudeGeometry(blobShape(r * s, seed), { depth, bevelEnabled: false, curveSegments: 1 });
      geo.rotateX(-Math.PI / 2);
      const m = mesh(g, geo, mats[i] || M.paper3, i ? (rnd() - 0.5) * r * 0.08 : 0, top - depth, i ? (rnd() - 0.5) * r * 0.08 : 0);
      m.castShadow = i === 0;
    }
    return g;
  }
  function tree(p, x, z, s = 1, kind = 0) {
    const g = new THREE.Group(); g.position.set(x, H, z); p.add(g);
    cyl(g, 0.05 * s, 0.07 * s, 0.5 * s, M.ink, 0, 0, 0, 6);
    if (kind === 0) cone(g, 0.5 * s, 1.7 * s, M.ink, 0, 0.4 * s, 0, 7);
    else mesh(g, new THREE.IcosahedronGeometry(0.62 * s, 0), M.soft, 0, 1.0 * s, 0);
    return g;
  }
  function grove(p, seed, n, rMin, rMax, a0 = 0, a1 = TAU) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) { const a = lerp(a0, a1, r()), d = lerp(rMin, rMax, r()); tree(p, Math.cos(a) * d, Math.sin(a) * d, 0.7 + r() * 0.7, r() > 0.62 ? 1 : 0); }
  }
  function plinth(p, x, z, r = 1.5, h = 0.3) { cyl(p, r, r, h, M.paper, x, H, z, 40); return H + h; }

  const listeners = { station: [], frame: [], roll: [], lamp: [], mode: [] };
  const emit = (ev, v) => listeners[ev].forEach(f => f(v));
  const UPV = new V3(0, 1, 0);
  const anchors = [];   // points the interface hangs labels on
  const ticks = [];     // per-frame animations
  const proxies = [];   // invisible shapes that make the things in the world clickable
  const islands = [];   // for the boat: where the land is
  const wp = new V3();

  // anything can be given a push: it dips and springs back
  const springs = new Set();
  function bob(o, v = -2.6) { if (o.userData.by === undefined) o.userData.by = o.position.y; o.userData.bv = v; springs.add(o); }
  ticks.push((t, dt) => springs.forEach(o => {
    const y = o.position.y - o.userData.by; o.userData.bv += (-46 * y - 5.5 * o.userData.bv) * dt; o.position.y += o.userData.bv * dt;
    if (Math.abs(y) < 0.003 && Math.abs(o.userData.bv) < 0.02) { o.position.y = o.userData.by; springs.delete(o); }
  }));

  // rings on the water
  const ripples = [], ripGeo = new THREE.RingGeometry(0.955, 1, 80);
  function ripple(x, z, r0 = 0.5, r1 = 6, life = 1.5, delay = 0) {
    let r = ripples.find(q => q.u >= 1);
    if (!r) {
      if (ripples.length >= 40) return;
      const m = new THREE.Mesh(ripGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      m.material.color = M.line.color; m.rotation.x = -Math.PI / 2; m.position.y = 0.05; m.visible = false; scene.add(m);
      r = { m, u: 1 }; ripples.push(r);
    }
    r.u = -delay / life; r.r0 = r0; r.r1 = r1; r.life = life; r.m.position.x = x; r.m.position.z = z;
  }
  ticks.push((t, dt) => ripples.forEach(r => {
    if (r.u >= 1) return; r.u += dt / r.life;
    if (r.u >= 1 || r.u < 0) { r.m.visible = false; return; }
    const e = 1 - (1 - r.u) ** 2; r.m.visible = true; r.m.scale.setScalar(lerp(r.r0, r.r1, e)); r.m.material.opacity = (1 - r.u) * 0.42;
  }));
  function splash(o, rad = 12) { o.getWorldPosition(wp); for (let i = 0; i < 3; i++) ripple(wp.x, wp.z, rad, rad + 7 + i * 3, 1.8, i * 0.28); }

  // an anchor is a label position; unless it is only a tag it also gets a clickable volume and a reaction
  function anchor(parent, id, station, x, y, z, kind = 'spot', o = {}) {
    const obj = new THREE.Object3D(); obj.position.set(x, y, z); parent.add(obj);
    const a = { id, station, obj, kind, react: o.react || (() => { bob(parent); splash(parent, o.rad || 12); }) };
    anchors.push(a);
    if (kind !== 'tag') {
      const r = o.r || clamp((y - H) * 0.5, 1.4, 4.2);
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8)); m.position.set(x, o.cy ?? (kind === 'pick' ? y : H + (y - H) * 0.45), z); m.visible = false; m.userData.a = a;
      parent.add(m); proxies.push(m);
    }
    return a;
  }

  /* ---------- sky, sea, light ---------- */
  const skyU = {
    top: { value: themedColor(0xc6d3e8, 0x05060f) },
    horizon: { value: themedColor(0xf3f1ee, 0x171c38) },
    glow: { value: themedColor(0xf8ddd0, 0x3b2c5e) },
    glowDir: { value: new V3(-0.62, 0.06, -0.78).normalize() }
  };
  scene.fog.color = skyU.horizon.value;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 glow; uniform vec3 glowDir; varying vec3 vDir;
      void main(){ vec3 d = normalize(vDir); float h = max(d.y, 0.0);
        vec3 col = mix(horizon, top, pow(smoothstep(0.0, 0.62, h), 0.8));
        float g = pow(max(dot(d, glowDir), 0.0), 3.0) * (1.0 - smoothstep(0.0, 0.45, h));
        col = mix(col, glow, g * 0.85);
        gl_FragColor = vec4(col, 1.0); }`
  }));
  sky.renderOrder = -10; scene.add(sky);
  ticks.push(() => sky.position.copy(camera.position));

  // stars, only at night
  {
    const r = rng(99), n = 1400, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = r() * TAU, y = 0.04 + r() * 0.96, k = Math.sqrt(1 - y * y); pos.set([Math.cos(a) * k * 1500, y * 1500, Math.sin(a) * k * 1500], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.7 * DPR, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const stars = new THREE.Points(geo, mat); scene.add(stars);
    themedValue(t => { mat.opacity = t * 0.9; stars.visible = t > 0.01; });
    ticks.push(() => stars.position.copy(camera.position));
  }

  const hemi = new THREE.HemisphereLight(0xffffff, 0xd5d9e0, 1);
  hemi.color = themedColor(0xffffff, 0x4d5ea8); hemi.groundColor = themedColor(0xd5d9e0, 0x0d1020);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2e2, 1);
  sun.color = themedColor(0xfff1df, 0x9fb1ff);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05; sun.shadow.radius = 5;
  const sc = sun.shadow.camera; sc.near = 1; sc.far = 260; sc.left = -52; sc.right = 52; sc.top = 52; sc.bottom = -52;
  scene.add(sun, sun.target);
  const sunDir = new V3(-0.52, 0.6, 0.6).normalize();
  themedValue(t => { hemi.intensity = lerp(1.15, 0.5, t); sun.intensity = lerp(1.9, 0.75, t); scene.environmentIntensity = lerp(0.5, 0.16, t); });

  const waterU = {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    time: { value: 0 }, tint: { value: themedColor(0xe7ebf1, 0x0a0e1e) }, mixAmt: { value: 0.34 }
  };
  const water = new Reflector(new THREE.CircleGeometry(1700, 48), {
    clipBias: 0.003, multisample: 4,
    textureWidth: Math.floor(window.innerWidth * DPR * 0.7), textureHeight: Math.floor(window.innerHeight * DPR * 0.7),
    shader: {
      uniforms: waterU,
      vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
        void main(){ vUv = textureMatrix * vec4(position,1.0); vW = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 tint; uniform float mixAmt; uniform float time; varying vec4 vUv; varying vec3 vW;
        void main(){
          float d = distance(vW.xz, cameraPosition.xz);
          float n = sin(vW.x*0.9 + time*0.9) * 0.4 + sin(vW.z*1.3 - time*0.7) * 0.35 + sin((vW.x+vW.z)*0.33 + time*0.45) * 0.6;
          float amp = 0.0045 / (1.0 + d*0.03);
          vec4 uv = vUv; uv.x += n * amp * uv.w; uv.y += cos(vW.x*0.7 - time*0.6) * amp * 0.6 * uv.w;
          vec3 refl = texture2DProj(tDiffuse, uv).rgb;
          vec3 col = mix(refl, tint, mixAmt);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }
  });
  water.rotation.x = -Math.PI / 2; scene.add(water);
  water.material.uniforms.tint.value = waterU.tint.value; // the Reflector clones its uniforms, so hand it the live colour
  themedValue(t => { water.material.uniforms.mixAmt.value = lerp(0.34, 0.5, t); });

  /* ---------- sites ---------- */
  const stations = [];
  function site(x, z, yawDeg) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = yawDeg * Math.PI / 180; scene.add(g); return g; }
  function station(g, name, tgtY, dist, camH, halfW) { stations.push({ name, site: g, tgtY, dist, camH, halfW, pos: new V3(), tgt: new V3() }); return stations.length - 1; }

  /* 0 · Prologue: the pearl (the AI twin) */
  {
    const g = site(0, 0, -100), s = station(g, 'prologue', 6.3, 32, 3.6, 9);
    island(g, 0, 0, 12, 11);
    cyl(g, 3.6, 3.6, 0.3, M.paper, 0, H, 0, 64); cyl(g, 2.7, 2.7, 0.3, M.paper2, 0, H + 0.3, 0, 64);
    const pearl = ball(g, 2.7, M.pearl, 0, 7.3, 0, 96);
    const glow = new THREE.PointLight(0xdfe6ff, 0, 40, 1.6); glow.position.set(0, 7.3, 0); g.add(glow);
    themedValue(t => { glow.intensity = t * 45; });
    const orbit = new THREE.Group(); orbit.position.set(0, 7.3, 0); g.add(orbit);
    const rings = [[4.4, 0.35, 0.1], [5.6, -0.22, 0.42]].map(([r, rx, rz]) => {
      const h = new THREE.Group(); h.rotation.set(Math.PI / 2 + rx, 0, rz); orbit.add(h);
      ring(h, r, 0.018, M.line); return { h, r };
    });
    const moons = [0, 1, 2, 3].map(i => {
      const R = rings[i % 2], m = ball(R.h, i % 2 ? 0.3 : 0.38, M.pearl, 0, 0, 0, 24);
      const a = anchor(m, 'moon' + (i + 1), s, 0, 0, 0, 'tag');
      return { m, r: R.r, ph: i * 1.7 + (i % 2) * 0.6, sp: (i % 2 ? -0.16 : 0.2), a };
    });
    ticks.push(t => {
      pearl.position.y = 7.3 + Math.sin(t * 0.7) * 0.18; orbit.position.y = pearl.position.y;
      moons.forEach(o => { const a = o.ph + t * o.sp; o.m.position.set(Math.cos(a) * o.r, Math.sin(a) * o.r, 0); });
    });
    let pulse = 0;
    const halo = [0, 1, 2].map(i => { const m = ring(orbit, 3, 0.03, M.line.clone()); m.material.color = M.line.color; m.material.transparent = true; m.material.opacity = 0; m.rotation.x = Math.PI / 2; return m; });
    ticks.push((t, dt) => { if (pulse <= 0) return; pulse -= dt * 0.7; halo.forEach((m, i) => { const u = clamp(1 - pulse + i * -0.18, 0, 1); m.scale.setScalar(1 + u * 2.6); m.material.opacity = u > 0 && u < 1 ? (1 - u) * 0.8 : 0; }); });
    anchor(g, 'twin', s, 0, 11.2, 0, 'spot', { cy: 7.3, r: 3, react: () => { pulse = 1; splash(g, 13); } });
    grove(g, 3, 13, 6.5, 10.2, 2.4, 6.6);
    // a short flight of steps towards the visitor
    for (let i = 0; i < 5; i++) box(g, 2.6 - i * 0.12, 0.12, 0.7, M.paper2, 0, H + 0.001, 4.6 + i * 1.05);
  }

  /* 1 · Education: two campuses, 9,520 km apart */
  {
    const g = site(-16, -60, -60), s = station(g, 'education', 6.6, 50, 6.5, 30);
    const ed = new THREE.Group(); ed.position.x = -19; g.add(ed);
    const hk = new THREE.Group(); hk.position.x = 19; g.add(hk);
    island(ed, 0, 0, 10, 21); island(hk, 0, 0, 10, 34);

    // Edinburgh: a domed college with a portico
    box(ed, 9, 0.35, 6, M.paper2, 0, H, 0);
    box(ed, 8, 2.6, 5, M.paper, 0, H + 0.35, 0);
    box(ed, 8.4, 0.25, 5.4, M.paper2, 0, H + 2.95, 0);
    for (let i = 0; i < 6; i++) cyl(ed, 0.2, 0.22, 2.3, M.paper, -2 + i * 0.8, H + 0.35, 2.95, 14);
    box(ed, 4.9, 0.3, 1.1, M.paper2, 0, H + 2.65, 2.9);
    const ped = mesh(ed, new THREE.CylinderGeometry(0.75, 0.75, 4.9, 3), M.paper, 0, H + 3.32, 2.9); ped.rotation.set(0, 0, Math.PI / 2); ped.rotation.x = Math.PI / 2; ped.scale.set(1, 1, 0.9);
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { box(ed, 0.42, 1.2, 0.08, M.window, sx * (3.0 + i * 0.36) - sx * 0.3 + sx * i * 0.25, H + 1.15, 2.51); }
    cyl(ed, 1.75, 1.75, 1.3, M.paper, 0, H + 3.2, 0, 40);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cyl(ed, 0.07, 0.07, 1.3, M.paper2, Math.cos(a) * 1.82, H + 3.2, Math.sin(a) * 1.82, 8); }
    cyl(ed, 1.95, 1.95, 0.16, M.paper2, 0, H + 4.5, 0, 40);
    mesh(ed, new THREE.SphereGeometry(1.8, 40, 20, 0, TAU, 0, Math.PI / 2), M.paper, 0, H + 4.66, 0);
    cyl(ed, 0.32, 0.36, 0.6, M.paper2, 0, H + 6.4, 0, 16); ball(ed, 0.2, M.gold, 0, H + 7.2, 0, 16);
    grove(ed, 5, 9, 6.4, 8.6, 2.6, 6.4);

    // Hong Kong: a clock-tower hall, with the city standing behind it
    box(hk, 9, 0.35, 5.6, M.paper2, 0, H, 0.6);
    box(hk, 8, 2.3, 4.2, M.paper, 0, H + 0.35, 0.6);
    box(hk, 8.3, 0.22, 4.5, M.paper2, 0, H + 2.65, 0.6);
    for (let i = 0; i < 9; i++) { if (i === 4) continue; box(hk, 0.46, 1.25, 0.08, M.window, -3.4 + i * 0.85, H + 0.85, 2.71); cyl(hk, 0.23, 0.23, 0.06, M.window, -3.4 + i * 0.85, H + 2.08, 2.71, 16).rotation.x = Math.PI / 2; }
    box(hk, 1.7, 5.2, 1.7, M.paper, 0, H + 0.35, 2.0);
    box(hk, 1.95, 0.2, 1.95, M.paper2, 0, H + 5.55, 2.0);
    const cap = cone(hk, 1.25, 1.5, M.ink, 0, H + 5.75, 2.0, 4); cap.rotation.y = Math.PI / 4;
    const clock = cyl(hk, 0.5, 0.5, 0.06, M.lamp, 0, H + 4.3, 2.87, 32); clock.rotation.x = Math.PI / 2; clock.position.y = H + 4.6;
    for (const sx of [-1, 1]) { box(hk, 1.15, 3.5, 1.15, M.paper, sx * 3.6, H + 0.35, 2.3); const c2 = cone(hk, 0.86, 1.0, M.ink, sx * 3.6, H + 3.85, 2.3, 4); c2.rotation.y = Math.PI / 4; }
    [[-4.2, -3.4, 8.5, 1.3], [-2.4, -4.4, 11.5, 1.2], [-0.6, -3.2, 7.2, 1.4], [1.3, -4.6, 13, 1.1], [3.1, -3.5, 9.4, 1.3], [4.7, -4.4, 6.8, 1.2]].forEach(([x, z, h, w]) => box(hk, w, h, w, M.tower, x, H, z));
    cone(hk, 0.12, 2.4, M.ink, 1.3, H + 13, -4.6, 8);
    grove(hk, 8, 5, 7, 8.6, 0.3, 2.6);

    // crests on standing banners
    function banner(p, x, z, url, w, h) {
      cyl(p, 0.06, 0.06, 4.6, M.ink, x, H, z, 8);
      const img = new Image(); img.crossOrigin = 'anonymous';
      const mat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, H + 3.2, z + 0.08); p.add(m);
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; mat.map = t; mat.opacity = 1; mat.needsUpdate = true;
      };
      img.src = url;
      ticks.push(t => { m.rotation.y = Math.sin(t * 0.6 + x) * 0.12; });
    }
    banner(ed, -5.6, 3.6, 'assets/crest-edinburgh.svg', 2.6, 2.62);
    banner(hk, 5.9, 4.2, 'assets/crest-hku.svg', 2.3, 2.62);

    // the great-circle line between them, with a paper plane on it
    const arc = new THREE.QuadraticBezierCurve3(new V3(-19, H + 7.4, 0), new V3(0, 27, -2), new V3(19, H + 7.4, 2));
    tube(g, arc, 0.035, M.line).castShadow = false;
    const pg = new THREE.BufferGeometry();
    const P = [[0, 0, 0.9], [-0.62, 0.1, -0.7], [0, 0.04, -0.7], [0.62, 0.1, -0.7], [0, -0.3, -0.7]];
    const tri = [[0, 2, 1], [0, 3, 2], [0, 4, 2]].flat().flatMap(i => P[i]);
    pg.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); pg.computeVertexNormals();
    const plane = new THREE.Mesh(pg, std(0xffffff, { side: THREE.DoubleSide })); plane.castShadow = true; plane.scale.setScalar(1.3); g.add(plane);
    const tmp = new V3();
    ticks.push(t => { const u = (t * 0.07) % 1; arc.getPoint(u, plane.position); arc.getPoint(Math.min(1, u + 0.01), tmp); plane.lookAt(g.localToWorld(tmp)); plane.rotateZ(Math.sin(t * 1.3) * 0.12); });
    anchor(g, 'km', s, 0, 17.6, -1, 'tag');
    anchor(ed, 'ed', s, 0, 10.6, 0, 'spot', { r: 4.6, cy: H + 3 }); anchor(hk, 'hku', s, 0, 9.6, 2, 'spot', { r: 4.6, cy: H + 3 });
  }

  /* 2 · Skills: four plinths, four sides of one person */
  {
    const g = site(46, -98, 8), s = station(g, 'skills', 4.3, 30, 6.5, 12);
    island(g, 0, 0, 13, 47);
    const back = ring(g, 6.4, 0.05, M.line, 0, H + 4.6, -4.2); back.castShadow = true;
    ring(g, 7.6, 0.02, M.line, 0, H + 4.6, -4.4);
    const xs = [-7.2, -2.4, 2.4, 7.2], zs = [1.6, 0, 0, 1.6], ids = ['quant', 'ai', 'biz', 'people'];
    let rollDie = () => {};
    const tops = xs.map((x, i) => {
      cyl(g, 1.55, 1.55, 0.25, M.paper2, x, H, zs[i], 40);
      box(g, 1.5, 2.2, 1.5, M.paper, x, H + 0.25, zs[i]);
      box(g, 1.75, 0.14, 1.75, M.paper2, x, H + 2.45, zs[i]);
      const t = new THREE.Group(); t.position.set(x, H + 2.59, zs[i]); g.add(t);
      anchor(g, ids[i], s, x, H + 5.3, zs[i], 'spot', { cy: H + 2.4, r: 2.3, react: () => { bob(t, 5); if (i === 0) rollDie(); } });
      return t;
    });
    { // quantitative: a bell curve and a die
      const t = tops[0], sh = new THREE.Shape(); sh.moveTo(-1.3, 0);
      for (let i = 0; i <= 40; i++) { const x = -1.3 + i * 0.065; sh.lineTo(x, 1.65 * Math.exp(-x * x / 0.32) + 0.03); }
      sh.lineTo(1.3, 0);
      mesh(t, new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), M.ink, 0, 0, -0.35);
      const S = 0.66, die = rbox(t, S, S, S, 0.09, M.paper, 0.5, 0, 0.42);
      const grid = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
      // faces: +y 1, -y 6, +x 2, -x 5, +z 3, -z 4
      const faces = { 1: [new V3(0, 1, 0), new V3(1, 0, 0), new V3(0, 0, 1)], 6: [new V3(0, -1, 0), new V3(1, 0, 0), new V3(0, 0, 1)], 2: [new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1)], 5: [new V3(-1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1)], 3: [new V3(0, 0, 1), new V3(1, 0, 0), new V3(0, 1, 0)], 4: [new V3(0, 0, -1), new V3(1, 0, 0), new V3(0, 1, 0)] };
      const pipGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.012, 14);
      for (const n in faces) { const [nrm, u, v] = faces[n]; grid[n].forEach(([a, b]) => { const pm = new THREE.Mesh(pipGeo, M.ink); pm.position.copy(nrm).multiplyScalar(S / 2 + 0.002).addScaledVector(u, a * 0.17).addScaledVector(v, b * 0.17); pm.quaternion.setFromUnitVectors(new V3(0, 1, 0), nrm); die.add(pm); }); }
      const up = { 1: [0, 0], 6: [Math.PI, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2], 3: [-Math.PI / 2, 0], 4: [Math.PI / 2, 0] };
      const y0 = die.position.y, qT = new THREE.Quaternion(), qY = new THREE.Quaternion(), ax = new V3(1, 0.4, 0.7).normalize(), E = new THREE.Euler();
      let roll = 1; die.rotation.y = 0.5;
      rollDie = () => {
        const v = 1 + Math.floor(Math.random() * 6); roll = 0; ax.set(Math.random() - 0.5, Math.random() * 0.4, Math.random() - 0.5).normalize();
        qT.setFromEuler(E.set(up[v][0], 0, up[v][1])); qY.setFromAxisAngle(UPV, Math.floor(Math.random() * 4) * Math.PI / 2 + 0.5); qT.premultiply(qY);
        setTimeout(() => emit('roll', v), 900);
      };
      ticks.push((tm, dt) => { if (roll >= 1) return; roll = Math.min(1, roll + dt / 0.9);
        die.position.y = y0 + Math.sin(roll * Math.PI) * 1.5 * (1 - roll * 0.3);
        if (roll < 0.62) die.rotateOnAxis(ax, dt * 17 * (1 - roll)); else die.quaternion.slerp(qT, 1 - Math.exp(-dt * 16));
        if (roll === 1) die.quaternion.copy(qT); });
    }
    { // AI building: a small network that keeps turning
      const t = tops[1], net = new THREE.Group(); net.position.y = 1.15; t.add(net);
      const pts = [new V3(0, 0, 0)]; const r = rng(5);
      for (let i = 0; i < 7; i++) pts.push(new V3().setFromSphericalCoords(0.95, Math.acos(lerp(-0.85, 0.85, (i + 0.5) / 7)), i * 2.4));
      pts.forEach((p, i) => ball(net, i ? 0.13 : 0.34, i ? M.ink : M.pearl, p.x, p.y, p.z, 20));
      const seg = []; for (let i = 1; i < pts.length; i++) { seg.push(pts[0], pts[i]); if (r() > 0.3) seg.push(pts[i], pts[1 + (i % 7)]); }
      net.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), M.wire));
      ticks.push(tm => { net.rotation.y = tm * 0.35; net.rotation.x = Math.sin(tm * 0.3) * 0.2; });
    }
    { // business: bars that rise
      const t = tops[2];
      [0.5, 0.85, 1.25, 1.8].forEach((h, i) => box(t, 0.3, h, 0.3, i === 3 ? M.ink : M.paper2, -0.57 + i * 0.38, 0, 0));
      tube(t, [new V3(-0.75, 0.75, 0.3), new V3(-0.2, 1.1, 0.3), new V3(0.2, 1.45, 0.3), new V3(0.75, 2.15, 0.3)], 0.02, M.line);
    }
    { // people: three figures, three languages
      const t = tops[3];
      [[-0.48, 0.8, M.paper2], [0, 1.0, M.ink], [0.48, 0.86, M.paper2]].forEach(([x, h, m]) => {
        mesh(t, new THREE.CapsuleGeometry(0.19, h * 0.7, 6, 16), m, x, h * 0.35 + 0.19, 0);
        ball(t, 0.17, m, x, h * 0.7 + 0.62, 0, 16);
      });
    }
    grove(g, 13, 12, 8.4, 11.2, 2.9, 6.5);
  }

  /* 3 · Experience: four cities, one direction */
  {
    const g = site(104, -54, -48), s = station(g, 'experience', 5, 52, 8, 33);
    const xs = [-25.5, -8.5, 8.5, 25.5];
    const isl = xs.map((x, i) => { const c = new THREE.Group(); c.position.x = x; g.add(c); island(c, 0, 0, 5.6, 60 + i * 7, 2); anchor(c, 'post' + i, s, 0, [7.4, 7.4, 10.6, 7.6][i], 0, 'spot', { rad: 7 }); return c; });
    for (let i = 0; i < 3; i++) tube(g, new THREE.QuadraticBezierCurve3(new V3(xs[i] + 4.6, H + 0.1, 0.6), new V3((xs[i] + xs[i + 1]) / 2, H + 2.4, 0.6), new V3(xs[i + 1] - 4.6, H + 0.1, 0.6)), 0.07, M.line);
    { // Beijing: a tiered hall
      const c = isl[0];
      cyl(c, 2.7, 2.9, 0.3, M.paper2, 0, H, 0, 48); cyl(c, 2.2, 2.4, 0.3, M.paper, 0, H + 0.3, 0, 48);
      let y = H + 0.6;
      [[1.5, 1.0, 2.25, 0.75], [1.12, 0.75, 1.75, 0.65], [0.78, 0.65, 1.3, 1.0]].forEach(([r, h, rr, rh]) => { cyl(c, r, r, h, M.paper, 0, y, 0, 36); y += h; cone(c, rr, rh, M.ink, 0, y, 0, 36); y += rh * 0.42; });
      ball(c, 0.13, M.gold, 0, y + 0.62, 0, 12);
      grove(c, 71, 3, 3.6, 4.4, 2.6, 5.4);
    }
    { // Edinburgh: a castle on its rock
      const c = isl[1];
      const rock = mesh(c, new THREE.DodecahedronGeometry(2.5, 1), M.paper3, 0, H + 0.5, 0); rock.scale.set(1.15, 0.62, 0.95);
      box(c, 2.6, 1.4, 1.7, M.paper, -0.2, H + 1.75, 0);
      for (let i = 0; i < 6; i++) box(c, 0.24, 0.24, 0.24, M.paper, -1.38 + i * 0.47, H + 3.15, 0.73);
      cyl(c, 0.72, 0.78, 2.5, M.paper, 1.3, H + 1.7, 0.2, 24);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; box(c, 0.2, 0.24, 0.2, M.paper, 1.3 + Math.cos(a) * 0.64, H + 4.2, 0.2 + Math.sin(a) * 0.64); }
      cyl(c, 0.025, 0.025, 1.3, M.ink, 1.3, H + 4.2, 0.2, 6); box(c, 0.6, 0.36, 0.02, M.ink, 1.62, H + 5.1, 0.2);
      grove(c, 72, 3, 3.6, 4.4, 0, 2.4);
    }
    { // Hong Kong: towers by the harbour
      const c = isl[2];
      [[-2.1, 0.3, 4.2, 1.0], [-1.0, -0.8, 6.4, 1.1], [0.2, 0.5, 8.4, 1.05], [1.4, -0.6, 5.4, 1.1], [2.4, 0.6, 3.6, 0.95], [0.3, -1.9, 4.8, 1.2]].forEach(([x, z, h, w]) => box(c, w, h, w, M.tower, x, H, z));
      cone(c, 0.1, 1.6, M.ink, 0.2, H + 8.4, 0.5, 8);
    }
    { // Milan: a cathedral of spires, and the place I am now
      const c = isl[3];
      box(c, 4.0, 0.25, 2.8, M.paper2, 0, H, 0);
      box(c, 3.5, 1.9, 2.3, M.paper, 0, H + 0.25, 0);
      const roof = mesh(c, new THREE.CylinderGeometry(1.0, 1.0, 2.3, 3), M.paper, 0, H + 2.62, 0); roof.rotation.x = Math.PI / 2; roof.rotation.z = Math.PI / 2; roof.scale.set(1, 1, 1.75);
      for (const sz of [-1.12, 1.12]) for (let i = 0; i < 7; i++) cone(c, 0.11, 1.3, M.paper, -1.65 + i * 0.55, H + 2.15, sz, 8);
      for (let i = 0; i < 5; i++) cone(c, 0.11, 1.0 + (2 - Math.abs(i - 2)) * 0.45, M.paper, 1.75, H + 2.15, -0.9 + i * 0.45, 8);
      cyl(c, 0.2, 0.26, 1.3, M.paper, 0, H + 3.0, 0, 8); cone(c, 0.2, 2.0, M.paper, 0, H + 4.3, 0, 8); ball(c, 0.1, M.gold, 0, H + 6.35, 0, 10);
      box(c, 0.5, 1.0, 0.08, M.window, 1.76, H + 0.75, 0).rotation.y = Math.PI / 2;
      const pm = new THREE.MeshBasicMaterial({ color: M.line.color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
      const pulses = [0, 1].map(k => { const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 64), pm.clone()); m.material.color = M.line.color; m.rotation.x = -Math.PI / 2; m.position.y = H + 0.03; c.add(m); return { m, k }; });
      ticks.push(t => pulses.forEach(({ m, k }) => { const u = (t * 0.35 + k * 0.5) % 1; m.scale.setScalar(2.4 + u * 3); m.material.opacity = (1 - u) * 0.55; }));
    }
  }

  /* 4 · Projects: things built after class */
  {
    const g = site(154, 22, -24), s = station(g, 'projects', 5.0, 31, 6, 12);
    island(g, 0, 0, 13, 83);
    { // Skill Orbit: a globe that hands work to the models circling it
      const x = -4.6, z = 0.4, y = plinth(g, x, z, 2.2, 0.3) + 3.7;
      const c = new THREE.Group(); c.position.set(x, y, z); g.add(c);
      ball(c, 1.5, M.gloss, 0, 0, 0, 64);
      c.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.56, 2)), M.wire));
      const nodes = [];
      [[2.3, 0.5, 0.2], [3.0, -0.35, 0.5], [3.7, 0.15, -0.3]].forEach(([r, rx, rz], k) => {
        const h = new THREE.Group(); h.rotation.set(Math.PI / 2 + rx, 0, rz); c.add(h); ring(h, r, 0.015, M.line);
        for (let i = 0; i < 2; i++) { const mat = M.lamp.clone(); nodes.push({ m: ball(h, 0.17, mat, 0, 0, 0, 20), r, a: i * Math.PI + k, sp: 0.5 - k * 0.12, mat }); }
      });
      let burst = 0, step = 0;
      ticks.push((t, dt) => {
        burst = Math.max(0, burst - dt * 0.4); step += dt * (0.9 + burst * 5);
        c.position.y = y + Math.sin(t * 0.8) * 0.12; c.children[1].rotation.y += dt * (0.15 + burst * 2.5);
        const active = Math.floor(step) % nodes.length;
        nodes.forEach((n, i) => { n.a += dt * n.sp * (1 + burst * 4); n.m.position.set(Math.cos(n.a) * n.r, Math.sin(n.a) * n.r, 0); n.mat.emissiveIntensity = (i === active ? 3.4 : 0.25) * lerp(0.7, 1.4, night); n.m.scale.setScalar(i === active ? 1.5 : 1); });
      });
      anchor(g, 'orbit', s, x, y + 4.4, z, 'spot', { cy: y, r: 3.2, react: () => { burst = 1; } });
    }
    { // the WeChat service: a conversation, a year long
      const x = 3.0, z = 2.2, y = plinth(g, x, z, 1.7, 0.3);
      const c = new THREE.Group(); c.position.set(x, y, z); g.add(c);
      const bub = [[-0.35, 0.5, 1.7, M.paper], [0.4, 1.55, 1.4, M.ink], [-0.25, 2.55, 1.9, M.paper], [0.5, 3.55, 1.1, M.ink]].map(([bx, by, w, m], i) => {
        const b = rbox(c, w, 0.72, 0.5, 0.24, m, bx, by, 0);
        const tail = cone(c, 0.16, 0.3, m, bx + (i % 2 ? 0.5 : -0.5) * w * 0.7, by - 0.12, 0, 4); tail.rotation.z = Math.PI;
        return [b, tail];
      });
      ticks.push(t => bub.forEach(([b, tl], i) => { const o = Math.sin(t * 0.9 + i * 0.9) * 0.06; b.position.y += (b.userData.y0 ??= b.position.y, b.userData.y0 + o - b.position.y); tl.position.y += (tl.userData.y0 ??= tl.position.y, tl.userData.y0 + o - tl.position.y); }));
      anchor(g, 'wechat', s, x, y + 5.3, z, 'spot', { cy: y + 2.2, r: 2.3, react: () => bob(c, 5) });
    }
    { // research: a lattice to test agents against
      const x = 7.8, z = -2.4, y = plinth(g, x, z, 1.7, 0.3);
      box(g, 1.3, 1.2, 1.3, M.paper, x, y, z);
      const c = new THREE.Group(); c.position.set(x, y + 2.7, z); g.add(c);
      const pts = [], seg = [];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) pts.push(new V3(i - 1, j - 1, k - 1).multiplyScalar(0.72));
      pts.forEach((p, n) => { ball(c, n === 13 ? 0.2 : 0.085, n === 13 ? M.pearl : M.ink, p.x, p.y, p.z, 14); pts.forEach((q, m) => { if (m > n && Math.abs(p.distanceTo(q) - 0.72) < 0.01) seg.push(p, q); }); });
      c.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), M.wire));
      c.rotation.set(0.5, 0, 0.35);
      ticks.push(t => { c.rotation.y = t * 0.22; });
      let spin = 0; ticks.push((t, dt) => { spin = Math.max(0, spin - dt * 0.5); c.rotation.x += dt * spin * 6; });
      anchor(g, 'research', s, x, y + 5.0, z, 'spot', { cy: y + 2.4, r: 2.2, react: () => { spin = 1; } });
    }
    grove(g, 19, 11, 8.6, 11.3, 2.9, 6.5);
  }

  /* 5 · Off the clock */
  {
    const g = site(118, 86, 18), s = station(g, 'life', 3.6, 28, 7, 11.5);
    island(g, 0, 0, 12.5, 101);
    { // table tennis
      const c = new THREE.Group(); c.position.set(-6.2, H, 1.6); c.rotation.y = 0.25; g.add(c);
      box(c, 3.7, 0.09, 2.05, M.ink, 0, 1.0, 0);
      box(c, 3.72, 0.012, 0.03, M.paper, 0, 1.09, 0); for (const z of [-1.01, 1.01]) box(c, 3.72, 0.012, 0.03, M.paper, 0, 1.09, z); for (const x of [-1.84, 1.84]) box(c, 0.03, 0.012, 2.05, M.paper, x, 1.09, 0);
      box(c, 0.02, 0.2, 2.25, M.paper2, 0, 1.09, 0);
      for (const x of [-1.5, 1.5]) for (const z of [-0.8, 0.8]) box(c, 0.08, 1.0, 0.08, M.ink, x, 0, z);
      const bl = ball(c, 0.055, M.lamp, 0, 1.4, 0, 12);
      const pads = [-1, 1].map(sx => { const p = new THREE.Group(); p.position.set(sx * 2.25, 1.55, 0); c.add(p); const f = cyl(p, 0.24, 0.24, 0.035, M.ink, 0, 0, 0, 24); f.rotation.z = Math.PI / 2; box(p, 0.04, 0.3, 0.06, M.paper3, 0, -0.5, 0); return p; });
      let ph = 0, fast = 0;
      ticks.push((t, dt) => {
        fast = Math.max(0, fast - dt * 0.25); ph = (ph + dt * 0.9 * (1 + fast * 1.8)) % 2;
        const u = ph < 1 ? ph : 2 - ph, tt = ph < 1 ? ph : ph - 1, L = 0.72;
        bl.position.set(lerp(-2.1, 2.1, u), 1.15 + (tt < L ? 0.4 * (1 - (tt / L) ** 2) + 0.02 : 0.42 * Math.sin((tt - L) / (1 - L) * Math.PI * 0.5)), Math.sin(t * 0.7) * 0.35);
        pads[0].position.z = pads[1].position.z = bl.position.z; pads[0].rotation.z = Math.sin(ph * Math.PI) * 0.25; pads[1].rotation.z = -Math.sin(ph * Math.PI) * 0.25;
      });
      anchor(g, 'life1', s, -6.2, H + 3.6, 1.6, 'spot', { cy: H + 1.1, r: 2.3, react: () => { fast = 1; } });
    }
    { // training
      const c = new THREE.Group(); c.position.set(-1.3, H, -2.2); g.add(c);
      box(c, 2.6, 0.08, 2.0, M.paper3, 0, 0, 0);
      for (const x of [-0.85, 0.85]) { box(c, 0.11, 2.5, 0.11, M.ink, x, 0.08, -0.5); box(c, 0.11, 0.11, 1.4, M.ink, x, 0.08, 0.1); box(c, 0.2, 0.07, 0.12, M.ink, x, 1.55, -0.38); }
      box(c, 1.81, 0.11, 0.11, M.ink, 0, 2.5, -0.5);
      const bar = cyl(c, 0.035, 0.035, 3.3, M.steel, 0, 1.66, -0.36, 12); bar.rotation.z = Math.PI / 2; bar.position.y = 1.66;
      for (const sx of [-1, 1]) [0.46, 0.4].forEach((r, i) => { const p = cyl(c, r, r, 0.09, M.ink, sx * (1.2 + i * 0.11), 1.66, -0.36, 28); p.rotation.z = Math.PI / 2; p.position.y = 1.66; });
      box(c, 0.45, 0.1, 1.4, M.ink, 0, 0.52, 0.55); box(c, 0.08, 0.45, 0.08, M.steel, 0, 0.08, 0.05); box(c, 0.08, 0.45, 0.08, M.steel, 0, 0.08, 1.1);
      anchor(g, 'life2', s, -1.3, H + 4.2, -2.2, 'spot', { cy: H + 1.4, r: 2.0, react: () => bob(c, 4.5) });
    }
    { // travel, planned
      const c = new THREE.Group(); c.position.set(3.4, H, 1.9); g.add(c);
      cyl(c, 0.06, 0.07, 3.2, M.ink, 0, 0, 0, 8);
      [[2.7, 0.5, 1], [2.25, -0.7, -1], [1.8, 2.3, 1]].forEach(([y, ry, dir]) => { const b = new THREE.Group(); b.position.y = y; b.rotation.y = ry; c.add(b); box(b, 1.25, 0.3, 0.05, M.ink, dir * 0.72, -0.15, 0); const tip = cone(b, 0.21, 0.3, M.ink, dir * 1.49, -0.15, 0, 3); tip.rotation.z = -dir * Math.PI / 2; tip.rotation.x = Math.PI / 2; tip.position.y = 0; tip.scale.z = 0.25; });
      rbox(c, 0.95, 0.68, 0.34, 0.08, M.ink, 0.95, 0.06, 0.5); box(c, 0.36, 0.14, 0.04, M.steel, 0.95, 0.74, 0.5); for (const x of [0.62, 1.28]) box(c, 0.04, 0.7, 0.36, M.paper3, x, 0.05, 0.5);
      anchor(g, 'life3', s, 3.4, H + 4.3, 1.9, 'spot', { cy: H + 1.6, r: 1.9, react: () => bob(c, 4.5) });
    }
    { // design taste: a canvas with one circle and nothing else
      const c = new THREE.Group(); c.position.set(7.3, H, -1.3); c.rotation.y = -0.35; g.add(c);
      for (const [x, z, rz, rx] of [[-0.55, 0.1, 0.16, 0.1], [0.55, 0.1, -0.16, 0.1], [0, -0.55, 0, -0.3]]) { const l = box(c, 0.07, 2.7, 0.07, M.ink, x, 0, z); l.rotation.set(rx, 0, rz); }
      const cv = box(c, 1.9, 1.45, 0.07, M.paper, 0, 1.15, 0.2); cv.rotation.x = -0.1;
      const ci = mesh(cv, new THREE.RingGeometry(0.36, 0.4, 64), M.line, 0, 0, 0.04, false); void ci;
      box(c, 2.0, 0.06, 0.16, M.ink, 0, 1.08, 0.28);
      anchor(g, 'life4', s, 7.3, H + 3.8, -1.3, 'spot', { cy: H + 1.4, r: 1.8, react: () => bob(c, 4.5) });
    }
    grove(g, 23, 12, 8.2, 11, 2.9, 6.5);
  }

  /* 6 · Contact: a lighthouse, so you can find me */
  {
    const g = site(58, 114, 62), s = station(g, 'contact', 5.6, 30, 4.5, 9);
    island(g, 0, 0, 9.5, 131);
    const x = -1.2;
    cyl(g, 1.9, 2.1, 0.4, M.paper2, x, H, 0, 40);
    cyl(g, 0.95, 1.4, 6.2, M.paper, x, H + 0.4, 0, 40);
    cyl(g, 1.2, 1.26, 0.7, M.ink, x, H + 2.6, 0, 40);
    cyl(g, 1.35, 1.35, 0.14, M.paper2, x, H + 6.6, 0, 40);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; cyl(g, 0.02, 0.02, 0.5, M.ink, x + Math.cos(a) * 1.28, H + 6.74, Math.sin(a) * 1.28, 6); }
    ring(g, 1.28, 0.02, M.ink, x, H + 7.24, 0).rotation.x = Math.PI / 2;
    cyl(g, 0.6, 0.6, 1.0, M.lamp, x, H + 6.74, 0, 24);
    cone(g, 0.85, 0.8, M.ink, x, H + 7.74, 0, 24); ball(g, 0.1, M.gold, x, H + 8.62, 0, 10);
    box(g, 0.5, 1.0, 0.1, M.window, x, H + 0.4, 1.38);
    const lamp = new THREE.PointLight(0xfff0cc, 0, 50, 1.5); lamp.position.set(x, H + 7.2, 0); g.add(lamp);
    const beams = new THREE.Group(); beams.position.set(x, H + 7.24, 0); g.add(beams);
    const bm = new THREE.MeshBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
    for (const d of [1, -1]) { const geo = new THREE.ConeGeometry(3.2, 26, 32, 1, true); geo.translate(0, -13, 0); const b = new THREE.Mesh(geo, bm); b.rotation.z = d * Math.PI / 2; beams.add(b); }
    themedValue(t => { bm.opacity = lerp(0.02, 0.055, t); lamp.intensity = t * 40; });
    ticks.push(t => { beams.rotation.y = t * 0.45; });
    // a letter, and somewhere to post it
    cyl(g, 0.06, 0.06, 1.2, M.ink, 3.6, H, 2.2, 8); const mb = rbox(g, 0.55, 0.5, 0.9, 0.2, M.ink, 3.6, H + 1.15, 2.2); void mb; box(g, 0.04, 0.4, 0.26, M.gold, 3.9, H + 1.5, 2.3);
    const env = new THREE.Group(); env.position.set(3.6, H + 3.0, 2.2); g.add(env);
    box(env, 1.25, 0.82, 0.05, M.paper, 0, -0.41, 0);
    tube(env, [new V3(-0.62, 0.4, 0.035), new V3(0, -0.08, 0.035), new V3(0.62, 0.4, 0.035)], 0.014, M.line).castShadow = false;
    ticks.push(t => { env.position.y = H + 3.0 + Math.sin(t * 1.1) * 0.14; env.rotation.y = Math.sin(t * 0.5) * 0.35; });
    anchor(g, 'email', s, 3.6, H + 4.6, 2.2, 'spot', { cy: H + 2.2, r: 1.7, react: () => bob(env, 6) });
    anchor(g, 'linkedin', s, x, H + 10.0, 0, 'spot', { cy: H + 3, r: 2.6, rad: 9 });
    anchor(g, 'lamp', s, x, H + 7.3, 0, 'pick', { r: 1.5, react: () => emit('lamp') });
    grove(g, 29, 8, 5.4, 8, 2.6, 6.6);
  }

  /* ---------- scenery between the chapters ---------- */
  {
    const r = rng(404);
    [[-44, 8, 4.5], [34, -34, 3.6], [84, -112, 5], [150, -30, 4.2], [176, 80, 5.5], [88, 44, 4], [24, 62, 4.6], [-36, -112, 5], [10, 140, 4.2], [196, -10, 4.8]].forEach(([x, z, rad], i) => { const g = island(scene, x, z, rad, 200 + i, 2); grove(g, 300 + i, 2 + Math.floor(r() * 4), 0.4, rad * 0.7); });
    // far hills in the mist
    [[-260, -220, 60], [-120, -340, 80], [120, -360, 70], [330, -200, 85], [400, 60, 70], [300, 300, 90], [40, 360, 75], [-220, 240, 80], [-330, 20, 70]].forEach(([x, z, rad], i) => {
      const g = new THREE.Group(); g.position.set(70 + (x - 70) * 1.5, 0, z * 1.5); scene.add(g);
      for (let k = 0; k < 5; k++) { const geo = new THREE.ExtrudeGeometry(blobShape(rad * (1 - k * 0.19), 500 + i * 9 + k, 9, 0.22), { depth: 9, bevelEnabled: false, curveSegments: 1 }); geo.rotateX(-Math.PI / 2); const m = mesh(g, geo, M.paper2, (r() - 0.5) * rad * 0.12, k * 9 - 2, (r() - 0.5) * rad * 0.12, false); m.receiveShadow = false; }
    });
    // clouds
    const cm = std(0xffffff, { roughness: 1, flatShading: true, transparent: true, opacity: 0.94 });
    themedValue(t => { cm.opacity = lerp(0.94, 0.3, t); });
    const clouds = [];
    for (let i = 0; i < 16; i++) {
      const g = new THREE.Group(); g.position.set(lerp(-160, 300, r()), lerp(30, 58, r()), lerp(-240, 200, r())); scene.add(g);
      const n = 3 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(lerp(3, 6.5, r()), 1), cm); m.position.set((k - n / 2) * 4.6 + r() * 2, r() * 1.6, r() * 4); m.scale.y = 0.55; g.add(m); }
      clouds.push({ g, sp: lerp(0.5, 1.2, r()) });
    }
    ticks.push((t, dt) => clouds.forEach(c => { c.g.position.x += dt * c.sp; if (c.g.position.x > 320) c.g.position.x = -180; }));
    // paper boats, drifting
    const boats = [[0, 0, 19], [-16, -60, 36], [104, -54, 40], [118, 86, 20], [58, 114, 16], [154, 22, 21]].map(([cx, cz, rad], i) => {
      const g = new THREE.Group(); scene.add(g);
      const hull = mesh(g, new THREE.ConeGeometry(0.55, 1.9, 4), M.paper, 0, 0.12, 0); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.4);
      const sail = cone(g, 0.42, 0.95, M.paper, 0, 0.2, 0, 4); sail.scale.z = 0.25;
      return { g, cx, cz, rad, ph: i * 1.3, sp: (i % 2 ? -1 : 1) * 0.045 };
    });
    ticks.push(t => boats.forEach(b => { const a = b.ph + t * b.sp; b.g.position.set(b.cx + Math.cos(a) * b.rad, Math.sin(t * 1.2 + b.ph) * 0.05, b.cz + Math.sin(a) * b.rad); b.g.rotation.set(Math.sin(t * 0.9 + b.ph) * 0.05, -a + (b.sp > 0 ? Math.PI : 0), Math.sin(t * 1.1 + b.ph) * 0.06); }));
  }

  /* ---------- post-processing ---------- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.1, 0.7, 0.98);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  themedValue(t => { bloom.strength = lerp(0.07, 0.5, t); bloom.threshold = lerp(0.99, 0.82, t); });

  /* ---------- camera: a path through the stations ---------- */
  const N = stations.length;
  let W = 1, Hh = 1, aspect = 1, shift = 0, shiftTarget = 0;
  let posCurve, tgtCurve;
  const dists = new Array(N).fill(30);
  function layout() {
    W = canvas.clientWidth || window.innerWidth; Hh = canvas.clientHeight || window.innerHeight; aspect = W / Hh;
    renderer.setSize(W, Hh, false); composer.setPixelRatio(DPR); composer.setSize(W, Hh);
    camera.fov = aspect < 0.8 ? 50 : 38; camera.aspect = aspect;
    const tanH = Math.tan(camera.fov * Math.PI / 360) * aspect;
    stations.forEach((s, i) => {
      const usable = aspect > 1.25 ? 0.74 : 0.92;
      const d = Math.max(s.dist, s.halfW / (tanH * usable));
      dists[i] = d;
      const yaw = s.site.rotation.y, k = d / s.dist;
      const lift = aspect < 0.8 ? -d * 0.1 : 0; // on a phone the text sits below, so lift the subject up the screen
      s.tgt.set(s.site.position.x, s.tgtY + lift, s.site.position.z);
      s.pos.set(s.tgt.x + Math.sin(yaw) * d, s.tgtY + s.camH * lerp(1, k, 0.6), s.tgt.z + Math.cos(yaw) * d);
    });
    posCurve = new THREE.CatmullRomCurve3(stations.map(s => s.pos), false, 'centripetal');
    tgtCurve = new THREE.CatmullRomCurve3(stations.map(s => s.tgt), false, 'centripetal');
  }
  layout();
  window.addEventListener('resize', layout);

  /* ---------- the visitor's own boat ---------- */
  scene.updateMatrixWorld(true);
  islands.forEach(i => { i.g.getWorldPosition(wp); i.x = wp.x; i.z = wp.z; });
  stations.forEach(s => { s.x = s.site.position.x; s.z = s.site.position.z; });
  const boat = new THREE.Group(); boat.visible = false; scene.add(boat);
  {
    const hull = mesh(boat, new THREE.ConeGeometry(0.95, 3.4, 4), M.paper, 0, 0.2, 0); hull.rotation.x = Math.PI / 2; hull.scale.set(1, 1, 0.42);
    const sl = cone(boat, 0.78, 1.9, M.paper, 0, 0.3, -0.1, 4); sl.scale.z = 0.22;
    cyl(boat, 0.025, 0.025, 2.9, M.ink, 0, 0.3, -0.1, 6); const fl = box(boat, 0.02, 0.26, 0.5, M.ink, 0, 2.9, -0.36); void fl;
    const lantern = ball(boat, 0.11, M.lamp, 0, 0.75, 1.25, 12); void lantern;
  }
  const marker = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.8, 48), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  marker.material.color = M.line.color; marker.rotation.x = -Math.PI / 2; marker.position.y = 0.06; scene.add(marker);
  const sail = { on: false, x: 4, z: 24, h: Math.PI, camH: Math.PI, v: 0, turn: 0, dest: null, keys: {}, zoom: 19, near: -1, wake: 0 };
  function sailStep(dt, t) {
    const k = sail.keys; let turn = 0, thr = 0;
    if (k.left) turn += 1; if (k.right) turn -= 1; if (k.up) thr += 1; if (k.down) thr -= 0.45;
    if (turn || thr) sail.dest = null;
    if (sail.dest) {
      const dx = sail.dest.x - sail.x, dz = sail.dest.z - sail.z, d = Math.hypot(dx, dz);
      if (d < 1.8) sail.dest = null;
      else { let da = Math.atan2(dx, dz) - sail.h; da = Math.atan2(Math.sin(da), Math.cos(da)); turn = clamp(da * 2.6, -1, 1); thr = clamp(d / 9, 0.3, 1) * (Math.abs(da) > 1.1 ? 0.4 : 1); }
    }
    sail.turn += (turn - sail.turn) * (1 - Math.exp(-dt * 6));
    sail.h += sail.turn * 1.9 * dt * (0.4 + Math.min(1, Math.abs(sail.v) / 6) * 0.6);
    sail.v += (thr * 16 - sail.v) * (1 - Math.exp(-dt * 1.3));
    sail.x += Math.sin(sail.h) * sail.v * dt; sail.z += Math.cos(sail.h) * sail.v * dt;
    for (const i of islands) {
      const dx = sail.x - i.x, dz = sail.z - i.z, d = Math.hypot(dx, dz) || 1e-3, m = i.r + 1.6;
      if (d < m) { sail.x = i.x + dx / d * m; sail.z = i.z + dz / d * m; sail.v *= 0.92; if (sail.dest && Math.hypot(sail.dest.x - i.x, sail.dest.z - i.z) < m + 0.5) sail.dest = null; }
    }
    const ox = sail.x - 70, od = Math.hypot(ox, sail.z); if (od > 215) { sail.x = 70 + ox / od * 215; sail.z = sail.z / od * 215; }
    boat.position.set(sail.x, Math.sin(t * 1.6) * 0.06, sail.z);
    boat.rotation.set(Math.sin(t * 1.3) * 0.035 - sail.v * 0.004, sail.h, -sail.turn * Math.min(1, Math.abs(sail.v) / 8) * 0.24 + Math.sin(t) * 0.03);
    if (Math.abs(sail.v) > 1.5 && t - sail.wake > 0.26) { sail.wake = t; ripple(sail.x - Math.sin(sail.h) * 1.4, sail.z - Math.cos(sail.h) * 1.4, 0.4, 2.4 + Math.abs(sail.v) * 0.12, 1.4); }
    marker.material.opacity += ((sail.dest ? 0.6 : 0) - marker.material.opacity) * (1 - Math.exp(-dt * 8));
    if (sail.dest) { marker.position.x = sail.dest.x; marker.position.z = sail.dest.z; marker.scale.setScalar(1 + Math.sin(t * 5) * 0.12); }
    let best = -1, bd = 1e9;
    stations.forEach((s, i) => { const d = Math.hypot(sail.x - s.x, sail.z - s.z) - s.halfW; if (d < bd) { bd = d; best = i; } });
    sail.near = bd < 17 ? best : -1; sail.nearest = best;
    let dh = sail.h - sail.camH; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); sail.camH += dh * (1 - Math.exp(-dt * 1.8));
  }

  let p = 0, pTarget = 0, settled = 0, snapAt = 0, blend = 0;
  let lookYaw = 0, lookPitch = 0, lookYawT = 0, lookPitchT = 0, mx = 0, my = 0;
  let lastStation = -2;
  const cPos = new V3(), cTgt = new V3(), off = new V3(), right = new V3(), UP = UPV, camP = new V3(), camT = new V3();
  let camInit = false;

  function placeCamera(t, dt) {
    if (sail.on) {
      const a = sail.camH + lookYaw, z = sail.zoom;
      cTgt.set(sail.x + Math.sin(sail.h) * 3, 2.4, sail.z + Math.cos(sail.h) * 3);
      cPos.set(sail.x - Math.sin(a) * z, 2.2 + z * (0.36 + lookPitch), sail.z - Math.cos(a) * z);
    } else {
      const u = clamp(p / (N - 1), 0, 1);
      posCurve.getPoint(u, cPos); tgtCurve.getPoint(u, cTgt);
      const f = p - Math.floor(p), hop = Math.sin(f * Math.PI);
      cPos.y += hop * hop * 9;
      off.copy(cPos).sub(cTgt);
      off.applyAxisAngle(UP, lookYaw + mx * 0.05 + Math.sin(t * 0.17) * 0.035);
      right.crossVectors(off, UP).normalize();
      off.applyAxisAngle(right, lookPitch + my * 0.02);
      cPos.copy(cTgt).add(off);
    }
    if (cPos.y < 1.2) cPos.y = 1.2;
    const k = (!camInit || blend <= 0) ? 1 : 1 - Math.exp(-dt * 3.4); camInit = true; blend = Math.max(0, blend - dt);
    camP.lerp(cPos, k); camT.lerp(cTgt, k);
    camera.position.copy(camP); camera.lookAt(camT);
    if (Math.abs(shift) > 0.001) camera.setViewOffset(W, Hh, -shift * W, 0, W, Hh); else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const d = camP.distanceTo(camT);
    scene.fog.near = d * 1.05 + 30; scene.fog.far = scene.fog.near + 360;
    sun.target.position.copy(camT); sun.position.copy(camT).addScaledVector(sunDir, 120);
    const sh = clamp(d * 0.75, 30, 70); if (Math.abs(sc.right - sh) > 1) { sc.left = sc.bottom = -sh; sc.right = sc.top = sh; sc.updateProjectionMatrix(); }
  }

  const clock = new THREE.Clock();
  let time = 0, firstFrame = null;
  const proj = new V3();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05); time += dt;
    if (snapAt && performance.now() > snapAt) { snapAt = 0; const d = pTarget - settled; settled = clamp(settled + (Math.abs(d) > 0.16 ? Math.sign(d) : 0), 0, N - 1); pTarget = settled; }
    p += (pTarget - p) * (1 - Math.exp(-dt * 3.0));
    if (!sail.on && Math.abs(pTarget - p) > 0.03) { lookYawT *= Math.exp(-dt * 4); lookPitchT *= Math.exp(-dt * 4); }
    lookYaw += (lookYawT - lookYaw) * (1 - Math.exp(-dt * 8)); lookPitch += (lookPitchT - lookPitch) * (1 - Math.exp(-dt * 8));
    shift += (shiftTarget - shift) * (1 - Math.exp(-dt * 4));
    if (Math.abs(night - nightTarget) > 0.001 || firstFrame === null) { night += (nightTarget - night) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(night - nightTarget) < 0.002) night = nightTarget; themers.forEach(f => f(night)); }
    if (sail.on) sailStep(dt, time);
    for (const f of ticks) f(time, dt);
    water.material.uniforms.time.value = time;
    placeCamera(time, dt);
    composer.render(dt);
    const st = sail.on ? sail.near : clamp(Math.round(p), 0, N - 1);
    if (st !== lastStation) { lastStation = st; emit('station', st); }
    emit('frame', sail.on ? sail.near : p);
    if (firstFrame === null) { firstFrame = true; canvas.dispatchEvent(new Event('world-ready')); }
  }
  requestAnimationFrame(frame);

  const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), sea = new THREE.Plane(new V3(0, 1, 0), 0), hitP = new V3();
  function cast(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const st = sail.on ? sail.near : Math.round(p);
    const hit = raycaster.intersectObjects(proxies, false).find(h => h.object.userData.a.station === st);
    return hit ? hit.object.userData.a : null;
  }

  return {
    stations: stations.map(s => s.name), anchors,
    get progress() { return p; }, get sailing() { return sail.on; }, get speed() { return sail.v; },
    on(ev, fn) { listeners[ev].push(fn); },
    goTo(i, instant = false) { if (sail.on) this.setMode('tour', i); settled = pTarget = clamp(i, 0, N - 1); snapAt = 0; if (instant) p = pTarget; },
    next() { this.goTo(Math.round(pTarget) + 1); }, prev() { this.goTo(Math.round(pTarget) - 1); },
    station() { return sail.on ? sail.near : clamp(Math.round(pTarget), 0, N - 1); },
    scrollBy(dy) {
      if (sail.on) { sail.zoom = clamp(sail.zoom * (1 + dy * 0.0012), 9, 46); return; }
      pTarget = clamp(pTarget + dy * 0.0011, Math.max(0, settled - 1), Math.min(N - 1, settled + 1)); snapAt = performance.now() + 170;
    },
    look(dx, dy) { lookYawT = clamp(lookYawT - dx * 0.005, sail.on ? -2.6 : -1.1, sail.on ? 2.6 : 1.1); lookPitchT = clamp(lookPitchT + dy * 0.003, -0.16, 0.34); },
    pointer(x, y) { mx = x; my = y; },
    key(name, down) { sail.keys[name] = down; },
    setMode(mode, to) {
      const on = mode === 'sail'; if (on === sail.on) return;
      blend = 2.4; lookYawT = lookPitchT = 0;
      if (on) {
        const s = stations[clamp(Math.round(p), 0, N - 1)], yaw = s.site.rotation.y, d = Math.max(s.halfW * 0.55 + 10, 21);
        sail.x = s.x + Math.sin(yaw) * d; sail.z = s.z + Math.cos(yaw) * d; sail.h = sail.camH = yaw + Math.PI; sail.v = 0; sail.dest = null; sail.keys = {};
        sailStep(0, time);
      } else { const i = to ?? (sail.nearest ?? 0); settled = pTarget = p = clamp(i, 0, N - 1); marker.material.opacity = 0; }
      sail.on = on; boat.visible = on; emit('mode', mode);
    },
    sailTo(i) { const s = stations[clamp(i, 0, N - 1)], yaw = s.site.rotation.y, d = Math.max(s.halfW * 0.55 + 10, 21); if (!sail.on) this.setMode('sail'); sail.dest = { x: s.x + Math.sin(yaw) * d, z: s.z + Math.cos(yaw) * d }; },
    mapData() { return { stations: stations.map(s => ({ x: s.x, z: s.z })), boat: { x: sail.x, z: sail.z, h: sail.h, on: sail.on } }; },
    setNight(on, instant = false) { nightTarget = on ? 1 : 0; if (instant) { night = nightTarget; themers.forEach(f => f(night)); } },
    setShift(v) { shiftTarget = v; },
    hover(cx, cy) { const a = cast(cx, cy); return a ? a.id : null; },
    // a click or tap: on a thing, it reacts and its id comes back; on the sea, rings spread (and the boat heads there)
    tap(cx, cy) {
      const a = cast(cx, cy);
      if (a) { a.react(); return a.id; }
      if (raycaster.ray.intersectPlane(sea, hitP) && hitP.distanceTo(camera.position) < 500) {
        ripple(hitP.x, hitP.z, 0.3, 4.5, 1.3); ripple(hitP.x, hitP.z, 0.3, 7, 1.7, 0.15);
        if (sail.on) sail.dest = { x: hitP.x, z: hitP.z };
      }
      return null;
    },
    react(id) { const a = anchors.find(q => q.id === id); if (a) a.react(); },
    // screen position of an anchor, in CSS pixels
    project(a) { a.obj.getWorldPosition(proj).project(camera); return { x: (proj.x * 0.5 + 0.5) * W, y: (-proj.y * 0.5 + 0.5) * Hh, front: proj.z < 1 }; },
    size() { return { W, H: Hh, aspect }; }
  };
}
