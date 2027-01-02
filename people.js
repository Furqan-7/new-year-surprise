// The couple, and how they move. There are two looks: storybook (cute.js) and lifelike.
// Lifelike bodies, faces, clothes and hair come from people/shapes.js and people/skins.js
// (human anatomy, skin and clothing from MakeHuman, CC0) and only download if that look is chosen.
// Every colour and style comes from memories.js.
const LOOKS = {
  you: { body: 'woman', hairStyle: 'long', hair: '#4a2a1c', skin: '#dba583', outfit: 'skirt', clothes: '#d9962e', scarf: '#e9d8bd' },
  partner: { body: 'man', hairStyle: 'short', hair: '#2b1d16', skin: '#c9946f', outfit: 'shirt', clothes: '#2c3d63', scarf: '#c98a35' }
};
const lookOf = (M, who) => ({ ...LOOKS[who], ...(M.looks?.[who] || {}), style: M.style === 'storybook' ? 'storybook' : 'lifelike' });
const ease = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const pick = (v, list) => list.includes(v) ? v : list[0];
const TALL = 1.17, DEG = Math.PI / 180;

/* ---------- shapes ---------- */
let BYTES, fetching;
function getLifelike() {
  const get = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  return fetching ||= Promise.all([get('people/shapes.js'), get('people/skins.js')]).then(() => { BYTES = Uint8Array.from(atob(PEOPLE.blob), c => c.charCodeAt(0)).buffer; PEOPLE.blob = ''; }).catch(e => { fetching = null; throw e; });
}
const view = (Kind, [offset, count]) => new Kind(BYTES, offset, count);
const metres = spot => Float32Array.from(view(Int16Array, spot), v => v * PEOPLE.scale);
const shapes = {};
function shape(part, body, piece) {
  const key = [part, body, piece].join(); if (shapes[key]) return shapes[key];
  const p = PEOPLE.parts[part], g = new T.BufferGeometry(), whole = shapes[part + body];
  if (whole) for (const k in whole.attributes) g.setAttribute(k, whole.attributes[k]);
  else {
    g.setAttribute('position', new T.BufferAttribute(metres(p.pos[body]), 3));
    g.setAttribute('normal', new T.BufferAttribute(view(Int8Array, p.nor[body]), 3, true));
    g.setAttribute('uv', new T.BufferAttribute(view(Uint16Array, p.uv), 2, true));
    g.setAttribute('skinIndex', new T.BufferAttribute(view(Uint8Array, p.si), 4));
    g.setAttribute('skinWeight', new T.BufferAttribute(view(Uint8Array, p.sw), 4, true));
    shapes[part + body] = g;
  }
  if (p.mor?.[body]) {
    g.morphTargetsRelative = true;
    g.morphAttributes.position = ['blink', 'smile'].map(k => {
      const all = new Float32Array(p.n * 3), m = p.mor[body][k];
      if (m) { const at = view(Uint16Array, m[0]), d = metres(m[1]); at.forEach((v, i) => all.set(d.subarray(i * 3, i * 3 + 3), v * 3)); }
      return new T.BufferAttribute(all, 3);
    });
  }
  const out = whole || !p.idx[piece] ? g : g.clone(); out.morphTargetsRelative = g.morphTargetsRelative;
  out.setIndex(new T.BufferAttribute(view(Uint16Array, p.idx[piece]), 1)); return shapes[key] = out;
}

/* ---------- pictures ---------- */
const pics = {}, loading = []; let settled = 0; const waiting = () => settled < loading.length;
function pic(name, colour = true) {
  if (pics[name]) return pics[name];
  let done; loading.push(new Promise(r => done = () => { settled++; r(); }));
  const t = new T.TextureLoader().load(PEOPLE_PICS[name], done, undefined, done);
  if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return pics[name] = t;
}
const KNIT = paint(64, 64, c => {
  const im = c.createImageData(64, 64);
  for (let i = 0; i < 4096; i++) { const x = i % 64, y = i >> 6, u = (x % 16) / 8 - 1, v = 255 * (.25 + .75 * Math.abs(Math.cos((y / 16 + Math.abs(u) * .5) * Math.PI)) * (1 - Math.abs(Math.abs(u) - .5))); im.data.set([v, v, v, 255], i * 4); }
  c.putImageData(im, 0, 0);
});
KNIT.wrapS = KNIT.wrapT = T.RepeatWrapping; KNIT.repeat.set(26, 7); KNIT.colorSpace = T.NoColorSpace;

