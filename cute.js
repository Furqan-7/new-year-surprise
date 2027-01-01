// The storybook look: big heads, glossy hair, small bodies. Built on the same skeleton as
// the lifelike look in people.js, so both walk, wave, dance and hold hands the same way.
// Also here: the cat.
const HEAD_R = .42;
const CUTE_BONES = [['hips', -1], ['spine', 0], ['chest', 1], ['neck', 2], ['head', 3]], CUTE_REST = [V3(0, .46, 0), V3(0, .58, 0), V3(0, .72, 0), V3(0, .92, 0), V3(0, .96, 0)];
for (const [s, e] of [['L', 1], ['R', -1]]) {
  const bone = (name, parent, x, y, z = 0) => { CUTE_BONES.push([name + s, CUTE_BONES.findIndex(b => b[0] === parent || b[0] === parent + s)]); CUTE_REST.push(V3(x * e, y, z)); };
  bone('eye', 'head', .15, 1.33, .36); bone('clav', 'chest', .06, .86); bone('arm', 'clav', .185, .84); bone('fore', 'arm', .212, .64, -.008); bone('hand', 'fore', .222, .455, .03);
  for (let f = 1; f < 6; f++) { bone(`f${f}a`, 'hand', .222, .4, .07 - f * .014); bone(`f${f}b`, `f${f}a`, .222, .37, .07 - f * .014); }
  bone('thigh', 'hips', .095, .44); bone('shin', 'thigh', .098, .26, .005); bone('foot', 'shin', .1, .075, -.004); bone('toe', 'foot', .1, .03, .08);
}
const faceZ = (x, y) => HEAD_R * .99 * Math.sqrt(Math.max(.02, 1 - (x / (HEAD_R * 1.07)) ** 2 - (y / HEAD_R) ** 2));

// An eye, painted once per look.
const eyeArt = {};
const eyePic = hue => eyeArt[hue] ||= paint(256, 256, x => {
  x.fillStyle = '#fffaf6'; x.fillRect(0, 0, 256, 256);
  const g = x.createLinearGradient(0, 30, 0, 235); g.addColorStop(0, '#1b0d0a'); g.addColorStop(.5, hue); g.addColorStop(1, '#c98352');
  x.fillStyle = g; x.beginPath(); x.ellipse(128, 132, 94, 110, 0, 0, 7); x.fill(); x.lineWidth = 9; x.strokeStyle = '#1b0d0a'; x.stroke();
  x.fillStyle = '#120806'; x.beginPath(); x.ellipse(128, 126, 46, 58, 0, 0, 7); x.fill();
  const s = x.createLinearGradient(0, 0, 0, 90); s.addColorStop(0, '#2a1410c0'); s.addColorStop(1, '#2a141000'); x.fillStyle = s; x.fillRect(0, 0, 256, 90);
  x.fillStyle = '#fff'; x.beginPath(); x.ellipse(94, 84, 29, 33, 0, 0, 7); x.fill(); x.globalAlpha = .85; x.beginPath(); x.arc(166, 184, 14, 0, 7); x.fill();
});
const EYE = new T.SphereGeometry(1, 28, 20); { const p = EYE.attributes.position, u = EYE.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / 2, .5 + p.getY(i) / 2); }
const arc = (w, drop, r, n = 18) => new T.TubeGeometry(new T.QuadraticBezierCurve3(V3(-w, 0, 0), V3(0, drop, .012), V3(w, 0, 0)), n, r, 8);

function cuteHead(skin) {
  const g = new T.SphereGeometry(HEAD_R, 72, 54), p = g.attributes.position, col = [], base = new T.Color(skin), pink = base.clone().lerp(new T.Color('#ff5a5f'), .42), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const h = y / HEAD_R;
    x *= 1.03 + .05 * Math.exp(-(((h + .3) / .32) ** 2)); if (h < -.1) { const k = ease(-.1, -1, h); y *= 1 - .07 * k; x *= 1 - .1 * k; z *= 1 - .06 * k; }
    c.copy(base); if (z > 0) c.lerp(pink, .85 * Math.exp(-(((Math.abs(x) - .245) / .075) ** 2) - ((y + .125) / .055) ** 2)); p.setXYZ(i, x, y, z); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}

