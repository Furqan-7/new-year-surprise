// The couple. Heads are sculpted from a sphere, hair is built strand by strand,
// and every colour and style comes from memories.js.
const LOOKS = {
  you: { hairStyle: 'long', hair: '#3a2019', skin: '#d39a74', outfit: 'coat', clothes: '#a32e45', scarf: '#e9d8bd' },
  partner: { hairStyle: 'short', hair: '#1f1715', skin: '#c48a62', outfit: 'jacket', clothes: '#2f5f5a', scarf: '#c98a35' }
};
const lookOf = (M, who) => ({ ...LOOKS[who], ...(M.looks?.[who] || {}) });
const ease = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
const hump = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / sx ** 2 + (y - cy) ** 2 / sy ** 2));
const HEAD = { x: .74, y: 1, z: .87 };
const hasHair = d => d.y > .06 + .86 * Math.max(d.z, 0) + .55 * Math.min(d.z, 0);

/* cloth and knit relief */
const relief = (w, h, rx, ry, f) => { const t = paint(w, h, c => { const im = c.createImageData(w, h); for (let i = 0; i < w * h; i++) { const v = f(i % w, i / w | 0) * 255; im.data.set([v, v, v, 255], i * 4); } c.putImageData(im, 0, 0); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = T.NoColorSpace; return t; };
const WEAVE = relief(64, 64, 14, 14, (x, y) => .5 + .3 * Math.sin((x + y) * .785) + .2 * Math.random());
const KNIT = relief(64, 64, 16, 3, (x, y) => { const u = (x % 16) / 8 - 1; return .25 + .75 * Math.abs(Math.cos((y / 16 + Math.abs(u) * .5) * Math.PI)) * (1 - Math.abs(Math.abs(u) - .5)); });
const IRIS = paint(128, 128, x => { const g = x.createRadialGradient(64, 64, 12, 64, 64, 62); g.addColorStop(0, '#1a0c07'); g.addColorStop(.3, '#6b3d1f'); g.addColorStop(.72, '#4a2713'); g.addColorStop(1, '#180c08'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = '#a8703c55'; for (let i = 0; i < 60; i++) { const a = i * .1047; x.beginPath(); x.moveTo(64 + Math.cos(a) * 26, 64 + Math.sin(a) * 26); x.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); x.stroke(); } x.fillStyle = '#080403'; x.beginPath(); x.arc(64, 64, 25, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(47, 43, 9, 0, 7); x.fill(); });

function sculptHead(look, soft) {
  const W = 160, H = 112, pos = [], col = [], idx = [], skin = new T.Color(look.skin), lip = skin.clone().lerp(new T.Color('#a8323c'), soft ? .55 : .3), rosy = skin.clone().lerp(new T.Color('#e0564e'), .35), hair = new T.Color(look.hair).multiplyScalar(.6), c = new T.Color(), d = V3();
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    const a = (i / W * 2 - 1) * Math.PI, ph = a - .6 * Math.sin(a), q = j / H * Math.PI, th = q + .25 * Math.sin(2 * q); d.set(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
    let x = d.x * HEAD.x, y = d.y * HEAD.y, z = d.z * HEAD.z; const low = ease(.1, 1, -d.y), ax = Math.abs(x);
    x *= 1 - (soft ? .36 : .25) * low; if (z > 0) z *= 1 - .1 * low; else z *= 1 - .22 * low; x *= 1 - .07 * ease(.35, 1, d.y);
    if (d.z > 0) { const f = ease(0, .35, d.z), s = Math.abs(x), ly = y - 1.3 * x * x; z += f * (
      (.03 + .15 * ease(.14, -.2, y)) * Math.exp(-(x * x) / .0064) * ease(.24, .05, y) * ease(-.31, -.23, y) + .075 * hump(x, y, 0, -.2, .085, .07) + .05 * hump(s, y, .085, -.235, .04, .045)
      - .1 * hump(s, y, .285, .055, .15, .1) + .035 * hump(s, y, .27, .22, .19, .06) * (soft ? .5 : 1) + .045 * hump(s, y, .4, -.16, .15, .14)
      + .05 * hump(x, ly, 0, -.43, .17, .036) + .06 * hump(x, ly, 0, -.515, .14, .042) - .05 * hump(x, ly, 0, -.468, .2, .014) - .02 * hump(x, y, 0, -.6, .15, .04) + .07 * hump(x, y, 0, -.78, .17, .12)); }
    pos.push(x, y, z); c.copy(skin); const s = Math.abs(x), ly = y - 1.3 * x * x;
    if (d.z > 0) { c.lerp(rosy, .5 * hump(s, y, .38, -.18, .15, .11) + .3 * hump(x, y, 0, -.21, .09, .07)); c.multiplyScalar(1 - .16 * hump(s, y, .285, .05, .16, .1)); if (!soft) c.lerp(hair, .16 * ease(-.28, -.42, y)); c.lerp(lip, Math.min(1, 1.25 * Math.exp(-(((x / .18) ** 4) + ((ly + .472) / .078) ** 4)))); c.multiplyScalar(1 - .5 * hump(x, ly, 0, -.468, .19, .012)); }
    if (look.hairStyle !== 'none') c.lerp(hair, ease(-.05, .05, d.y - (.06 + .86 * Math.max(d.z, 0) + .55 * Math.min(d.z, 0)))); col.push(c.r, c.g, c.b);
    if (i < W && j < H) { const n = j * (W + 1) + i; idx.push(n, n + W + 1, n + 1, n + 1, n + W + 1, n + W + 2); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

/* many tapered strands merged into one mesh */
function strands(list) {
  const pos = [], col = [], idx = [], R = 5, N = 11, a = V3(), b = V3(), t = V3(), p = V3(), q = V3();
  for (const { pts, r, c, flat = 1 } of list) { const cv = new T.CatmullRomCurve3(pts), base = pos.length / 3;
    for (let k = 0; k <= N; k++) { const u = k / N; cv.getPoint(u, p); cv.getTangent(u, t); q.copy(p).setY(p.y * .4).normalize(); a.crossVectors(t, q).normalize(); b.crossVectors(a, t).normalize(); const w = r * Math.min(1, .55 + u * 3) * Math.max(.04, 1 - u ** 4), s = .82 + .32 * Math.sin(u * 3.1);
      for (let i = 0; i < R; i++) { const h = i / R * 6.283, x = Math.cos(h) * w * flat, y = Math.sin(h) * w; pos.push(p.x + a.x * x + b.x * y, p.y + a.y * x + b.y * y, p.z + a.z * x + b.z * y); col.push(c.r * s, c.g * s, c.b * s); if (k < N) { const n = base + k * R + i, m = base + k * R + (i + 1) % R; idx.push(n, m, n + R, m, m + R, n + R); } } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function growHair(look) {
  const out = [], base = new T.Color(look.hair), tint = () => base.clone().multiplyScalar(rnd(.7, 1.45)), on = (d, k = 1.03) => V3(d.x * HEAD.x * k, d.y * HEAD.y * k, d.z * HEAD.z * k), style = look.hairStyle; seed = 991;
  const scalp = []; for (let i = 0; i < 900; i++) { const y = 1 - i / 450, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V3(Math.sin(a) * r, y, Math.cos(a) * r); if (hasHair(d)) scalp.push(d); }
  if (style === 'long') for (let i = 0; i < 420; i++) {
    const s = i % 2 ? 1 : -1, v = rnd() ** 1.15, A = .74 - v * 2.1, st = V3(.12 + s * .015, Math.cos(A), Math.sin(A)).normalize(), az = 1.42 + v * 1.68 + rnd(-.06, .12), en = V3(Math.sin(az) * s, -.02, Math.cos(az)).normalize(), lift = rnd(1.03, 1.15), pts = [0, .2, .45, .72, 1].map(k => on(V3().copy(st).lerp(en, k).normalize(), 1.0 + (lift - 1) * Math.min(1, k * 3) + .035));
    const e = pts[4], L = rnd(.95, 1.55) * (v < .12 ? .9 : 1), w = rnd(.02, .07), ph = rnd(0, 6), back = Math.max(0, -en.z); for (let k = 1; k < 5; k++) { const u = k / 4; pts.push(V3(e.x * (1 - .12 * u) + Math.sin(u * 5 + ph) * w, e.y - L * u, e.z - .1 * u - back * .05 * u + Math.cos(u * 5 + ph) * w)); } out.push({ pts, r: rnd(.03, .052), c: tint(), flat: 1.5 });
  }
  if (style === 'short') for (const d of scalp) { const top = ease(.35, .8, d.y), side = V3(.55, 0, .25 + .5 * d.z), dir = V3(0, -1, -.25).lerp(side, top).normalize(), L = .16 + .3 * top, pts = [0, .35, .7, 1].map(k => { const q = V3().copy(d).addScaledVector(dir, L * k).normalize(); return on(q, 1 + (.03 + .17 * top) * Math.sin(Math.min(1, k * 1.25) * 1.9) + rnd(0, .025)); }); out.push({ pts, r: rnd(.03, .048), c: tint(), flat: 1.25 }); }
  if (style === 'bun') { const hub = V3(0, .74, -.72).normalize(); for (const d of scalp) out.push({ pts: [0, .3, .65, 1].map(k => on(V3().copy(d).lerp(hub, k).normalize(), 1.03 + .07 * Math.sin(k * 2.6) + rnd(0, .015))), r: rnd(.028, .045), c: tint(), flat: 1.4 }); const C = V3(0, .98, -.82); for (let i = 0; i < 90; i++) { const ax = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(), u = V3(1, .3, .2).cross(ax).normalize(), w = V3().crossVectors(ax, u); out.push({ pts: [0, 1, 2, 3, 4].map(k => V3().copy(C).addScaledVector(u, Math.cos(k * .9) * .31).addScaledVector(w, Math.sin(k * .9) * .31)), r: rnd(.03, .05), c: tint(), flat: 1.3 }); } }
  if (style === 'curly') for (const d of scalp) { const r = rnd(.05, .085), ph = rnd(0, 6), L = .22 + .22 * ease(-.2, .6, d.y), u = V3(0, 1, .2).cross(d).normalize(), w = V3().crossVectors(d, u); out.push({ pts: Array.from({ length: 9 }, (_, k) => on(d, 1.01 + L * k / 8).add(V3(0, -.12 * (k / 8) ** 2, 0)).addScaledVector(u, Math.cos(k * 1.5 + ph) * r).addScaledVector(w, Math.sin(k * 1.5 + ph) * r)), r: rnd(.022, .036), c: tint() }); }
  return strands(out);
}

function person(look) {
  const g = new T.Group(), c = { g, yaw: 0, walk: 0, speed: 0, mood: '', moodT: 0, blink: 2 }; scene.add(g);
  c.dress = look => {
    g.traverse(o => { if (o.isMesh) { if (!Object.values(geo).includes(o.geometry)) o.geometry.dispose(); o.material.dispose(); } }); g.clear();
    const long = look.outfit === 'coat', soft = look.hairStyle === 'long' || look.hairStyle === 'bun', shade = (c, k) => new T.Color(c).multiplyScalar(k), M = (color, roughness = .9, o) => new T.MeshStandardMaterial({ color, roughness, ...o });
    const skin = M(look.skin, .58, { emissive: shade(look.skin, .12) }), face = M('#fff', .55, { vertexColors: true, emissive: shade(look.skin, .12) }), cloth = M(look.clothes, .95, { bumpMap: WEAVE, bumpScale: .6, side: T.DoubleSide }), dark = M(shade(look.clothes, .55), .9), scarf = M(look.scarf, 1, { bumpMap: KNIT, bumpScale: 3 }), jeans = M('#27304a', .95, { bumpMap: WEAVE, bumpScale: .5 }), boot = M('#3d241c', .45), sole = M('#1c1413', .9), metal = M('#d8b878', .3, { metalness: .9 });
    const turned = (p, m, prof, sz = 1, folds = 0) => { const q = new T.LatheGeometry(prof.map(v => new T.Vector2(...v)), 40), a = q.attributes.position; if (folds) { for (let i = 0; i < a.count; i++) { const y = a.getY(i), k = folds * ease(1.05, .62, y), h = Math.atan2(a.getX(i), a.getZ(i)), s = 1 + k * Math.sin(h * 9 + Math.sin(y * 9)); a.setX(i, a.getX(i) * s); a.setZ(i, a.getZ(i) * s); } q.computeVertexNormals(); } const o = mesh(p, q, m); o.scale.z = sz; return o; };
    const limb = (p, m, L, r0, r1, bulge = .006) => turned(p, m, [[r1 * .6, -L - r1 * .75], [r1 * .92, -L - r1 * .4], [r1, -L], [(r0 + r1) / 2 + bulge, -L * .5], [r0, 0], [r0 * .92, r0 * .4], [r0 * .6, r0 * .78], [0, r0 * .98]]);
    const pill = (p, m, r, len, x, y, z, rx = 0, rz = 0) => { const o = mesh(p, new T.CapsuleGeometry(r, len, 5, 10), m, x, y, z); o.rotation.set(rx, 0, rz); return o; };
    const body = c.body = new T.Group(); g.add(body);

    c.legs = [-1, 1].map(k => { const hip = new T.Group(); hip.position.set(k * .088, 1.0, 0); body.add(hip); limb(hip, jeans, .46, .09, .072, .012); const knee = new T.Group(); knee.position.y = -.46; hip.add(knee); limb(knee, jeans, .36, .074, .052, .008);
      turned(knee, boot, [[.062, -.46], [.07, -.42], [.068, -.34], [.078, -.25], [.083, -.235], [.07, -.235]]); const ft = mesh(knee, 'ball', boot, 0, -.475, .06, .062, .058, .142); ft.rotation.x = .08; mesh(knee, 'ball', boot, 0, -.455, -.01, .06, .065, .07); mesh(knee, 'cyl', sole, 0, -.52, .05, .064, .024, .145); return { hip, knee }; });
    if (long) { turned(body, cloth, [[.285, .6], [.283, .64], [.245, .84], [.205, 1.0], [.176, 1.13], [.19, 1.25], [.212, 1.36], [.212, 1.44], [.17, 1.535], [.1, 1.585], [.06, 1.6]], .74, .05); const b = mesh(body, new T.TorusGeometry(.179, .021, 8, 48), dark, 0, 1.13, 0, 1, .74, 1.7); b.rotation.x = Math.PI / 2; mesh(body, 'box', metal, 0, 1.13, .147, .05, .05, .012); for (const k of [-1, 1]) for (const y of [1.4, 1.26]) mesh(body, 'ball', metal, k * .05, y, y > 1.3 ? .156 : .143, .013, .013, .008); for (const k of [-1, 1]) { const f = mesh(body, 'box', dark, k * .135, .97, .137, .09, .018, .012); f.rotation.set(-.3, k * .55, k * -.15); } }
    else { turned(body, cloth, [[.17, .9], [.196, .9], [.2, .95], [.196, 1.08], [.212, 1.25], [.232, 1.38], [.226, 1.46], [.18, 1.55], [.1, 1.6], [.06, 1.61]], .72, .012); const h = mesh(body, new T.TorusGeometry(.19, .024, 8, 40), dark, 0, .92, 0, 1, .72, 1.6); h.rotation.x = Math.PI / 2; mesh(body, 'box', metal, 0, 1.2, .156, .01, .5, .008).rotation.x = .05; for (const k of [-1, 1]) { const f = mesh(body, 'box', dark, k * .115, 1.06, .124, .016, .12, .01); f.rotation.set(0, k * .5, k * .3); } }
    const wide = long ? .168 : .19;
    c.arms = [-1, 1].map(k => { const s = new T.Group(); s.position.set(k * wide, 1.465, 0); body.add(s); limb(s, cloth, .285, .07, .055); const e = new T.Group(); e.position.y = -.285; s.add(e); limb(e, cloth, .2, .055, .049); mesh(e, 'cyl', dark, 0, -.215, 0, .053, .04, .053);
      const h = new T.Group(); h.position.y = -.25; h.rotation.y = -k * 1.2; e.add(h); mesh(h, 'ball', skin, 0, -.035, 0, .037, .055, .02); for (let i = 0; i < 4; i++) { const n = [.048, .056, .053, .04][i]; pill(h, skin, .0085, n, -.026 + i * .0172, -.1 - n * .2, .006, -.22); } pill(h, skin, .0105, .04, k * .036, -.05, .012, -.2, k * .55); return { s, e }; });

    const w1 = mesh(body, new T.TorusGeometry(.098, .046, 14, 40), scarf, 0, 1.585, .006, 1, .95, 1.15), w2 = mesh(body, new T.TorusGeometry(.092, .04, 14, 40), scarf, 0, 1.64, .004, 1, .95, 1.1); w1.rotation.set(Math.PI / 2 - .14, .1, 0); w2.rotation.set(Math.PI / 2 - .1, -.08, 0);
    c.tail = new T.Group(); c.tail.position.set(-.05, 1.57, .125); body.add(c.tail); for (const [x, L, r] of [[0, .36, -.05], [.055, .26, .1]]) { const q = new T.BoxGeometry(.078, L, .018, 6, 14, 1), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = .5 - a.getY(i) / L; a.setZ(i, a.getZ(i) + Math.sin(u * 2.4) * .045 + Math.cos(a.getX(i) * 70) * .006); } q.computeVertexNormals(); mesh(c.tail, q, scarf, x, -L / 2, x ? .012 : 0).rotation.z = r; }

    const head = c.head = new T.Group(); head.position.set(0, 1.612, -.005); body.add(head); mesh(head, 'cyl', skin, 0, .02, 0, .052, .14, .054);
    const H = new T.Group(); H.position.set(0, .235, .018); H.scale.setScalar(.172); head.add(H); mesh(H, sculptHead(look, soft), face);
    for (const k of [-1, 1]) { const e = mesh(H, 'ball', skin, k * .745, -.02, -.06, .06, .17, .1); e.rotation.set(.12, k * -.35, k * -.1); mesh(H, new T.TorusGeometry(.1, .024, 8, 20), skin, k * .78, 0, -.05, .8, 1.35, 1).rotation.y = k * 1.15; }
    const white = M('#f6eee9', .18), iris = new T.MeshStandardMaterial({ map: IRIS, roughness: .1, transparent: true, emissive: '#fff', emissiveMap: IRIS, emissiveIntensity: .25 }), lash = M('#150c0a', .8), dome = new T.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    c.lids = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * .285, .05, .665); e.rotation.y = k * .16; H.add(e); mesh(e, 'ball', white, 0, 0, 0, .122); const i = mesh(e, new T.SphereGeometry(.1255, 24, 12, 0, 6.2832, 0, .46), iris, 0, 0, 0, 1, 1, 1, false); i.rotation.x = Math.PI / 2; i.rotation.z = k * .1; const u = i.geometry.attributes.uv, P = i.geometry.attributes.position; for (let n = 0; n < u.count; n++) u.setXY(n, .5 + P.getX(n) / .1115, .5 - P.getZ(n) / .1115);
      const up = new T.Group(); e.add(up); mesh(up, dome, skin, 0, 0, 0, .134, .134, .134); const l = mesh(up, new T.TorusGeometry(.134, soft ? .0115 : .008, 6, 30, Math.PI), lash, 0, 0, 0, 1, 1, 1, false); l.rotation.x = Math.PI / 2; const dn = mesh(e, dome, skin, 0, 0, 0, .131, .131, .131); dn.rotation.x = Math.PI + .3; return up; });
    const brow = []; for (const k of [-1, 1]) for (let i = 0; i < 26; i++) { const u = i / 25, x = .12 + u * .31, y = .225 + .075 * Math.sin(u * 2.1) - .03 * u, z = .87 * Math.sqrt(Math.max(.05, 1 - (x / .76) ** 2 - y * y)) + .035; brow.push({ pts: [V3(k * x, y - .02, z), V3(k * (x + .03), y + .006, z + .004), V3(k * (x + .07), y + .016 - u * .025, z - .022)], r: (soft ? .0095 : .0135) * (1 - .45 * u), c: shade(look.hair, .8) }); }
    const hm = M('#fff', .42, { vertexColors: true }); mesh(H, strands(brow), hm, 0, 0, 0, 1, 1, 1, false); mesh(H, growHair(look), hm); if (look.hairStyle === 'bun') { const r = mesh(H, new T.TorusGeometry(.2, .05, 8, 24), scarf, 0, .86, -.7); r.rotation.x = 1.25; }
  };
  c.dress(look); return c;
}

function animateFolk(c, t, dt) {
  c.walk += dt * (c.speed > .2 ? 4.6 + c.speed * .85 : 0); c.pace = (c.pace || 0) + (Math.min(1, c.speed / 4.5) - (c.pace || 0)) * Math.min(1, dt * 9);
  const k = c.pace, s = Math.sin(c.walk), idle = Math.sin(t * 1.7 + c.g.id), rest = 1 - k;
  c.legs.forEach((l, i) => { const p = c.walk + i * Math.PI; l.hip.rotation.set(-Math.sin(p) * .66 * k - .04 * k, 0, rest * (i ? 1 : -1) * .035); l.knee.rotation.x = Math.max(0, Math.cos(p)) * .95 * k + .03 + rest * i * .09; });
  c.body.position.y = Math.abs(Math.cos(c.walk)) * .045 * k - .03 * k + .02; c.body.rotation.set(k * .08, s * .08 * k, rest * .012 * idle);
  c.arms.forEach((a, i) => { const p = i ? 1 : -1; a.s.rotation.set((i ? -s : s) * -.55 * k + idle * .02, 0, p * (.15 + idle * .01)); a.e.rotation.set(-.22 - .7 * k, 0, -p * .06); });
  c.head.rotation.set(-k * .05 + idle * .012, Math.sin(t * .5 + c.g.id) * .09 * rest, idle * .02); c.tail.rotation.x = -k * .45 - Math.abs(s) * .15 * k;
  let hop = 0, spin = 0; if (c.moodT > 0) { c.moodT -= dt; const m = c.moodT;
    if (c.mood === 'wave') { c.arms[1].s.rotation.set(0, 0, 2.2); c.arms[1].e.rotation.set(0, 0, .4 + Math.sin(t * 12) * .4); }
    if (c.mood === 'hop') { const q = Math.abs(Math.sin(m * 6)); hop = q * .45; c.arms.forEach((a, i) => { a.s.rotation.set(0, 0, (i ? 1 : -1) * (1.6 + q)); a.e.rotation.set(0, 0, (i ? 1 : -1) * .25); }); c.legs.forEach((l, i) => { l.hip.rotation.x = -.35 * q * i; l.knee.rotation.x = .9 * q; }); }
    if (c.mood === 'spin') { spin = m * 8; c.arms.forEach((a, i) => { a.s.rotation.set(0, 0, (i ? 1 : -1) * 1.4); a.e.rotation.set(0, 0, (i ? 1 : -1) * .2); }); c.legs[1].hip.rotation.x = -.3; c.legs[1].knee.rotation.x = .8; } }
  c.g.position.y = hop; c.g.rotation.y = c.yaw + spin;
  if ((c.blink -= dt) < 0) c.blink = 2 + Math.random() * 3; c.lids.forEach(e => e.rotation.x = c.blink < .13 ? .28 : -.4);
}
// The same two people, painted flat, for months without a photo.
function paintPerson(x, px, y, h, L, lean) {
  x.save(); x.translate(px, y); x.scale(h / 200, h / 200); x.rotate(lean);
  const fill = (c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); }, rr = (a, b, w, hh, r) => x.roundRect(a, b, w, hh, r), long = L.outfit === 'coat', H = L.hairStyle;
  if (H === 'long') fill(L.hair, () => rr(-25, -196, 50, 88, [26, 26, 20, 20])); if (H === 'bun') fill(L.hair, () => x.arc(0, -203, 12, 0, 7)); if (H === 'curly') for (let i = 0; i < 9; i++) fill(L.hair, () => x.arc(Math.cos(i * .5 + 2.85) * 23, -176 + Math.sin(i * .5 + 2.85) * 21, 11, 0, 7));
  fill('#2c3350', () => { rr(-16, -80, 14, 72, 5); rr(2, -80, 14, 72, 5); }); fill('#4a2b25', () => { rr(-19, -16, 18, 16, 5); rr(1, -16, 18, 16, 5); });
  fill(L.clothes, () => { x.moveTo(-20, -140); x.lineTo(20, -140); x.lineTo(long ? 30 : 23, long ? -50 : -72); x.lineTo(long ? -30 : -23, long ? -50 : -72); rr(-33, -138, 15, 62, 7); rr(18, -138, 15, 62, 7); });
  fill(L.skin, () => { x.arc(-25, -74, 6, 0, 7); x.arc(25, -74, 6, 0, 7); }); fill(L.skin, () => { x.ellipse(0, -169, 19, 23, 0, 0, 7); });
  fill(L.hair, () => { x.moveTo(-21, -164); x.quadraticCurveTo(-26, -199, 2, -198); x.quadraticCurveTo(27, -197, 21, -164); x.quadraticCurveTo(18, -183, 2, -184); x.quadraticCurveTo(-14, -183, -21, -164); });
  fill('#2b1712', () => { x.ellipse(-7, -168, 2.2, 3, 0, 0, 7); x.ellipse(7, -168, 2.2, 3, 0, 0, 7); }); x.strokeStyle = '#7a3a34'; x.lineWidth = 1.8; x.beginPath(); x.arc(0, -162, 6, .4, 2.74); x.stroke();
  fill(L.scarf, () => { rr(-17, -149, 34, 13, 6); rr(-13, -142, 11, 32, 4); }); x.restore();
}
