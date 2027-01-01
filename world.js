// The place: sky, lagoon, pier, lamp houses, lighthouse and the candle folk.
const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LAMP_COLORS = [0x9ff3ff, 0xff7fa6, 0xb8f28a, 0xa9b4ff, 0xff9fd0, 0xffdb5c, 0x5ff0d2, 0xd59bff, 0xffa24d, 0xff7a3d, 0xff6464, 0xfff0c9];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

const canvas = document.getElementById('world');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
const scene = new T.Scene(); scene.fog = new T.Fog(0, 34, 120);
const camera = new T.PerspectiveCamera(45, 1, .1, 600);

/* ---------- small building kit ---------- */
const ramp = new T.DataTexture(new Uint8Array([110, 185, 255]), 3, 1, T.RedFormat); ramp.needsUpdate = true;
const mats = {};
const mat = c => mats[c] ||= new T.MeshToonMaterial({ color: c, gradientMap: ramp });
const glowMat = c => mats['g' + c] ||= new T.MeshBasicMaterial({ color: c });
const geo = {
  box: new T.BoxGeometry(1, 1, 1), ball: new T.SphereGeometry(1, 20, 14), cyl: new T.CylinderGeometry(1, 1, 1, 18), cone: new T.ConeGeometry(1, 1, 18),
  ico: new T.IcosahedronGeometry(1), octa: new T.OctahedronGeometry(1), dode: new T.DodecahedronGeometry(1), cone6: new T.ConeGeometry(1, 1, 6),
  ring: new T.TorusGeometry(1, .08, 8, 40), bowl: new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dome: new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)
};
function mesh(parent, g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, shadow = true) {
  const o = new T.Mesh(typeof g === 'string' ? geo[g] : g, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = shadow; o.receiveShadow = shadow; parent.add(o); return o;
}
function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const glowTex = paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, '#ffffff90'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
function glow(parent, c, size, x = 0, y = 0, z = 0, o = .8) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
  s.scale.setScalar(size); s.position.set(x, y, z); parent.add(s); return s;
}
function label(parent, text, size, x, y, z, color = '#35103f', flat = false) {
  const tex = paint(512, 128, () => {}), draw = () => { const c = tex.image.getContext('2d'); c.clearRect(0, 0, 512, 128); c.font = '400 76px Caprasimo, Georgia, serif'; const w = c.measureText(text).width; if (w > 490) c.font = `400 ${76 * 490 / w}px Caprasimo, Georgia, serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(text, 256, 66); tex.needsUpdate = true; };
  draw(); document.fonts?.load('76px Caprasimo').then(draw, () => {});   // redraw once the lettering has arrived
  const o = { map: tex, transparent: true, depthWrite: false, fog: flat }, s = flat ? new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial(o)) : new T.Sprite(new T.SpriteMaterial(o));
  s.scale.set(size * 4, size, 1); s.position.set(x, y, z); parent.add(s); return s;
}
let seed = 7; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };

/* ---------- colour of the hour: one palette per stop ---------- */
const HOURS = [ // sky top, horizon, water, sunlight
  ['#43206b', '#ff8f93', '#5b2f80', '#ffc9b8'], ['#0f5878', '#c4eef0', '#23748f', '#eafcff'], ['#74205a', '#ffa9b5', '#8e3466', '#ffd6d4'],
  ['#1f7a80', '#d6f5cc', '#2a8f88', '#f6ffd9'], ['#4c61ab', '#e9cdf0', '#5d7dbd', '#f1e4ff'], ['#2b8597', '#ffe3b3', '#2f9f90', '#fff0cf'],
  ['#1c84b8', '#ffdb8c', '#1b9cae', '#fff3c4'], ['#0a8fa0', '#ffb47e', '#0fa09c', '#ffe0b8'], ['#33248a', '#cf72b8', '#45379a', '#d9c2ff'],
  ['#84304f', '#ffbb63', '#974560', '#ffdda3'], ['#43205a', '#ff8d4d', '#5e2d66', '#ffc49a'], ['#57293c', '#eb9580', '#683650', '#ffcdb0'],
  ['#1b4964', '#f6bfce', '#2a5f7d', '#ffeef0'], ['#321362', '#ff7691', '#46236f', '#ffc4cf']
].map(r => r.map(c => new T.Color(c)));
const hour = HOURS[0].map(c => c.clone()), tmpC = new T.Color();

const sky = new T.Mesh(new T.SphereGeometry(400, 32, 20), new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: hour[0] }, low: { value: hour[1] }, t: { value: 0 } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,low;uniform float t;varying vec3 p;
  float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float y=max(p.y,0.);vec3 c=mix(low,top,pow(smoothstep(0.,.62,y),.7));
  float a=atan(p.x,-p.z);float k=n(vec2(a*5.+t*.02,y*26.))*.65+n(vec2(a*13.,y*60.))*.35;
  c=mix(c,mix(low,vec3(1.),.35),smoothstep(.56,.62,k)*.5*smoothstep(0.,.05,y)*smoothstep(.42,.16,y));
  vec2 g=vec2(a*38.,asin(clamp(p.y,-1.,1.))*38.);float s=h(floor(g));vec2 q=fract(g)-.5;
  c+=step(.955,s)*smoothstep(.16,.03,length(q))*smoothstep(.15,.5,y)*(.55+.45*sin(t*2.+s*900.));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
}));
scene.add(sky);

const lampU = Array.from({ length: 14 }, () => new T.Vector4(0, 0, 0, 0)), lampC = Array.from({ length: 14 }, () => new T.Color(1, 1, 1));
const water = new T.Mesh(new T.PlaneGeometry(700, 700), new T.ShaderMaterial({
  uniforms: { deep: { value: hour[2] }, low: { value: hour[1] }, t: { value: 0 }, L: { value: lampU }, C: { value: lampC } },
  vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `uniform vec3 deep,low;uniform float t;uniform vec4 L[14];uniform vec3 C[14];varying vec3 w;
  float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float d=distance(w,cameraPosition);
  float r=n(w.xz*vec2(.5,1.5)+vec2(t*.25,t*.5))+.5*n(w.xz*vec2(1.3,3.4)-vec2(t*.4,t*.2));
  vec3 c=mix(deep*.86,deep*1.14,step(.72,r));c=mix(c,mix(deep,low,.55),step(1.06,r));
  for(int i=0;i<14;i++){float q=distance(w.xz,L[i].xz);c+=C[i]*L[i].w*(.5*exp(-q*.34)+.22*exp(-q*.12)*step(.78,r));}
  c=mix(c,low,smoothstep(30.,170.,d));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
}));
water.rotation.x = -Math.PI / 2; water.position.y = -.9; scene.add(water);