/* Hair is one glossy shell from the crown down to an edge that changes with the style. */
const SWEEP = ['short', 'curly'];
function hairEdge(style, a) {
  const f = Math.abs(a), fringe = (style === 'short' ? .25 : .19) - .035 * Math.abs(Math.sin(a * 4.2 + .9)) + .035 * Math.sin(a + .6), side = { long: -.66, bob: -.3, short: -.06, bun: .02, curly: -.06 }[style], back = { long: -.72, bob: -.3, short: -.27, bun: -.2, curly: -.22 }[style];
  const low = side + (back - side) * ease(1.5, 2.4, f), ear = SWEEP.includes(style) || style === 'bun' ? .05 * Math.exp(-(((f - 1.5) / .25) ** 2)) : 0;
  return fringe + (low + ear + (SWEEP.includes(style) || style === 'bun' ? .006 : .016) * Math.sin(a * 17) - fringe) * ease(.72, 1.12, f);
}
function hairShell(style) {
  const A = 120, N = 34, pos = [], idx = [], R = HEAD_R * (style === 'curly' ? 1.1 : 1.085);
  for (let i = 0; i <= A; i++) {
    const a = (i / A * 2 - 1) * Math.PI, end = hairEdge(style, a), arcEnd = Math.acos(Math.max(-.12, Math.min(.97, end / R))), hang = Math.max(0, -.12 * R - end), total = arcEnd * R + hang;
    for (let j = 0; j <= N; j++) {
      const v = Math.min(1, j / (N - 3)), d = v * total, ph = Math.min(arcEnd, d / R); let y = Math.cos(ph) * R, r = Math.sin(ph) * R; const below = Math.max(0, d - arcEnd * R);
      if (below) { const u = below / .55; y -= below; r *= 1 - (Math.cos(a) < 0 ? .34 : .1) * ease(.2, 1, u) + .05 * Math.sin(Math.min(1, u) * Math.PI); }
      r *= 1 + (.014 * Math.sin(a * 15 + ph * 1.5) + .009 * Math.sin(a * 31 + 1)) * ease(.1, .7, ph) + .03 * Math.sin(v * Math.PI) * (Math.abs(a) < .9 ? 1 : .3);
      if (j > N - 3) { const k = j - (N - 3); r *= 1 - .035 * k; y += .012 * k; }
      pos.push(Math.sin(a) * r * 1.05, y + .012, Math.cos(a) * r);
      if (i < A && j < N) { const q = i * (N + 1) + j; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1); }
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let j = 0; j <= N; j++) { const q = A * (N + 1) + j, x = n.getX(j) + n.getX(q), y = n.getY(j) + n.getY(q), z = n.getZ(j) + n.getZ(q), l = Math.hypot(x, y, z) || 1; n.setXYZ(j, x / l, y / l, z / l); n.setXYZ(q, x / l, y / l, z / l); }
  return g;
}

