// The story: the fly-in, walking, twelve months in any order, the letter, midnight, and staying on.
{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = { get(k) { try { return JSON.parse(localStorage.getItem('twelve-lamps-' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('twelve-lamps-' + k) : localStorage.setItem('twelve-lamps-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const copy = o => JSON.parse(JSON.stringify(o));
let M = renamed(upgrade(store.get('memories'))) || copy(window.MEMORIES);
// Edits saved with an earlier version keep their names, letter, photos and any words that were changed.
// The example names changed; words saved while they were still in place follow along.
function renamed(o) {
  if (!o) return o; const N = window.MEMORIES, L = o.letter || {}; if (o.you === 'Wren') o.you = N.you; if (o.partner === 'Juniper') o.partner = N.partner;
  if (L.greeting === 'Dear Wren,') L.greeting = N.letter.greeting; if (L.signoff === 'Always, Juniper') L.signoff = N.letter.signoff; return o;
}
function upgrade(o) {
  if (!o) return null; if (o.v === 3) return o; const N = copy(window.MEMORIES), old = o.v === 2, was = old ? ['The first bell', 'Little notes', 'The first warm days', 'The balloon ride', 'The long weekend', 'Rainy days', 'A wish to fly', 'Our dance', 'Late talks', 'The time capsule', 'Festival lights', 'The toast'] : ['The first cold walk', 'Soup for two', 'The kite that got away', 'One umbrella', 'Balcony garden', 'The slow boat', 'Salt in everything', 'On the roof', 'Our song, badly', 'Lost in the fog', 'Blankets', 'Home early'], words = ['We missed th', 'You found th', 'Coats off by', 'You said you', 'No plans, on', 'The umbrella', 'We each sent', 'No music, no', 'We only sat ', 'One letter e', 'We got lost ', 'To burnt din'];
  for (const k of ['you', 'partner', 'year']) if (o[k] !== undefined) N[k] = o[k]; if (old) { for (const k of ['style', 'looks', 'notes']) if (o[k]) N[k] = o[k]; } else for (const k of ['you', 'partner']) { const l = o.looks?.[k], d = { you: '#a32e45', partner: '#2f5f5a' }[k]; if (l) N.looks[k] = l.clothes === d ? { ...l, outfit: N.looks[k].outfit, clothes: N.looks[k].clothes } : l; }
  if (o.letter?.body && !o.letter.body.startsWith('That was our year. Twelve')) N.letter = o.letter; else if (o.letter) { N.letter.greeting = o.letter.greeting; N.letter.signoff = o.letter.signoff; }
  o.months?.forEach((m, i) => { if (m.title !== was[i]) N.months[i] = m; else { if (m.photo) N.months[i].photo = m.photo; if (old && m.text && !m.text.startsWith(words[i])) N.months[i].text = m.text; } }); return N;
}
let done = Array(12).fill(false), lit = 0, finished = false, mode = 'title', two = false;   // mode: title, walk, game, story. lit counts the months done
const you = person(lookOf(M, 'you')), pal = person(lookOf(M, 'partner'));
const dress = () => { you.dress(lookOf(M, 'you')); pal.dress(lookOf(M, 'partner')); };
you.mate = pal; pal.mate = you;
const cat = pet(), crumbs = [];   // the cat walks where you walked
let hurry = false, hug = 0, ride = null, intro = null, clock = 0, prog = 0;
const keys = new Set(), stick = { x: 0, y: 0 };
let goal = null, route = null, yaw = 0, pitch = 0, drag = null, dragged = 0, stepT = 0, time = 0, stage = null, shot = null, fire = 0, look = V3(0, 1, -4), wishes = [], sayT, counting = false, night = 0;
const MIDNIGHT = ['#120a38', '#8a3484', '#24134f', '#e3bfe6'].map(c => new T.Color(c));

/* ---------- progress ---------- */
const save = () => store.set('progress3', { done, finished });
window.claude?.hot?.snapshot?.(() => ({ done, finished, walking: mode === 'walk' }));
let shots = store.get('photos') || []; const photoOf = i => M.months[i].photo || shots[i] || '';
const count = () => lit = done.filter(Boolean).length;
function setDone(list, instant) { done = Array.from({ length: 12 }, (_, i) => !!list[i]); count(); LAMPS.forEach((l, i) => { l.goal = done[i] ? 1 : 0; if (instant) l.on = l.goal; hang(i); }); if (instant) clock = lit, prog = lit / 4; save(); drawList(); }
const setLit = (n, instant) => setDone(Array.from({ length: 12 }, (_, i) => i < n), instant);
// The picture on each gate: the month's name until it is done, then the memory itself.
function hang(i) {
  const l = LAMPS[i], m = M.months[i], c = document.createElement('canvas'); c.width = 480; c.height = 385; const x = c.getContext('2d'), put = () => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; l.pic.map?.dispose(); l.pic.map = t; l.pic.needsUpdate = true; };
  if (!done[i]) { const col = tmpC.set(LAMP_COLORS[i]).lerp(new T.Color(0x3a1450), .62).getStyle(), g = x.createLinearGradient(0, 0, 0, 385); g.addColorStop(0, '#3a1747'); g.addColorStop(1, col); x.fillStyle = g; x.fillRect(0, 0, 480, 385); x.strokeStyle = '#ffdcae'; x.lineWidth = 5; x.strokeRect(18, 18, 444, 349); x.fillStyle = '#ffe9d2'; x.textAlign = 'center'; x.font = `400 ${MONTHS[i].length > 7 ? 74 : 88}px Caprasimo, Georgia, serif`; x.fillText(MONTHS[i], 240, 170); x.font = '600 32px Figtree, system-ui, sans-serif'; let a = m.title || ''; while (a && x.measureText(a).width > 410) a = a.slice(0, -1); x.fillText(a === m.title ? a : a + '…', 240, 228); x.fillStyle = '#ff8a70'; x.beginPath(); x.moveTo(240, 334); x.bezierCurveTo(180, 290, 210, 254, 240, 282); x.bezierCurveTo(270, 254, 300, 290, 240, 334); x.fill(); return put(); }
  const scene2 = () => { const b = document.createElement('canvas'); b.width = 720; b.height = 540; paintMemory(b, i, [lookOf(M, 'you'), lookOf(M, 'partner')]); x.drawImage(b, 0, 0, 480, 385); put(); if (waiting()) Promise.all(loading).then(() => done[i] && hang(i)); };
  const src = photoOf(i); if (!src) return scene2(); const im = new Image(); im.onload = () => { const k = Math.max(480 / im.width, 385 / im.height); x.drawImage(im, 240 - im.width * k / 2, 192 - im.height * k / 2, im.width * k, im.height * k); try { put(); } catch { scene2(); } }; im.onerror = scene2; im.src = src;
}
function drawList() {
  $('months').querySelector('b').textContent = `${lit} of 12`; $('bar').style.width = lit / .12 + '%';
  $('rows').replaceChildren(...MONTHS.map((m, i) => { const b = document.createElement('button'), a = document.createElement('i'), t = document.createElement('span'), q = document.createElement('small'), w = document.createElement('em'); b.className = done[i] ? 'lit' : ''; b.style.setProperty('--c', '#' + tmpC.set(LAMP_COLORS[i]).getHexString()); t.textContent = m; q.textContent = M.months[i].title; t.append(q); w.textContent = done[i] ? 'Open' : 'Walk there'; b.append(a, t, w); b.onclick = () => { $('list').close(); if (mode !== 'walk') return; done[i] ? openCard(i, true) : walkTo(i); }; return b; }));
}
function say(t, s = 4) { $('say').textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), s * 1000); }
function names() { $('dedication').textContent = `A walk back through ${M.year}, in the plaza above the clouds.`; $('who1').textContent = $('over1').textContent = M.you; $('who2').textContent = $('over2').textContent = M.partner; $('assist').textContent = `Let ${M.partner} do it`; }
const ARRIVE = TAU / 24, doorStep = spot(0, 5.4);
function place(r = 11.5, a = ARRIVE) {
  const at = spot(a, r); yaw = a + Math.PI; you.g.position.copy(at); pal.g.position.copy(at).add(V3(-Math.cos(yaw) * .95, 0, Math.sin(yaw) * .95)); you.yaw = pal.yaw = yaw; you.speed = pal.speed = you.go = pal.go = 0; for (const c of [you, pal]) c.last = null;
  crumbs.length = 0; cat.g.position.copy(at).add(V3(Math.cos(yaw) * 1.15, 0, -Math.sin(yaw) * 1.15)); cat.yaw = yaw; pal.side = 1; hug = 0; pitch = 0; goal = route = null;
}
function enter(m) { if (mode === 'title') you.yaw = pal.yaw = yaw; mode = m; $('hud').hidden = m !== 'walk'; $('title').hidden = m !== 'title'; $('play').hidden = m !== 'game'; keys.clear(); stick.x = stick.y = 0; goal = route = null; if (m !== 'walk') document.body.classList.remove('bare'), $('show').hidden = true; }

/* ---------- walking ---------- */
function nearest() {
  const p = you.g.position; if (mode !== 'walk') return null; let b = null, bd = 4.7; LAMPS.forEach(l => { const d = Math.hypot(l.w.x - p.x, l.w.z - p.z); if (d < bd) bd = d, b = l; });
  for (const k in SPOTS) if (p.distanceTo(SPOTS[k].pos) < 2.3) return { text: SPOTS[k].name, run: () => k === 'wish' ? openWish() : k === 'confetti' ? cannon() : startPastime(k) };
  if (p.distanceTo(JETTY) < 2.4) return { text: 'Ride the balloon', run: () => takeOff() };
  if (b) return done[b.i] ? { text: `See ${MONTHS[b.i]} again`, run: () => openCard(b.i, true) } : { text: `${MONTHS[b.i]}: ${GAMES[b.i].name}`, run: () => startGame(b.i) };
  if (lit === 12 && !finished && Math.hypot(p.x, p.z) < 9) return { text: 'Open the letter', run: openLetter };
  return null;
}
const JETTY = spot(gateAngle(3) + TAU / 24, 21);
let action = null;
// A path that keeps to the paving and goes round the tower, never through it.
function routeTo(x, z) {
  const p = you.g.position, a0 = Math.atan2(p.x, p.z), r0 = Math.hypot(p.x, p.z), a1 = Math.atan2(x, z), r1 = Math.hypot(x, z), d = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), l = Math.hypot(x - p.x, z - p.z), u = clamp(-(p.x * (x - p.x) + p.z * (z - p.z)) / (l * l || 1), 0, 1), gap = Math.hypot(p.x + (x - p.x) * u, p.z + (z - p.z) * u);
  goal = null; if (gap > TOWER_R + 1.2) { route = [{ x, z }]; return; }
  const n = Math.max(3, Math.ceil(Math.abs(d) / .22)); route = Array.from({ length: n }, (_, k) => { const t = (k + 1) / n, m = Math.max(r0 + (r1 - r0) * t, 7.5 * Math.sin(Math.min(1, t * 1.6, (1 - t) * 1.6 + .02) * Math.PI / 2)), q = spot(a0 + d * t, k === n - 1 ? r1 : m); return { x: q.x, z: q.z }; });
}
function walkTo(i) { const q = spot(gateAngle(i), 15.9); routeTo(q.x, q.z); say(`This way to ${MONTHS[i]}.`, 2.5); }
function guide() {
  const p = you.g.position; if (lit < 12) { let b = -1, bd = 1e9; done.forEach((v, i) => { if (v) return; const d = Math.hypot(LAMPS[i].w.x - p.x, LAMPS[i].w.z - p.z) + i * .1; if (d < bd) bd = d, b = i; }); return walkTo(b); }
  if (!finished) return routeTo(doorStep.x, doorStep.z); const L = [...Object.values(SPOTS).map(s => s.pos), JETTY], q = L[guide.i = ((guide.i ?? -1) + 1) % L.length]; routeTo(q.x, q.z);
}
const WALK = 2, RUN = 4.1;
function move(c, dx, dz, dt, speed = WALK) {
  const l = Math.hypot(dx, dz), want = l < .05 ? 0 : speed * Math.min(1, l); c.go = (c.go || 0) + clamp(want - (c.go || 0), -dt * 11, dt * 8); if (c.go < .12 && !want) { c.go = c.speed = 0; return false; }
  const turn = (a, k) => c.yaw += Math.atan2(Math.sin(a - c.yaw), Math.cos(a - c.yaw)) * Math.min(1, dt * k); if (want) { dx /= l; dz /= l; c.dir = Math.atan2(dx, dz); } turn(c.dir ?? c.yaw, 8); dx = Math.sin(c.dir ?? c.yaw); dz = Math.cos(c.dir ?? c.yaw);
  const v = c.go, p = c.g.position, sx = dx * v * dt, sz = dz * v * dt, ok = canStand;
  let went = true; if (ok(p.x + sx, p.z + sz)) { p.x += sx; p.z += sz; } else if (ok(p.x + sx, p.z)) p.x += sx; else if (ok(p.x, p.z + sz)) p.z += sz; else went = false;
  c.speed = went ? v : 0; if (!went) c.go = 0; return went;
}
const on = (...k) => k.some(c => keys.has(c)) ? 1 : 0;
function walk(dt) {
  let f = on('KeyW', two ? '' : 'ArrowUp') - on('KeyS', two ? '' : 'ArrowDown') - stick.y, r = on('KeyD', two ? '' : 'ArrowRight') - on('KeyA', two ? '' : 'ArrowLeft') + stick.x;
  const p = you.g.position, fx = Math.sin(yaw), fz = Math.cos(yaw); let dx, dz;
  if (f || r) { goal = route = null; dx = fx * f - fz * r; dz = fz * f + fx * r; }
  else { if (route && !goal) goal = route.shift() || (route = null); if (goal) { dx = goal.x - p.x; dz = goal.z - p.z; if (Math.hypot(dx, dz) < .35) { goal = route?.length ? route.shift() : null; if (goal) { dx = goal.x - p.x; dz = goal.z - p.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; } else { route = null; dx = dz = 0; } } else { const l = Math.hypot(dx, dz); dx /= l; dz /= l; } } else dx = dz = 0; }
  const turning = !drag && dragged <= 0 && (f > 0 || goal) && !CALM || (goal && !drag);
  if (!route && !goal) hurry = false; const pace2 = hurry || on('ShiftLeft', 'ShiftRight') ? RUN : WALK; if (!move(you, dx, dz, dt, pace2) && goal && (dx || dz)) { if (!route) goal = null; else if ((goal.stuck = (goal.stuck || 0) + dt) > .6) goal = null; }
  if (turning && you.speed) { const d = Math.atan2(Math.sin(you.yaw - yaw), Math.cos(you.yaw - yaw)); if (Math.abs(d) < 2.4) yaw += d * Math.min(1, dt * 1.6); }
  dragged -= dt; { const n = Math.floor(you.walk / Math.PI); if (you.speed && n !== stepT) { stepT = n; Sound.step(); } }
  // the companion
  const q = pal.g.position;
  if (two) { f = on('ArrowUp') - on('ArrowDown'); r = on('ArrowRight') - on('ArrowLeft'); move(pal, fx * f - fz * r, fz * f + fx * r, dt, pace2); if (q.distanceTo(p) > 12) q.copy(p); }
  else if (hug <= 0) {
    // Close by your side, near enough to hold hands. Where there is no room, one behind the other.
    const ux = Math.cos(you.yaw) * .95, uz = Math.sin(you.yaw) * .95, lean = (q.x - p.x) * -ux + (q.z - p.z) * uz; if (Math.abs(lean) > .25) pal.side = Math.sign(lean); const sd = pal.side || 1; let tx = p.x - ux * sd, tz = p.z + uz * sd, beside = true; if (!canStand(tx, tz, lit)) { beside = false; tx = p.x - Math.sin(you.yaw) * 1.1; tz = p.z - Math.cos(you.yaw) * 1.1; }
    const d = Math.hypot(tx - q.x, tz - q.z), face = (a, k) => pal.yaw += Math.atan2(Math.sin(a - pal.yaw), Math.cos(a - pal.yaw)) * Math.min(1, dt * k);
    if (q.distanceTo(p) > 9) q.copy(p).add(V3(.8, 0, .8));
    else if (beside && d < .55 && (you.speed || d < .3)) { const k = Math.min(1, dt * 9); q.x += (tx - q.x) * k; q.z += (tz - q.z) * k; pal.speed = pal.go = you.speed; pal.dir = you.yaw; face(you.yaw, 9); }
    else if (d > (pal.speed ? .12 : .32)) { if (!move(pal, tx - q.x, tz - q.z, dt, Math.max(you.speed, WALK * .6) * (d > 1.5 ? 1.6 : d > .6 ? 1.3 : 1.1)) && q.distanceTo(p) > 1.5) move(pal, p.x - q.x, p.z - q.z, dt, Math.max(you.speed, WALK) * 1.5); }
    else { pal.speed = pal.go = 0; face(you.yaw, 4); }
  }
  action = nearest(); $('act').hidden = !action; if (action && $('actText').textContent !== action.text) $('actText').textContent = action.text;
  let gt = lit < 12 ? 'Walk me to the next month' : finished ? 'Show me something to do' : 'Walk me to the tower'; const far = route && !hurry && route.length + Math.hypot((goal || p).x - p.x, (goal || p).z - p.z) / 3 > 2; if (far) gt = 'Run there'; $('guide').hidden = !far && (!!action || !!route); if ($('guide').textContent !== gt) $('guide').textContent = gt; minimap(dt);
}

/* ---------- games ---------- */
/* ---------- the cat, hugs, and the balloon ---------- */
function catWalk(dt) {
  const p = you.g.position, q = cat.g.position, last = crumbs[crumbs.length - 1]; if (ride) return; if (!last || Math.hypot(last.x - p.x, last.z - p.z) > .3) crumbs.push({ x: p.x, z: p.z }); while (crumbs.length > 6) crumbs.shift();
  const far = Math.hypot(p.x - q.x, p.z - q.z), sd = two ? 1 : pal.side || 1, cy = you.yaw, sx = p.x + Math.cos(cy) * 1.15 * sd + Math.sin(cy) * .3, sz = p.z - Math.sin(cy) * 1.15 * sd + Math.cos(cy) * .3, by = Math.hypot(sx - q.x, sz - q.z), side = far < 3 && canStand(sx, sz, lit), to = side ? (by > (cat.speed ? .15 : .9) ? { x: sx, z: sz } : null) : crumbs.length > 4 && far > 1.5 ? crumbs[0] : null; if (far > 9) { q.set(crumbs[0].x, 0, crumbs[0].z); return; } if (!to) { cat.speed = 0; return; }
  const dx = to.x - q.x, dz = to.z - q.z, d = Math.hypot(dx, dz); if (d < .12) { cat.speed = 0; return; } cat.speed = Math.min(6.4, 1.5 + far * 1.5 + d); const k = Math.min(1, cat.speed * dt / d); q.x += dx * k; q.z += dz * k; const a = Math.atan2(dx, dz); cat.yaw += Math.atan2(Math.sin(a - cat.yaw), Math.cos(a - cat.yaw)) * Math.min(1, dt * 10);
}
const gapForHug = () => you.look?.style === 'lifelike' && you.skeleton ? .5 : .8;
function hugging(dt) {
  if (hug <= 0) return; if (hugging.five) return highFive(dt); hug -= dt; const p = you.g.position, q = pal.g.position, a = hugging.a, g = gapForHug(), k = Math.min(1, dt * 8), on = ease(2.9, 2.4, hug) * ease(0, .5, hug); q.x += (p.x + Math.sin(a) * g - q.x) * k; q.z += (p.z + Math.cos(a) * g - q.z) * k;
  for (const [c, to, other] of [[you, a, pal], [pal, a + Math.PI, you]]) { c.speed = 0; c.yaw += Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)) * k; c.bones.head.rotation.z = (c === you ? .16 : .16) * on; c.g.updateWorldMatrix(true, true); other.g.updateWorldMatrix(true, true); const m = other.bones.chest.getWorldPosition(V3()); for (const [s, e] of [['L', 1], ['R', -1]]) reach(c, s, V3(m.x + Math.sin(to) * .12 + Math.cos(to) * e * .15, m.y + (c === you ? .08 : -.02), m.z + Math.cos(to) * .12 - Math.sin(to) * e * .15), on); }
  if (hug < 2.3 && (hugging.h = (hugging.h || 0) - dt) < 0) { hugging.h = .28; heart(V3((p.x + q.x) / 2 + Math.random() * .6 - .3, 1.95, (p.z + q.z) / 2), V3(Math.random() * .5 - .25, .75, 0)); }
}
// Both hands up, and clap.
function highFive(dt) {
  const was = hug; hug -= dt; const p = you.g.position, q = pal.g.position, a = hugging.a, g = gapForHug() + .28, k = Math.min(1, dt * 9), on = ease(1.45, 1, hug) * ease(0, .4, hug), clap = ease(1, .82, hug); q.x += (p.x + Math.sin(a) * g - q.x) * k; q.z += (p.z + Math.cos(a) * g - q.z) * k; const y = gapForHug() < .6 ? 1.84 : 1.2, m = V3((p.x + q.x) / 2, y, (p.z + q.z) / 2);
  for (const [c, to] of [[you, a], [pal, a + Math.PI]]) { c.speed = 0; c.yaw += Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)) * k; c.g.updateWorldMatrix(true, true); for (const [s, e] of [['L', 1], ['R', -1]]) reach(c, s, V3(m.x - Math.sin(to) * (.05 + .16 * (1 - clap)) + Math.cos(to) * e * .16, y, m.z - Math.cos(to) * (.05 + .16 * (1 - clap)) - Math.sin(to) * e * .16), on); }
  if (was > .84 && hug <= .84) { burst(m, 0xffdf90, 22, 2.4, 3, .6); Sound.noise(.08, .3, 2600); Sound.good(); }
}
// Up over the clouds and once around the tower, with every lamp you lit burning below.
function takeOff(then) { enter('story'); ride = { t: 0, pop: 0, then }; for (const c of [you, pal]) { c.speed = 0; c.mood = ''; c.moodT = 0; } cat.speed = 0; hug = 0; $('land').hidden = false; Sound.light(); }
function touchDown() { const then = ride.then; ride = null; shot = null; $('land').hidden = true; for (const c of [you, pal, cat]) c.lift = 0; BALLOON.g.position.copy(BALLOON.home); BALLOON.g.rotation.set(0, 0, 0); place(15, gateAngle(3) + TAU / 24); you.yaw = pal.yaw = yaw = gateAngle(3) + TAU / 24; cameraWork.cut = true; enter('walk'); if (then) then(); else say('Back on the plaza. Lovely view, lovelier company.'); }
function cannon() { const s = SPOTS.confetti; for (const x of [-.9, .9]) { const q = s.g.localToWorld(V3(x, 1.8, -.6)); confetti(q.clone().add(V3(0, 1.5, 0)), 120, 1.5); burst(q, 0xffe0a0, 24, 5, 3, .6); } Sound.boom(); Sound.good(); cat.joy = 1.6; for (const c of [you, pal]) { c.mood = 'hop'; c.moodT = 1.7; } }
const LONG = 34; $('land').onclick = () => { if (ride) ride.t = Math.max(ride.t, LONG - 3.2); };
function balloon(dt) {
  const g = BALLOON.g, h = BALLOON.home; BALLOON.flame.material.opacity = .55 + .35 * Math.sin(time * 13) * Math.sin(time * 7.3);
  if (!ride) { g.position.set(h.x, h.y + Math.sin(time * .9) * .08, h.z); g.rotation.z = Math.sin(time * .7) * .015; return; }
  const was = g.position.clone(), t = ride.t += dt, go = ease(3, 31, t), out = ease(2, 8, t) * (1 - ease(27, 32, t)), up = ease(1, 9, t) * (1 - ease(26, LONG, t)), th = Math.atan2(h.x, h.z) + go * TAU, rr = Math.hypot(h.x, h.z) + out * 7; g.position.copy(spot(th, rr, h.y + up * 13 + Math.sin(time * .9) * .15)); if (!CALM) { camera.position.add(was.subVectors(g.position, was)); look.add(was); } g.rotation.set(Math.sin(time * .6) * .02, 0, Math.sin(time * .8) * .025);
  const seat = (c, x, z, yaw, low = 0) => { c.g.position.set(g.position.x + x, 0, g.position.z + z); c.lift = g.position.y + .1 - low; c.yaw = yaw; c.speed = 0; }, a = th + .42 + Math.sin(t * .2) * .12, ca = Math.cos(a), sa = Math.sin(a), lk = you.look.style === 'lifelike' ? .3 : .45; seat(you, -lk * ca, lk * sa, a - .12); seat(pal, lk * ca, -lk * sa, a + .12); seat(cat, sa * .62, ca * .62, a, -.42);
  for (const [at, c, m] of [[3, you, 'wave'], [3.5, pal, 'wave'], [16, you, 'throw'], [16.3, pal, 'throw'], [24, you, 'wave'], [24.4, pal, 'wave']]) if (t - dt < at && t >= at) { c.mood = m; c.moodT = 1.7; if (m === 'throw') ride.pop = .55; }
  if (ride.pop > 0 && (ride.pop -= dt) <= 0) { confetti(g.position.clone().add(V3(0, 1.8, 0)), 130, 2.5); Sound.good(); }
  const close = ease(6, 9, t) * (1 - ease(19, 22, t)), D = 15 - 8.6 * close + (camera.aspect < 1 ? 5 - 2 * close : 0); shot = { pos: g.position.clone().add(V3(Math.sin(a) * D, 3.4 + 5.5 * (1 - close) * ease(1, 6, t), Math.cos(a) * D)), at: g.position.clone().add(V3(0, 2.6 - 1.3 * close, 0)), k: 3 };
  if (t >= LONG) touchDown();
}