const hemi = new T.HemisphereLight(0xffffff, 0x7a4a8a, 1.5), sun = new T.DirectionalLight(0xffffff, 2);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
scene.add(hemi, sun, sun.target);
const nearLight = new T.PointLight(0xffffff, 0, 16, 1.4); scene.add(nearLight);

/* ---------- the route ---------- */
const STOPS = Array.from({ length: 14 }, (_, i) => V3(Math.sin(i * .95) * 9, 0, i === 13 ? -208 : -i * 15));
const RADIUS = STOPS.map((_, i) => i === 13 ? 10 : i ? 4.7 : 4);
const curve = new T.CatmullRomCurve3(STOPS), PATH = [];
for (let i = 0; i < 13; i++) for (let k = 0; k < 40; k++) { const u = (i + k / 40) / 13, p = curve.getPoint(u), d = curve.getTangent(u); PATH.push({ x: p.x, z: p.z, seg: i, yaw: Math.atan2(d.x, d.z) }); }

const planks = [], plankMesh = (() => {
  PATH.forEach((p, i) => {
    if ([p.seg, p.seg + 1].some(s => Math.hypot(p.x - STOPS[s].x, p.z - STOPS[s].z) < RADIUS[s] - .25)) return;
    planks.push({ ...p, y: -3, k: i % 40, tilt: rnd(-.05, .05), w: rnd(2.5, 2.8) });
  });
  const m = new T.InstancedMesh(new T.BoxGeometry(1, .16, .34), new T.MeshToonMaterial({ gradientMap: ramp }), planks.length);
  planks.forEach((_, i) => m.setColorAt(i, tmpC.set([0xc98a72, 0xb97a68, 0xd69a7d][i % 3]))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
})();
const dummy = new T.Object3D();
function raisePlanks(lit, dt, instant) {
  let moved = instant;
  planks.forEach((p, i) => {
    const goal = p.seg <= lit ? -.08 : -2.6; if (p.y === goal && !instant) return;
    p.wait = p.wait ?? p.k * .035; if (!instant && (p.wait -= dt) > 0) return;
    p.y = instant ? goal : p.y + (goal - p.y) * Math.min(1, dt * 5); if (Math.abs(p.y - goal) < .005) { p.y = goal; p.wait = undefined; }
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(0, p.yaw + p.tilt, 0); dummy.scale.set(p.w, 1, 1); dummy.updateMatrix(); plankMesh.setMatrixAt(i, dummy.matrix); moved = true;
  });
  if (moved) plankMesh.instanceMatrix.needsUpdate = true;
}
function canStand(x, z, lit) {
  for (let i = 0; i <= Math.min(13, lit + 1); i++) if (Math.hypot(x - STOPS[i].x, z - STOPS[i].z) < RADIUS[i] - .45) return true;
  for (const p of PATH) if (p.seg <= lit && (p.x - x) ** 2 + (p.z - z) ** 2 < 1.1) return true;
  return false;
}

/* ---------- decks, lamp houses and their seasons ---------- */
const WOOD = 0x8a4f5e, PALE = 0xe0a384;
function deck(i) {
  const g = new T.Group(), r = RADIUS[i]; g.position.copy(STOPS[i]); scene.add(g);
  mesh(g, new T.CylinderGeometry(r, r, .3, 40), PALE, 0, -.15); mesh(g, new T.CylinderGeometry(r + .14, r + .05, .34, 40), WOOD, 0, -.22);
  for (let k = -Math.floor(r); k <= r; k++) mesh(g, 'box', 0xc98a72, k, .003, 0, .05, .02, 2 * Math.sqrt(Math.max(0, r * r - k * k)) - .2, false).receiveShadow = true;
  for (let k = 0; k < 8; k++) mesh(g, 'cyl', WOOD, Math.sin(k * .785 + .4) * (r - .2), -1.2, Math.cos(k * .785 + .4) * (r - .2), .2, 2.2, .2);
  return g;
}
const flower = (g, x, z, c, h = .6) => { const f = new T.Group(); f.position.set(x, 0, z); g.add(f); mesh(f, 'cyl', 0x3d9a68, 0, h / 2, 0, .035, h, .035); for (let i = 0; i < 5; i++) mesh(f, 'ball', c, Math.sin(i * 1.257) * .13, h, Math.cos(i * 1.257) * .13, .11); mesh(f, 'ball', 0xffe27a, 0, h + .04, 0, .09); return f; };
const pine = (g, x, z, s, c = 0x2c8277, snow = true) => { const f = new T.Group(); f.position.set(x, 0, z); f.scale.setScalar(s); g.add(f); mesh(f, 'cyl', WOOD, 0, .3, 0, .13, .6, .13); [[.9, 1.1, .9], [.7, 1, 1.5], [.45, .9, 2.1]].forEach(([r, h, y]) => { mesh(f, 'cone', c, 0, y, 0, r, h, r); if (snow) mesh(f, 'cone', 0xf4fbff, 0, y + h * .3, 0, r * .46, h * .42, r * .46); }); return f; };
const gourd = (g, x, z, s) => { for (let i = 0; i < 6; i++) mesh(g, 'ball', i % 2 ? 0xff8b3d : 0xf2742c, x + Math.sin(i * 1.047) * .22 * s, .3 * s, z + Math.cos(i * 1.047) * .22 * s, .22 * s, .3 * s, .22 * s); mesh(g, 'cyl', 0x4a8a50, x, .66 * s, z, .05 * s, .22 * s, .05 * s); };
const brolly = (g, x, z, c, h = 1.9, s = 1) => { mesh(g, 'cyl', 0xfff1ea, x, h / 2, z, .04, h, .04); const d = mesh(g, 'dome', c, x, h - .25, z, s, .55 * s, s); mesh(g, 'ball', 0xfff1ea, x, h + .33 * s, z, .07); return d; };
const SEASON = [
  (g, p) => { const c = mat(0xbdf3fb); for (let i = 0; i < 3; i++) { const m = mesh(g, 'octa', c, p.x + rnd(-.4, .4), .5, p.z + rnd(-.4, .4), .2, rnd(.5, 1.1), .2); m.rotation.z = rnd(-.3, .3); } mesh(g, 'dome', 0xf6fcff, p.x, 0, p.z, .75, .3, .75); },
  (g, p) => { const s = new T.Shape(); s.moveTo(0, -.5); s.bezierCurveTo(-.9, .1, -.5, .75, 0, .3); s.bezierCurveTo(.5, .75, .9, .1, 0, -.5); const m = mesh(g, new T.ExtrudeGeometry(s, { depth: .15, bevelSize: .06, bevelThickness: .06, bevelSegments: 2 }), [0xff6d8f, 0xffb0bf][p.i % 2], p.x, 1.25, p.z, .7); m.rotation.y = p.a; mesh(g, 'cyl', WOOD, p.x, .5, p.z, .05, 1, .05); },
  (g, p) => { for (let i = 0; i < 5; i++) { const m = mesh(g, 'cyl', 0x5fb573, p.x + rnd(-.3, .3), .8, p.z + rnd(-.3, .3), .03, 1.6, .03); m.rotation.z = -.22; mesh(g, 'ball', 0xa5654c, m.position.x + .18, 1.62, m.position.z, .07, .24, .07); } },
  (g, p) => { brolly(g, p.x, p.z, [0x7f8dff, 0xffd76a, 0xff94b8][p.i % 3], rnd(1.3, 2), .75).rotation.z = rnd(-.2, .2); },
  (g, p) => { for (let i = 0; i < 3; i++) flower(g, p.x + rnd(-.45, .45), p.z + rnd(-.45, .45), [0xff8ac4, 0xffffff, 0xffb26b][(p.i + i) % 3], rnd(.5, 1)); },
  (g, p) => { if (p.i % 2) brolly(g, p.x, p.z, 0xffcf4a, 2.3, 1.1); else { mesh(g, 'ball', 0xff7d6b, p.x, .4, p.z, .4); mesh(g, 'ring', 0xffffff, p.x, .4, p.z, .4); } },
  (g, p) => { mesh(g, 'dome', 0xff8fa0, p.x, 0, p.z, .35, .8, .35); mesh(g, 'ball', 0xffc08a, p.x + .4, .2, p.z, .22, .5, .22); mesh(g, 'ball', 0x57d8c4, p.x - .3, .2, p.z + .25, .2, .65, .2); },
  (g, p) => { mesh(g, 'cyl', WOOD, p.x, .8, p.z, .04, 1.6, .04); const m = mesh(g, 'octa', glowMat(0xffe59a), p.x, 1.75, p.z, .22, .36, .22); glow(g, 0xffd27a, 1.3, p.x, 1.75, p.z, .4); m.rotation.y = .5; },
  (g, p) => { mesh(g, 'cyl', [0xd94f5c, 0x3f9f9a][p.i % 2], p.x, .4, p.z, .42, .8, .42); mesh(g, 'cyl', 0xfff0dc, p.x, .82, p.z, .44, .06, .44); mesh(g, 'ring', 0xffc457, p.x, .12, p.z, .42).rotation.x = Math.PI / 2; },
  (g, p) => { gourd(g, p.x, p.z, rnd(.9, 1.5)); if (p.i % 2) gourd(g, p.x + .6, p.z + .1, .7); },
  (g, p) => { for (let i = 0; i < 3; i++) { const m = mesh(g, 'cyl', 0x9a5a48, p.x + (i - 1) * .34 * (i < 2 ? 1 : 0) + (i === 0 ? .1 : 0), i === 2 ? .48 : .18, p.z, .18, 1, .18); m.rotation.z = 0; m.rotation.x = Math.PI / 2; } mesh(g, 'ball', 0xe0574d, p.x + .6, .15, p.z, .15); },
  (g, p) => { pine(g, p.x, p.z, rnd(.7, 1.15)); }
];
const HEADS = ['ico', 'ball', 'octa', 'dode', 'ball', 'cyl', 'ball', 'octa', 'cyl', 'ball', 'dode', 'ico'], HEADSCALE = [[.62], [.6], [.55, .85, .55], [.62], [.52, .7, .52], [.5, .9, .5], [.72, .5, .72], [.7], [.62, .6, .62], [.68, .56, .68], [.6], [.68]];

const LAMPS = [], DECKS = STOPS.map((_, i) => deck(i));
for (let i = 1; i <= 12; i++) {
  const d = DECKS[i], path = PATH[Math.min(i * 40, PATH.length - 1)].yaw, side = STOPS[i].x >= 0 ? 1 : -1;
  const a = path + side * Math.PI / 2;               // the stage faces away from this angle
  const g = new T.Group(); g.position.copy(V3(Math.sin(a) * 3, 0, Math.cos(a) * 3)); g.rotation.y = a + Math.PI; d.add(g);
  const c = LAMP_COLORS[i - 1], head = new T.MeshToonMaterial({ color: 0x6d5578, gradientMap: ramp, emissive: c, emissiveIntensity: 0 });
  mesh(g, 'cyl', WOOD, 0, .2, 0, .75, .4, .75); mesh(g, 'cyl', WOOD, 0, 1.5, 0, .15, 2.6, .15); mesh(g, 'cyl', 0xffd0b0, 0, 2.72, 0, .5, .12, .5);
  for (const x of [-.52, .52]) mesh(g, 'cyl', WOOD, x, 3.35, 0, .05, 1.35, .05);
  mesh(g, HEADS[i - 1], head, 0, 3.38, 0, ...HEADSCALE[i - 1]); mesh(g, i % 2 ? 'cone6' : 'dome', 0x5b2c64, 0, i % 2 ? 4.4 : 4.05, 0, 1, .8, 1); mesh(g, 'ball', 0xffd0b0, 0, i % 2 ? 4.85 : 4.9, 0, .1);
  const halo = glow(g, c, 6, 0, 3.4, 0, 0);
  label(g, MONTHS[i - 1], .42, 0, 1.15, .25, '#ffffff', true); mesh(g, 'box', 0x5b2c64, 0, 1.15, .2, 1.75, .46, .08);
  for (let k = 0; k < 7; k++) { const b = a + Math.PI + (k - 3) * .86 + (k > 2 ? .43 : -.43) * 1; if (Math.abs(Math.sin(b - path)) < .5 || Math.cos(b - a) < -.1) continue; SEASON[i - 1](d, { x: Math.sin(b) * 4, z: Math.cos(b) * 4, a: b + Math.PI, i: k }); }
  for (const k of [-1, 1]) SEASON[i - 1](d, { x: Math.sin(a + k * .55) * 4, z: Math.cos(a + k * .55) * 4, a: a + Math.PI, i: k + 2 });
  const w = V3(); g.getWorldPosition(w); lampU[i - 1].set(w.x, 0, w.z, 0); lampC[i - 1].set(c);
  LAMPS.push({ i, a, head, halo, w, on: 0, goal: 0, c });
}

/* ---------- the lighthouse ---------- */
const tower = new T.Group(); DECKS[13].add(tower); const TOWER_R = 2.9;
mesh(tower, 'cyl', WOOD, 0, .3, 0, 2.8, .6, 2.8);
for (let i = 0; i < 6; i++) { const r = 2.1 - i * .17; mesh(tower, new T.CylinderGeometry(r - .17, r, 2.3, 28), i % 2 ? 0xff7f78 : 0xffe9df, 0, 1.7 + i * 2.3); }
mesh(tower, 'cyl', 0x5b2c64, 0, 14.4, 0, 1.75, .3, 1.75); mesh(tower, 'ring', 0x5b2c64, 0, 15.1, 0, 1.65).rotation.x = Math.PI / 2;
const bigHead = new T.MeshToonMaterial({ color: 0x6d5578, gradientMap: ramp, emissive: 0xffc890, emissiveIntensity: 0 });
mesh(tower, 'cyl', bigHead, 0, 15.6, 0, .9, 2, .9); mesh(tower, 'cone', 0x5b2c64, 0, 17.3, 0, 1.6, 1.6, 1.6); mesh(tower, 'ball', 0xffd0b0, 0, 18.2, 0, .18);
mesh(tower, 'box', 0x5b2c64, 0, 1.5, 2.02, 1.1, 2, .2); mesh(tower, 'ball', 0xffd0b0, .35, 1.5, 2.16, .08);
for (const y of [5.4, 8.6, 11.6]) mesh(tower, 'ball', glowMat(0xffd9a0), 0, y, 1.98 - y * .073, .3, .42, .12, false);
const bigHalo = glow(tower, 0xffc890, 12, 0, 15.6, 0, 0), beams = new T.Group(); beams.position.y = 15.6; tower.add(beams);
const beamMat = new T.MeshBasicMaterial({ color: 0xffe2bd, map: paint(4, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); }), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
for (const s of [-1, 1]) { const b = mesh(beams, new T.ConeGeometry(5, 60, 24, 1, true), beamMat, 30 * s, 0, 0, 1, 1, 1, false); b.rotation.z = s * Math.PI / 2; }
lampU[12].set(STOPS[13].x, 0, STOPS[13].z, 0); lampC[12].set(0xffb07a);
// things to do at the lighthouse
const SPOTS = { stone: { a: -1.9, name: 'Skip a stone' }, bells: { a: 1.9, name: 'Play the bells' }, wish: { a: Math.PI, name: 'Send up a wish' } };
for (const k in SPOTS) { const s = SPOTS[k]; s.pos = STOPS[13].clone().add(V3(Math.sin(s.a) * 7.2, 0, Math.cos(s.a) * 7.2)); s.g = new T.Group(); s.g.position.copy(s.pos); s.g.rotation.y = s.a + Math.PI; scene.add(s.g); }
for (let i = 0; i < 7; i++) mesh(SPOTS.stone.g, 'ball', [0xb9a5c9, 0x9784ad, 0xd7c4de][i % 3], -1.6 + rnd(-.4, .4), .12 + (i > 4 ? .2 : 0), -1 + rnd(-.3, .3), .28, .13, .22);
for (let i = 0; i < 4; i++) { const m = mesh(SPOTS.wish.g, 'cyl', [0xffc08a, 0xff9fb0, 0xffe2a8, 0xffb26b][i], -1.5 + i * .9, .35, -1.3, .3, .7, .3); glow(SPOTS.wish.g, 0xffb070, 1.2, m.position.x, .4, -1.2, .5); }
const BELLS = Array.from({ length: 8 }, (_, i) => { const g = new T.Group(), h = 2.9 - i * .17; g.position.set(-2.45 + i * .7, 0, -.4); SPOTS.bells.g.add(g); mesh(g, 'cyl', WOOD, 0, h / 2, -.2, .05, h, .05); const b = mesh(g, 'dome', [0xff8a8a, 0xffb36b, 0xffe07a, 0x9fe08a, 0x6fe0cc, 0x7fb6ff, 0xb59bff, 0xff9fd6][i], 0, h - .35, .1, .3 - i * .014, .42 - i * .02, .3 - i * .014); mesh(g, 'ball', WOOD, 0, h - .38, .1, .08); return { x: g.position.x, y: h - .2, b, swing: 0 }; });

/* ---------- far islands and floating things ---------- */
for (let i = 0; i < 46; i++) {
  const t = rnd(0, 1), s = i % 2 ? 1 : -1, g = new T.Group(), k = rnd(.8, 2.4); g.position.set(s * rnd(17, 60), -1.1, 15 - t * 250); g.scale.setScalar(k); scene.add(g);
  mesh(g, 'ico', [0x8d5f8c, 0xa06c86, 0x755284][i % 3], 0, 0, 0, 1.6, .9, 1.3, false); mesh(g, 'ico', [0x8d5f8c, 0xa06c86, 0x755284][i % 3], 1, -.1, .6, .9, .6, .9, false);
  if (i % 3) pine(g, 0, 0, rnd(.7, 1.1), [0x3f8f7c, 0x8c4f86, 0xc96a72][i % 3], i % 5 === 0).position.y = .6;
}
const floats = Array.from({ length: 26 }, (_, i) => { const g = new T.Group(); g.position.set((i % 2 ? 1 : -1) * rnd(8, 22) , -.75, 8 - i * 8.6); scene.add(g); mesh(g, 'bowl', [0xff9fb0, 0xffd08a, 0xfff1ea][i % 3], 0, .25, 0, .45, .28, .45, false); mesh(g, 'ball', glowMat(0xffe0a0), 0, .28, 0, .12, .2, .12, false); glow(g, 0xffb070, 1.7, 0, .35, 0, .55); return { g, p: rnd(0, 6) }; });

/* ---------- candle folk ---------- */
function candle(wax, scarf, flame) {
  const g = new T.Group(), body = new T.Group(); g.add(body); scene.add(g);
  const prof = [[0, 0], [.46, 0], [.5, .1], [.43, .45], [.4, .95], [.43, 1.12], [.36, 1.25], [.16, 1.22], [0, 1.16]].map(p => new T.Vector2(...p));
  mesh(body, new T.LatheGeometry(prof, 26), wax, 0, .16);
  [[1.05, .9], [1.9, .68], [2.7, .95], [4, .75], [5.2, .88]].forEach(([a, y]) => { mesh(body, 'ball', wax, Math.sin(a) * .4, y + .22, Math.cos(a) * .4, .1, .28, .09); });
  const s = mesh(body, 'ring', scarf, 0, .7, 0, .41, .41, 1.5); s.rotation.x = Math.PI / 2; const tail = mesh(body, 'box', scarf, -.24, .5, .44, .15, .42, .06); tail.rotation.z = -.15;
  const eyes = [-.15, .15].map(x => mesh(body, 'ball', glowMat(0x35103f), x, 1, .375, .052, .085, .03, false));
  for (const x of [-.26, .26]) mesh(body, 'ball', 0xff9a9a, x, .88, .335, .06, .035, .02, false);
  const feet = [-.18, .18].map(x => mesh(g, 'ball', scarf, x, .1, .05, .14, .1, .2));
  const arms = [-1, 1].map(k => { const a = new T.Group(); a.position.set(k * .42, .78, 0); body.add(a); mesh(a, 'ball', wax, k * .07, -.14, .02, .09, .2, .09); return a; });
  mesh(body, 'cyl', 0x35103f, 0, 1.42, 0, .025, .16, .025, false);
  const f = new T.Group(); f.position.y = 1.5; body.add(f); const fm = glowMat(flame);
  mesh(f, 'ball', fm, 0, .1, 0, .13, .14, .13, false); mesh(f, 'cone', fm, 0, .31, 0, .115, .34, .115, false); mesh(f, 'ball', glowMat(0xffffff), 0, .1, .07, .06, .09, .07, false); glow(f, flame, 2.1, 0, .18, 0, .6);
  return { g, body, feet, arms, eyes, f, yaw: 0, walk: 0, speed: 0, mood: '', moodT: 0, blink: 2 };
}
function animateFolk(c, t, dt) {
  c.walk += dt * (c.speed > .2 ? 11 : 0); const k = Math.min(1, c.speed / 3), s = Math.sin(c.walk);
  c.feet.forEach((f, i) => { const q = i ? s : -s; f.position.z = .05 + q * .2 * k; f.position.y = .1 + Math.max(0, Math.cos(c.walk) * (i ? 1 : -1)) * .12 * k; });
  c.body.position.y = Math.abs(s) * .07 * k + Math.sin(t * 2 + c.yaw) * .012; c.body.rotation.set(k * .08, 0, s * .05 * k);
  c.arms[0].rotation.set(s * .6 * k, 0, -.2); c.arms[1].rotation.set(-s * .6 * k, 0, .2);
  c.f.scale.set(1 + Math.sin(t * 13 + c.walk) * .06, 1 + Math.sin(t * 9) * .1, 1); c.f.rotation.x = -k * .5; c.f.rotation.z = Math.sin(t * 5) * .08;
  let hop = 0, spin = 0; if (c.moodT > 0) { c.moodT -= dt; const m = c.moodT; if (c.mood === 'wave') c.arms[1].rotation.z = 2.5 + Math.sin(t * 13) * .4; if (c.mood === 'hop') { hop = Math.abs(Math.sin(m * 6)) * .7; c.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 2.2); } if (c.mood === 'spin') { spin = m * 8; hop = .12; c.arms.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * 1.5); } }
  c.g.position.y = hop; c.g.rotation.y = c.yaw + spin;
  if ((c.blink -= dt) < 0) c.blink = 2 + Math.random() * 3; c.eyes.forEach(e => e.scale.y = c.blink < .12 ? .012 : .085);
}

