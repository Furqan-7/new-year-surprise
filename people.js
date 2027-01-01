// The couple: two jointed people whose hair, skin and clothes come from memories.js.
const LOOKS = {
  you: { hairStyle: 'long', hair: '#3a2019', skin: '#c98d66', outfit: 'coat', clothes: '#b3324c', scarf: '#f4dfc2' },
  partner: { hairStyle: 'short', hair: '#1d1718', skin: '#b67a54', outfit: 'jacket', clothes: '#2f6f66', scarf: '#e9a23b' }
};
const lookOf = (M, who) => ({ ...LOOKS[who], ...(M.looks?.[who] || {}) });

function person(look) {
  const g = new T.Group(), c = { g, yaw: 0, walk: 0, speed: 0, mood: '', moodT: 0, blink: 2 }; scene.add(g);
  c.dress = look => {
    g.traverse(o => { if (o.isMesh) { if (!Object.values(geo).includes(o.geometry)) o.geometry.dispose(); o.material.dispose(); } }); g.clear();
    const M = (color, rough = .85) => new T.MeshStandardMaterial({ color, roughness: rough }), shade = (c, k) => new T.Color(c).multiplyScalar(k);
    const skin = M(look.skin, .65), hair = M(look.hair, .5), cloth = M(look.clothes), dark = M(shade(look.clothes, .6)), scarf = M(look.scarf), jeans = M('#2c3350'), boot = M('#4a2b25', .6);
    const pill = (p, m, r, len, x, y, z, sx = 1, sz = 1) => { const o = mesh(p, new T.CapsuleGeometry(r, len, 6, 16), m, x, y, z); o.scale.set(sx, 1, sz); return o; };
    const body = c.body = new T.Group(); g.add(body); const long = look.outfit === 'coat';
    // legs: hip, knee, boot
    c.legs = [-1, 1].map(k => { const hip = new T.Group(); hip.position.set(k * .115, 1, 0); body.add(hip); pill(hip, jeans, .105, .34, 0, -.22, 0); const knee = new T.Group(); knee.position.y = -.46; hip.add(knee); pill(knee, jeans, .085, .3, 0, -.18, 0); mesh(knee, new T.CylinderGeometry(.105, .1, .24, 16), boot, 0, -.36, 0); mesh(knee, 'ball', boot, 0, -.47, .06, .1, .075, .18); return { hip, knee }; });
    skin.emissive = new T.Color(look.skin); skin.emissiveIntensity = .3; hair.emissive = new T.Color(look.hair); hair.emissiveIntensity = .15;
    // torso
    const P = (long ? [[.33, .62], [.325, .66], [.27, .9], [.215, 1.08], [.235, 1.3], [.25, 1.48], [.2, 1.6], [.09, 1.66], [0, 1.67]] : [[.225, .9], [.24, .94], [.23, 1.05], [.245, 1.3], [.265, 1.48], [.21, 1.6], [.09, 1.66], [0, 1.67]]).map(p => new T.Vector2(...p));
    cloth.side = T.DoubleSide; mesh(body, new T.LatheGeometry(P, 32), cloth).scale.z = .74;
    if (long) { const belt = mesh(body, new T.TorusGeometry(.217, .028, 8, 36), dark, 0, 1.08, 0, 1, .74, 1.5); belt.rotation.x = Math.PI / 2; } else { const hem = mesh(body, new T.TorusGeometry(.222, .035, 8, 36), dark, 0, .93, 0, 1, .74, 1.4); hem.rotation.x = Math.PI / 2; mesh(body, 'box', dark, 0, 1.22, .178, .018, .52, .02); }
    for (let i = 0; i < 3; i++) if (long) mesh(body, 'ball', scarf, .06, 1.42 - i * .14, .178 - i * .01, .018, .018, .012);
    // scarf
    const wrap = mesh(body, new T.TorusGeometry(.115, .058, 12, 30), scarf, 0, 1.66, .01, 1, .92, 1.25); wrap.rotation.x = Math.PI / 2 - .12;
    c.tail = new T.Group(); c.tail.position.set(-.08, 1.62, .18); body.add(c.tail); mesh(c.tail, 'box', scarf, 0, -.17, .02, .095, .34, .035).rotation.z = -.08;
    // arms: shoulder, elbow, hand
    c.arms = [-1, 1].map(k => { const s = new T.Group(); s.position.set(k * .255, 1.5, 0); body.add(s); mesh(s, 'ball', cloth, 0, -.02, 0, .086, .09, .088); pill(s, cloth, .078, .2, 0, -.15, 0); const e = new T.Group(); e.position.y = -.3; s.add(e); pill(e, cloth, .066, .18, 0, -.11, 0); mesh(e, 'cyl', dark, 0, -.22, 0, .074, .05, .074); mesh(e, 'ball', skin, 0, -.3, .005, .05, .075, .058); mesh(e, 'ball', skin, -k * .035, -.28, .04, .02, .042, .022); return { s, e }; });
    // head
    const head = c.head = new T.Group(); head.position.set(0, 1.73, 0); body.add(head);
    mesh(head, 'cyl', skin, 0, 0, 0, .07, .16, .07);
    mesh(head, 'ball', skin, 0, .25, 0, .185, .215, .195); mesh(head, 'ball', skin, 0, .15, .018, .142, .13, .15);
    for (const k of [-1, 1]) mesh(head, 'ball', skin, k * .183, .225, -.005, .028, .048, .034);
    mesh(head, 'ball', skin, 0, .203, .192, .017, .022, .022);
    const flat = c => new T.MeshBasicMaterial({ color: c }), lite = (p, m, x, y, z, a, b, d) => mesh(p, 'ball', m, x, y, z, a, b, d, false);
    c.eyes = [-1, 1].map(k => { const e = new T.Group(); e.position.set(k * .07, .248, .174); e.rotation.y = k * .3; head.add(e); lite(e, flat('#fffaf5'), 0, 0, 0, .033, .033, .012); lite(e, flat('#3b2115'), 0, -.001, .008, .021, .025, .008); lite(e, flat('#ffffff'), .006, .008, .015, .005, .005, .003); mesh(e, 'box', hair, 0, .033, .008, .06, .009, .01, false); return e; });
    for (const k of [-1, 1]) { const b = pill(head, hair, .008, .045, k * .073, .313, .17); b.rotation.set(0, k * .3, Math.PI / 2 + k * .1); lite(head, new T.MeshBasicMaterial({ color: '#f0605c', transparent: true, opacity: .2, depthWrite: false }), k * .108, .188, .143, .032, .02, .016); }
    const smile = mesh(head, new T.TorusGeometry(.052, .0085, 8, 20, 2.1), flat('#7c2a2c'), 0, .172, .178, 1, .8, 1, false); smile.rotation.z = Math.PI + .52;
    // hair: a cap tilted back, a swept fringe, then the chosen length
    const style = look.hairStyle, cap = mesh(head, new T.SphereGeometry(1, 30, 18, 0, Math.PI * 2, 0, 1.72), hair, 0, .268, -.014, .207, .222, .212); cap.rotation.x = -.5;
    const lock = (x, y, z, a, b, d, rz = 0, rx = 0) => { const o = mesh(head, 'ball', hair, x, y, z, a, b, d); o.rotation.set(rx, 0, rz); return o; };
    lock(-.06, .405, .125, .125, .058, .075, .42); lock(.075, .395, .125, .1, .05, .07, -.5); lock(.155, .33, .07, .04, .085, .06, -.1); lock(-.16, .33, .07, .04, .085, .06, .1);
    c.swing = null;
    if (style === 'short') { lock(.02, .465, .05, .12, .05, .12, -.15); lock(-.05, .46, -.03, .13, .05, .13, .1); lock(0, .19, -.14, .165, .13, .085); }
    else if (style === 'bun') { lock(0, .2, -.13, .17, .14, .09); lock(0, .47, -.12, .1, .095, .1); const r = mesh(head, new T.TorusGeometry(.07, .018, 8, 20), scarf, 0, .42, -.1); r.rotation.x = 1.1; }
    else if (style === 'curly') for (let i = 0; i < 46; i++) { const a = i * 2.4, v = 1 - i / 46 * 1.35, r = Math.sqrt(1 - v * v), z = Math.cos(a) * r; if (z > .35 && v < .5) continue; lock(Math.sin(a) * r * .215, .27 + v * .215, z * .205 - .02, .065, .065, .065); }
    else { c.swing = new T.Group(); c.swing.position.set(0, .2, -.09); head.add(c.swing); const s = (x, y, z, a, b, d) => mesh(c.swing, 'ball', hair, x, y, z, a, b, d); s(0, -.12, -.035, .195, .33, .1); s(-.1, -.27, -.02, .085, .17, .075); s(.1, -.27, -.02, .085, .17, .075); s(0, -.3, -.035, .09, .18, .08); for (const k of [-1, 1]) s(k * .175, -.04, .075, .042, .22, .07); }
  };
  c.dress(look); return c;
}