const plane = new T.Plane(), ray = new T.Raycaster(), hit = V3(), reticle = mesh(scene, 'ring', glowMat(0xffffff), 0, -50, 0, .22, .22, .22, false);
function openStage(center, a, def, n, done) {
  const g = new T.Group(), root = new T.Group(), real = you.look.style === 'lifelike'; root.position.copy(center); root.rotation.y = a + Math.PI; root.add(g); g.position.set(0, 0, .5); scene.add(root);
  const s = stage = { root, g, n, def, got: 0, left: n, done, over: 0, fin: 0, p: { x: 0, y: 1.5 }, notes: M.notes || window.MEMORIES.notes, you, pal, cat, k: real ? 1 : .62, gap: real ? .5 : .92, held: false, auto: false, cool: 0,
    mesh: (G, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, parent) => mesh(parent || g, G, m, x, y, z, sx, sy, sz),
    group() { const q = new T.Group(); g.add(q); return q; },
    burst(x, y, c, k = 12, sp = 2.4, gr = 4, z = 0) { root.updateMatrixWorld(); burst(g.localToWorld(V3(x, y, z)), c, k, sp, gr, .8); },
    // where a person stands, which way they face (0 is towards you), what their body does, and what their hands hold
    put(c, x, z, turn = 0) { const q = g.localToWorld(V3(x, 0, z)); c.g.position.x = q.x; c.g.position.z = q.z; const to = root.rotation.y + turn; if (c.set !== s) { c.set = s; c.yaw = to; c.speed = 0; } else c.yaw += Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)) * .16; },
    act(c, pose) { if (!real && pose.outL + pose.outR > 200 || !real && (pose.outL || pose.outR) > 120) { pose = { ...pose }; for (const k of ['outL', 'outR']) if (pose[k] > 112) pose[k] = 112; } c.act = pose; }, touch(c, side, x, y, z) { c.touch.push([side, g.localToWorld(V3(x, y, z))]); },
    // is the pointer over this thing, and where on the flat plane would you point to reach it?
    hits(o, r, up = 0) { const w = o.getWorldPosition(V3()); w.y += up; const e = g.localToWorld(V3(s.p.x, s.p.y, 0)).sub(camera.position).normalize(); return w.sub(camera.position).cross(e).length() < r; },
    at(o, up = 0) { const w = o.getWorldPosition(V3()); w.y += up; const e = new T.Ray(camera.position, w.sub(camera.position).normalize()), q = e.intersectPlane(plane, V3()); if (!q) return { x: 0, y: 0 }; g.worldToLocal(q); return { x: q.x, y: q.y }; },
    snap: from => snapshot(s, from), flash,
    hint: t => $('brief').querySelector('p').textContent = t,
    point(quiet) { if (!this.left) return; this.got++; this.left--; if (!quiet) Sound.good(); [...$('pips').children].forEach((e, i) => e.className = i < this.got ? 'on' : ''); if (!this.left) this.over = (def.rest || 1.9) + 2.1; } };
  root.updateMatrixWorld(true); plane.setFromNormalAndCoplanarPoint(V3(0, 0, 1).applyAxisAngle(V3(0, 1, 0), root.rotation.y), g.localToWorld(V3()));
  $('brief').querySelector('h2').textContent = def.name; s.hint(def.how); $('pips').replaceChildren(...Array.from({ length: n || 0 }, () => document.createElement('i')));
  for (const c of [you, pal]) { rest(c); c.mood = ''; c.moodT = 0; c.touch = []; } rest(cat); hug = 0;
  for (const [c, x] of [[you, -3.1], [pal, 3.1], [cat, 2.1]]) { s.put(c, x, c === cat ? 1 : .8, x < 0 ? 1.2 : -1.2); c.set = null; }
  const [vx, vy, vd, ay] = def.view || (n ? [0, 2.4, 8, 1.55] : [0, 3.9, 10.5, 2.75]), wide = n ? 2.4 : 3.9, D = Math.max(vd * (n ? .86 : 1), wide / (Math.tan(Math.PI / 8) * camera.aspect)); shot = { pos: g.localToWorld(V3(vx * D / vd, vy + (D - vd) * .12, D)), at: g.localToWorld(V3(0, ay, 0)) };
  LAMPS.forEach(l => l.sign.visible = Math.hypot(l.w.x - center.x, l.w.z - center.z) > 7); s.play = def.make(s); enter('game'); $('leave').textContent = n ? 'Step away' : 'Done'; $('playfoot').hidden = false; return s;
}
// Back to plain standing: no pose, no seat, empty hands.
const rest = c => { c.act = c.seat = c.gaze = c.nod = undefined; c.lift = 0; c.speed = 0; c.touch = null; c.set = null; };
function flash() { if (!CALM) { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); } Sound.noise(.05, .25, 5000); Sound.noise(.06, .2, 3000, .09); }
// A real photograph of the moment, taken from just in front of it.
function snapshot(s, from) {
  const [x, y, d, ay] = from || s.def.photo || [0, 1.6, 5.2, 1.15], lens = new T.PerspectiveCamera(32, 4 / 3, .1, 600), W = innerWidth, H = innerHeight, w = Math.min(W, H * 4 / 3), h = w * .75, was = reticle.visible; lens.position.copy(s.g.localToWorld(V3(x, y, d))); lens.lookAt(s.g.localToWorld(V3(0, ay, 0)));
  reticle.visible = false; renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true); renderer.render(scene, lens); const c = document.createElement('canvas'), k = canvas.width / W; c.width = 720; c.height = 540; c.getContext('2d').drawImage(canvas, 0, canvas.height - h * k, w * k, h * k, 0, 0, 720, 540); renderer.setScissorTest(false); renderer.setViewport(0, 0, W, H); reticle.visible = was; return c;
}
function closeStage() { if (!stage) return; scene.remove(stage.root); stage.root.traverse(o => { if (o.isSprite) o.material.dispose(); }); stage = null; shot = null; reticle.position.y = -50; LAMPS.forEach(l => l.sign.visible = true); for (const c of [you, pal, cat]) rest(c); }
function startGame(i) { const q = stage; if (q) closeStage(); openStage(spot(gateAngle(i), 15.4), gateAngle(i), GAMES[i], GAMES[i].n, () => { if (stage.photo) { shots[i] = stage.photo; store.set('photos', shots); } closeStage(); complete(i); }); }
function complete(i) {
  done[i] = true; setDone(done); Sound.light(); const w = LAMPS[i]; place(14.6, w.a); you.yaw = pal.yaw = w.a + Math.PI; yaw = w.a; you.mood = pal.mood = 'hop'; you.moodT = pal.moodT = 1.6; cat.joy = 1.6; confetti(w.w.clone().setY(5), 90, 3);
  enter('story'); const q = spot(w.a + .1, 7.5, 2.6); shot = { pos: q, at: w.w.clone().setY(3.3) }; for (const f of [0, .4]) setTimeout(() => burst(w.w.clone().setY(6.3), LAMP_COLORS[i], 70, 5, 2, 1.6), f * 1000); setTimeout(() => openCard(i), CALM ? 300 : 1900);
}
function startPastime(k) { const c = SPOTS[k]; openStage(c.pos, c.a, PASTIMES[k], 0, null); }
function updateGame(dt) {
  const s = stage; if (!s) return;
  s.p.x = clamp(s.p.x + (on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA')) * dt * 4.5, -3.3, 3.3); s.p.y = clamp(s.p.y + (on('ArrowUp', 'KeyW') - on('ArrowDown', 'KeyS')) * dt * 4.5, .2, 5.3);
  if (on('ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD')) s.reticle = true;
  if (s.auto && !s.over) { const a = s.play.aim(); s.cool -= dt; if (a) { const k = Math.min(1, dt * 9); s.p.x += (a.x - s.p.x) * k; s.p.y += (a.y - s.p.y) * k; s.reticle = true; if (a.hold !== undefined && a.hold !== s.held) a.hold ? press() : release(); if (a.press && s.cool < 0 && Math.hypot(a.x - s.p.x, a.y - s.p.y) < .25) { s.cool = .3; press(); release(); } } }
  if (stage !== s) return; you.touch = []; pal.touch = []; s.play.update?.(dt, time);
  if (s.reticle) { s.g.localToWorld(reticle.position.set(s.p.x, s.p.y, .7)); reticle.rotation.y = s.root.rotation.y; }
  if (!s.over) return; const was = s.over; s.over -= dt; s.reticle = false; reticle.position.y = -50;   // the last touch, then everyone poses for the photo
  if (!s.fin) { s.fin = .001; release(); s.play.finale?.(); $('playfoot').hidden = true; if (!s.play.picture) confetti(s.g.localToWorld(V3(0, 3, -3)), 70, 2); } else s.fin += dt;
  if (s.over < 2.3 && was >= 2.3) { const [x, y, d, ay] = s.def.photo || [0, 1.6, 5.2, 1.15], D = Math.max(d, 1.5 / (Math.tan(Math.PI / 8) * camera.aspect)); shot = { pos: s.g.localToWorld(V3(x * D / d, y, D)), at: s.g.localToWorld(V3(0, ay, 0)), k: 3.4 }; }
  if (s.over < .75 && was >= .75) { s.photo = (s.play.picture ? s.play.picture() : snapshot(s)).toDataURL('image/jpeg', .84); flash(); }
  if (s.over <= 0) s.done();
}
function press() { if (!stage || stage.over || stage.held) return; stage.held = true; stage.play.down?.(stage.p.x, stage.p.y); }
function release() { if (!stage?.held) return; stage.held = false; if (!stage.over) stage.play.up?.(); }
function leave() { const q = stage.root.position, a = Math.atan2(q.x, q.z); closeStage(); place(14.4, a); you.yaw = pal.yaw = yaw = a; enter('walk'); }

/* ---------- memories, letter, midnight ---------- */
let cardBack = false;
function openCard(i, again) {
  cardBack = again; const c = $('card'), m = M.months[i], cv = c.querySelector('canvas'), im = c.querySelector('img'), fallback = () => { im.hidden = true; cv.hidden = false; const go = () => paintMemory(cv, i, [lookOf(M, 'you'), lookOf(M, 'partner')]); go(); if (waiting()) Promise.all(loading).then(go); };
  c.querySelector('h2').textContent = m.title || MONTHS[i]; c.querySelector('p').textContent = m.text; const src = photoOf(i); if (src) { im.onerror = fallback; im.src = src; im.alt = m.title; im.hidden = false; cv.hidden = true; } else fallback();
  $('cardAgain').hidden = !again; $('cardAgain').onclick = () => { c.close(); startGame(i); }; $('cardOk').textContent = again ? 'Close' : 'Keep walking'; if (!c.open) c.showModal();
}
$('card').addEventListener('close', () => { if (cardBack || mode !== 'story') return; shot = null; enter('walk'); say(lit === 12 ? 'All twelve are lit. Come to the tower door; something is waiting for you.' : lit === 11 ? 'One more month to go.' : `${12 - lit} more to go, in any order you like.`, 5); });
$('cardOk').onclick = () => $('card').close();
function openLetter() { const L = M.letter, c = $('letter'); c.querySelector('h2').textContent = L.greeting; c.querySelector('p').textContent = L.body; c.querySelector('strong').textContent = L.signoff; c.showModal(); }
$('letterOk').onclick = () => { $('letter').close(); midnight(); };
const PARTY = spot(ARRIVE, 8), front = (r, y, side = 0) => spot(ARRIVE, r, y).add(V3(Math.cos(ARRIVE) * side, 0, -Math.sin(ARRIVE) * side));
function midnight() {
  enter('story'); place(8, ARRIVE); you.yaw = ARRIVE + Math.PI + .2; pal.yaw = ARRIVE + Math.PI - .2; counting = true; const tall = camera.aspect < 1; shot = { pos: front(tall ? 41 : 34, 5), at: V3(0, tall ? 11 : 10, 0) };
  let n = 10; const tick = () => { if (n) { $('count').hidden = false; $('count').textContent = n; Sound.bell(10 - n, .25); n--; setTimeout(tick, 1000); } else {
    $('count').hidden = true; finished = true; save(); Sound.light(); Sound.tone(82, 4, .3, 'sine'); fire = 26; const turn = ARRIVE; you.yaw = turn + .25; pal.yaw = turn - .25; cat.g.position.copy(front(8.4, 0, 2.3)); cat.yaw = turn; shot = tall ? { pos: front(19.4, 3), at: front(8, 1.5) } : { pos: front(18, 2.5, 1), at: front(8, .95) }; cat.joy = 3; confetti(PARTY.clone().setY(3), 240, 9); you.mood = pal.mood = 'hop'; you.moodT = pal.moodT = 2.2;
    setTimeout(() => { if (mode === 'story' && finished) { you.mood = pal.mood = 'dance'; you.moodT = pal.moodT = 12; } }, 2300); const f = $('finale'); f.querySelector('h2').textContent = `Happy ${+M.year + 1}, ${M.you}`; f.querySelector('p').textContent = `Twelve months behind us, and the next one starts now.`; f.hidden = false; $('stay').focus(); } }; setTimeout(tick, 2200);
}
$('stay').onclick = () => { $('finale').hidden = true; shot = null; place(11.5); you.yaw = pal.yaw = yaw; enter('walk'); say('The plaza is yours now. Play the bells, throw a wish, ride the balloon, or open any month again.', 7); };
function openWish() { $('wishText').value = ''; $('wish').showModal(); }
function sendWish() {
  const t = $('wishText').value.trim(); $('wish').close(); if (!t) return; const g = new T.Group(), p = SPOTS.wish; g.position.copy(spot(p.a, 24, .8)); mesh(g, 'cyl', glowMat(0xffc08a), 0, 0, 0, .6, 1.2, .6, false); glow(g, 0xff9f60, 4.5); label(g, t, .8, 0, 1.3, 0, '#ffffff'); scene.add(g); g.visible = false; wishes.push({ g, t: -.6 }); if (wishes.length > 12) scene.remove(wishes.shift().g);
  for (const c of [you, pal]) { c.mood = 'throw'; c.moodT = 1.7; } Sound.light(); yaw = p.a; you.yaw = p.a; pitch = -.25; dragged = 9; say('Up it goes.');
}
$('wishOk').onclick = sendWish; $('wishText').onkeydown = e => { if (e.key === 'Enter') sendWish(); }; document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

/* ---------- make it yours ---------- */
const F = { you: ['you'], partner: ['partner'], year: ['year'], greeting: ['letter', 'greeting'], body: ['letter', 'body'], signoff: ['letter', 'signoff'] };
MONTHS.forEach((m, i) => $('e-month').add(new Option(m, i))); const mon = () => M.months[+$('e-month').value];
const LK = ['body', 'hairStyle', 'hair', 'skin', 'outfit', 'clothes', 'scarf'], who = () => $('e-who').value;
$('e-style').oninput = e => { M.style = e.target.value; dress(); keep(); };
for (const k of LK) $('l-' + k).oninput = e => { M.looks ||= {}; (M.looks[who()] ||= lookOf(M, who()))[k] = e.target.value; dress(); keep(); };
const fillLook = () => { $('e-style').value = M.style === "storybook" ? "storybook" : "lifelike"; const L = lookOf(M, who()); for (const k of LK) $('l-' + k).value = L[k]; }; $('e-who').onchange = fillLook;
function fill() { fillLook(); for (const k in F) $('e-' + k).value = F[k].reduce((o, p) => o[p], M); $('e-notes').value = (M.notes || window.MEMORIES.notes).join('\n'); $('e-title').value = mon().title; $('e-text').value = mon().text; $('e-photo').value = ''; $('e-nophoto').hidden = !mon().photo; }
const keep = () => { names(); $('e-note').textContent = store.set('memories', M) ? 'Saved in this browser.' : 'This browser has no room left to keep that. It will last until you close the page.'; };
for (const k in F) $('e-' + k).oninput = e => { const p = F[k]; (p[1] ? M[p[0]] : M)[p[1] || p[0]] = k === 'year' ? +e.target.value || M.year : e.target.value; keep(); };
$('e-title').oninput = e => { mon().title = e.target.value; keep(); }; $('e-text').oninput = e => { mon().text = e.target.value; keep(); }; $('e-month').onchange = fill;
$('e-photo').onchange = async e => { const f = e.target.files[0], m = mon(); if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); m.photo = c.toDataURL('image/jpeg', .8); keep(); $('e-nophoto').hidden = false; } catch { $('e-note').textContent = 'That picture could not be opened. Try a JPEG or PNG.'; } };
$('e-nophoto').onclick = () => { mon().photo = ''; keep(); fill(); };
$('e-copy').onclick = async () => { try { await navigator.clipboard.writeText('window.MEMORIES = ' + JSON.stringify(M, null, 2) + ';\n'); $('e-note').textContent = 'Copied. Paste it over everything in memories.js.'; } catch { $('e-note').textContent = 'Copying is blocked in this browser.'; } };
$('e-reset').onclick = e => { if (e.target.dataset.sure) { M = copy(window.MEMORIES); store.set('memories', null); dress(); names(); setDone(done, true); fill(); $('e-note').textContent = 'Back to the original words.'; delete e.target.dataset.sure; e.target.textContent = 'Undo all changes'; } else { e.target.dataset.sure = 1; e.target.textContent = 'Really undo everything?'; } };
$('e-notes').oninput = e => { M.notes = e.target.value.split('\n').map(q => q.trim()).filter(Boolean).slice(0, 5); keep(); }; $('edit').addEventListener('close', () => setDone(done, true));
$('personalise').onclick = () => { fill(); $('e-note').textContent = ''; $('edit').showModal(); };

