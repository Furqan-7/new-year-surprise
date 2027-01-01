// Twelve small games, one per lamp, plus the three things to do at the lighthouse.
// Each works on a flat plane in front of the lamp: x about -3..3, y about 0..5.
// make(s) returns { update(dt,t), down(x,y), up(), aim() }. aim() says where a
// helper would point and whether to press; it drives "let them do it".
const near = (p, x, y, r) => Math.hypot(p.x - x, p.y - y) < r;
const GAMES = [
  { name: 'Free the lamp', how: 'The lamp is frozen shut. Tap each piece of ice twice.', n: 6, make(s) {
    const ice = Array.from({ length: 6 }, (_, i) => { const a = i * 1.047 + .5, x = Math.sin(a) * 1.05, y = 3.1 + Math.cos(a) * 1.05, m = s.mesh('ico', 0xc8f6ff, x, y, 0, .52, .62, .4); m.rotation.z = a; return { x, y, m, hp: 2 }; });
    return { down(x, y) { const c = ice.filter(c => c.hp && near(c, x, y, .72)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!c) return; c.hp--; c.m.scale.multiplyScalar(.82); c.m.rotation.z += .5; s.burst(c.x, c.y, 0xdffaff, 10); Sound.tone(900 + Math.random() * 500, .18, .12, 'square', 0, .5); if (!c.hp) { c.m.visible = false; s.point(); } },
      aim() { const c = ice.find(c => c.hp); return c && { x: c.x, y: c.y, press: true }; } };
  } },
  { name: 'Ring it back', how: 'Listen, then tap the bells in the same order.', n: 2, make(s) {
    const bells = [-2.1, -.7, .7, 2.1].map((x, i) => { s.mesh('cyl', 0x8a4f5e, x, 2.55, 0, .03, .9, .03); return { x, y: 1.85, d: i * 2, m: s.mesh('dome', [0xff6d8f, 0xffb36b, 0x6fe0cc, 0xa59bff][i], x, 1.6, 0, .5, .7, .5), k: 0 }; }); s.mesh('cyl', 0x8a4f5e, 0, 3, 0, .06, 5, .06).rotation.z = Math.PI / 2;
    let seq = [], at = 0, show = 0, wait = .8, round = 0; const ring = i => { bells[i].k = 1; Sound.bell(bells[i].d); };
    const fresh = () => { seq = Array.from({ length: 3 + round }, () => Math.random() * 4 | 0); show = 0; at = 0; wait = .8; }; fresh();
    return { update(dt) { bells.forEach(b => { b.k = Math.max(0, b.k - dt * 2.4); b.m.rotation.z = Math.sin(b.k * 12) * .35 * b.k; b.m.scale.setScalar(.5 + b.k * .14); }); if (show < seq.length && (wait -= dt) < 0) { ring(seq[show++]); wait = .62; if (show === seq.length) s.hint('Your turn.'); } },
      down(x, y) { if (show < seq.length || wait > 0 && show === seq.length && at === 0 && wait > .4) return; const i = bells.findIndex(b => near(b, x, y, .75)); if (i < 0) return; ring(i); if (i !== seq[at]) { Sound.bad(); s.hint('Nearly. Listen once more.'); show = at = 0; wait = 1; return; } if (++at === seq.length) { round++; s.point(); if (round < 2) { s.hint('Lovely. One more, a little longer.'); fresh(); wait = 1.2; } else at = 0; } },
      aim() { if (show < seq.length || wait > .4) { wait -= show === seq.length ? .016 : 0; return { x: 0, y: .8 }; } const b = bells[seq[at]]; return b && { x: b.x, y: b.y, press: true }; } };
  } },
  { name: 'Hold the kite', how: 'Steer the kite and keep it inside the moving gust.', n: 5, make(s) {
    const k = s.group(); s.mesh(new T.OctahedronGeometry(1), 0xff7f78, 0, 0, 0, .42, .6, .06, k); for (let i = 1; i < 5; i++) s.mesh('ball', i % 2 ? 0xffe07a : 0x6fe0cc, 0, -.55 - i * .2, 0, .07, .07, .07, k);
    const r = s.mesh('ring', glowMat(0xffffff), 0, 3, -.1, 1), at = { x: 0, y: 1.5 }; let got = 0, a = 0; const gust = { x: 0, y: 3 };
    return { update(dt, t) { a += dt * .8; gust.x = Math.sin(a) * 2.1; gust.y = 3 + Math.sin(a * 1.7) * 1.1; r.position.set(gust.x, gust.y, -.1); at.x += (s.p.x - at.x) * Math.min(1, dt * 5); at.y += (s.p.y - at.y) * Math.min(1, dt * 5); k.position.set(at.x, at.y, 0); k.rotation.z = (at.x - s.p.x) * .4 + Math.sin(t * 6) * .08; const inside = near(at, gust.x, gust.y, .95); r.scale.setScalar(inside ? 1.08 : .96); if (inside && Math.floor(got) < Math.floor(got += dt)) s.point(); },
      aim: () => ({ x: gust.x, y: gust.y }) };
  } },
  { name: 'Catch the rain', how: 'Slide the bucket and catch ten drops.', n: 10, make(s) {
    const b = s.group(); s.mesh(new T.CylinderGeometry(.55, .4, .7, 20), 0xffd76a, 0, 0, 0, 1, 1, 1, b); s.mesh('cyl', 0x5a86e0, 0, .32, 0, .5, .06, .5, b); let wait = 0;
    const drops = Array.from({ length: 7 }, () => { const m = s.mesh('ball', 0x8fc4ff, 0, -9, 0, .13, .24, .13); return { m, on: false, v: 0 }; });
    return { update(dt) { b.position.set(b.position.x + (Math.max(-2.8, Math.min(2.8, s.p.x)) - b.position.x) * Math.min(1, dt * 12), .55, 0); if ((wait -= dt) < 0) { const d = drops.find(d => !d.on); if (d) { d.on = true; d.v = 1.6 + Math.random(); d.m.position.set(Math.random() * 5 - 2.5, 5.4, 0); } wait = .75; } for (const d of drops) if (d.on) { d.v += dt * .9; const y = d.m.position.y -= d.v * dt; if (y < .95 && y > .5 && Math.abs(d.m.position.x - b.position.x) < .62) { d.on = false; d.m.position.y = -9; s.point(); Sound.bell(Math.random() * 8 | 0, .1); } else if (y < .05) { d.on = false; s.burst(d.m.position.x, .1, 0x8fc4ff, 5); d.m.position.y = -9; } } },
      aim() { const d = drops.filter(d => d.on && d.m.position.y > .8).sort((a, b) => a.m.position.y - b.m.position.y)[0]; return { x: d ? d.m.position.x : 0, y: 1 }; } };
  } },
  { name: 'Water the pots', how: 'Hold the watering can over each pot until it blooms.', n: 5, make(s) {
    const can = s.group(); s.mesh('cyl', 0x55c0b5, 0, 0, 0, .3, .42, .3, can); const sp = s.mesh('cyl', 0x55c0b5, -.42, .08, 0, .06, .5, .06, can); sp.rotation.z = .9;
    const pots = Array.from({ length: 5 }, (_, i) => { const x = -2.4 + i * 1.2; s.mesh(new T.CylinderGeometry(.38, .28, .55, 18), 0xe07a5f, x, .3, 0); const f = flower(s.g, x, 0, [0xff8ac4, 0xffffff, 0xffb26b, 0xc79bff, 0xff7f78][i], 1); f.position.y = .5; f.scale.setScalar(.01); return { x, f, w: 0 }; }); let drip = 0;
    return { update(dt, t) { can.position.set(s.p.x + .6, Math.max(2.1, s.p.y), 0); can.rotation.z = s.held ? .55 : 0; if (!s.held) return; if ((drip -= dt) < 0) { drip = .07; s.burst(s.p.x, can.position.y - .2, 0x9fe0ff, 2, .5, 7); } const p = pots.find(p => Math.abs(p.x - s.p.x) < .55); if (p && p.w < 1) { p.w = Math.min(1, p.w + dt * 1.15); p.f.scale.setScalar(.05 + p.w * 1.25); if (p.w === 1) { s.point(); s.burst(p.x, 1.9, 0xffd0e8, 14); } } },
      aim() { const p = pots.find(p => p.w < 1); return p && { x: p.x, y: 2.4, hold: Math.abs(p.x - s.p.x) < .3 }; } };
  } },
  { name: 'Send off the boats', how: 'Hold to gather wind. Let go when the bar is in the bright band.', n: 3, make(s) {
    s.mesh('box', 0x1f8fa8, 0, .3, -.1, 6.4, .5, .9); s.mesh('box', 0x5b2c64, 0, 4.2, 0, 4.4, .5, .1); s.mesh('box', glowMat(0xffdb5c), 1, 4.2, .05, .95, .5, .1); const bar = s.mesh('box', glowMat(0xffffff), 0, 4.2, .12, .1, .7, .1);
    let boat, pow = 0, sail = 0; const fresh = () => { boat = s.group(); s.mesh('bowl', 0xff7f78, 0, .25, 0, .6, .4, .35, boat); s.mesh('cyl', 0x8a4f5e, 0, .8, 0, .04, 1.3, .04, boat); s.mesh(new T.ConeGeometry(.5, 1, 3), 0xfff1ea, .05, .95, 0, 1, 1, .15, boat); boat.position.set(-2.4, .55, 0); pow = 0; }; fresh();
    return { update(dt, t) { if (sail) { boat.position.x += dt * (sail > 0 ? 4 : 1.2) * (sail > 0 ? 1 : Math.sign(sail + .6)); boat.position.y = .55 + Math.sin(t * 5) * .06; if (sail > 0 && boat.position.x > 3.5) { sail = 0; s.g.remove(boat); if (s.left) fresh(); } else if (sail < 0 && (sail += dt) >= 0) { sail = 0; boat.position.x = -2.4; } return; } if (s.held) pow = (pow + dt * .62) % 1.02; bar.position.x = -2.15 + pow * 4.3; boat.rotation.z = Math.sin(t * 3) * .05 - pow * .12; },
      up() { if (sail || pow < .05) return; if (Math.abs(bar.position.x - 1) < .53) { sail = 1; s.point(); Sound.splash(); } else { sail = -1.1; Sound.bad(); s.hint(bar.position.x < 1 ? 'Not enough puff. Hold a little longer.' : 'Too much puff. Let go sooner.'); } pow = 0; },
      aim: () => ({ x: 0, y: 2, hold: !sail && bar.position.x < 1 || (pow > 0 && bar.position.x > 1.5) }) };
  } },
  { name: 'Through the hoop', how: 'Tap when the leaping jellyfish is inside the hoop.', n: 4, make(s) {
    const hoop = s.mesh('ring', glowMat(0xffe08a), 0, 3.3, 0, .8), j = s.group(); s.mesh('dome', 0xff9fc0, 0, 0, 0, .42, .5, .42, j); for (let i = 0; i < 4; i++) s.mesh('ball', 0xffc3d8, -.24 + i * .16, -.25, 0, .05, .3, .05, j); let u = 0, dir = 1, done = false;
    const inside = () => near(j.position, 0, 3.2, .78);
    return { update(dt) { u += dt * .46; if (u > 1) { u = 0; dir *= -1; done = false; } j.position.set((u * 6.4 - 3.2) * dir, .2 + Math.sin(u * Math.PI) * 3.05, 0); j.rotation.z = (u - .5) * -1.6 * dir; hoop.scale.setScalar(inside() ? .9 : .8); },
      down() { if (done) return; if (inside()) { done = true; s.point(); s.burst(0, 3.3, 0xffe08a, 22); } else { Sound.bad(); s.hint(u < .5 ? 'A touch early.' : 'A touch late.'); } },
      aim: () => ({ x: 0, y: 3.3, press: !done && near(j.position, 0, 3.2, .5) }) };
  } },
  { name: 'Name a constellation', how: 'Join the stars in order. The next one is pulsing.', n: 7, make(s) {
    const P = [[-2.3, 3.2], [-1.2, 4.1], [-.1, 3.3], [1, 4.3], [2.3, 3.5], [1.3, 2.2], [-.6, 1.9]], st = P.map(([x, y], i) => { glow(s.g, 0xffe6a8, 1.1, x, y, 0, .8); label(s.g, String(i + 1), .34, x, y - .42, .1, '#ffffff'); return { x, y, m: s.mesh('octa', glowMat(0xfff3c8), x, y, 0, .17) }; }); let at = 0;
    return { update(dt, t) { st.forEach((c, i) => { c.m.rotation.y += dt; c.m.scale.setScalar(i === at ? .22 + Math.sin(t * 6) * .07 : i < at ? .2 : .12); }); },
      down(x, y) { const c = st[at]; if (!c) return; if (near(c, x, y, .6)) { if (at) { const b = st[at - 1], l = s.mesh('cyl', glowMat(0xd59bff), (b.x + c.x) / 2, (b.y + c.y) / 2, -.02, .03, Math.hypot(c.x - b.x, c.y - b.y), .03); l.rotation.z = Math.atan2(c.y - b.y, c.x - b.x) - Math.PI / 2; } Sound.bell(at); at++; s.point(true); } else if (st.some(q => near(q, x, y, .45))) { Sound.bad(); s.hint(`Look for star ${at + 1}.`); } },
      aim() { const c = st[at]; return c && { x: c.x, y: c.y, press: true }; } };
  } },
  { name: 'Keep the beat', how: 'Tap when the ring closes onto the drum.', n: 8, make(s) {
    const D = [-1.9, 0, 1.9].map((x, i) => { const c = s.mesh('cyl', [0xd94f5c, 0x3f9f9a, 0xffb43d][i], x, 1.9, 0, .7, .4, .7); c.rotation.x = Math.PI / 2; const h = s.mesh('cyl', 0xfff0dc, x, 1.9, .2, .66, .06, .66); h.rotation.x = Math.PI / 2; return { x, h, k: 0 }; }), r = s.mesh('ring', glowMat(0xffffff), 0, 1.9, .3, 1); let at = 0, size = 2.2, hit = false, beat = 0;
    return { update(dt) { size -= dt * 1.25; if (size < .42) { size = 2.1; at = [1, 2, 1, 0][beat++ % 4]; hit = false; } r.position.x = D[at].x; r.scale.setScalar(Math.max(.1, size)); r.visible = !hit; D.forEach(d => { d.k = Math.max(0, d.k - dt * 5); d.h.position.z = .2 - d.k * .12; }); },
      down() { if (hit) return; D[at].k = 1; Sound.tone([120, 160, 200][at], .28, .35, 'sine', 0, .5); Sound.noise(.08, .15, 1800); if (Math.abs(size - .7) < .24) { hit = true; s.point(true); s.burst(D[at].x, 1.9, 0xffc457, 14); } else s.hint(size > .7 ? 'A little early.' : 'A little late.'); },
      aim: () => ({ x: D[at].x, y: 1.9, press: !hit && Math.abs(size - .7) < .12 }) };
  } },
  { name: 'Find the shy ones', how: 'Four friends are hiding in the fog. Hold your light still over each.', n: 4, make(s) {
    const pos = [[-2.2, 3.6], [1.9, 4], [-1, 1.4], [2.2, 1.6]], F = pos.map(([x, y], i) => { const g = s.group(); x += Math.random() * .6 - .3; g.position.set(x, y, -.1); s.mesh('ball', [0xffa46b, 0xb59bff, 0x6fe0cc, 0xff94b8][i], 0, 0, 0, .34, .3, .2, g); for (const e of [-.12, .12]) { s.mesh('ball', glowMat(0xffffff), e, .05, .18, .08, .1, .04, g); s.mesh('ball', glowMat(0x35103f), e, .05, .22, .04, .06, .03, g); s.mesh('cone', [0xffa46b, 0xb59bff, 0x6fe0cc, 0xff94b8][i], e * 1.5, .32, 0, .08, .24, .08, g); } return { g, x, y, k: 0 }; });
    const fog = Array.from({ length: 54 }, (_, i) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xa88bb5, transparent: true, depthWrite: false, fog: false })), x = -3 + (i % 9) * .75, y = .7 + (i / 9 | 0) * .8; m.position.set(x, y, .25); m.scale.setScalar(2.2); s.g.add(m); return { m, x, y }; }), beam = glow(s.g, 0xffc070, 2.6, 0, 0, .4, .35);
    return { update(dt, t) { beam.position.set(s.p.x, s.p.y, .4); fog.forEach((f, i) => { const d = Math.hypot(f.x - s.p.x, f.y - s.p.y); f.m.material.opacity += ((d < 1 ? .03 : .95) - f.m.material.opacity) * Math.min(1, dt * 6); f.m.position.x = f.x + Math.sin(t * .6 + i) * .15; }); for (const f of F) { if (f.k >= 1) { f.g.position.z = .6; f.g.position.y = f.y + Math.abs(Math.sin(t * 4 + f.x)) * .15; } else { f.k = near(s.p, f.x, f.y, .6) ? f.k + dt * 1.5 : 0; f.g.scale.setScalar(1 + f.k * .3); if (f.k >= 1) { s.point(); s.burst(f.x, f.y, 0xffc070, 16); } } } },
      aim() { const f = F.find(f => f.k < 1); return f && { x: f.x, y: f.y }; } };
  } },
  { name: 'Stack the fire', how: 'Tap to drop each log onto the pile.', n: 5, make(s) {
    s.mesh('cyl', 0x755284, 0, .1, 0, 1.7, .2, .7); const pile = []; let log, falling = false, t0 = 0, x = 0; const fresh = () => { log = s.group(); const m = s.mesh('cyl', 0xa8624d, 0, 0, 0, .25, 2, .25, log); m.rotation.z = Math.PI / 2; for (const k of [-1, 1]) { const e = s.mesh('cyl', 0xffd0a8, k, 0, 0, .2, .03, .2, log); e.rotation.z = Math.PI / 2; } log.position.y = 4.6; falling = false; }; fresh();
    const top = () => pile.length ? pile[pile.length - 1] : 0;
    return { update(dt) { if (!log) return; t0 += dt; if (!falling) { x = Math.sin(t0 * 1.5) * 2.2; log.position.x = x; return; } log.position.y -= dt * 7; const h = .45 + pile.length * .48; if (falling === 'hit' && log.position.y <= h) { log.position.y = h; pile.push(log.position.x); Sound.noise(.12, .3, 500); log = null; s.point(); if (s.left) fresh(); } else if (log.position.y < -1) { s.g.remove(log); Sound.splash(); s.hint('That one rolled off. Aim for the middle.'); fresh(); } },
      down() { if (!log || falling) return; falling = Math.abs(log.position.x - top()) < .8 && Math.abs(log.position.x) < 1.3 ? 'hit' : 'miss'; },
      aim: () => ({ x: 0, y: 3, press: !falling && Math.abs(x) < .3 }) };
  } },
  { name: 'Wake the snow globe', how: 'Tap to lock each ring when its gap is at the top.', n: 3, make(s) {
    s.mesh('ball', 0xe8f7ff, 0, 2.5, -.1, .55); pine(s.g, 0, 0, .35).position.set(0, 2.1, .3); s.mesh('cone6', glowMat(0xfff0c9), 0, 4.75, 0, .17, .32, .17).rotation.z = Math.PI;
    const R = [1, 1.45, 1.9].map((r, i) => { const g = s.group(); g.position.y = 2.5; s.mesh(new T.TorusGeometry(r, .13, 10, 60, Math.PI * 2 - .75), [0xff94b8, 0x8fe3ef, 0xffdb8c][i], 0, 0, 0, 1, 1, 1, g).rotation.z = Math.PI / 2 + .375; g.rotation.z = 2 + i; return { g, v: [1.5, -1.9, 2.3][i] }; }); let at = 0; const off = () => { const a = R[at].g.rotation.z % 6.2832; return Math.abs(a > 3.1416 ? a - 6.2832 : a < -3.1416 ? a + 6.2832 : a); };
    return { update(dt) { R.forEach((r, i) => { if (i >= at) r.g.rotation.z += r.v * dt * (i === at ? 1 : .3); }); }, down() { if (at > 2) return; if (off() < .36) { R[at].g.rotation.z = 0; at++; s.point(); } else { Sound.bad(); s.hint('Wait for the gap to come round to the arrow.'); } },
      aim: () => at < 3 && ({ x: 0, y: 2.5, press: off() < .18 }) };
  } }
];

