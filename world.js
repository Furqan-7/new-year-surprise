// The place: a stone plaza above the clouds, twelve gates, and a tall clock tower.
const T = THREE, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const LAMP_COLORS = [0x9ff3ff, 0xff7fa6, 0xb8f28a, 0xa9b4ff, 0xff9fd0, 0xffdb5c, 0x5ff0d2, 0xd59bff, 0xffa24d, 0xff7a3d, 0xff6464, 0xfff0c9];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

const canvas = document.getElementById('world');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
const scene = new T.Scene(); scene.fog = new T.Fog(0, 60, 260);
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
// The sky over the plaza: golden evening when you arrive, dusk as the lamps come on, midnight at the end.
const EVENING = [['#5b46b4', '#ffb692', '#8a5a98', '#ffdcb4'], ['#5a3fae', '#ffa38c', '#8a5090', '#ffd0a8'], ['#4a359c', '#fb8c92', '#7a4588', '#ffbfa4'], ['#332a80', '#d97aa6', '#5a3a7a', '#f0acb8']].map(r => r.map(c => new T.Color(c)));
const hour = EVENING[0].map(c => c.clone()), tmpC = new T.Color();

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

/* ---------- the sea of cloud ---------- */
const HAZE = `float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 v){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(v);v=mat2(1.6,1.2,-1.2,1.6)*v+3.;a*=.5;}return s;}
  float roll(vec2 p,float t){vec2 q=p*.021+vec2(t*.006,t*.003);float w=fb(q*1.4+7.);return fb(q+w*.9);}`;