/* ---------- buttons, keys, touch ---------- */
// The way in: one long pass around the island and past the clock, ending at your shoulders.
const FLY = 10.5, legs = [[.5, 74, 13, 9], [-.35, 50, 10, 8], [-1.6, 37, 13, 9], [-2.9, 17.5, 17, 14.5], [-4.1, 12.5, 16.2, 14.5], [-5.25, 17, 8.5, 6]], track = V3(), aimAt = V3();
function chase() { const h = 3.5, d = 7.6, p = you.g.position; return { pos: V3(p.x - Math.sin(yaw) * d, h, p.z - Math.cos(yaw) * d), at: V3(p.x + Math.sin(yaw) * 2.5, 2.3, p.z + Math.cos(yaw) * 2.5) }; }
function arrive() { intro = null; $('over').hidden = true; cameraWork.cut = CALM; enter('walk'); canvas.focus(); say(matchMedia('(pointer:coarse)').matches ? 'Use the stick to walk, drag to look around.' : 'Walk with W A S D or the arrow keys. Hold Shift to run. Drag to look around.', 6); setTimeout(() => mode === 'walk' && !finished && say('Twelve gates, twelve months. Start with any of them.', 5), 6500); }
function flyIn(dt) {
  if (!intro) return; intro.t += dt; const t = intro.t, e = chase(), n = Math.round(Math.hypot(e.pos.x, e.pos.z) * 10) / 10, end = [ARRIVE - TAU, n, e.pos.y, 0], L = [...legs, end], u = clamp(t / FLY, 0, 1); let q = u * u * (3 - 2 * u) * .55 + u * .45; q *= L.length - 1; const k = Math.min(L.length - 2, Math.floor(q)), f = q - k, at = (c, j) => { const P = i => L[clamp(i, 0, L.length - 1)][j], a = P(c - 1), b = P(c), d = P(c + 1), g = P(c + 2); return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - g) * f * f + (3 * b - a - 3 * d + g) * f * f * f); };
  track.copy(spot(at(k, 0), at(k, 1) * (camera.aspect < 1 && k < 2 ? 1.15 : 1), at(k, 2))); aimAt.set(0, at(k, 3), 0).lerp(e.at, ease(.78, .98, u)); camera.position.copy(track); look.copy(aimAt); camera.lookAt(look); $('over').classList.toggle('on', t > 2.6 && t < 7.4); if (t >= FLY) arrive();
}
$('skip').onclick = () => { if (intro) { cameraWork.cut = true; arrive(); } };
$('begin').onclick = () => { Sound.start(); place(); if (CALM) { cameraWork.cut = true; return arrive(); } enter('story'); intro = { t: 0 }; $('over').hidden = false; $('skip').focus(); };
$('restart').onclick = () => { shots = []; store.set('photos', null); finished = counting = false; fire = 0; setLit(0, true); place(); cameraWork.cut = true; $('restart').hidden = true; $('begin').textContent = 'Step onto the plaza'; };
$('months').onclick = () => $('list').showModal(); $('bMoves').onclick = e => { const v = $('emotes').hidden = !$('emotes').hidden; $('bMoves').ariaExpanded = !v; };
$('act').onclick = () => action?.run(); $('guide').onclick = () => route ? hurry = true : guide(); $('leave').onclick = leave; $('assist').onclick = () => { if (stage) stage.auto = true; };
$('bSound').onclick = e => { const v = Sound.toggle(); $('bSound').ariaPressed = v; say(v ? 'Sound on' : 'Sound off', 1.5); };
$('bTwo').onclick = e => { two = !two; $('bTwo').ariaPressed = two; say(two ? `${M.you} walks with WASD, ${M.partner} with the arrow keys.` : `${M.partner} will follow along again.`, 5); };
$('bHide').onclick = () => { $('hud').hidden = true; $('show').hidden = false; }; $('show').onclick = () => { $('hud').hidden = false; $('show').hidden = true; };
const emote = e => {
  if (hug > 0) return; Sound.good(); cat.joy = e === 'hop' || e === 'dance' ? 1.6 : 0;
  if (e === 'hug' || e === 'five') { const p = you.g.position, q = pal.g.position; if (p.distanceTo(q) > 4) return say('Too far apart for that. Walk a little closer.'); you.moodT = pal.moodT = 0; hug = e === 'five' ? 1.5 : 3; hugging.five = e === 'five'; hugging.a = Math.atan2(q.x - p.x, q.z - p.z); return; }
  const go = c => { c.mood = e; c.moodT = e === 'dance' ? 6 : 1.7; }; go(you); e === 'dance' ? go(pal) : setTimeout(() => go(pal), 350);
};
document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => emote(b.dataset.e));
const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open]');
addEventListener('keydown', e => {
  if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return; if (/^Arrow|Space/.test(e.code) && !(e.code === 'Space' && e.target.tagName === 'BUTTON' && mode !== 'game')) e.preventDefault(); if (e.repeat) return; keys.add(e.code);
  if (mode === 'game') { if (e.code === 'Space') press(); if (e.code === 'Escape') leave(); stage?.play.key?.(e.key); } else if (mode === 'walk' && (e.code === 'KeyE' || e.code === 'Space' && e.target.tagName !== 'BUTTON')) action?.run();
});
addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space') release(); }); addEventListener('blur', () => { keys.clear(); release(); });
const cast = e => { ray.setFromCamera(new T.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera); };
const point = e => { if (!stage) return; cast(e); if (ray.ray.intersectPlane(plane, hit)) { stage.g.worldToLocal(hit); stage.p.x = clamp(hit.x, -3.3, 3.3); stage.p.y = clamp(hit.y, .2, 5.3); stage.reticle = false; reticle.position.y = -50; } };
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); if (mode === 'game') { if (!stage.auto) { point(e); press(); } } else if (mode === 'walk') drag = { x: e.clientX, y: e.clientY, far: 0 }; });
canvas.addEventListener('pointermove', e => { if (mode === 'game') { if (!stage.auto) point(e); } else if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far += Math.abs(dx) + Math.abs(dy); if (drag.far > 6) { yaw -= dx * .006; pitch = clamp(pitch + dy * .004, -.45, .5); dragged = 2.5; } drag.x = e.clientX; drag.y = e.clientY; } });
const end = e => { if (mode === 'game') { if (!stage?.auto) release(); } else if (drag && drag.far < 7 && e.type === 'pointerup') { cast(e); const d = ray.ray.intersectPlane(new T.Plane(V3(0, 1, 0), 0), hit); if (d && hit.distanceTo(you.g.position) < 40 && canStand(hit.x, hit.z)) routeTo(hit.x, hit.z); } drag = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
{ const el = $('stick'), nub = el.firstElementChild, set = e => { const r = el.getBoundingClientRect(); let x = (e.clientX - r.left - 52) / 42, y = (e.clientY - r.top - 52) / 42; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; nub.style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`; }, off = () => { stick.x = stick.y = 0; nub.style.transform = ''; }; el.onpointerdown = e => { el.setPointerCapture(e.pointerId); set(e); }; el.onpointermove = e => el.hasPointerCapture(e.pointerId) && set(e); el.onpointerup = el.onpointercancel = off; }

/* ---------- each frame ---------- */
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < .8 ? 56 : 45; if (mode === 'game') camera.fov = 45; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
function cameraWork(dt) {
  let pos, at, k = CALM ? 1 : Math.min(1, dt * 2.6); const fov = mode === 'game' ? 45 : camera.aspect < .8 ? 56 : 45; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  tower.visible = mode !== 'game'; if (intro) return; const p = you.g.position; if (shot) { ({ pos, at } = shot); if (shot.k) k = CALM ? 1 : Math.min(1, dt * shot.k); }
  else if (mode === 'title') { const a = .5 + (CALM ? 0 : Math.sin(time * .05) * .12), w = camera.aspect < 1; legs[0][0] = a; pos = spot(a, w ? 85 : 74, 13); at = V3(0, 9, 0); k = 1; }
  else {
    let d = 7.6 + (two ? p.distanceTo(pal.g.position) * .5 : 0); const c = two ? p.clone().lerp(pal.g.position, .5) : p, sx = Math.sin(yaw), sz = Math.cos(yaw), full = d;
    for (let q = 1; q < d; q += .25) { const x = c.x - sx * q, z = c.z - sz * q; if (Math.hypot(x, z) < TOWER_R + .7 || q > 1.5 && PILLARS.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < .42)) { d = Math.max(2, q - .3); break; } } const near = 1 - d / full;
    pos = V3(c.x - sx * d, Math.max(.8, 3.5 + near * .9 + pitch * 7), c.z - sz * d); at = V3(c.x + sx * 2.5 * (1 - near), 2.3 - near * 1.3 - pitch * 6, c.z + sz * 2.5 * (1 - near)); k = CALM ? 1 : Math.min(1, dt * 5); const out = Math.hypot(pos.x, pos.z) > 18.8; LAMPS.forEach(l => l.sign.visible = !out || l.w.distanceTo(pos) > 6);   // a hanging picture never blocks the view
  }
  if (cameraWork.cut) { k = 1; cameraWork.cut = false; } camera.position.lerp(pos, k); look.lerp(at, k); camera.lookAt(look);
}
function atmosphere(dt) {
  prog += (lit / 4 - prog) * Math.min(1, dt * .6); const i = Math.min(2, Math.floor(prog)), f = clamp(prog - i, 0, 1); Sound.month(lit); hour.forEach((c, k) => c.copy(EVENING[i][k]).lerp(EVENING[i + 1][k], f).lerp(MIDNIGHT[k], night)); night += ((finished || counting ? 1 : stage?.def.dusk ? .9 : 0) - night) * Math.min(1, dt * (stage || night > .1 && !finished && !counting ? 1.4 : .5)); scene.fog.color.copy(hour[1]).lerp(hour[0], .22); sun.color.copy(hour[3]).lerp(WHITE, .5); hemi.color.copy(sun.color); hemi.groundColor.copy(hour[2]); lightFromSky(prog + night * 2);
  sun.target.position.set(0, 4, 0); sun.position.set(20, 40, 24); sky.position.copy(camera.position); sky.material.uniforms.t.value = clouds.material.uniforms.t.value = time; const p = stage ? stage.root.position : you.g.position, dusk = .25 + prog * .2 + night * .15;
  let best = null, bd = 1e9; LAMPS.forEach((l, n) => { l.on += (l.goal - l.on) * Math.min(1, dt * 2.2); l.head.emissiveIntensity = .08 + l.on * 1.5; l.halo.material.opacity = l.on * (.6 + Math.sin(time * 2 + n) * .05); l.beam.material.opacity = (1 - l.goal) * (.34 + Math.sin(time * 1.6 + n) * .08) * (mode === 'walk' || intro ? 1 : .4); WINDOWS[n].emissiveIntensity = l.on * 1.3; l.sign.rotation.x = Math.sin(time * 1.1 + n * 1.7) * .05; l.sign.rotation.z = Math.sin(time * .8 + n) * .018; const d = l.w.distanceTo(p); if (d < bd) bd = d, best = l; });
  nearLight.position.copy(best.w).setY(5); nearLight.color.set(best.c); nearLight.intensity = best.on * 30; if (stage?.light) { nearLight.position.copy(stage.g.localToWorld(stage.light.p.clone())); nearLight.color.set(stage.light.c); nearLight.intensity = stage.light.k; } const b = atmosphere.b = (atmosphere.b || 0) + ((finished ? 1 : 0) - (atmosphere.b || 0)) * Math.min(1, dt * 1.5); starHead.emissiveIntensity = .5 + b; bigHalo.material.opacity = .35 + b * .5; beamMat.opacity = b * .14; beams.rotation.y = time * .5; star.rotation.y = time * .4;
  const want = finished ? 12 : counting ? 11.99 : Math.min(lit, 11.97); clock += (want - clock) * Math.min(1, dt * 1.4); setClock(clock); bigBell.rotation.z = Math.sin(time * 3) * .25 * clamp(fire / 20, 0, 1); ISLETS.forEach(q => { q.g.position.y = q.y + Math.sin(time * .3 + q.p) * .6; }); puffs.forEach(q => { q.a += dt * .0016; q.m.position.x = Math.sin(q.a) * q.r; q.m.position.z = Math.cos(q.a) * q.r; q.m.material.color.copy(hour[3]).lerp(WHITE, .45 - night * .3).lerp(hour[1], .12); });
}
const mapCtx = $('map').getContext('2d'); let mapT = 0;
function minimap(dt) {
  if ((mapT -= dt) > 0) return; mapT = .08; const x = mapCtx, S = 176, C = S / 2, k = 78 / PLAZA, to = route?.at(-1) || goal; x.clearRect(0, 0, S, S); x.fillStyle = '#34123fe0'; x.beginPath(); x.arc(C, C, 86, 0, 7); x.fill(); x.strokeStyle = '#7d4b82'; x.lineWidth = 3; x.beginPath(); x.arc(C, C, 78, 0, 7); x.stroke(); x.fillStyle = '#ffe6e0'; x.beginPath(); x.arc(C, C, 10, 0, 7); x.fill();
  LAMPS.forEach((l, i) => { x.beginPath(); x.arc(C + l.w.x * k, C + l.w.z * k, 7.5, 0, 7); const c = '#' + tmpC.set(l.c).getHexString(); if (done[i]) { x.fillStyle = c; x.fill(); } else { x.strokeStyle = c; x.lineWidth = 3; x.stroke(); } }); if (to) { x.fillStyle = '#ff8a70'; x.beginPath(); x.arc(C + to.x * k, C + to.z * k, 5, 0, 7); x.fill(); }
  const p = you.g.position; x.save(); x.translate(C + p.x * k, C + p.z * k); x.rotate(Math.PI - you.yaw); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -13); x.lineTo(9, 9); x.lineTo(0, 4); x.lineTo(-9, 9); x.fill(); x.restore();
}
function fireworks(dt) { if (fire <= 0) return; fire -= dt; if ((fireworks.w = (fireworks.w || 0) - dt) < 0) { fireworks.w = .35 + Math.random() * .5; const c = [0xff7f9f, 0xffdb5c, 0x6ff0d8, 0xd59bff, 0xffa24d][Math.random() * 5 | 0], q = Math.atan2(-camera.position.x, -camera.position.z) + (Math.random() - .5) * 1.1, p = spot(q, 14 + Math.random() * 14, 12 + Math.random() * 16); burst(p, c, 110, 9, 3, 1.9); burst(p, 0xffffff, 24, 4, 3, 1.2); Sound.boom(); } }
function step(dt) {
  time += dt; if (mode === 'walk') walk(dt); else if (mode === 'game') updateGame(dt); if (mode === 'walk') catWalk(dt); else if (!ride && !stage) cat.speed = 0; balloon(dt); animateFolk(you, time, dt); animateFolk(pal, time + 1, dt); for (const c of [you, pal]) if (c.touch?.length) { c.g.updateWorldMatrix(true, true); for (const [side, p] of c.touch) reach(c, side, p); } hugging(dt); holdHands(you, pal, mode !== 'game' && !ride && hug <= 0, dt); cat.animate(time, dt); updateBits(dt); atmosphere(dt); fireworks(dt); updateSparks(dt);
  wishes = wishes.filter(w => { w.t += dt; if (w.t < 0) return true; if (!w.g.visible) { w.g.visible = true; confetti(you.g.position.clone().setY(1.9), 40, 1); } w.g.position.y += dt * 5 * Math.max(0, 1 - w.t); w.g.position.y += dt * (.9 + w.t * .02); w.g.position.x += Math.sin(w.t * .6) * dt * .3; if (w.t > 60) scene.remove(w.g); return w.t <= 60; }); cameraWork(dt); flyIn(dt);
}
// If a device cannot keep up, draw fewer pixels, then drop to plain shadows.
let slow = 0, seen = 0; function pace(ms) { if (document.hidden || ms > 400 || ++seen < 30) return; slow += (ms - slow) * .05; if (seen % 60 || slow < 30) return; const r = renderer.getPixelRatio(); if (r > .8) { renderer.setPixelRatio(Math.max(.75, r * .8)); resize(); slow = 16; } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; slow = 16; } }
let last = 0; function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); pace(now - last); last = now; step(dt); renderer.render(scene, camera); }

async function boot(d = {}) {
  const p = d.done || d.lit !== undefined ? d : store.get('progress3') || {}; finished = !!p.finished; names(); setDone(p.done || Array.from({ length: 12 }, (_, i) => i < (p.lit | 0)), true); place(); resize(); cameraWork.cut = true; requestAnimationFrame(frame);
  if (lookOf(M, 'you').style === 'lifelike') await Promise.race([getLifelike().then(() => new Promise(f => setTimeout(f, 50))).then(() => Promise.all(loading)), new Promise(f => setTimeout(f, 20000))]).catch(() => {}), setDone(done, true);
  $('begin').textContent = lit || finished ? 'Back to the plaza' : 'Step onto the plaza'; $('begin').disabled = $('personalise').disabled = false; $('restart').hidden = !(lit || finished); if (d.walking) enter('walk');
}
document.fonts?.load?.('76px Caprasimo').then(() => LAMPS.forEach((_, i) => hang(i)), () => {});
window.TWELVE = { step, get s() { return { lit, finished, mode, stage, action, you, pal }; }, setLit, place, guide, camera, startGame, takeOff, midnight, flyTo(t) { intro = { t }; }, set pitch(v) { pitch = v; }, set yaw(v) { yaw = v; }, get done() { return done; } };   // handy from the console and in tests
window.claude?.hot?.ready ? window.claude.hot.ready(d => boot(d || {})) : boot(window.claude?.hot?.data ?? {});
}