const PASTIMES = {
  stone: { name: 'Skip a stone', how: 'Hold, then let go at the top of the bar for the longest throw.', make(s) {
    s.mesh('box', 0x5b2c64, -2.9, 2.5, 0, .45, 3.2, .1); const bar = s.mesh('box', glowMat(0xffdb5c), -2.9, 1, .1, .32, .01, .1, null), st = s.mesh('ball', 0xd7c4de, 0, 1, 0, .24, .1, .2); let pow = 0, fly = null, best = 0;
    return { update(dt) { if (s.held && !fly) pow += dt; const k = (1 - Math.cos(pow * 2.6)) / 2; bar.scale.y = .01 + k * 3.1; bar.position.y = .95 + k * 1.55; if (!fly) return; fly.t += dt; const u = fly.t / .42, h = Math.floor(u); st.position.set(.2 * Math.sin(u), -.6 + Math.abs(Math.sin(u * Math.PI)) * 1.2 * Math.max(.2, 1 - h / (fly.n + 1)) + (h ? 0 : 1.4 * (1 - u)), -2 - u * 3.6); if (h > fly.h) { fly.h = h; s.burst(st.position.x, -.6, 0xffffff, 12, 2, 7, st.position.z); Sound.splash(); if (h > fly.n) { s.hint(`${fly.n + 1} ${fly.n ? 'skips' : 'skip'}. Best so far: ${best = Math.max(best, fly.n + 1)}.`); fly = null; pow = 0; st.position.set(0, 1, 0); } } },
      up() { if (fly || pow < .08) return; fly = { t: 0, h: 0, n: Math.round((1 - Math.cos(pow * 2.6)) / 2 * 8) }; }, aim: () => ({ x: 0, y: 1, hold: !fly && pow < 1.15 }) };
  } },
  bells: { name: 'Play the bells', how: 'Tap any bell, or use keys 1 to 8.', make(s) {
    const hit = i => { const b = BELLS[i]; if (!b) return; b.swing = 1; Sound.bell(i); s.burst(b.x, b.y, 0xffe0a8, 6); }; let tune = 0, rest = 0;
    return { update(dt, t) { rest -= dt; BELLS.forEach(b => { b.swing = Math.max(0, b.swing - dt * 1.6); b.b.rotation.z = Math.sin(t * 16) * .3 * b.swing; }); }, key(k) { if (k >= '1' && k <= '8') hit(+k - 1); }, down(x, y) { let j = -1, d = .5; BELLS.forEach((b, i) => { const q = Math.abs(b.x - x); if (q < d && Math.abs(b.y - y) < 1.2) { d = q; j = i; } }); hit(j); },
      aim() { const b = BELLS[[0, 2, 4, 5, 4, 7, 6, 4, 3, 1, 2, 0][tune % 12]]; if (rest < 0) { tune++; rest = .4; return { x: b.x, y: b.y, press: true }; } return { x: b.x, y: b.y }; } };
  } }
};