const clouds = new T.Mesh(new T.PlaneGeometry(900, 900, 160, 160).rotateX(-Math.PI / 2), new T.ShaderMaterial({
  uniforms: { top: { value: hour[0] }, low: { value: hour[1] }, lit: { value: hour[3] }, t: { value: 0 } },
  vertexShader: `uniform float t;varying vec3 w;${HAZE}void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=(roll(q.xz,t)-.45)*13.;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader: `uniform vec3 top,low,lit;uniform float t;varying vec3 w;${HAZE}
  void main(){vec3 v=cameraPosition-w;float d=length(v);v/=d;float e=.7+d*.012,a=roll(w.xz,t),b=roll(w.xz+vec2(e,0.),t),c0=roll(w.xz+vec2(0.,e),t);
  vec3 N=normalize(vec3((a-b)/e*15.,1.,(a-c0)/e*15.));float s=dot(N,normalize(vec3(.42,.34,-1.)))*.5+.5,deep=smoothstep(.28,.62,a);
  vec3 shade=mix(mix(top,low,.45),low,.3+.35*deep),bright=mix(mix(low,vec3(1.),.45),lit,.45);vec3 c=mix(shade,bright,clamp(s*1.1*(.55+.6*deep),0.,1.));
  c+=lit*.16*pow(1.-max(dot(N,v),0.),3.);c=mix(c,low,smoothstep(70.,330.,d));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`
}));
clouds.position.y = -15; scene.add(clouds);
// Banks of cumulus standing above it: painted puffs, always facing you.
const PUFF = [1, 2, 3].map(k => paint(512, 256, x => { let q = k * 77; const R = (a, b) => (q = q * 16807 % 2147483647, a + (b - a) * q / 2147483647), B = []; for (let i = 0; i < 46; i++) { const u = R(-1, 1), r = R(24, 62) * (1 - Math.abs(u) * .55); B.push([256 + u * 185, 205 - R(0, 1) * 128 * (1 - u * u) - r * .25, r]); } B.sort((a, b) => a[1] - b[1]); for (const [a, b, r] of B) { const g = x.createRadialGradient(a - r * .25, b - r * .35, r * .1, a, b, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.55, 'rgba(255,240,246,.6)'); g.addColorStop(1, 'rgba(255,222,236,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); } x.globalCompositeOperation = 'destination-in'; const f = x.createLinearGradient(0, 150, 0, 250); f.addColorStop(0, '#000'); f.addColorStop(1, '#0000'); x.fillStyle = f; x.fillRect(0, 0, 512, 256); }));
const puffs = Array.from({ length: 44 }, (_, i) => { const a = i * 2.39996, r = 62 + (i * 53 % 190), s = 20 + (i * 37 % 34) + r * .1, m = new T.Sprite(new T.SpriteMaterial({ map: PUFF[i % 3], transparent: true, depthWrite: false, fog: false, opacity: .95 })); m.scale.set(s * 2, s, 1); m.position.set(Math.sin(a) * r, -11 + s * .27 + (i % 5) * .8, Math.cos(a) * r); scene.add(m); return { m, a, r }; });

const hemi = new T.HemisphereLight(0xffffff, 0x7a4a8a, .75), sun = new T.DirectionalLight(0xffffff, 2.9);
sun.castShadow = true; sun.shadow.mapSize.set(3072, 3072); Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 30, bottom: -27, near: 1, far: 120 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .04;
scene.add(hemi, sun, sun.target);
const nearLight = new T.PointLight(0xffffff, 0, 16, 1.4); scene.add(nearLight);

// Surfaces pick up the real sky: it is baked to a small environment map as the hour changes.
const pm = new T.PMREMGenerator(renderer), envScene = new T.Scene(); const envSky = sky.material.clone(); envScene.add(new T.Mesh(sky.geometry, envSky)); const WHITE = new T.Color(0xffffff); let envAt = -9, envRT = null;
function lightFromSky(at) { if (Math.abs(at - envAt) < .34) return; envAt = at; envSky.uniforms.top.value.copy(hour[0]).lerp(WHITE, .3); envSky.uniforms.low.value.copy(hour[1]).lerp(WHITE, .5); const o = envRT; envRT = pm.fromScene(envScene, .02, .1, 600); scene.environment = envRT.texture; o?.dispose(); }

/* ---------- stone ---------- */
const masonry = (rows, cols, base) => { let q = 31; const R = (a, b) => (q = q * 16807 % 2147483647, a + (b - a) * q / 2147483647), t = paint(512, 512, x => { const h = 512 / rows, w = 512 / cols; x.fillStyle = '#8d7a78'; x.fillRect(0, 0, 512, 512); for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) { const v = R(.86, 1.04), o = r % 2 ? w / 2 : 0; x.fillStyle = `rgb(${base.map(k => Math.min(255, k * v | 0))})`; x.beginPath(); x.roundRect(c * w + o + 2, r * h + 2, w - 4, h - 4, 5); x.fill(); } for (let i = 0; i < 5200; i++) { x.fillStyle = R(0, 1) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(70,40,50,.08)'; const s = R(1, 9); x.beginPath(); x.ellipse(R(0, 512), R(0, 512), s, s * R(.3, .9), R(0, 3), 0, 7); x.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const BRICK = masonry(8, 4, [246, 226, 208]), PLAIN = masonry(1, 1, [244, 226, 210]);
const stoneMat = (map, rx, ry, color = 0xffffff) => { const m = map.clone(); m.repeat.set(rx, ry); m.needsUpdate = true; return new T.MeshStandardMaterial({ map: m, bumpMap: m, bumpScale: 2.2, roughness: .88, color }); };
const STONE = stoneMat(PLAIN, 1, 1, 0xf6e4d6), BRASS = new T.MeshStandardMaterial({ color: 0xd9a050, metalness: .75, roughness: .32 }), COPPER = new T.MeshStandardMaterial({ color: 0x3f8f8a, metalness: .35, roughness: .5, bumpMap: ROUGH, bumpScale: .5 }), MAROON = new T.MeshStandardMaterial({ color: 0x6b2f52, roughness: .6 });
const turned = (pts, n = 28) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);

/* ---------- the plaza: a floor laid out like a year ---------- */
const CENTER = V3(), PLAZA = 24, GATE_R = 19.6, TOWER_R = 3.5, TAU = Math.PI * 2;
const gateAngle = i => (i + 1) * TAU / 12, spot = (a, r, y = 0) => V3(Math.sin(a) * r, y, Math.cos(a) * r);
const island = new T.Group(); scene.add(island);
{
  const S = 2048, floorTex = paint(S, S, x => {
    let q = 11; const R = (a, b) => (q = q * 16807 % 2147483647, a + (b - a) * q / 2147483647), C = S / 2, px = r => r / PLAZA * C, slab = (r0, r1, a0, a1, c) => { x.beginPath(); x.arc(C, C, px(r1) - 3, a0 + .006 * 12 / r1, a1 - .006 * 12 / r1); x.arc(C, C, px(r0) + 3, a1 - .006 * 12 / Math.max(r0, 3), a0 + .006 * 12 / Math.max(r0, 3), true); x.closePath(); x.fillStyle = c; x.fill(); };
    x.fillStyle = '#6d5560'; x.fillRect(0, 0, S, S);
    [[0, 5, 12], [5.6, 8.2, 24], [8.2, 11, 24], [13.6, 17, 36], [17, 20.6, 36], [20.6, 24, 48]].forEach(([a, b, n], k) => { for (let i = 0; i < n; i++) { const v = R(.84, 1.03), t = [[226, 204, 196], [214, 192, 190], [232, 210, 198]][(i + k) % 3]; slab(a, b, (i + (k % 2) / 2) * TAU / n, (i + 1 + (k % 2) / 2) * TAU / n, `rgb(${t.map(c => c * v | 0)})`); } });
    // twelve rays of tile, one in each month's colour, around a ring of names
    for (let i = 0; i < 12; i++) { const a = Math.PI / 2 - gateAngle(i), w = TAU / 12; slab(11.2, 13.4, a - w / 2, a + w / 2, '#54365e'); const c = tmpC.set(LAMP_COLORS[i]).lerp(new T.Color(0x8a5a6a), .35).getStyle(); x.fillStyle = c; x.beginPath(); x.moveTo(C + Math.cos(a) * px(10.8), C + Math.sin(a) * px(10.8)); x.lineTo(C + Math.cos(a - .09) * px(5.9), C + Math.sin(a - .09) * px(5.9)); x.lineTo(C + Math.cos(a + .09) * px(5.9), C + Math.sin(a + .09) * px(5.9)); x.fill();
      x.save(); x.translate(C + Math.cos(a) * px(12.3), C + Math.sin(a) * px(12.3)); x.rotate(a - Math.PI / 2); x.fillStyle = '#ffe3bd'; x.font = '400 54px Caprasimo, Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(MONTHS[i], 0, 0); x.restore(); }
    x.lineWidth = 9; x.strokeStyle = '#c9945a'; for (const r of [5.3, 11.1, 13.5]) { x.beginPath(); x.arc(C, C, px(r), 0, 7); x.stroke(); }
    for (let i = 0; i < 26000; i++) { const s = R(1, 7); x.fillStyle = R(0, 1) > .45 ? `rgba(60,34,52,${R(.02, .09)})` : `rgba(255,246,236,${R(.02, .09)})`; x.beginPath(); x.ellipse(R(0, S), R(0, S), s, s * R(.3, 1), R(0, 3), 0, 7); x.fill(); }
  });
  const floor = mesh(island, new T.CircleGeometry(PLAZA, 96).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: floorTex, bumpMap: floorTex, bumpScale: 3, roughness: .74 }));
  floor.castShadow = false;
  mesh(island, turned([[PLAZA, 0], [PLAZA + .35, -.05], [PLAZA + .4, -.5], [PLAZA + .1, -.7], [PLAZA - .4, -1.3]], 96), stoneMat(BRICK, 40, 1, 0xdcc0b4));
  // the rock it stands on
  const g = new T.CylinderGeometry(PLAZA - .5, 3, 17, 72, 14, true), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), d = (8.5 - y) / 17, th = Math.atan2(a.getX(i), a.getZ(i)), r = (PLAZA - .6) * (1 - d) ** .62 * (1 + d * (.16 * Math.sin(th * 5 + y) + .1 * Math.sin(th * 11 - y * 1.7)) + .03 * Math.sin(th * 23 + y * 3)) + .2; a.setXYZ(i, Math.sin(th) * r, y - 9.4 - d * 1.5 * Math.sin(th * 7), Math.cos(th) * r); } g.computeVertexNormals();
  mesh(island, g, new T.MeshStandardMaterial({ color: 0x7a5a66, roughness: .95, bumpMap: ROUGH, bumpScale: 1.5, flatShading: true }), 0, 0, 0, 1, 1, 1, false);
}
function many(g, m, list) { const o = new T.InstancedMesh(g, m, list.length), d = new T.Object3D(); list.forEach((p, i) => { d.position.set(p.x, p.y || 0, p.z); d.rotation.set(0, p.a || 0, 0); d.scale.set(p.sx || 1, p.sy || 1, p.sz || 1); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; island.add(o); return o; }
{ // the parapet, with a lantern on every post
  const R = PLAZA - .55, posts = Array.from({ length: 24 }, (_, i) => { const a = (i + .5) * TAU / 24; return { ...spot(a, R), a }; }), bal = []; for (let i = 0; i < 168; i++) { const a = (i + .5) * TAU / 168; if (!(i % 7 === 3)) bal.push({ ...spot(a, R), a }); }
  many(turned([[.12, 0], [.12, .08], [.06, .13], [.12, .34], [.11, .45], [.05, .68], [.09, .8], [.09, .86]], 12), STONE, bal);
  many(new T.BoxGeometry(.62, 1.35, .62).translate(0, .67, 0), STONE, posts); many(new T.BoxGeometry(.78, .14, .78).translate(0, 1.4, 0), STONE, posts);
  for (const [y, h] of [[.95, .17], [.05, .14]]) mesh(island, new T.TorusGeometry(R, .16, 6, 144).rotateX(Math.PI / 2), STONE, 0, y, 0, 1, h / .17, 1);
  many(new T.CylinderGeometry(.17, .14, .34, 6).translate(0, 1.68, 0), new T.MeshBasicMaterial({ color: 0xffe2a6 }), posts); many(new T.ConeGeometry(.28, .3, 6).translate(0, 2, 0), COPPER, posts); many(new T.CylinderGeometry(.2, .22, .07, 6).translate(0, 1.49, 0), COPPER, posts);
  posts.forEach((p, i) => i % 2 || glow(island, 0xffb765, 1.5, p.x, 1.7, p.z, .5));
}
const PILLARS = [];
function canStand(x, z) { const r = Math.hypot(x, z); return r < PLAZA - 1.15 && r > TOWER_R + .35 && !PILLARS.some(p => (p.x - x) ** 2 + (p.z - z) ** 2 < .36); }

/* ---------- twelve gates and their seasons ---------- */
const WOOD = 0x8a4f5e;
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
const FADE = paint(4, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#000'); g.addColorStop(.6, '#555'); g.addColorStop(1, '#fff'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
const LAMPS = [], ogee = (() => { const P = (t, r) => { const a = Math.PI * t, k = Math.pow(Math.sin(a), 6) * .55; return [Math.cos(a) * r, Math.sin(a) * r + k]; }, s = new T.Shape(); for (let i = 0; i <= 40; i++) { const [x, y] = P(i / 40, 2.1); i ? s.lineTo(x, y) : s.moveTo(x, y); } for (let i = 40; i >= 0; i--) { const [x, y] = P(i / 40, 1.62); s.lineTo(x, y); } return new T.ExtrudeGeometry(s, { depth: .62, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -.31); })();
const pillar = turned([[.42, 0], [.42, .22], [.32, .3], [.3, .4], [.25, .55], [.22, 1.6], [.235, 2.5], [.32, 2.66], [.36, 2.8], [.36, 2.92], [.001, 2.92]], 20), archMat = stoneMat(PLAIN, .5, .5, 0xf8e6d8), frameGeo = new T.BoxGeometry(1.72, 1.42, .08);
for (let i = 0; i < 12; i++) {
  const a = gateAngle(i), g = new T.Group(), c = LAMP_COLORS[i]; g.position.copy(spot(a, GATE_R)); g.rotation.y = a + Math.PI; island.add(g); // z+ looks back at the tower
  for (const x of [-1.86, 1.86]) { mesh(g, pillar, archMat, x); PILLARS.push(g.localToWorld(V3(x, 0, 0))); } mesh(g, ogee, archMat, 0, 2.9, 0);
  const head = new T.MeshStandardMaterial({ color: 0xa99fb8, roughness: .1, metalness: .15, emissive: c, emissiveIntensity: 0 }); mesh(g, 'cyl', BRASS, 0, 5.66, 0, .2, .12, .2); mesh(g, turned([[.001, -.42], [.2, -.34], [.36, 0], [.26, .36], [.001, .5]], 8), head, 0, 6.1, 0); mesh(g, 'cone6', COPPER, 0, 6.66, 0, .24, .3, .24);
  const halo = glow(g, c, 4.2, 0, 6.1, 0, 0), beam = mesh(g, new T.CylinderGeometry(.5, .5, 9, 20, 1, true), new T.MeshBasicMaterial({ color: c, map: FADE, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }), 0, 10.6, 0, 1, 1, 1, false);
  // the picture of the month, hung on two cords
  const sign = new T.Group(); sign.position.set(0, 4.1, 0); g.add(sign); for (const x of [-.6, .6]) mesh(sign, 'cyl', BRASS, x, -.25, 0, .014, .95, .014); mesh(sign, frameGeo, MAROON, 0, -1.35, 0);
  const pic = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }); for (const s of [1, -1]) { const m = mesh(sign, new T.PlaneGeometry(1.52, 1.22), pic, 0, -1.35, .046 * s, 1, 1, 1); if (s < 0) m.rotation.y = Math.PI; }
  for (const [da, r, n] of [[-.17, 21.6, 0], [.17, 21.6, 1], [-.235, 20.3, 3]]) SEASON[i](island, { ...spot(a + da, r), a: a + Math.PI, i: n });
  LAMPS.push({ i, a, g, head, halo, beam, sign, pic, w: g.position.clone(), on: 0, goal: 0, c });
}

/* ---------- the clock tower ---------- */
const tower = new T.Group(); scene.add(tower); const DIALS = [], WINDOWS = []; let bigBell;
{
  const oct = (r0, r1, h, y, m) => { const o = mesh(tower, new T.CylinderGeometry(r1, r0, h, 8), m, 0, y + h / 2, 0); o.rotation.y = Math.PI / 8; return o; }, wall = stoneMat(BRICK, 6, 5, 0xffe9dc), trim = stoneMat(PLAIN, 6, .3, 0xf3dccf);
  oct(3.5, 3.4, .35, 0, trim); oct(3.1, 3, .35, .35, trim); oct(2.75, 2.6, .5, .7, trim); oct(2.35, 1.95, 11.6, 1.2, wall); oct(2.2, 2.35, .35, 12.6, trim); oct(2.3, 2.3, 4, 12.9, stoneMat(BRICK, 6, 2, 0xffe9dc)); oct(2.35, 2.75, .45, 16.9, trim); oct(2.75, 2.75, .18, 17.35, trim);
  // twelve windows climb the tower in a spiral. Each one lights up with its month.
  const arch = new T.Shape(); arch.moveTo(-.3, -.55); arch.lineTo(.3, -.55); arch.lineTo(.3, .25); arch.absarc(0, .25, .3, 0, Math.PI); const pane = new T.ShapeGeometry(arch, 12), rim = new T.ExtrudeGeometry(arch, { depth: .1, bevelSize: .09, bevelThickness: .05, bevelSegments: 2 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 8 + Math.PI, y = 3 + i * .78, r = (2.35 - (y - 1.2) / 11.6 * .4) * .924, g = new T.Group(); g.position.copy(spot(a, r, y)); g.rotation.y = a; tower.add(g); mesh(g, rim, trim, 0, 0, -.1); const m = new T.MeshStandardMaterial({ color: 0x2a3f66, roughness: .15, emissive: LAMP_COLORS[i], emissiveIntensity: 0 }); mesh(g, pane, m, 0, 0, .06); mesh(g, 'box', BRASS, 0, 0, .07, .03, 1.1, .02); mesh(g, 'box', BRASS, 0, .05, .07, .6, .03, .02); WINDOWS.push(m); }
  const door = new T.Shape(); door.moveTo(-.75, 0); door.lineTo(.75, 0); door.lineTo(.75, 1.6); door.absarc(0, 1.6, .75, 0, Math.PI); mesh(tower, new T.ExtrudeGeometry(door, { depth: .12, bevelSize: .16, bevelThickness: .08, bevelSegments: 2 }), trim, 0, 1.15, 2.06); mesh(tower, new T.ShapeGeometry(door, 16), stoneMat(TIMBER, .6, .4, 0x9a5a48), 0, 1.15, 2.28); mesh(tower, 'ball', BRASS, .45, 2.1, 2.3, .07);
  // four faces, lit from behind
  const face = paint(512, 512, x => { const g = x.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#ffe7c4'); x.fillStyle = g; x.beginPath(); x.arc(256, 256, 252, 0, 7); x.fill(); x.strokeStyle = '#3f8f8a'; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 190, 0, 7); x.stroke(); for (let i = 0; i < 60; i++) { const a = i * TAU / 60; if (i % 5) { x.fillStyle = '#8a6a78'; x.beginPath(); x.arc(256 + Math.sin(a) * 220, 256 - Math.cos(a) * 220, 4, 0, 7); x.fill(); } else { x.fillStyle = i ? '#' + tmpC.set(LAMP_COLORS[i / 5 - 1]).lerp(new T.Color(0x402040), .3).getHexString() : '#d9573f'; x.save(); x.translate(256, 256); x.rotate(a); x.beginPath(); x.moveTo(0, -244); x.lineTo(i ? 15 : 24, -218); x.lineTo(0, i ? -196 : -186); x.lineTo(i ? -15 : -24, -218); x.fill(); x.restore(); } } });
  const hand = (w, l) => { const s = new T.Shape(); s.moveTo(-w, -.2); s.quadraticCurveTo(-w * 2.2, l * .55, 0, l); s.quadraticCurveTo(w * 2.2, l * .55, w, -.2); return new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); };
  for (let i = 0; i < 4; i++) { const g = new T.Group(); g.position.copy(spot(i * Math.PI / 2, 2.15, 14.9)); g.rotation.y = i * Math.PI / 2; tower.add(g); mesh(g, new T.CircleGeometry(1.5, 48), new T.MeshStandardMaterial({ map: face, emissiveMap: face, emissive: 0xffffff, emissiveIntensity: .28, roughness: .5 }), 0, 0, .05); mesh(g, new T.TorusGeometry(1.54, .1, 10, 48), BRASS, 0, 0, .06); const h = mesh(g, hand(.055, .78), MAROON, 0, 0, .1), m = mesh(g, hand(.04, 1.16), MAROON, 0, 0, .14); mesh(g, 'ball', BRASS, 0, 0, .15, .1, .1, .06); DIALS.push({ h, m }); }
  // belfry, copper roof, star
  for (let i = 0; i < 8; i++) { const p = spot((i + .5) * TAU / 8, 2.1); mesh(tower, pillar, trim, p.x, 17.5, p.z, .5, .86, .5); } oct(2.5, 2.5, .25, 20, trim);
  bigBell = new T.Group(); bigBell.position.y = 19.7; tower.add(bigBell); mesh(bigBell, turned([[.001, 0], [.3, -.03], [.45, -.3], [.55, -.9], [.85, -1.3], [.8, -1.34], [.001, -1.2]], 32), BRASS); mesh(bigBell, 'ball', BRASS, 0, -1.36, 0, .14);
  mesh(tower, turned([[2.75, 0], [2.6, .12], [2.3, .75], [1.55, 1.7], [.8, 2.5], [.42, 3.3], [.3, 4.1], [.001, 4.3]], 32), COPPER, 0, 20.25, 0);
  mesh(tower, 'cyl', BRASS, 0, 25, 0, .05, 1.4, .05);
}
const starHead = new T.MeshStandardMaterial({ color: 0xffe9bd, roughness: .2, emissive: 0xffc46a, emissiveIntensity: .5 }), star = new T.Group(); star.position.y = 26.3; tower.add(star);
{ const s = new T.Shape(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? .34 : i % 4 ? .7 : 1.15; i ? s.lineTo(Math.sin(a) * r, Math.cos(a) * r) : s.moveTo(0, r); } for (const r of [0, Math.PI / 2]) mesh(star, new T.ExtrudeGeometry(s, { depth: .12, bevelSize: .06, bevelThickness: .08 }).translate(0, 0, -.06), starHead).rotation.y = r; }
const bigHalo = glow(tower, 0xffc890, 7, 0, 26.3, 0, .35), beams = new T.Group(); beams.position.y = 26.3; tower.add(beams);
const beamMat = new T.MeshBasicMaterial({ color: 0xffe2bd, map: paint(4, 128, c => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); }), transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false });
for (const s of [-1, 1]) { const b = mesh(beams, new T.ConeGeometry(5, 60, 24, 1, true), beamMat, 30 * s, 0, 0, 1, 1, 1, false); b.rotation.z = s * Math.PI / 2; }
// v is hours past noon: each month moves the hands one hour on, and midnight finishes the year
function setClock(v) { for (const d of DIALS) { d.h.rotation.z = -v / 12 * TAU; d.m.rotation.z = -(v % 1) * TAU; } }

// things to do between the gates
const SPOTS = { bells: { a: gateAngle(1) + TAU / 24, name: 'Play the bells' }, wish: { a: gateAngle(5) + TAU / 24, name: 'Throw a wish to the sky' }, confetti: { a: gateAngle(8) + TAU / 24, name: 'Fire the confetti' } };
for (const k in SPOTS) { const s = SPOTS[k]; s.pos = spot(s.a, 16.4); s.g = new T.Group(); s.g.position.copy(s.pos); s.g.rotation.y = s.a + Math.PI; scene.add(s.g); }
for (let i = 0; i < 4; i++) { const m = mesh(SPOTS.wish.g, 'cyl', [0xffc08a, 0xff9fb0, 0xffe2a8, 0xffb26b][i], -1.5 + i * .95, .35, -1.3, .3, .7, .3); glow(SPOTS.wish.g, 0xffb070, 1.2, m.position.x, .4, -1.2, .5); }
for (const x of [-.9, .9]) { const g = new T.Group(); g.position.set(x, .45, -1); g.rotation.set(.35, 0, -x * .3); SPOTS.confetti.g.add(g); mesh(SPOTS.confetti.g, 'box', STONE, x, .2, -1, .8, .4, .8); mesh(g, turned([[.001, 0], [.26, .02], [.22, .2], [.24, 1.1], [.33, 1.2], [.3, 1.25], [.18, 1.15]], 20), x < 0 ? COPPER : MAROON); mesh(g, 'ring', BRASS, 0, .62, 0, .24).rotation.x = Math.PI / 2; }
const BELLS = Array.from({ length: 8 }, (_, i) => { const g = new T.Group(), h = 2.9 - i * .17; g.position.set(-2.45 + i * .7, 0, -.4); SPOTS.bells.g.add(g); mesh(g, 'cyl', WOOD, 0, h / 2, -.2, .05, h, .05); const b = mesh(g, 'dome', [0xff8a8a, 0xffb36b, 0xffe07a, 0x9fe08a, 0x6fe0cc, 0x7fb6ff, 0xb59bff, 0xff9fd6][i], 0, h - .35, .1, .3 - i * .014, .42 - i * .02, .3 - i * .014); mesh(g, 'ball', WOOD, 0, h - .38, .1, .08); return { x: g.position.x, y: h - .2, b, swing: 0 }; });

/* ---------- little islands drifting nearby ---------- */
const ISLETS = Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + .7, g = new T.Group(), k = rnd(1.6, 3.4); g.position.copy(spot(a, rnd(40, 78), rnd(-7, 6))); g.scale.setScalar(k); scene.add(g); mesh(g, 'rock', 0x7a5a66, 0, -.9, 0, 1.5, 1.5, 1.3, false); mesh(g, 'rock', 0x8d9a6a, 0, .1, 0, 1.55, .35, 1.35, false); for (let n = 0; n < 3; n++) pine(g, rnd(-.8, .8), rnd(-.6, .6), rnd(.45, .8), [0x3c6b55, 0x4a6e4c, 0x2f5f58][n], false).position.y = .3; return { g, y: g.position.y, p: rnd(0, 6) }; });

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
  const snow = m === 11, rain = m === 5, LANT = (px, py, r, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(px, py, r, r * 1.15, 0, 0, 7); x.fill(); x.fillStyle = '#fff3d6aa'; x.beginPath(); x.ellipse(px, py, r * .45, r * .8, 0, 0, 7); x.fill(); x.fillStyle = '#5b2c44'; x.fillRect(px - r * .4, py - r * 1.3, r * .8, r * .2); x.fillRect(px - r * .4, py + r * 1.1, r * .8, r * .2); }, HEART = (px, py, k, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(px, py + 34 * k); x.bezierCurveTo(px - 62 * k, py - 10 * k, px - 34 * k, py - 46 * k, px, py - 18 * k); x.bezierCurveTo(px + 34 * k, py - 46 * k, px + 62 * k, py - 10 * k, px, py + 34 * k); x.fill(); }; x.strokeStyle = x.fillStyle = '#ffffffb0'; x.lineWidth = 3;
  if (snow || rain || m === 7 || m === 8) for (let i = 0; i < 60; i++) { const px = R(i + 60) * W, py = R(i + 200) * H * .8; x.beginPath(); if (rain) { x.moveTo(px, py); x.lineTo(px - 6, py + 22); x.stroke(); } else { x.arc(px, py, 1.5 + R(i) * 3, 0, 7); x.fill(); } }
  if (m === 0) for (const [a, b, c] of [[170, 130, '#ffd166'], [555, 110, '#ff9fb5'], [360, 70, '#9ff3ff']]) for (let i = 0; i < 18; i++) { const t = i * .349; x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); x.moveTo(a + Math.cos(t) * 18, b + Math.sin(t) * 18); x.lineTo(a + Math.cos(t) * (50 + i % 2 * 18), b + Math.sin(t) * (50 + i % 2 * 18)); x.stroke(); }
  if (m === 1) for (let i = 0; i < 6; i++) { x.save(); x.translate([110, 230, 90, 620, 530, 640][i], [120, 210, 290, 110, 200, 300][i]); x.rotate(Math.sin(i * 5) * .4); x.fillStyle = '#fff6ea'; x.fillRect(-46, -30, 92, 60); x.strokeStyle = '#e9a9b4'; x.lineWidth = 3; x.beginPath(); x.moveTo(-46, -30); x.lineTo(0, 6); x.lineTo(46, -30); x.stroke(); HEART(0, 6, .3, '#e8405f'); x.restore(); }
  if (m === 2) for (let i = 0; i < 26; i++) { const a = R(i + 7) * W, b = H * .84 + R(i + 77) * 70; for (let k = 0; k < 5; k++) { x.fillStyle = ['#ff8ac4', '#ffffff', '#ffb26b'][i % 3]; x.beginPath(); x.arc(a + Math.sin(k * 1.257) * 10, b + Math.cos(k * 1.257) * 10, 7, 0, 7); x.fill(); } x.fillStyle = '#ffe27a'; x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill(); }
  if (m === 3) { const a = 560, b = 150; for (let k = 0; k < 7; k++) { x.fillStyle = ['#7a3fa0', '#ff8f8a', '#ffd07a', '#4fc2b8'][k % 4]; x.beginPath(); x.ellipse(a, b, 92 - k * 26 > 0 ? 92 - k * 26 : 4, 100, 0, 0, 7); x.fill(); } x.strokeStyle = '#7a4a2c'; x.beginPath(); x.moveTo(a - 40, b + 90); x.lineTo(a - 20, b + 145); x.moveTo(a + 40, b + 90); x.lineTo(a + 20, b + 145); x.stroke(); x.fillStyle = '#a8713f'; x.beginPath(); x.roundRect(a - 24, b + 142, 48, 34, 8); x.fill(); }
  if (m === 6) for (const [a, b, q] of [[130, 120, 34], [260, 60, 22], [590, 90, 38], [500, 190, 24], [80, 260, 22]]) LANT(a, b, q, '#ffb45e');
  if (m === 7) HEART(W / 2, 70, 1, '#ff8fa8');
  if (m === 8) { x.beginPath(); [[90, 190], [190, 110], [290, 170], [410, 80], [540, 140], [640, 70]].forEach(([a, b]) => x.lineTo(a, b)); x.stroke(); }
  if (m === 10) { x.beginPath(); x.moveTo(0, 50); x.quadraticCurveTo(W / 2, 150, W, 50); x.stroke(); ['#ff5f6d', '#ffb347', '#4fd0b8', '#a58bff', '#ff8ac4'].forEach((c, i) => LANT(80 + i * 140, 130 + (i % 4 ? 20 : 0), 34, c)); }
  if (m === 4) { x.fillStyle = '#ff7f78'; x.beginPath(); x.moveTo(560, 90); x.lineTo(600, 140); x.lineTo(560, 210); x.lineTo(520, 140); x.fill(); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(560, 210); x.quadraticCurveTo(600, 330, 460, 400); x.stroke(); }
  const gap = looks[0].style === 'storybook' ? .105 : .062; paintPerson(x, W * (.5 - gap), H * .96, 300, looks[0], .03); paintPerson(x, W * (.5 + gap), H * .96, 318, looks[1], -.03);
  if (rain) { x.fillStyle = '#ffd76a'; x.beginPath(); x.arc(W / 2, H * .37, 180, Math.PI, 0); x.fill(); x.fillStyle = '#fff1ea'; x.fillRect(W / 2 - 3, H * .36, 6, 210); }
  if (m === 9) { x.fillStyle = '#3f8f8a'; x.beginPath(); x.roundRect(520, H * .78, 130, 80, 16); x.fill(); x.fillStyle = '#d9a050'; x.fillRect(520, H * .78 + 26, 130, 10); HEART(585, H * .78 + 52, .4, '#ffb0bf'); }
  if (m === 11) for (const e of [-1, 1]) { x.save(); x.translate(W / 2 + e * 34, 112); x.rotate(e * .25); x.strokeStyle = '#fff'; x.fillStyle = '#ffc457'; x.beginPath(); x.moveTo(-22, -44); x.lineTo(-14, 6); x.lineTo(14, 6); x.lineTo(22, -44); x.stroke(); x.beginPath(); x.moveTo(-19, -24); x.lineTo(-13, 5); x.lineTo(13, 5); x.lineTo(19, -24); x.fill(); x.beginPath(); x.moveTo(0, 6); x.lineTo(0, 46); x.moveTo(-16, 46); x.lineTo(16, 46); x.stroke(); x.restore(); }
}

/* ---------- the balloon, moored at the edge of the plaza ---------- */
const BALLOON = (() => {
  const g = new T.Group(), home = spot(gateAngle(3) + TAU / 24, PLAZA + 2.2, .1); g.position.copy(home); scene.add(g);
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