/* ---------- sparks: fireworks, splashes, celebrations ---------- */
const N = 2600, sp = { pos: new Float32Array(N * 3).fill(-999), col: new Float32Array(N * 3), vel: new Float32Array(N * 3), life: new Float32Array(N), c: new Float32Array(N * 3), g: new Float32Array(N), next: 0 };
const sparkGeo = new T.BufferGeometry(); sparkGeo.setAttribute('position', new T.BufferAttribute(sp.pos, 3)); sparkGeo.setAttribute('color', new T.BufferAttribute(sp.col, 3));
const sparks = new T.Points(sparkGeo, new T.PointsMaterial({ size: .5, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); sparks.frustumCulled = false; scene.add(sparks);
function burst(p, color, n = 40, speed = 4, grav = 4, life = 1.2) {
  tmpC.set(color); for (let i = 0; i < n; i++) { const k = sp.next = (sp.next + 1) % N, u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - u * u), s = speed * (.75 + Math.random() * .35); sp.pos.set([p.x, p.y, p.z], k * 3); sp.vel.set([Math.cos(a) * r * s, u * s, Math.sin(a) * r * s], k * 3); sp.c.set([tmpC.r, tmpC.g, tmpC.b], k * 3); sp.life[k] = life * (.7 + Math.random() * .6); sp.g[k] = grav; }
}
function updateSparks(dt) {
  for (let i = 0; i < N; i++) { if (sp.life[i] <= 0) continue; sp.life[i] -= dt; const j = i * 3; if (sp.life[i] <= 0) { sp.pos[j + 1] = -999; continue; } sp.vel[j + 1] -= sp.g[i] * dt; const f = Math.min(1, sp.life[i]); for (let q = 0; q < 3; q++) { sp.vel[j + q] *= 1 - dt * .8; sp.pos[j + q] += sp.vel[j + q] * dt; sp.col[j + q] = sp.c[j + q] * f * 1.6; } }
  sparkGeo.attributes.position.needsUpdate = sparkGeo.attributes.color.needsUpdate = true;
}

/* ---------- painted scene for a month with no photo ---------- */
function paintMemory(cv, m) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, h = HOURS[m + 1].map(c => '#' + c.getHexString()), lamp = '#' + tmpC.set(LAMP_COLORS[m]).getHexString(), R = n => { const v = Math.sin(n * 91.7 + m * 13) * 4375.5; return v - Math.floor(v); };
  const g = x.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, h[0]); g.addColorStop(1, h[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = lamp; x.beginPath(); x.arc(W * (.25 + R(1) * .5), H * .3, 62, 0, 7); x.fill();
  [[.56, h[2] + '88'], [.63, h[2]], [.74, h[0]]].forEach(([y, c], k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 24; i++) x.lineTo(i * W / 24, H * y - Math.sin(i * .5 + k * 2 + m) * 26); x.lineTo(W, H); x.fill(); });
  for (let i = 0; i < 9; i++) { const px = R(i + 3) * W, py = H * .7 + R(i + 20) * 40, s = 30 + R(i + 40) * 40; x.fillStyle = [h[2], h[0]][i % 2]; x.beginPath(); if (m < 2 || m > 9) { x.moveTo(px - s * .5, py); x.lineTo(px, py - s * 2); x.lineTo(px + s * .5, py); } else x.arc(px, py - s * .6, s * .7, 0, 7); x.fill(); }
  const snow = m === 0 || m === 11, rain = m === 3; x.strokeStyle = x.fillStyle = '#ffffffb0'; x.lineWidth = 3;
  if (snow || rain || m === 7) for (let i = 0; i < 60; i++) { const px = R(i + 60) * W, py = R(i + 200) * H * .8; x.beginPath(); if (rain) { x.moveTo(px, py); x.lineTo(px - 6, py + 22); x.stroke(); } else { x.arc(px, py, 1.5 + R(i) * 3, 0, 7); x.fill(); } }
  if (m === 2) { x.fillStyle = '#ff7f78'; x.beginPath(); x.moveTo(560, 90); x.lineTo(600, 140); x.lineTo(560, 210); x.lineTo(520, 140); x.fill(); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(560, 210); x.quadraticCurveTo(600, 330, 420, 400); x.stroke(); }
  [[W * .43, '#ffe9df', '#3fa8a0'], [W * .57, '#ffc3c8', '#ffb43d']].forEach(([px, wax, sc], i) => { const y = H * .9, s = 1 - i * .08; x.save(); x.translate(px, y); x.scale(s, s); x.rotate((i ? -1 : 1) * .05); x.fillStyle = wax; x.beginPath(); x.roundRect(-42, -150, 84, 150, [34, 34, 18, 18]); x.fill(); x.fillStyle = sc; x.fillRect(-45, -82, 90, 17); x.fillRect(i ? 14 : -32, -74, 18, 42); x.fillStyle = '#35103f'; for (const e of [-15, 15]) { x.beginPath(); x.ellipse(e, -113, 5, 9, 0, 0, 7); x.fill(); } x.shadowColor = '#ffb050'; x.shadowBlur = 40; x.fillStyle = '#ffd56b'; x.beginPath(); x.moveTo(0, -206); x.quadraticCurveTo(26, -165, 0, -154); x.quadraticCurveTo(-26, -165, 0, -206); x.fill(); x.restore(); });
  if (rain) { x.fillStyle = '#ffd76a'; x.beginPath(); x.arc(W / 2, H * .57, 140, Math.PI, 0); x.fill(); x.fillStyle = '#fff1ea'; x.fillRect(W / 2 - 3, H * .55, 6, 130); }
}