// Skin colour: take the nearer of two skin pictures and tint it the rest of the way.
function skinOf(body, hex) {
  const want = new T.Color(hex), light = c => .3 * c.r + .6 * c.g + .1 * c.b;
  const [kind, base] = ['light', 'dark'].map(k => [k, new T.Color().setRGB(...PEOPLE.tone[body + '-' + k].map(v => v / 255), T.SRGBColorSpace)])
    .sort((a, b) => Math.abs(Math.log(light(a[1]) / light(want))) - Math.abs(Math.log(light(b[1]) / light(want))))[0];
  const fit = (w, b) => Math.max(.3, Math.min(2.2, w / b));
  return { map: 'skin-' + body + '-' + kind, color: new T.Color(fit(want.r, base.r), fit(want.g, base.g), fit(want.b, base.b)) };
}

/* ---------- a person ---------- */
const turn = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
function person(look, home = scene) {
  const g = new T.Group(), c = { g, yaw: 0, walk: 0, speed: 0, mood: '', moodT: 0, blink: 2, pose: {}, pace: 0, glance: 0 };
  home.add(g);
  c.dress = look => {
    g.clear(); c.skeleton?.dispose(); c.skeleton = null; c.faces = []; c.pose = {}; c.look = look; c.hold = 0; g.visible = true;
    const lifelike = look.style === 'lifelike'; if (lifelike && !BYTES) getLifelike().then(() => c.look === look && c.dress(look), () => {});
    if (!lifelike || !BYTES) return dressCute(c, look);
    const body = pick(look.body, [['short'].includes(look.hairStyle) ? 'man' : 'woman', 'woman', 'man']), rest = PEOPLE.rest[body].map(p => V3(...p));
    const model = c.model = new T.Group(); model.scale.setScalar(TALL); model.position.y = -PEOPLE.ground[body] * TALL; g.add(model);
    const B = c.bones = {}, list = PEOPLE.bones.map(([name, parent], i) => { const b = B[name] = new T.Bone(); b.position.copy(rest[i]); if (parent >= 0) { b.position.sub(rest[parent]); B[PEOPLE.bones[parent][0]].add(b); } else model.add(b); return b; });
    const skeleton = c.skeleton = new T.Skeleton(list, rest.map(p => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    c.hips = B.hips.position.clone(); B.head.scale.setScalar(body === 'man' ? 1.2 : 1.24); if (body === 'man') { B.handL.scale.setScalar(.9); B.handR.scale.setScalar(.9); }
    const wear = (part, piece, settings) => {
      const m = new T.SkinnedMesh(shape(part, body, piece), new T.MeshStandardMaterial({ roughness: .85, envMapIntensity: .8, ...settings }));
      m.bind(skeleton, new T.Matrix4()); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; model.add(m);
      if (m.morphTargetInfluences) c.faces.push(m.morphTargetInfluences); return m;
    };
    const dyed = (name, hex) => ({ map: pic(name), color: new T.Color(hex) });
    const outfit = pick(look.outfit, ['skirt', 'shirt', 'coat', 'jacket', 'jumper']), base = outfit === 'skirt' ? 'jumper' : outfit, style = pick(look.hairStyle, ['long', 'bob', 'short', 'bun', 'curly']);
    const part = outfit === 'coat' ? 'coat-' + body : base, bumps = { normalMap: pic(part + '-nor', false) };
    const skin = skinOf(body, look.skin);
    wear('body', base + '-' + body, { color: skin.color, map: pic(skin.map), roughness: .6, bumpMap: pic(skin.map), bumpScale: .5 });
    wear('eyes', 'eyes', { map: pic('eyes'), roughness: .06, envMapIntensity: 1.1, color: new T.Color('#e9e4e0') }).castShadow = false;
    const brow = new T.Color(look.hair).multiplyScalar(.9);
    wear('brow-' + body, 'brow-' + body, { map: pic('brow-' + body), color: brow, transparent: true, depthWrite: false, side: T.DoubleSide }).castShadow = false;
    wear('lash-' + body, 'lash-' + body, { map: pic('lash-' + body), color: new T.Color('#1a0f0c'), transparent: true, depthWrite: false, side: T.DoubleSide }).castShadow = false;
    const dark = outfit === 'skirt' ? '#3d3549' : outfit === 'shirt' ? '#5a5462' : '#ffffff'; wear(part, 'cloth', { map: pic(part + '-cloth'), color: dark, ...bumps, side: T.DoubleSide });
    if (outfit === 'skirt') wear('skirt', 'skirt', { color: '#2f2c4c', roughness: .9, side: T.DoubleSide });
    wear(part, 'dye', { ...dyed(part + '-dye', look.clothes), ...bumps, side: T.DoubleSide, roughness: .92 });
    if (outfit === 'coat') { wear(part, 'belt', { color: new T.Color(look.clothes).multiplyScalar(.55), roughness: .8, side: T.DoubleSide }); wear(part, 'metal', { color: '#b9935a', metalness: .9, roughness: .35, side: T.DoubleSide }); }
    wear('shoes', 'shoes', { map: pic('shoes'), roughness: .5 });
    if (!['skirt', 'shirt'].includes(outfit)) wear('scarf', 'scarf', { color: look.scarf, roughness: 1, bumpMap: KNIT, bumpScale: 3, side: T.DoubleSide });
    // Hair is drawn twice: solid strands first, then the soft wisps at the edges.
    const strands = { map: pic('hair-' + style), color: new T.Color(look.hair).multiplyScalar(1.7), side: T.DoubleSide, roughness: .58, envMapIntensity: .6 };
    wear('hair-' + style, 'hair-' + style, { ...strands, alphaTest: .55 });
    const wisps = wear('hair-' + style, 'hair-' + style, { ...strands, transparent: true, depthWrite: false, alphaTest: .02 }); wisps.castShadow = false; wisps.renderOrder = 2;
    setRest(c, rest, PEOPLE.bones); c.foot = .075; c.sole = .12;
    g.visible = false; Promise.all(loading).then(() => { if (c.look === look) g.visible = true; });
  };
  c.dress(look); return c;
}

/* The bodies are modelled with arms and legs apart. Work out how each limb turns to hang naturally. */
function setRest(c, rest, bones) {
  const at = name => rest[bones.findIndex(b => b[0] === name)], way = (a, b) => at(b).clone().sub(at(a)).normalize(), down = (x, z) => V3(x, -1, z).normalize();
  c.limbs = ['L', 'R'].map((s, i) => {
    const e = i ? -1 : 1, limb = (top, mid, end, a, b) => { const D = new T.Quaternion().setFromUnitVectors(way(top + s, mid + s), a), E = new T.Quaternion().setFromUnitVectors(way(mid + s, end + s).applyQuaternion(D), b); return { D, Di: D.clone().invert(), ED: E.clone().multiply(D) }; };
    const arm = limb('arm', 'fore', 'hand', down(e * .13, -.04), down(e * .03, .2)), leg = limb('thigh', 'shin', 'foot', down(e * .03, .02), down(e * .015, -.05));
    const size = (a, b) => at(a + s).distanceTo(at(b + s)), knuckles = way('f2a' + s, 'f5a' + s).multiplyScalar(e);
    const H = new T.Quaternion().setFromUnitVectors(way('hand' + s, 'f3a' + s).applyQuaternion(arm.ED), down(e * -.06, .12));
    arm.HED = H.multiply(arm.ED); arm.EDi = arm.ED.clone().invert(); leg.EDi = leg.ED.clone().invert();
    return { s, e, arm, leg, knuckles, thigh: size('thigh', 'shin'), shin: size('shin', 'foot') };
  });
}

/* ---------- movement ---------- */
const bump = (u, mid, w) => { let d = Math.abs(u - mid) % 1; d = Math.min(d, 1 - d); return Math.exp(-d * d / (2 * w * w)); };
const Q = [0, 1, 2, 3].map(() => new T.Quaternion()), EU = new T.Euler();
const q = (i, x, y = 0, z = 0, order = 'XYZ') => Q[i].setFromEuler(EU.set(x, y, z, order));
// One leg at one moment of a stride. On the ground the foot stays exactly where it landed while the body
// travels over it: heel first, then flat, then rolling off the toes. In the air it swings through.
const curve = (a, b, m, n, t) => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a + (t3 - 2 * t2 + t) * m + (3 * t2 - 2 * t3) * b + (t3 - t2) * n; };
function footAt(c, v, len, run, k) {
  const D = .6 - .28 * run, front = D * len * (.45 - .1 * run), off = (52 + 6 * run) * DEG, strike = (17 - 9 * run) * k * DEG;
  const planted = (v, p) => { const x = front - v * len; return p > 0 ? [x + c.sole - c.sole * Math.cos(p) + c.foot * Math.sin(p), c.sole * Math.sin(p) + c.foot * Math.cos(p)] : [x - .05 + .05 * Math.cos(p) + c.foot * Math.sin(p), c.foot * Math.cos(p) - .05 * Math.sin(p)]; };
  if (v < D) { const q = v / D, p = -strike * (1 - ease(0, .2, q)) + off * ease(.58, 1.04, q) ** 1.25; const [x, y] = planted(v, p); return { x, y, p, gap: 0 }; }
  const w = (v - D) / (1 - D), p0 = off * ease(.58, 1.04, 1) ** 1.25, [x0, y0] = planted(D, p0), [x1, y1] = planted(0, -strike), m = -len * (1 - D), lift = (c.leg * (.05 + .2 * run)) * Math.sin(Math.PI * Math.min(1, w * 1.08)) ** 1.5 * (1 - .35 * w * run), p = p0 * (1 - ease(.05, .55, w)) + (-strike) * ease(.5, .95, w);
  const y = y0 + (y1 - y0) * ease(0, .8, w) + lift; return { x: curve(x0, x1, m, m, w), y, p, gap: Math.max(0, y - Math.max(c.foot * Math.cos(p) + Math.sin(p) * c.sole, c.foot * Math.cos(p) - Math.sin(p) * .05)) };
}
function animateFolk(c, t, dt) {
  // Stride from the ground really covered, so the feet match it whoever is being moved and however.
  const at = c.g.position, from = c.last || (c.last = { x: at.x, z: at.z, yaw: c.yaw }), went = Math.hypot(at.x - from.x, at.z - from.z) / Math.max(dt, 1e-4), moving = c.speed > .05 && !c.lift, turned = Math.atan2(Math.sin(c.yaw - from.yaw), Math.cos(c.yaw - from.yaw)) / Math.max(dt, 1e-4); from.x = at.x; from.z = at.z; from.yaw = c.yaw;
  const real = !moving ? 0 : (went > .02 && went < 12 ? went : c.speed) / c.bones.hips.parent.scale.y; c.v = (c.v || 0) + (real - (c.v || 0)) * Math.min(1, dt * (moving ? 14 : 8)); c.bank = (c.bank || 0) + (Math.max(-5, Math.min(5, turned * c.v * .7)) * (moving ? 1 : 0) - (c.bank || 0)) * Math.min(1, dt * 5);
  const leg = c.leg = c.limbs[0].leg && c.limbs[0].thigh + c.limbs[0].shin, size = leg / .8, vel = c.v / Math.sqrt(size), go = ease(.05, .9, c.v), run = ease(2.7, 3.7, vel), stand = 1 - go, mix = (a, b) => a * (1 - run) + b * run, B = c.bones, id = c.g.id, P = c.pose;
  const len = c.len = c.keep || size * Math.max(.75, vel < 2.7 ? .8 + .33 * vel : 1.691 + .85 * (vel - 2.7)); c.keep = 0; c.walk += Math.min(real / len, 2.9) * dt * 6.28319; c.pace = go;
  const u = ((c.walk / 6.28319) % 1 + 1) % 1, D = .6 - .28 * run, w = Math.sin(t * .42 + id) * stand, breath = Math.sin(t * 1.7 + id), beat = Math.cos(12.566 * (u - D * .46)), step = Math.cos(6.28319 * (u - .02));
  const aim = {}, tip = leg + c.foot, high = tip * mix(.978, .95) + leg * mix(.016, -.04) * beat, gaps = []; // every joint's target, in degrees
  c.limbs.forEach(({ s, e, thigh, shin }, i) => {
    const v = (u + i * .5) % 1, rest = stand * (i ? 1 - Math.max(0, w) : 1 + Math.min(0, w)), f = footAt(c, v, len, run, Math.min(1, vel / 1.6)), far = Math.min((thigh + shin) * .997, Math.hypot(f.x, high - f.y)), cos = (a, b, o) => Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - o * o) / (2 * a * b)))), hip = (Math.atan2(f.x, high - f.y) + cos(thigh, far, shin)) / DEG, knee = 180 - cos(thigh, shin, far) / DEG, ankle = f.p / DEG + hip - knee; gaps.push(f.gap);
    aim['hip' + s] = go * hip + rest * 5 * (e * w < 0 ? 1 : 0);
    aim['knee' + s] = go * knee + 2 * stand + stand * 13 * Math.max(0, -e * w);
    aim['ankle' + s] = go * ankle - stand * 6 * Math.max(0, -e * w);
    const fore = (i ? -1 : 1) * step;   // this leg forward, so this arm back
    aim['swing' + s] = go * mix(1 - (9 + 5 * Math.min(2.4, vel)) * fore, -4 - 32 * fore) + stand * (2 + breath);
    aim['out' + s] = 2 + go * mix(1.5, 7) + stand * (.8 * breath + 1); aim['twist' + s] = 0;
    aim['elbow' + s] = go * mix(17 - 8 * fore, 80 - 12 * fore) + stand * 9; aim['curl' + s] = 18 + run * 30;
  });
  const side2 = Math.sin(6.28319 * (u + .02));   // over the left foot, then over the right
  Object.assign(aim, { lean: go * mix(1.5 + vel * .6, 8), yaw: -mix(5, 7) * step * go, list: -mix(2.6, 2) * side2 * go + 2.4 * w, shift: 0, up: 0, spin: 0 });
  let smile = .25, hop = 0, spin = 0;
  if (c.moodT > 0) {
    c.moodT -= dt; const m = c.moodT; smile = 1;
    if (c.mood === 'wave') Object.assign(aim, { outR: 62, twistR: 74, swingR: 0, elbowR: 98 + Math.sin(t * 11) * 20, curlR: 4, list: 2 });
    if (c.mood === 'hop') { const j = Math.abs(Math.sin(m * 5.9)); hop = j * .42; for (const s of ['L', 'R']) Object.assign(aim, { ['out' + s]: 55 + 50 * j, ['elbow' + s]: 34, ['twist' + s]: 40, ['hip' + s]: 34 * (1 - j), ['knee' + s]: 64 * (1 - j) + (s === 'R' ? 34 * j : 0), ['ankle' + s]: -28 * (1 - j) + 26 * j }); }
    if (c.mood === 'throw') { const k = ease(1.6, 1.05, m); for (const s of ['L', 'R']) Object.assign(aim, { ['swing' + s]: 20 + 135 * k, ['elbow' + s]: 75 * (1 - k) + 12, ['knee' + s]: 30 * (1 - k), ['hip' + s]: 15 * (1 - k), ['out' + s]: 10 + 14 * k, ['curl' + s]: 6 }); aim.lean = 6 - 10 * k; }
    if (c.mood === 'dance') { const b = t * 7, s = Math.sin(b), h = Math.abs(Math.cos(b)); hop = .04 * h; spin = Math.sin(t * 1.75) * .5; Object.assign(aim, { list: 9 * s, yaw: 9 * Math.cos(b), kneeL: 12 + 30 * Math.max(0, s), kneeR: 12 + 30 * Math.max(0, -s), hipL: 6 + 15 * Math.max(0, s), hipR: 6 + 15 * Math.max(0, -s), outL: 38 + 24 * s, outR: 38 - 24 * s, swingL: 25, swingR: 25, elbowL: 88 + 20 * s, elbowR: 88 - 20 * s, twistL: 20, twistR: 20, curlL: 50, curlR: 50 }); }
    if (c.mood === 'spin') { spin = (1 - ease(0, 1.6, m)) * 6.28319; Object.assign(aim, { outL: 62, outR: 62, elbowL: 24, elbowR: 24, hipR: 16, kneeR: 44, ankleR: 18 }); }
  }
  if (c.act) { Object.assign(aim, c.act); smile = Math.max(smile, .9); }   // a pose set by one of the months
  const soft = Math.min(1, dt * (c.act ? 11 : c.moodT > -.5 && c.mood ? 13 : 30)); const legs = go > .3 && !(c.moodT > -.3 && c.mood); for (const j in aim) P[j] = legs && /^(hip|knee|ankle)/.test(j) ? aim[j] : P[j] === undefined ? aim[j] : P[j] + (aim[j] - P[j]) * soft;

  let low = 0; const foot = c.foot;
  c.limbs.forEach(({ s, e, arm, leg, knuckles, thigh, shin }, i) => {
    const hip = -P['hip' + s] * DEG, knee = P['knee' + s] * DEG, ankle = P['ankle' + s] * DEG, tilt = -P.list * DEG;
    B['thigh' + s].quaternion.copy(q(0, hip, -P.yaw * DEG, tilt)).multiply(leg.D);
    B['shin' + s].quaternion.copy(leg.Di).multiply(q(0, knee)).multiply(leg.ED);
    B['foot' + s].quaternion.copy(leg.EDi).multiply(q(0, ankle, e * .1)); const toes = Math.max(0, hip + knee + ankle) * .9; B['toe' + s].quaternion.copy(q(0, -toes));
    const all = hip + knee + ankle, y = -thigh * Math.cos(hip) - shin * Math.cos(hip + knee) - e * Math.sin(P.list * DEG) * -.1, reach = Math.max(foot * Math.cos(all) + Math.sin(all) * c.sole, foot * Math.cos(all) - Math.sin(all) * .05);
    low = Math.min(low, y - reach); c.tall = thigh + shin + foot;
    const A = q(0, -P['swing' + s] * DEG, 0, e * P['out' + s] * DEG, 'ZXY').multiply(q(1, 0, e * P['twist' + s] * DEG)), flex = q(3, -P['elbow' + s] * DEG, -e * .35 * (1 - Math.min(1, P['twist' + s] / 40)));
    B['arm' + s].quaternion.copy(A).multiply(arm.D); B['fore' + s].quaternion.copy(arm.Di).multiply(flex).multiply(arm.ED); B['hand' + s].quaternion.copy(arm.EDi).multiply(q(2, 0, -e * .75 * (P['twist' + s] > 20 ? 0 : 1), 0)).multiply(arm.HED);
    B['clav' + s].rotation.set(0, 0, e * (Math.max(0, P['out' + s] - 30) * .25 + .6 * breath * stand) * DEG);
    for (let f = 2; f < 6; f++) { const curl = (P['curl' + s] + f * 2) * DEG; B['f' + f + 'a' + s].quaternion.setFromAxisAngle(knuckles, curl * .7); B['f' + f + 'b' + s].quaternion.setFromAxisAngle(knuckles, curl); }
  });
  const fly = c.moodT > 0 ? 0 : go * Math.min(...gaps);
  const sitting = c.seat !== undefined, pelvis = B.hips.parent, base = sitting ? (c.seat + .11 - (c.lift || 0) - (pelvis === c.g ? 0 : pelvis.position.y)) / pelvis.scale.y : c.hips.y - c.tall - low + fly; c.height = sitting || c.sat ? (c.height ?? base) + (base - (c.height ?? base)) * Math.min(1, dt * (sitting && c.sat ? 30 : 9)) : base; c.sat = sitting || Math.abs(c.height - base) > .02;
  B.hips.position.set(c.hips.x + .022 * w + go * mix(.02, .008) * size * side2, c.height, c.hips.z); B.hips.rotation.set(0, P.yaw * DEG, (P.list - c.bank * .5) * DEG);
  B.spine.rotation.set(P.lean * .6 * DEG, -P.yaw * .8 * DEG, (-P.list * .7 - c.bank * .4) * DEG); B.chest.rotation.set((P.lean * .4 + .5 * breath * stand) * DEG, -P.yaw * .9 * DEG, -P.list * .5 * DEG);

  // Look around, and often at each other.
  let side = Math.sin(t * .5 + id) * 7, nod = Math.sin(t * .37 + id) * 2;
  if (c.mate && stand > .5 && Math.sin(t * .31) > -.2 && !(c.moodT > 0)) { const to = c.mate.g.position, a = Math.atan2(to.x - c.g.position.x, to.z - c.g.position.z) - c.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)) / DEG; if (Math.abs(d) < 115) { side = Math.max(-48, Math.min(48, d)); nod = 1; } smile = Math.max(smile, .6); }
  if (c.gaze !== undefined) side = c.gaze; if (c.nod !== undefined) nod = c.nod;
  c.glance += (side * stand - c.glance) * Math.min(1, dt * 3); const eye = (side * stand - c.glance) * .35 * DEG + c.glance * .22 * DEG;
  B.neck.rotation.set((-P.lean * .35 + nod * .4) * DEG, c.glance * .35 * DEG, 0); B.head.rotation.set((-P.lean * .5 + nod * .6) * DEG, c.glance * .55 * DEG, -c.glance * .05 * DEG);
  B.eyeL.rotation.y = B.eyeR.rotation.y = Math.max(-.4, Math.min(.4, eye));

  c.g.position.y = hop + (c.lift || 0); c.g.rotation.y = c.yaw + spin;
  if ((c.blink -= dt) < 0) c.blink = 2 + Math.random() * 3.5; const lid = Math.max(0, 1 - Math.abs(c.blink - .09) / .09);
  c.smile = (c.smile || 0) + (smile - (c.smile || 0)) * Math.min(1, dt * 5); for (const f of c.faces) { f[0] = lid; f[1] = c.smile; }
}

