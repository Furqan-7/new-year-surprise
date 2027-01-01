// The place: sky, lagoon, pier, lamp houses, and the lighthouse.
const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LAMP_COLORS = [0x9ff3ff, 0xff7fa6, 0xb8f28a, 0xa9b4ff, 0xff9fd0, 0xffdb5c, 0x5ff0d2, 0xd59bff, 0xffa24d, 0xff7a3d, 0xff6464, 0xfff0c9];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

const canvas = document.getElementById('world');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
const scene = new T.Scene(); scene.fog = new T.Fog(0, 34, 120);
const camera = new T.PerspectiveCamera(45, 1, .1, 600);

/* ---------- small building kit ---------- */
function paint(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
// Timber: grain, knots and weathering, used as both colour and relief.
const grain = (rows, rx, ry) => { const t = paint(512, 512, x => { let q = 5; const R = (a, b) => (q = q * 16807 % 2147483647, a + (b - a) * q / 2147483647), h = 512 / rows; for (let k = 0; k < rows; k++) { const v = R(178, 250); x.fillStyle = `rgb(${v},${v * .97},${v * .94})`; x.fillRect(0, k * h, 512, h); for (let i = 0; i < 46; i++) { x.strokeStyle = `rgba(70,35,20,${R(.04, .24)})`; x.lineWidth = R(.5, 2); const y = k * h + R(2, h - 2), w = R(1, 4), f = R(.005, .02), p = R(0, 6); x.beginPath(); for (let u = 0; u <= 512; u += 16) x.lineTo(u, Math.max(k * h + 1, Math.min(k * h + h - 1, y + Math.sin(u * f + p) * w))); x.stroke(); } if (R(0, 1) > .5) { x.fillStyle = 'rgba(70,35,20,.45)'; x.beginPath(); x.ellipse(R(40, 470), k * h + h / 2, R(6, 12), Math.min(h * .3, 6), 0, 0, 7); x.fill(); } if (rows > 1) { x.fillStyle = '#2b1712'; x.fillRect(0, k * h, 512, 2.5); } } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const TIMBER = grain(1, 1, 1), DECKING = grain(16, 1, 1), ROUGH = paint(128, 128, x => { const d = x.createImageData(128, 128); for (let i = 0; i < 16384; i++) { const v = 130 + Math.random() * 120; d.data.set([v, v, v, 255], i * 4); } x.putImageData(d, 0, 0); }); ROUGH.wrapS = ROUGH.wrapT = T.RepeatWrapping; ROUGH.repeat.set(2, 2);
const wooden = [0x8a4f5e, 0x9a5a48, 0xa8624d], mats = {};
const mat = c => mats[c] ||= wooden.includes(c) ? new T.MeshStandardMaterial({ color: new T.Color(c).lerp(new T.Color(0x6a4230), .7), map: TIMBER, bumpMap: TIMBER, bumpScale: 2, roughness: .85 }) : c === 0xe0a384 ? new T.MeshStandardMaterial({ color: 0xb98a66, map: DECKING, bumpMap: DECKING, bumpScale: 1.4, roughness: .8 }) : new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.86), roughness: c === 0xbdf3fb || c === 0xc8f6ff ? .12 : .68, bumpMap: ROUGH, bumpScale: .35 });
const glowMat = c => mats['g' + c] ||= new T.MeshBasicMaterial({ color: c });
function rockGeo() { const g = new T.IcosahedronGeometry(1, 5), a = g.attributes.position, v = V3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); const n = Math.sin(v.x * 3.1 + 1) * Math.cos(v.z * 2.7) * .16 + Math.sin(v.y * 7 + v.x * 5) * .07 + Math.sin(v.z * 13 + v.y * 9) * .035 + Math.sin(v.x * 23 + v.z * 19) * .018; v.multiplyScalar(1 + n); a.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
// One fir: tiers of drooping, ragged boughs.
function firGeo(snow) { const P = [], C = [], I = [], gr = new T.Color(), wh = new T.Color(0xf3f8ff); for (let k = 0; k < 9; k++) { const u = k / 9, y = .45 + u * 2.15, R = (1 - u) ** .85 * .92 + .07, b = P.length / 3, n = 34; P.push(0, y + .48, 0); C.push(.75, .85, .75); for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k, q = R * (i % 2 ? .66 : 1) * (.88 + .2 * Math.sin(i * 7.3 + k * 3)); P.push(Math.sin(a) * q, y - (i % 2 ? -.06 : .1) - q * .1, Math.cos(a) * q); gr.setRGB(.55, .6, .55).multiplyScalar(i % 2 ? .6 : 1.25); if (snow && i % 2 === 0) gr.setRGB(2.2, 2.3, 2.5); C.push(gr.r, gr.g, gr.b); I.push(b, b + 1 + i, b + 1 + (i + 1) % n); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const FIR = [firGeo(false), firGeo(true)], firMat = c => mats['f' + c] ||= new T.MeshStandardMaterial({ color: c, vertexColors: true, roughness: .95, side: T.DoubleSide });
const geo = {
  box: new T.BoxGeometry(1, 1, 1), ball: new T.SphereGeometry(1, 20, 14), cyl: new T.CylinderGeometry(1, 1, 1, 18), cone: new T.ConeGeometry(1, 1, 18),
  ico: new T.IcosahedronGeometry(1), rock: rockGeo(), octa: new T.OctahedronGeometry(1), dode: new T.DodecahedronGeometry(1), cone6: new T.ConeGeometry(1, 1, 6),
  ring: new T.TorusGeometry(1, .08, 8, 40), bowl: new T.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), dome: new T.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)
};
function mesh(parent, g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, shadow = true) {
  const o = new T.Mesh(typeof g === 'string' ? geo[g] : g, typeof m === 'number' ? mat(m) : m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = shadow; o.receiveShadow = shadow; parent.add(o); return o;
}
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
  vertexShader: 'varying vec3 p0;void main(){p0=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform vec3 top,low;uniform float t;varying vec3 p0;
  float h(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 v){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(v);v=mat2(1.6,1.2,-1.2,1.6)*v+7.;a*=.5;}return s;}
  void main(){vec3 p=normalize(p0);float y=max(p.y,0.);vec3 sd=normalize(vec3(.42,.17,-1.)),c=mix(low,top,pow(smoothstep(0.,.75,y),.62));
  float g=max(dot(p,sd),0.);c+=low*(.28*pow(g,6.)+.5*pow(g,90.));c=mix(c,vec3(1.,.95,.86),smoothstep(.9982,.9988,g));
  vec2 q=p.xz/(p.y+.16)*.85+vec2(t*.006,0.);float m=fb(q*1.3)*.7,d=fb(q+m),d2=fb(q+vec2(.13,-.2)+m),k=smoothstep(.46,.78,d)*smoothstep(.015,.14,y);
  float lit=clamp(.5+(d-d2)*3.2,0.,1.);vec3 cl=mix(mix(top,low,.38)*.92,mix(low,vec3(1.),.5)*1.05,lit);cl+=low*.35*pow(g,5.);c=mix(c,cl,k*.9);
  vec2 sg=vec2(atan(p.x,-p.z)*60.,asin(clamp(p.y,-1.,1.))*60.);float s=h(floor(sg));vec2 o=fract(sg)-.5;
  c+=step(.965,s)*smoothstep(.07,.0,length(o))*smoothstep(.2,.6,y)*(1.-k)*(1.-smoothstep(.15,.45,dot(top,vec3(.33))))*(.6+.4*sin(t*1.5+s*900.))*.9;
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
}));
scene.add(sky);