function dressCute(c, look) {
  const model = c.model = new T.Group(); c.g.add(model);
  const B = c.bones = {}; CUTE_BONES.forEach(([name, parent], i) => { const b = B[name] = new T.Group(); b.position.copy(CUTE_REST[i]); if (parent >= 0) { b.position.sub(CUTE_REST[parent]); B[CUTE_BONES[parent][0]].add(b); } else model.add(b); });
  c.hips = B.hips.position.clone();
  const at = name => CUTE_REST[CUTE_BONES.findIndex(b => b[0] === name)], M = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .72, envMapIntensity: .9, ...o });
  // Parts are placed in standing position, then hung on the nearest bone.
  const put = (bone, g, m, x, y, z = 0, sx = 1, sy = sx, sz = sx) => { const o = mesh(B[bone], g, m, 0, 0, 0, sx, sy, sz); o.position.set(x, y, z).sub(at(bone)); return o; };
  const lathe = (pts, flat = .84) => new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(([r, y]) => V3(r, y, 0))).getPoints(28).map(p => new T.Vector2(Math.max(.001, p.x), p.y)), 40).scale(1, 1, flat);
  const limb = (bone, m, a, b, r0, r1) => { const p = at(a), q = at(b), v = q.clone().sub(p), L = v.length(), g = new T.CylinderGeometry(r0, r1, L, 20, 1, true), o = put(bone, g, m, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); o.quaternion.setFromUnitVectors(V3(0, -1, 0), v.normalize()); put(bone, 'ball', m, p.x, p.y, p.z, r0); put(bone, 'ball', m, q.x, q.y, q.z, r1); };
  const outfit = pick({ skirt: 'coat', shirt: 'jacket' }[look.outfit] || look.outfit, ['coat', 'jacket', 'jumper']), style = pick(look.hairStyle, ['long', 'bob', 'short', 'bun', 'curly']), girl = look.body !== 'man';
  const knit = KNIT.clone(); knit.repeat.set(9, 5); knit.needsUpdate = true;
  const skin = M(look.skin, { roughness: .5 }), cloth = M(look.clothes, outfit === 'jumper' ? { bumpMap: knit, bumpScale: 2.5, roughness: .95 } : { roughness: .85 }), dark = M(new T.Color(look.clothes).multiplyScalar(.55)), legs = M(outfit === 'coat' ? '#3a2c44' : '#2f4a7c'), shoe = M('#8a4a30', { roughness: .4 }), sole = M('#f3e6d6'), wool = M(look.scarf, { bumpMap: knit, bumpScale: 3, roughness: 1 }), gold = M('#e0ad5c', { metalness: .7, roughness: .3 }), cream = M('#fff1e2');

  /* body */
  put('hips', lathe([[.001, .33], [.1, .34], [.165, .4], [.17, .5], [.15, .6]]), legs, 0, 0);
  for (const s of ['L', 'R']) {
    const e = s === 'L' ? 1 : -1; limb('thigh' + s, legs, 'thigh' + s, 'shin' + s, .088, .076); limb('shin' + s, legs, 'shin' + s, 'foot' + s, .076, .07);
    put('foot' + s, 'ball', shoe, e * .1, .062, .035, .078, .062, .125); put('foot' + s, 'ball', sole, e * .1, .028, .035, .084, .03, .131); put('foot' + s, 'cyl', shoe, e * .1, .105, -.01, .07, .05, .07);
    limb('arm' + s, cloth, 'arm' + s, 'fore' + s, .068, .06); limb('fore' + s, cloth, 'fore' + s, 'hand' + s, .06, .056);
    const h = at('hand' + s), cuff = put('fore' + s, new T.TorusGeometry(.05, .018, 10, 24), outfit === 'jumper' ? cloth : dark, h.x, h.y + .008, h.z - .004); cuff.rotation.x = Math.PI / 2 - .15;
    put('hand' + s, 'ball', skin, h.x, h.y - .045, h.z + .006, .046, .056, .05); put('hand' + s, 'ball', skin, h.x - e * .012, h.y - .035, h.z + .05, .019, .03, .019);
  }
  if (outfit === 'coat') {
    put('hips', lathe([[.2, .3], [.252, .268], [.262, .28], [.225, .42], [.19, .54], [.17, .62]], .86), cloth, 0, 0); put('hips', lathe([[.178, .55], [.186, .562], [.186, .588], [.176, .6]], .86), dark, 0, 0); put('hips', 'box', gold, 0, .575, .162, .05, .045, .014);
  }
  const top = { coat: [[.168, .56], [.178, .66], [.19, .78], [.17, .87], [.08, .94], [.03, .955]], jacket: [[.15, .44], [.196, .445], [.2, .5], [.196, .66], [.2, .78], [.176, .87], [.085, .94], [.03, .955]], jumper: [[.15, .42], [.18, .425], [.19, .46], [.198, .6], [.196, .76], [.174, .87], [.08, .94], [.03, .955]] }[outfit];
  put('chest', lathe(top, .86), cloth, 0, 0); if (outfit === 'jumper') put('chest', lathe([[.17, .415], [.19, .42], [.192, .45], [.18, .458]], .87), dark, 0, 0);
  if (outfit === 'jacket') { put('chest', 'box', cream, 0, .68, .158, .035, .4, .03); for (const e of [-1, 1]) { put('chest', 'box', dark, e * .1, .545, .151, .085, .07, .02); put('chest', 'box', dark, e * .1, .59, .156, .09, .018, .02); } }
  if (outfit !== 'jumper') for (const y of outfit === 'coat' ? [.66, .74] : [.56, .66, .76]) for (const e of outfit === 'coat' ? [-1, 1] : [0]) put('chest', 'ball', gold, e * .045, y, .168, .013, .013, .008);
  const wrap = (r, t, y, tilt) => { const o = put('neck', new T.TorusGeometry(r, t, 14, 40), wool, 0, y, .008); o.rotation.x = Math.PI / 2 + tilt; }; wrap(.125, .05, .925, .12); wrap(.118, .046, .972, -.06);
  const tail = (x, len, tilt) => { const o = put('chest', new T.CapsuleGeometry(.04, len, 6, 14), wool, x, .9 - len / 2, .182, 1, 1, .42); o.rotation.set(-.07, 0, tilt); }; tail(.06, .2, .1); tail(.005, .13, -.12);

  /* head */
  const head = new T.Group(); head.position.y = .4; B.head.add(head); const add = (g, m, x, y, z, sx = 1, sy = sx, sz = sx, p = head) => mesh(p, g, m, x, y, z, sx, sy, sz);
  add(cuteHead(look.skin), M('#fff', { vertexColors: true, roughness: .48 }), 0, 0, 0);
  if (style !== 'long' && style !== 'bob') for (const e of [-1, 1]) { add('ball', skin, e * .435, -.05, -.01, .045, .07, .05); }
  add('ball', M(new T.Color(look.skin).lerp(new T.Color('#e8605a'), .22), { roughness: .45 }), 0, -.075, faceZ(0, -.075) + .004, .024, .018, .02);
  const line = M('#2a1310', { roughness: .6 }), brow = M(new T.Color(look.hair).multiplyScalar(.75)), eyes = [-1, 1].map(e => {
    const q = new T.Group(); q.position.set(e * .15, -.005, faceZ(.15, -.005) - .004); q.rotation.set(0, e * .33, 0); head.add(q);
    add(EYE, new T.MeshStandardMaterial({ map: eyePic('#6b3a22'), roughness: .12, envMapIntensity: .55 }), 0, 0, 0, .062, .078, .024, q).castShadow = false;
    const lash = add(arc(.064, .088, girl ? .0085 : .0065), line, 0, .04, .012, 1, 1, 1, q); lash.castShadow = false; if (girl) { const f = add(arc(.018, .004, .005, 6), line, e * .071, .048, .006, 1, 1, 1, q); f.rotation.z = e * .7; }
    const b = add(arc(.05, .03, girl ? .0085 : .0125), brow, e * .15, .118, faceZ(.15, .118) + .006); b.rotation.set(-.25, e * .33, -e * .06); b.castShadow = false; return q;
  });
  const my = -.165, smile = add(arc(.05, -.05, .0072), M('#7b2a2a'), 0, my, faceZ(.03, my) + .006), lips = new T.Shape(); lips.moveTo(-.062, .012); lips.quadraticCurveTo(0, -.004, .062, .012); lips.quadraticCurveTo(.05, -.07, 0, -.07); lips.quadraticCurveTo(-.05, -.07, -.062, .012);
  const grin = new T.Group(); grin.position.set(0, my, faceZ(.03, my) + .007); grin.rotation.x = .38; head.add(grin); add(new T.ShapeGeometry(lips, 20), new T.MeshStandardMaterial({ color: '#7a1f2b', roughness: .6 }), 0, 0, 0, 1, 1, 1, grin); add(new T.CircleGeometry(.03, 20), new T.MeshStandardMaterial({ color: '#f0727c', roughness: .5 }), 0, -.05, .002, 1, .6, 1, grin); grin.children.forEach(o => o.castShadow = o.receiveShadow = false); smile.castShadow = false;
  c.faces = [{ set 0(v) { eyes.forEach(q => q.scale.y = 1 - .92 * v); }, set 1(v) { grin.visible = v > .8; smile.visible = !grin.visible; smile.scale.set(.85 + v * .25, .6 + v * .8, 1); } }];

  /* hair */
  const shine = new T.MeshPhysicalMaterial({ color: new T.Color(look.hair).multiplyScalar(1.15), roughness: .42, clearcoat: .55, clearcoatRoughness: .3, side: T.DoubleSide, envMapIntensity: .8 }); add(hairShell(style), shine, 0, 0, 0);
  const lock = (x, y, z, sx, sy, sz, rx, ry, rz) => add('ball', shine, x, y, z, sx, sy, sz).rotation.set(rx, ry, rz);
  if (style === 'short') for (const [a, y, l, t] of [[.72, .25, .12, -.75], [.42, .265, .13, -.95], [.1, .275, .135, -1.1], [-.24, .27, .125, -1.2], [-.58, .25, .11, -1.35]]) { const k = Math.sqrt(1 - (y / .46) ** 2) * .445; lock(Math.sin(a) * k, y, Math.cos(a) * k, .068, l, .042, -.5, a, t); }
  if (style === 'bun') { lock(0, .5, -.1, .17, .15, .17, 0, 0, 0); const band = add(new T.TorusGeometry(.1, .025, 10, 30), wool, 0, .4, -.085); band.rotation.x = Math.PI / 2 - .2; }
  if (style === 'curly') { seed = 77; for (let i = 0; i < 120; i++) { const y = 1 - i / 75, a = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y)), az = Math.atan2(Math.sin(a) * r, Math.cos(a) * r); if (y * .46 > hairEdge('curly', az) + .03) lock(Math.sin(a) * r * .47, y * .455, Math.cos(a) * r * .45, rnd(.075, .1), rnd(.07, .09), rnd(.075, .1), 0, 0, 0); } }
  if (girl && style !== 'bun') { const pin = new T.Group(); pin.position.set(.35, .2, .29); pin.rotation.set(0, .95, .25); head.add(pin); for (let i = 0; i < 5; i++) add('ball', wool, Math.cos(i * 1.257) * .03, Math.sin(i * 1.257) * .03, .01, .022, .022, .012, pin); add('ball', gold, 0, 0, .02, .015, .015, .01, pin); }
  setRest(c, CUTE_REST, CUTE_BONES); c.foot = .075; c.sole = .1;
}