/* ---------- touching: bend an arm so its hand lands on a point ---------- */
const _a = V3(), _b = V3(), _h = V3(), _u = V3(), _w = V3(), _pole = V3(), _q = new T.Quaternion(), _p = new T.Quaternion(), _r = new T.Quaternion();
function swivel(bone, from, to, k) { _r.setFromUnitVectors(from.normalize(), to.normalize()); bone.getWorldQuaternion(_q).premultiply(_r); bone.parent.getWorldQuaternion(_p).invert(); bone.quaternion.slerp(_p.multiply(_q), k); bone.updateWorldMatrix(false, true); }
function reach(c, s, target, k = 1) {
  const A = c.bones['arm' + s], F = c.bones['fore' + s], H = c.bones['hand' + s]; A.getWorldPosition(_a); F.getWorldPosition(_b); H.getWorldPosition(_h);
  const l1 = _a.distanceTo(_b), l2 = _b.distanceTo(_h); _w.copy(target).sub(_a); const d = Math.min(_w.length(), (l1 + l2) * .998), bend = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); _w.normalize();
  _pole.set(-Math.sin(c.yaw) * .6, -1, -Math.cos(c.yaw) * .6); _pole.addScaledVector(_w, -_pole.dot(_w)).normalize(); _u.copy(_w).multiplyScalar(Math.cos(bend)).addScaledVector(_pole, Math.sin(bend));
  const end = _a.clone().addScaledVector(_w, d), elbow = _a.clone().addScaledVector(_u, l1); swivel(A, _b.clone().sub(_a), elbow.sub(_a), k);
  F.getWorldPosition(_b); H.getWorldPosition(_h); swivel(F, _h.sub(_b), end.sub(_b), k);
}
// Walking or standing side by side, they hold hands.
function holdHands(a, b, allowed, dt) {
  const dx = b.g.position.x - a.g.position.x, dz = b.g.position.z - a.g.position.z, d = Math.hypot(dx, dz), side = y => (dx * Math.cos(y) - dz * Math.sin(y)) / (d || 1), sa = side(a.yaw), sb = side(b.yaw);
  const ok = allowed && !(a.moodT > 0) && !(b.moodT > 0) && d > .5 && d < 1.3 && sa * sb > 0 && Math.abs(sa) > .72 && Math.abs(sb) > .72; a.hold = (a.hold || 0) + ((ok ? 1 : 0) - (a.hold || 0)) * Math.min(1, dt * 7); if (a.hold < .02 || d > 1.5) return;
  if (ok) a.holdSide = sa > 0; const s = a.holdSide ? ['L', 'R'] : ['R', 'L'], arms = [a, b].map((c, i) => { c.g.updateWorldMatrix(true, true); const p = c.bones['arm' + s[i]].getWorldPosition(V3()); return { p, l: p.distanceTo(c.bones['fore' + s[i]].getWorldPosition(V3())) + c.bones['fore' + s[i]].getWorldPosition(V3()).distanceTo(c.bones['hand' + s[i]].getWorldPosition(V3())) }; });
  if (a.v > .4 && a.hold > .5) { const d = Math.atan2(Math.sin(a.walk + Math.PI - b.walk), Math.cos(a.walk + Math.PI - b.walk)); b.walk += d * Math.min(1, dt * 3); b.keep = a.len; }   // in step, joined hands swinging together
  const mid = arms[0].p.clone().lerp(arms[1].p, .5), gap = arms[0].p.distanceTo(arms[1].p) / 2, l = Math.min(arms[0].l, arms[1].l) * .95; mid.y = Math.min(arms[0].p.y, arms[1].p.y) - Math.sqrt(Math.max(.01, l * l - gap * gap)); const sway = .05 + (a.holdSide ? -1 : 1) * Math.cos(a.walk) * .085 * (a.pace || 0); mid.y += Math.abs(sway) * .12; mid.x += Math.sin(a.yaw) * sway; mid.z += Math.cos(a.yaw) * sway;
  reach(a, s[0], mid, a.hold); reach(b, s[1], mid, a.hold);
}