const lampU = Array.from({ length: 14 }, () => new T.Vector4(0, 0, 0, 0)), lampC = Array.from({ length: 14 }, () => new T.Color(1, 1, 1));
const water = new T.Mesh(new T.PlaneGeometry(700, 700), new T.ShaderMaterial({
  uniforms: { deep: { value: hour[2] }, top: { value: hour[0] }, low: { value: hour[1] }, t: { value: 0 }, L: { value: lampU }, C: { value: lampC } },
  vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `uniform vec3 deep,low,top;uniform float t;uniform vec4 L[14];uniform vec3 C[14];varying vec3 w;
  float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float wave(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p+t*vec2(.35,.5)*(1.+float(i)*.35));p=mat2(1.5,1.1,-1.1,1.5)*p;a*=.5;}return s;}
  void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;vec2 q=w.xz*vec2(.42,.7);float e=.06+d*.004,a=wave(q);
  float s=.62/(1.+d*.022);vec3 N=normalize(vec3((a-wave(q+vec2(e,0.)))/e*s,1.,(a-wave(q+vec2(0.,e)))/e*s));
  float f=.03+.97*pow(1.-max(dot(N,v),0.),4.);vec3 r=reflect(-v,N);r.y=abs(r.y);
  vec3 sky=mix(low,top,pow(smoothstep(0.,.75,r.y),.62)),c=mix(deep*(.3+.5*a),sky*.96,clamp(f,0.,.92));
  c+=mix(low,vec3(1.),.5)*pow(max(dot(r,normalize(vec3(.42,.17,-1.))),0.),220.)*1.6;
  for(int i=0;i<14;i++){vec3 k=vec3(L[i].x,4.2,L[i].z)-w;float l=length(k);c+=C[i]*L[i].w*(pow(max(dot(r,k/l),0.),40.)*1.1*exp(-l*.03)+.16*exp(-l*.25));}
  c=mix(c,low,smoothstep(45.,190.,d)*.9);gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
}));
water.rotation.x = -Math.PI / 2; water.position.y = -.9; scene.add(water);

const hemi = new T.HemisphereLight(0xffffff, 0x7a4a8a, .75), sun = new T.DirectionalLight(0xffffff, 2.9);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
scene.add(hemi, sun, sun.target);
const nearLight = new T.PointLight(0xffffff, 0, 16, 1.4); scene.add(nearLight);

// Surfaces pick up the real sky: it is baked to a small environment map as the hour changes.
const pm = new T.PMREMGenerator(renderer), envScene = new T.Scene(); const envSky = sky.material.clone(); envScene.add(new T.Mesh(sky.geometry, envSky)); const WHITE = new T.Color(0xffffff); let envAt = -9, envRT = null;
function lightFromSky(at) { if (Math.abs(at - envAt) < .34) return; envAt = at; envSky.uniforms.top.value.copy(hour[0]).lerp(WHITE, .3); envSky.uniforms.low.value.copy(hour[1]).lerp(WHITE, .5); const o = envRT; envRT = pm.fromScene(envScene, .02, .1, 600); scene.environment = envRT.texture; o?.dispose(); }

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
  const m = new T.InstancedMesh(new T.BoxGeometry(1, .16, .34), new T.MeshStandardMaterial({ map: TIMBER, bumpMap: TIMBER, bumpScale: 2.5, roughness: .82 }), planks.length);
  planks.forEach((_, i) => m.setColorAt(i, tmpC.set([0xb98a66, 0xa67857, 0xc79873][i % 3]))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m;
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
  for (let k = 0; k < 8; k++) mesh(g, 'cyl', WOOD, Math.sin(k * .785 + .4) * (r - .2), -1.2, Math.cos(k * .785 + .4) * (r - .2), .2, 2.2, .2);
  return g;
}
const flower = (g, x, z, c, h = .6) => { const f = new T.Group(); f.position.set(x, 0, z); g.add(f); mesh(f, 'cyl', 0x3d9a68, 0, h / 2, 0, .035, h, .035); for (let i = 0; i < 5; i++) mesh(f, 'ball', c, Math.sin(i * 1.257) * .13, h, Math.cos(i * 1.257) * .13, .11); mesh(f, 'ball', 0xffe27a, 0, h + .04, 0, .09); return f; };
const pine = (g, x, z, s, c = 0x2f6a55, snow = true) => { const f = new T.Group(); f.position.set(x, 0, z); f.scale.setScalar(s); g.add(f); mesh(f, 'cyl', WOOD, 0, .3, 0, .13, .6, .13); mesh(f, FIR[+snow], firMat(c)); return f; };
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
  const c = LAMP_COLORS[i - 1], head = new T.MeshStandardMaterial({ color: 0x8b86a0, roughness: .12, metalness: .15, emissive: c, emissiveIntensity: 0 });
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
const bigHead = new T.MeshStandardMaterial({ color: 0x8b86a0, roughness: .12, emissive: 0xffc890, emissiveIntensity: 0 });
mesh(tower, 'cyl', bigHead, 0, 15.6, 0, .9, 2, .9); mesh(tower, 'cone', 0x5b2c64, 0, 17.3, 0, 1.6, 1.6, 1.6); mesh(tower, 'ball', 0xffd0b0, 0, 18.2, 0, .18);
mesh(tower, 'box', 0x5b2c64, 0, 1.5, 2.02, 1.1, 2, .2); mesh(tower, 'ball', 0xffd0b0, .35, 1.5, 2.16, .08);
for (const y of [5.4, 8.6, 11.6]) mesh(tower, 'ball', glowMat(0xffd9a0), 0, y, 1.98 - y * .073, .3, .42, .12, false);
const bigHalo = glow(tower, 0xffc890, 12, 0, 15.6, 0, 0), beams = new T.Group(); beams.position.y = 15.6; tower.add(beams);
const beamMat = new T.MeshBasicMaterial({ color: 0xffe2bd, map: paint(4, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); }), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
for (const s of [-1, 1]) { const b = mesh(beams, new T.ConeGeometry(5, 60, 24, 1, true), beamMat, 30 * s, 0, 0, 1, 1, 1, false); b.rotation.z = s * Math.PI / 2; }
lampU[12].set(STOPS[13].x, 0, STOPS[13].z, 0); lampC[12].set(0xffb07a);
// things to do at the lighthouse
const SPOTS = { stone: { a: -1.9, name: 'Skip a stone' }, bells: { a: 1.9, name: 'Play the bells' }, wish: { a: Math.PI, name: 'Send up a wish' }, balloon: { a: -.72, name: 'Ride the balloon' } };
for (const k in SPOTS) { const s = SPOTS[k]; s.pos = STOPS[13].clone().add(V3(Math.sin(s.a) * 7.2, 0, Math.cos(s.a) * 7.2)); s.g = new T.Group(); s.g.position.copy(s.pos); s.g.rotation.y = s.a + Math.PI; scene.add(s.g); }
for (let i = 0; i < 7; i++) mesh(SPOTS.stone.g, 'ball', [0xb9a5c9, 0x9784ad, 0xd7c4de][i % 3], -1.6 + rnd(-.4, .4), .12 + (i > 4 ? .2 : 0), -1 + rnd(-.3, .3), .28, .13, .22);
for (let i = 0; i < 4; i++) { const m = mesh(SPOTS.wish.g, 'cyl', [0xffc08a, 0xff9fb0, 0xffe2a8, 0xffb26b][i], -1.5 + i * .9, .35, -1.3, .3, .7, .3); glow(SPOTS.wish.g, 0xffb070, 1.2, m.position.x, .4, -1.2, .5); }
const BELLS = Array.from({ length: 8 }, (_, i) => { const g = new T.Group(), h = 2.9 - i * .17; g.position.set(-2.45 + i * .7, 0, -.4); SPOTS.bells.g.add(g); mesh(g, 'cyl', WOOD, 0, h / 2, -.2, .05, h, .05); const b = mesh(g, 'dome', [0xff8a8a, 0xffb36b, 0xffe07a, 0x9fe08a, 0x6fe0cc, 0x7fb6ff, 0xb59bff, 0xff9fd6][i], 0, h - .35, .1, .3 - i * .014, .42 - i * .02, .3 - i * .014); mesh(g, 'ball', WOOD, 0, h - .38, .1, .08); return { x: g.position.x, y: h - .2, b, swing: 0 }; });

/* ---------- far islands and floating things ---------- */
for (let i = 0; i < 46; i++) {
  const t = rnd(0, 1), s = i % 2 ? 1 : -1, g = new T.Group(), k = rnd(.8, 2.4); g.position.set(s * rnd(17, 60), -1.1, 15 - t * 250); g.scale.setScalar(k); scene.add(g);
  mesh(g, 'rock', [0x6f6470, 0x7d6a6c, 0x5e5866][i % 3], 0, 0, 0, 1.6, .9, 1.3, false); mesh(g, 'rock', [0x6f6470, 0x7d6a6c, 0x5e5866][i % 3], 1, -.1, .6, .9, .6, .9, false);
  if (i % 3) pine(g, 0, 0, rnd(.7, 1.1), [0x3c6b55, 0x4a6e4c, 0x2f5f58][i % 3], i % 5 === 0).position.y = .6;
}
const floats = Array.from({ length: 26 }, (_, i) => { const g = new T.Group(); g.position.set((i % 2 ? 1 : -1) * rnd(8, 22) , -.75, 8 - i * 8.6); scene.add(g); mesh(g, 'bowl', [0xff9fb0, 0xffd08a, 0xfff1ea][i % 3], 0, .25, 0, .45, .28, .45, false); mesh(g, 'ball', glowMat(0xffe0a0), 0, .28, 0, .12, .2, .12, false); glow(g, 0xffb070, 1.7, 0, .35, 0, .55); return { g, p: rnd(0, 6) }; });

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
function paintMemory(cv, m, looks) {
  const x = cv.getContext('2d'), W = cv.width, H = cv.height, h = HOURS[m + 1].map(c => '#' + c.getHexString()), lamp = '#' + tmpC.set(LAMP_COLORS[m]).getHexString(), R = n => { const v = Math.sin(n * 91.7 + m * 13) * 4375.5; return v - Math.floor(v); };
  const g = x.createLinearGradient(0, 0, 0, H * .7); g.addColorStop(0, h[0]); g.addColorStop(1, h[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = lamp; x.beginPath(); x.arc(W * (.25 + R(1) * .5), H * .3, 62, 0, 7); x.fill();
  [[.56, h[2] + '88'], [.63, h[2]], [.74, h[0]]].forEach(([y, c], k) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 24; i++) x.lineTo(i * W / 24, H * y - Math.sin(i * .5 + k * 2 + m) * 26); x.lineTo(W, H); x.fill(); });
  for (let i = 0; i < 9; i++) { const px = R(i + 3) * W, py = H * .7 + R(i + 20) * 40, s = 30 + R(i + 40) * 40; x.fillStyle = [h[2], h[0]][i % 2]; x.beginPath(); if (m < 2 || m > 9) { x.moveTo(px - s * .5, py); x.lineTo(px, py - s * 2); x.lineTo(px + s * .5, py); } else x.arc(px, py - s * .6, s * .7, 0, 7); x.fill(); }
  const snow = m === 0 || m === 11, rain = m === 3; x.strokeStyle = x.fillStyle = '#ffffffb0'; x.lineWidth = 3;
  if (snow || rain || m === 7) for (let i = 0; i < 60; i++) { const px = R(i + 60) * W, py = R(i + 200) * H * .8; x.beginPath(); if (rain) { x.moveTo(px, py); x.lineTo(px - 6, py + 22); x.stroke(); } else { x.arc(px, py, 1.5 + R(i) * 3, 0, 7); x.fill(); } }
  if (m === 2) { x.fillStyle = '#ff7f78'; x.beginPath(); x.moveTo(560, 90); x.lineTo(600, 140); x.lineTo(560, 210); x.lineTo(520, 140); x.fill(); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(560, 210); x.quadraticCurveTo(600, 330, 460, 400); x.stroke(); }
paintPerson(x, W * .435, H * .96, 300, looks[0], .03); paintPerson(x, W * .565, H * .96, 318, looks[1], -.03);
  if (rain) { x.fillStyle = '#ffd76a'; x.beginPath(); x.arc(W / 2, H * .4, 170, Math.PI, 0); x.fill(); x.fillStyle = '#fff1ea'; x.fillRect(W / 2 - 3, H * .39, 6, 190); }
}

/* ---------- the balloon, moored by the lighthouse ---------- */
const BALLOON = (() => {
  const g = new T.Group(), home = STOPS[13].clone().add(V3(Math.sin(SPOTS.balloon.a) * 12.6, .1, Math.cos(SPOTS.balloon.a) * 12.6)); g.position.copy(home); scene.add(g);
  const prof = [[.34, 0], [.62, .42], [1.3, 1.35], [2.05, 2.5], [2.42, 3.6], [2.3, 4.7], [1.66, 5.6], [.8, 6.08], [.001, 6.2]], pts = new T.CatmullRomCurve3(prof.map(([x, y]) => V3(x, y, 0))).getPoints(40).map(v => new T.Vector2(Math.max(.001, v.x), v.y)), env = new T.LatheGeometry(pts, 96), q = env.attributes.position, col = [], c = new T.Color();
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getX(i), q.getZ(i)), u = (a / 6.28319 * 12 + 12) % 12, bulge = 1 - .035 * (1 - Math.abs(Math.sin(u * Math.PI))), y = q.getY(i); q.setX(i, q.getX(i) * bulge); q.setZ(i, q.getZ(i) * bulge); c.set(y > 3.15 && y < 3.95 ? '#ffe6c2' : ['#7a3fa0', '#ff8f8a', '#ffd07a', '#4fc2b8'][Math.floor(u) % 4]); col.push(c.r, c.g, c.b); }
  env.setAttribute('color', new T.Float32BufferAttribute(col, 3)); env.computeVertexNormals(); const silk = mesh(g, env, new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: T.DoubleSide, emissive: 0xff9a5c, emissiveIntensity: .08 }), 0, 2.75, 0);
  const wicker = new T.MeshStandardMaterial({ color: 0xa8713f, map: paint(128, 128, x => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const v = (i + j) % 2 ? 235 : 150; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.roundRect(i * 8, j * 8, 7.4, 6.4, 3); x.fill(); } }), roughness: .9, side: T.DoubleSide }); wicker.map.wrapS = wicker.map.wrapT = T.RepeatWrapping; wicker.map.repeat.set(5, 1);
  mesh(g, new T.CylinderGeometry(.98, .84, .72, 40, 1, true), wicker, 0, .4, 0); mesh(g, new T.CylinderGeometry(.84, .8, .08, 40), wicker, 0, .06, 0); for (const [y, s] of [[.77, .985], [.06, .84]]) mesh(g, new T.TorusGeometry(s, .055, 10, 48), 0x7a4a2c, 0, y, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39, p = V3(Math.sin(a) * .95, .78, Math.cos(a) * .95), e = V3(Math.sin(a) * .42, 2.9, Math.cos(a) * .42), v = e.clone().sub(p), m = mesh(g, 'cyl', 0x7a4a2c, ...p.clone().lerp(e, .5).toArray(), .016, v.length(), .016); m.quaternion.setFromUnitVectors(V3(0, 1, 0), v.normalize()); if (i % 2) for (const y of [.15, .42]) mesh(g, 'ball', 0xe8c79a, Math.sin(a) * 1.02, y + .1, Math.cos(a) * 1.02, .13, .17, .13); }
  mesh(g, 'cyl', 0x5b4a66, 0, 2.42, 0, .11, .2, .11); const flame = glow(g, 0xffa040, 1.5, 0, 2.75, 0, .9); return { g, home, silk, flame };
})();

/* ---------- confetti and hearts ---------- */
const FLAKES = 260, flakes = new T.InstancedMesh(new T.PlaneGeometry(.13, .08), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .45, metalness: .1 }), FLAKES), bits = Array.from({ length: FLAKES }, () => ({ life: 0 })), bitO = new T.Object3D(); flakes.frustumCulled = false; flakes.visible = false; scene.add(flakes);
let nextBit = 0; function confetti(p, n = 90, wide = 3) { for (let i = 0; i < n; i++) { const k = nextBit++ % FLAKES, b = bits[k]; Object.assign(b, { life: 6 + Math.random() * 3, x: p.x + (Math.random() - .5) * wide, y: p.y + Math.random() * 1.5, z: p.z + (Math.random() - .5) * wide, vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 3.5, vz: (Math.random() - .5) * 4, r: Math.random() * 6, s: 2 + Math.random() * 5 }); flakes.setColorAt(k, tmpC.set(['#ffd166', '#ff8a8f', '#7fe0d0', '#c79bff', '#fff1d6'][k % 5])); } flakes.instanceColor.needsUpdate = true; flakes.visible = true; }
const heartTex = paint(96, 96, x => { x.fillStyle = '#fff'; x.beginPath(); x.moveTo(48, 84); x.bezierCurveTo(-14, 40, 14, 4, 48, 30); x.bezierCurveTo(82, 4, 110, 40, 48, 84); x.fill(); }), hearts = [];
function heart(p, v, size = .26) { const m = new T.Sprite(new T.SpriteMaterial({ map: heartTex, color: [0xff5f7e, 0xff8fa8, 0xff7a6b][hearts.length % 3], transparent: true, depthWrite: false, fog: false })); m.position.copy(p); m.scale.setScalar(.01); scene.add(m); hearts.push({ m, v, t: 0, size }); }
function updateBits(dt) {
  if (flakes.visible) { let any = false; bits.forEach((b, i) => { if (b.life > 0) { any = true; b.life -= dt; b.vy = Math.max(-1.1, b.vy - 5 * dt); b.vx *= 1 - dt * 1.4; b.vz *= 1 - dt * 1.4; b.x += (b.vx + Math.sin(b.life * 3 + b.r) * .5) * dt; b.y = Math.max(-.7, b.y + b.vy * dt); b.z += b.vz * dt; bitO.position.set(b.x, b.y, b.z); bitO.rotation.set(b.life * b.s, b.r + b.life * 2, b.life * b.s * .6); bitO.scale.setScalar(Math.min(1, b.life)); } else bitO.scale.setScalar(0); bitO.updateMatrix(); flakes.setMatrixAt(i, bitO.matrix); }); flakes.instanceMatrix.needsUpdate = true; flakes.visible = any; }
  for (let i = hearts.length; i--;) { const h = hearts[i]; h.t += dt; h.m.position.addScaledVector(h.v, dt); h.m.position.x += Math.sin(h.t * 5 + i) * dt * .25; h.m.scale.setScalar(h.size * Math.min(1, h.t * 5)); h.m.material.opacity = Math.min(1, (1.8 - h.t) * 2); if (h.t > 1.8) { scene.remove(h.m); h.m.material.dispose(); hearts.splice(i, 1); } }
}