/* ---------- the cat ---------- */
function pet() {
  const g = new T.Group(); scene.add(g); const grey = new T.MeshStandardMaterial({ color: '#7f86a3', roughness: .85 }), white = new T.MeshStandardMaterial({ color: '#fff6ec', roughness: .85 }), rose = new T.MeshStandardMaterial({ color: '#ff9aa5', roughness: .6 }), red = new T.MeshStandardMaterial({ color: '#d8434f', roughness: .6 }), gold = new T.MeshStandardMaterial({ color: '#e8b75c', metalness: .7, roughness: .3 });
  const body = new T.Group(), head = new T.Group(); g.add(body); body.position.y = .24; mesh(body, 'ball', grey, 0, 0, 0, .125, .125, .2); mesh(body, 'ball', white, 0, -.035, .06, .1, .1, .145);
  const legs = [[-.06, .12], [.06, .12], [-.065, -.12], [.065, -.12]].map(([x, z]) => { const l = new T.Group(); l.position.set(x, .2, z); g.add(l); mesh(l, new T.CapsuleGeometry(.033, .11, 5, 12), grey, 0, -.08, 0); mesh(l, 'ball', white, 0, -.165, .012, .04, .032, .05); return l; });
  g.add(head); mesh(head, 'ball', grey, 0, 0, 0, .165, .145, .15); mesh(head, 'ball', white, 0, -.05, .09, .085, .062, .07); mesh(head, 'ball', rose, 0, -.025, .158, .015, .011, .01);
  const lids = [-1, 1].map(e => { const ear = mesh(head, 'cone', grey, e * .1, .14, 0, .055, .12, .035); ear.rotation.z = -e * .25; mesh(head, 'cone', rose, e * .1, .135, .022, .034, .08, .02).rotation.z = -e * .25; return mesh(head, EYE, new T.MeshStandardMaterial({ map: eyePic('#3f7a4a'), roughness: .15 }), e * .07, .012, .124, .032, .037, .014); });
  const collar = mesh(head, new T.TorusGeometry(.085, .018, 8, 26), red, 0, -.125, -.03); collar.rotation.x = Math.PI / 2 + .35; mesh(head, 'ball', gold, 0, -.15, .06, .024);
  const tail = []; let p = g; for (let i = 0; i < 7; i++) { const q = new T.Group(); q.position.set(0, i ? .062 : .27, i ? 0 : -.17); p.add(q); mesh(q, new T.CapsuleGeometry(.03 - i * .0015, .06, 4, 10), i > 4 ? white : grey, 0, .03, 0); tail.push(q); p = q; }
  const c = { g, yaw: 0, speed: 0, run: 0, pace: 0, sit: 0, still: 0, lift: 0, joy: 0, blink: 2 };
  c.animate = (t, dt) => {
    c.pace += (Math.min(1, c.speed / 3) - c.pace) * Math.min(1, dt * 8); c.run += dt * (6 + c.speed * 2.4) * (c.pace > .05 ? 1 : 0); c.still = c.speed > .1 ? 0 : c.still + dt; c.sit += ((c.still > 1.2 && !(c.joy > 0) ? 1 : 0) - c.sit) * Math.min(1, dt * 4); c.joy -= dt;
    const k = c.pace, s = c.sit; legs.forEach((l, i) => { const front = i < 2; l.rotation.x = Math.sin(c.run + (i % 3 ? Math.PI : 0)) * .75 * k - (front ? 0 : s * 1.35); l.position.y = .2 - (front ? 0 : s * .15); l.position.z = front ? .12 - .02 * s : -.12 + .05 * s; });
    body.rotation.x = -.72 * s; body.position.set(0, .24 - .02 * s + Math.abs(Math.sin(c.run)) * .02 * k, -.02 * s); head.position.set(0, .4 + .1 * s + Math.sin(c.run * 2) * .01 * k, .2 - .1 * s); head.rotation.set(Math.sin(t * .9) * .05, Math.sin(t * .6) * .35 * (1 - k), Math.sin(t * .8) * .1 * s);
    tail.forEach((q, i) => { q.rotation.x = i ? .12 - .28 * (i > 3) : -1.05 - .3 * s; q.rotation.z = Math.sin(t * 2.3 - i * .55) * .2; }); tail[0].position.y = .27 - .17 * s;
    if ((c.blink -= dt) < 0) c.blink = 2 + Math.random() * 4; lids.forEach(e => e.scale.y = c.blink < .14 ? .004 : .037); g.position.y = c.lift + (c.joy > 0 ? Math.abs(Math.sin(c.joy * 6)) * .3 : 0); g.rotation.y = c.yaw;
  }; return c;
}