function animateFolk(c, t, dt) {
  c.walk += dt * (c.speed > .2 ? 5.5 + c.speed * .9 : 0); c.pace = (c.pace || 0) + (Math.min(1, c.speed / 4.5) - (c.pace || 0)) * Math.min(1, dt * 9);
  const k = c.pace, s = Math.sin(c.walk), idle = Math.sin(t * 1.7 + c.g.id);
  c.legs.forEach((l, i) => { const p = c.walk + i * Math.PI; l.hip.rotation.x = -Math.sin(p) * .72 * k; l.knee.rotation.x = Math.max(0, Math.cos(p)) * 1.05 * k + .04; });
  c.body.position.y = Math.abs(Math.cos(c.walk)) * .05 * k - .03 * k + .035; c.body.rotation.set(k * .1, s * .07 * k, 0);
  c.arms.forEach((a, i) => { const p = i ? 1 : -1; a.s.rotation.set((i ? -s : s) * -.65 * k + idle * .02, 0, p * (.13 + idle * .012)); a.e.rotation.set(-.18 - .75 * k, 0, 0); });
  c.head.rotation.set(-k * .06 + idle * .015, Math.sin(t * .5 + c.g.id) * .1 * (1 - k), idle * .02); c.tail.rotation.x = -k * .5 - Math.abs(s) * .15 * k; if (c.swing) c.swing.rotation.x = k * .22 + Math.abs(s) * .1 * k;
  let hop = 0, spin = 0; if (c.moodT > 0) { c.moodT -= dt; const m = c.moodT;
    if (c.mood === 'wave') { c.arms[1].s.rotation.set(0, 0, 2.3); c.arms[1].e.rotation.set(0, 0, .35 + Math.sin(t * 12) * .45); }
    if (c.mood === 'hop') { const q = Math.abs(Math.sin(m * 6)); hop = q * .5; c.arms.forEach((a, i) => { a.s.rotation.set(0, 0, (i ? 1 : -1) * (1.6 + q)); a.e.rotation.set(0, 0, (i ? 1 : -1) * .25); }); c.legs.forEach((l, i) => { l.hip.rotation.x = -.35 * q * i; l.knee.rotation.x = .9 * q; }); }
    if (c.mood === 'spin') { spin = m * 8; c.arms.forEach((a, i) => { a.s.rotation.set(0, 0, (i ? 1 : -1) * 1.45); a.e.rotation.set(0, 0, (i ? 1 : -1) * .2); }); c.legs[1].hip.rotation.x = -.3; c.legs[1].knee.rotation.x = .8; } }
  c.g.position.y = hop; c.g.rotation.y = c.yaw + spin;
  if ((c.blink -= dt) < 0) c.blink = 2 + Math.random() * 3; c.eyes.forEach(e => e.scale.y = c.blink < .12 ? .12 : 1);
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