/* ---------- the same two people, photographed for months without a photo ---------- */
const prints = {};
function paintPerson(x, px, y, h, look, lean) {
  const key = JSON.stringify(look) + (lean > 0) + !!BYTES, W = 300, H = 600;
  if (!prints[key] || prints[key].draft) {   // a draft was painted before its pictures had arrived
    const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), cam = new T.PerspectiveCamera(20, W / H, .1, 20), sunny = new T.DirectionalLight('#ffe2c4', 2.6);
    r.setSize(W, H, false); r.toneMapping = T.ACESFilmicToneMapping; sunny.position.set(-2, 3, 4); s.add(new T.HemisphereLight('#fff3ea', '#a07f86', 2.2), sunny);
    const c = person(look, s); c.g.visible = true; c.yaw = lean > 0 ? .35 : -.35; c.smile = 1; c.blink = 9; c.glance = lean > 0 ? 25 : -25; animateFolk(c, 1, .0001); c.smile = 1; c.faces.forEach(f => f[1] = 1);
    cam.position.set(0, 1.15, 6.4); cam.lookAt(0, 1.06, 0); r.render(s, cam);
    const copy = prints[key] = document.createElement('canvas'); copy.width = W; copy.height = H; copy.getContext('2d').drawImage(r.domElement, 0, 0); copy.draft = waiting(); r.dispose(); r.forceContextLoss();
  }
  const k = h / (H * .94); x.save(); x.translate(px, y); x.rotate(lean); x.drawImage(prints[key], -W * k / 2, -H * k * .975, W * k, H * k); x.restore();
}
