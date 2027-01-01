// The story: walking, lamps, memories, letter, midnight, and staying on afterwards.
{
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const store = { get(k) { try { return JSON.parse(localStorage.getItem('twelve-lamps-' + k)); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('twelve-lamps-' + k) : localStorage.setItem('twelve-lamps-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const copy = o => JSON.parse(JSON.stringify(o));
let M = store.get('memories') || copy(window.MEMORIES);
let lit = 0, finished = false, mode = 'title', two = false;   // mode: title, walk, game, card, story
const you = person(lookOf(M, 'you')), pal = person(lookOf(M, 'partner'));
const dress = () => { you.dress(lookOf(M, 'you')); pal.dress(lookOf(M, 'partner')); };
you.mate = pal; pal.mate = you;
const keys = new Set(), stick = { x: 0, y: 0 };
let goal = null, route = null, yaw = 0, pitch = 0, drag = null, dragged = 0, stepT = 0, time = 0, stage = null, shot = null, fire = 0, look = V3(0, 1, -4), wishes = [], sayT, counting = false, night = 0;
const MIDNIGHT = ['#120a38', '#8a3484', '#24134f', '#e3bfe6'].map(c => new T.Color(c));

/* ---------- progress ---------- */
const save = () => store.set('progress', { lit, finished });
window.claude?.hot?.snapshot?.(() => ({ lit, finished, walking: mode !== 'title' }));
function setLit(n, instant) {
  lit = n; LAMPS.forEach((l, i) => { l.goal = i < n ? 1 : 0; if (instant) l.on = l.goal; }); raisePlanks(lit, 0, instant); save(); drawYear();
}
function drawYear() {
  $('year').replaceChildren(...MONTHS.map((m, i) => { const b = document.createElement('button'); b.textContent = m.slice(0, 1); b.className = i < lit ? 'lit' : ''; b.disabled = i >= lit; b.style.setProperty('--c', '#' + tmpC.set(LAMP_COLORS[i]).getHexString()); b.ariaLabel = i < lit ? `Open ${m}` : `${m}, not lit yet`; b.onclick = () => mode === 'walk' && openCard(i, true); return b; }));
}
function say(t, s = 4) { $('say').textContent = t; $('say').classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => $('say').classList.remove('on'), s * 1000); }
function names() { $('dedication').textContent = `For ${M.you}, from ${M.partner}. A walk back through ${M.year}, one lamp at a time.`; $('assist').textContent = `Let ${M.partner} do it`; }
function place(i) {
  const p = STOPS[i], d = i === 13 ? { x: 0, z: 7.5 } : { x: 0, z: 1.2 }; you.g.position.set(p.x + d.x, 0, p.z + d.z); pal.g.position.set(p.x + d.x + .74, 0, p.z + d.z + .1);
  yaw = i === 13 ? Math.PI : PATH[Math.min(i * 40, PATH.length - 1)].yaw; you.yaw = pal.yaw = yaw; goal = route = null;
}
function enter(m) { if (mode === 'title') you.yaw = pal.yaw = yaw; mode = m; $('hud').hidden = m !== 'walk'; $('title').hidden = m !== 'title'; $('play').hidden = m !== 'game'; keys.clear(); stick.x = stick.y = 0; goal = route = null; if (m !== 'walk') document.body.classList.remove('bare'), $('show').hidden = true; }

/* ---------- walking ---------- */
function nearest() {
  const p = you.g.position; if (mode !== 'walk') return null;
  if (lit < 12 && p.distanceTo(STOPS[lit + 1]) < 4.4) return { text: `Light ${MONTHS[lit]}`, run: () => startGame(lit) };
  if (lit === 12 && !finished && p.distanceTo(STOPS[13]) < 9.6) return { text: 'Open the letter', run: openLetter };
  if (finished) for (const k in SPOTS) if (p.distanceTo(SPOTS[k].pos) < 2.6) return { text: SPOTS[k].name, run: () => k === 'wish' ? openWish() : startPastime(k) };
  return null;
}
let action = null;
function guideTarget() { return lit < 12 ? lit + 1 : 13; }
function guide() {
  if (finished && you.g.position.distanceTo(STOPS[13]) < 10.5) { const L = Object.keys(SPOTS), i = (guide.i = ((guide.i ?? -1) + 1) % 3), s = SPOTS[L[i]], from = Math.atan2(you.g.position.x - STOPS[13].x, you.g.position.z - STOPS[13].z); let d = s.a - from; d = Math.atan2(Math.sin(d), Math.cos(d)); route = Array.from({ length: 9 }, (_, k) => ({ x: STOPS[13].x + Math.sin(from + d * k / 8) * 6.6, z: STOPS[13].z + Math.cos(from + d * k / 8) * 6.6 })); return; }
  const to = guideTarget(), p = you.g.position; let bi = 0, bd = 1e9; PATH.forEach((q, i) => { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) bd = d, bi = i; });
  const end = to === 13 ? 13 * 40 - 11 : to * 40 - 3; route = bi < end ? PATH.slice(bi + 2, end + 1).filter((_, i, a) => i % 3 === 0 || i === a.length - 1) : to < 13 ? [{ x: STOPS[to].x, z: STOPS[to].z }] : [{ x: STOPS[13].x, z: STOPS[13].z + 7 }];
}
function move(c, dx, dz, dt, speed = 5) {
  const l = Math.hypot(dx, dz); if (l < .05) { c.speed = 0; return false; }
  dx /= l; dz /= l; const v = speed * Math.min(1, l), p = c.g.position, sx = dx * v * dt, sz = dz * v * dt, ok = (x, z) => canStand(x, z, lit) && !(Math.hypot(x - STOPS[13].x, z - STOPS[13].z) < TOWER_R + .3) && !LAMPS.some(L => Math.hypot(x - L.w.x, z - L.w.z) < .95);
  let went = true; if (ok(p.x + sx, p.z + sz)) { p.x += sx; p.z += sz; } else if (ok(p.x + sx, p.z)) p.x += sx; else if (ok(p.x, p.z + sz)) p.z += sz; else went = false;
  c.speed = went ? v : 0; const a = Math.atan2(dx, dz); c.yaw += Math.atan2(Math.sin(a - c.yaw), Math.cos(a - c.yaw)) * Math.min(1, dt * 12); return went;
}
const on = (...k) => k.some(c => keys.has(c)) ? 1 : 0;
function walk(dt) {
  let f = on('KeyW', two ? '' : 'ArrowUp') - on('KeyS', two ? '' : 'ArrowDown') - stick.y, r = on('KeyD', two ? '' : 'ArrowRight') - on('KeyA', two ? '' : 'ArrowLeft') + stick.x;
  const p = you.g.position, fx = Math.sin(yaw), fz = Math.cos(yaw); let dx, dz;
  if (f || r) { goal = route = null; dx = fx * f - fz * r; dz = fz * f + fx * r; }
  else { if (route && !goal) goal = route.shift() || (route = null); if (goal) { dx = goal.x - p.x; dz = goal.z - p.z; if (Math.hypot(dx, dz) < .35) { goal = null; dx = dz = 0; you.speed = route?.length ? 5 : 0; } else { const l = Math.hypot(dx, dz); dx /= l; dz /= l; } } else dx = dz = 0; }
  const turning = !drag && dragged <= 0 && (f > 0 || goal) && !CALM || (goal && !drag);
  if (!move(you, dx, dz, dt) && goal && (dx || dz)) { if (!route) goal = null; else if ((goal.stuck = (goal.stuck || 0) + dt) > .6) goal = null; }
  if (turning && you.speed) { const d = Math.atan2(Math.sin(you.yaw - yaw), Math.cos(you.yaw - yaw)); if (Math.abs(d) < 2.4) yaw += d * Math.min(1, dt * 1.6); }
  dragged -= dt; if (you.speed && (stepT -= dt) < 0) { stepT = .28; Sound.step(); }
  // the companion
  const q = pal.g.position;
  if (two) { f = on('ArrowUp') - on('ArrowDown'); r = on('ArrowRight') - on('ArrowLeft'); move(pal, fx * f - fz * r, fz * f + fx * r, dt); if (q.distanceTo(p) > 12) q.copy(p); }
  else { let tx = p.x - fz * 1.15 - fx * .2, tz = p.z + fx * 1.15 - fz * .2; if (!canStand(tx, tz, lit)) { tx = p.x - Math.sin(you.yaw) * 1.2; tz = p.z - Math.cos(you.yaw) * 1.2; } const d = Math.hypot(tx - q.x, tz - q.z); if (q.distanceTo(p) > 9) q.copy(p).add(V3(.8, 0, .8)); else if (d > (pal.speed ? .25 : 1)) { if (!move(pal, tx - q.x, tz - q.z, dt, d > 1.5 ? 7.5 : 4.8) && q.distanceTo(p) > 1.5) move(pal, p.x - q.x, p.z - q.z, dt, 7.5); } else { pal.speed = 0; if (!you.speed) { const a = Math.atan2(p.x - q.x, p.z - q.z); pal.yaw += Math.atan2(Math.sin(a - pal.yaw), Math.cos(a - pal.yaw)) * dt * 2; } } }
  action = nearest(); $('act').hidden = !action; if (action && $('act').textContent !== action.text) $('act').textContent = action.text;
  const gt = finished && p.distanceTo(STOPS[13]) < 10.5 ? 'Show me something to do' : 'Walk me there'; $('guide').hidden = !!action && !finished; if ($('guide').textContent !== gt) $('guide').textContent = gt;
}

/* ---------- games ---------- */
const plane = new T.Plane(), ray = new T.Raycaster(), hit = V3(), reticle = mesh(scene, 'ring', glowMat(0xffffff), 0, -50, 0, .22, .22, .22, false);
function openStage(center, a, def, n, done) {
  const g = new T.Group(), root = new T.Group(); root.position.copy(center); root.rotation.y = a + Math.PI; root.add(g); g.position.set(0, 0, .5); scene.add(root);
  const s = stage = { root, g, n, got: 0, left: n, done, over: 0, p: { x: 0, y: 1.5 }, held: false, auto: false, cool: 0, pips: n,
    mesh: (G, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, parent) => mesh(parent || g, G, m, x, y, z, sx, sy, sz),
    group() { const q = new T.Group(); g.add(q); return q; },
    burst(x, y, c, k = 12, sp = 2.4, gr = 4, z = 0) { root.updateMatrixWorld(); burst(g.localToWorld(V3(x, y, z)), c, k, sp, gr, .8); },
    hint: t => $('brief').querySelector('p').textContent = t,
    point(quiet) { if (!this.left) return; this.got++; this.left--; if (!quiet) Sound.good(); [...$('pips').children].forEach((e, i) => e.className = i < this.got ? 'on' : ''); if (!this.left) this.over = .9; } };
  root.updateMatrixWorld(true); plane.setFromNormalAndCoplanarPoint(V3(0, 0, 1).applyAxisAngle(V3(0, 1, 0), root.rotation.y), g.localToWorld(V3()));
  $('brief').querySelector('h2').textContent = def.name; s.hint(def.how); $('pips').replaceChildren(...Array.from({ length: n || 0 }, () => document.createElement('i')));
  for (const [c, x] of [[you, -2.9], [pal, 2.9]]) { c.g.position.copy(root.localToWorld(V3(x, 0, 1.5))); c.yaw = a + (x < 0 ? -.5 : .5); c.speed = 0; }
  const D = Math.max(10.5, 3.9 / (Math.tan(Math.PI / 8) * camera.aspect)); shot = { pos: root.localToWorld(V3(0, 3.4 + D * .05, D)), at: root.localToWorld(V3(0, 2.75, 0)) };
  s.play = def.make(s); enter('game'); $('leave').textContent = n ? 'Step away' : 'Done'; return s;
}
function closeStage() { if (!stage) return; scene.remove(stage.root); stage.root.traverse(o => { if (o.isSprite) o.material.dispose(); }); stage = null; shot = null; reticle.position.y = -50; }
function startGame(i) { const c = STOPS[i + 1]; openStage(c, LAMPS[i].a, GAMES[i], GAMES[i].n, () => { closeStage(); setLit(i + 1); Sound.light(); burst(LAMPS[i].w.clone().setY(3.4), LAMP_COLORS[i], 70, 5, 2, 1.6); you.mood = pal.mood = 'hop'; you.moodT = pal.moodT = 1.6; enter('story'); const w = LAMPS[i]; shot = { pos: w.w.clone().add(V3(Math.sin(w.a + Math.PI) * 9, 4, Math.cos(w.a + Math.PI) * 9)), at: w.w.clone().setY(2.8) }; setTimeout(() => openCard(i), CALM ? 300 : 1700); }); }
function startPastime(k) { const c = SPOTS[k]; openStage(c.pos, c.a, PASTIMES[k], 0, null); }
function updateGame(dt) {
  const s = stage; if (!s) return;
  s.p.x = clamp(s.p.x + (on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA')) * dt * 4.5, -3.3, 3.3); s.p.y = clamp(s.p.y + (on('ArrowUp', 'KeyW') - on('ArrowDown', 'KeyS')) * dt * 4.5, .2, 5.3);
  if (on('ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD')) s.reticle = true;
  if (s.auto && !s.over) { const a = s.play.aim(); s.cool -= dt; if (a) { const k = Math.min(1, dt * 9); s.p.x += (a.x - s.p.x) * k; s.p.y += (a.y - s.p.y) * k; s.reticle = true; if (a.hold !== undefined && a.hold !== s.held) a.hold ? press() : release(); if (a.press && s.cool < 0 && Math.hypot(a.x - s.p.x, a.y - s.p.y) < .25) { s.cool = .3; press(); release(); } } }
  if (stage !== s) return; s.play.update?.(dt, time);
  if (s.reticle) { s.g.localToWorld(reticle.position.set(s.p.x, s.p.y, .7)); reticle.rotation.y = s.root.rotation.y; }
  if (s.over && (s.over -= dt) <= 0) s.done();
}
function press() { if (!stage || stage.over || stage.held) return; stage.held = true; stage.play.down?.(stage.p.x, stage.p.y); }
function release() { if (!stage?.held) return; stage.held = false; if (!stage.over) stage.play.up?.(); }
function leave() { const pos = stage.root.position.clone(), a = stage.root.rotation.y; closeStage(); if (finished) { you.g.position.copy(pos).add(V3(Math.sin(a), 0, Math.cos(a))); } enter('walk'); }

/* ---------- memories, letter, midnight ---------- */
let cardBack = false;
function openCard(i, again) {
  cardBack = again; const c = $('card'), m = M.months[i], cv = c.querySelector('canvas'), im = c.querySelector('img'), fallback = () => { im.hidden = true; cv.hidden = false; paintMemory(cv, i, [lookOf(M, 'you'), lookOf(M, 'partner')]); };
  c.querySelector('h2').textContent = m.title || MONTHS[i]; c.querySelector('p').textContent = m.text; if (m.photo) { im.onerror = fallback; im.src = m.photo; im.alt = m.title; im.hidden = false; cv.hidden = true; } else fallback();
  $('cardOk').textContent = again ? 'Close' : 'Keep walking'; if (!c.open) c.showModal();
}
$('card').addEventListener('close', () => { if (cardBack || mode !== 'story') return; shot = null; enter('walk'); say(lit === 12 ? 'Every lamp is lit. The lighthouse is waiting.' : `A bridge is rising toward ${MONTHS[lit]}.`); });
$('cardOk').onclick = () => $('card').close();
function openLetter() { const L = M.letter, c = $('letter'); c.querySelector('h2').textContent = L.greeting; c.querySelector('p').textContent = L.body; c.querySelector('strong').textContent = L.signoff; c.showModal(); }
$('letterOk').onclick = () => { $('letter').close(); midnight(); };
function midnight() {
  enter('story'); const b = STOPS[13]; you.g.position.set(b.x - .9, 0, b.z + 6); pal.g.position.set(b.x + .9, 0, b.z + 6); you.yaw = Math.PI - .25; pal.yaw = Math.PI + .25; you.speed = pal.speed = 0;
  const D = camera.aspect < 1 ? 36 : 33; counting = true; shot = { pos: V3(b.x + 3, 4.2, b.z + D), at: V3(b.x, camera.aspect < 1 ? 7 : 6.5, b.z) };
  let n = 10; const tick = () => { if (n) { $('count').hidden = false; $('count').textContent = n; Sound.bell(10 - n, .25); n--; setTimeout(tick, 1000); } else { $('count').hidden = true; finished = true; save(); Sound.light(); fire = 26; you.mood = pal.mood = 'hop'; you.moodT = pal.moodT = 5; const f = $('finale'); f.querySelector('h2').textContent = `Happy ${+M.year + 1}, ${M.you}`; f.querySelector('p').textContent = `Thirteen lamps, one year, and the next one starts now.`; f.hidden = false; $('stay').focus(); } }; setTimeout(tick, 1400);
}
$('stay').onclick = () => { $('finale').hidden = true; shot = null; yaw = Math.PI; enter('walk'); say('There are three things to do around the lighthouse, and any lamp below opens its memory again.', 7); };
function openWish() { $('wishText').value = ''; $('wish').showModal(); }
function sendWish() {
  const t = $('wishText').value.trim(); $('wish').close(); if (!t) return; const g = new T.Group(), p = SPOTS.wish; g.position.copy(p.pos).add(V3(Math.sin(p.a) * 6, .5, Math.cos(p.a) * 6)); mesh(g, 'cyl', glowMat(0xffc08a), 0, 0, 0, .6, 1.2, .6, false); glow(g, 0xff9f60, 4.5); label(g, t, .8, 0, 1.3, 0, '#ffffff'); scene.add(g); wishes.push({ g, t: 0 }); if (wishes.length > 12) scene.remove(wishes.shift().g);
  Sound.light(); yaw = p.a; you.yaw = p.a; pitch = -.25; dragged = 9; say('Up it goes.');
}
$('wishOk').onclick = sendWish; $('wishText').onkeydown = e => { if (e.key === 'Enter') sendWish(); }; document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

/* ---------- make it yours ---------- */
const F = { you: ['you'], partner: ['partner'], year: ['year'], greeting: ['letter', 'greeting'], body: ['letter', 'body'], signoff: ['letter', 'signoff'] };
MONTHS.forEach((m, i) => $('e-month').add(new Option(m, i))); const mon = () => M.months[+$('e-month').value];
const LK = ['body', 'hairStyle', 'hair', 'skin', 'outfit', 'clothes', 'scarf'], who = () => $('e-who').value;
for (const k of LK) $('l-' + k).oninput = e => { M.looks ||= {}; (M.looks[who()] ||= lookOf(M, who()))[k] = e.target.value; dress(); keep(); };
const fillLook = () => { const L = lookOf(M, who()); for (const k of LK) $('l-' + k).value = L[k]; }; $('e-who').onchange = fillLook;
function fill() { fillLook(); for (const k in F) $('e-' + k).value = F[k].reduce((o, p) => o[p], M); $('e-title').value = mon().title; $('e-text').value = mon().text; $('e-photo').value = ''; $('e-nophoto').hidden = !mon().photo; }
const keep = () => { names(); $('e-note').textContent = store.set('memories', M) ? 'Saved in this browser.' : 'This browser has no room left to keep that. It will last until you close the page.'; };
for (const k in F) $('e-' + k).oninput = e => { const p = F[k]; (p[1] ? M[p[0]] : M)[p[1] || p[0]] = k === 'year' ? +e.target.value || M.year : e.target.value; keep(); };
$('e-title').oninput = e => { mon().title = e.target.value; keep(); }; $('e-text').oninput = e => { mon().text = e.target.value; keep(); }; $('e-month').onchange = fill;
$('e-photo').onchange = async e => { const f = e.target.files[0], m = mon(); if (!f) return; try { const b = await createImageBitmap(f), k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); m.photo = c.toDataURL('image/jpeg', .8); keep(); $('e-nophoto').hidden = false; } catch { $('e-note').textContent = 'That picture could not be opened. Try a JPEG or PNG.'; } };
$('e-nophoto').onclick = () => { mon().photo = ''; keep(); fill(); };
$('e-copy').onclick = async () => { try { await navigator.clipboard.writeText('window.MEMORIES = ' + JSON.stringify(M, null, 2) + ';\n'); $('e-note').textContent = 'Copied. Paste it over everything in memories.js.'; } catch { $('e-note').textContent = 'Copying is blocked in this browser.'; } };
$('e-reset').onclick = e => { if (e.target.dataset.sure) { M = copy(window.MEMORIES); store.set('memories', null); dress(); names(); fill(); $('e-note').textContent = 'Back to the original words.'; delete e.target.dataset.sure; e.target.textContent = 'Undo all changes'; } else { e.target.dataset.sure = 1; e.target.textContent = 'Really undo everything?'; } };
$('personalise').onclick = () => { fill(); $('e-note').textContent = ''; $('edit').showModal(); };

/* ---------- buttons, keys, touch ---------- */
$('begin').onclick = () => { Sound.start(); enter('walk'); canvas.focus(); say(finished ? 'Welcome back.' : matchMedia('(pointer:coarse)').matches ? 'Use the stick to walk, drag to look around.' : 'Walk with WASD or the arrow keys, or click the deck. Drag to look around.', 7); };
$('restart').onclick = () => { finished = counting = false; fire = 0; setLit(0, true); place(0); you.yaw = -.3; pal.yaw = -.6; cameraWork.cut = true; $('restart').hidden = true; $('begin').textContent = 'Start walking'; };
$('act').onclick = () => action?.run(); $('guide').onclick = guide; $('leave').onclick = leave; $('assist').onclick = () => { if (stage) stage.auto = true; };
$('bSound').onclick = e => { const v = Sound.toggle(); e.target.textContent = v ? 'Sound on' : 'Sound off'; e.target.ariaPressed = v; };
$('bTwo').onclick = e => { two = !two; e.target.ariaPressed = two; say(two ? `${M.you} walks with WASD, ${M.partner} with the arrow keys.` : `${M.partner} will follow along again.`, 5); };
$('bHide').onclick = () => { $('hud').hidden = true; $('show').hidden = false; }; $('show').onclick = () => { $('hud').hidden = false; $('show').hidden = true; };
const emote = e => { you.mood = e; you.moodT = 1.6; Sound.good(); setTimeout(() => { pal.mood = e; pal.moodT = 1.6; }, 350); }; document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => emote(b.dataset.e));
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
const end = e => { if (mode === 'game') { if (!stage?.auto) release(); } else if (drag && drag.far < 7 && e.type === 'pointerup') { cast(e); const d = ray.ray.intersectPlane(new T.Plane(V3(0, 1, 0), 0), hit); if (d && hit.distanceTo(you.g.position) < 30) { route = null; goal = { x: hit.x, z: hit.z }; } } drag = null; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
{ const el = $('stick'), nub = el.firstElementChild, set = e => { const r = el.getBoundingClientRect(); let x = (e.clientX - r.left - 52) / 42, y = (e.clientY - r.top - 52) / 42; const l = Math.max(1, Math.hypot(x, y)); stick.x = x / l; stick.y = y / l; nub.style.transform = `translate(${stick.x * 30}px,${stick.y * 30}px)`; }, off = () => { stick.x = stick.y = 0; nub.style.transform = ''; }; el.onpointerdown = e => { el.setPointerCapture(e.pointerId); set(e); }; el.onpointermove = e => el.hasPointerCapture(e.pointerId) && set(e); el.onpointerup = el.onpointercancel = off; }

/* ---------- each frame ---------- */
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < .8 ? 56 : 45; if (mode === 'game') camera.fov = 45; camera.updateProjectionMatrix(); }
addEventListener('resize', resize);
function cameraWork(dt) {
  let pos, at, k = CALM ? 1 : Math.min(1, dt * 2.6); const fov = mode === 'game' ? 45 : camera.aspect < .8 ? 56 : 45; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  tower.visible = mode !== 'game'; const p = you.g.position; if (shot) ({ pos, at } = shot);
  else if (mode === 'title') { const a = CALM ? .5 : .5 + Math.sin(time * .1) * .2, wide = camera.aspect > 1; pos = V3(p.x + (wide ? 0 : .8) - Math.sin(a) * (wide ? 2.6 : 3.4), 1.75, p.z + Math.cos(a) * (wide ? 4.5 : 5.6)); at = V3(p.x + (wide ? -.5 : .45), wide ? 1.35 : 1.05, p.z - .5); }
  else { let d = 8.6 + (two ? p.distanceTo(pal.g.position) * .5 : 0); const c = two ? p.clone().lerp(pal.g.position, .5) : p, h = 4.1 + pitch * 7, b = STOPS[13]; for (let q = 1; q < d; q += .3) if (Math.hypot(c.x - Math.sin(yaw) * q - b.x, c.z - Math.cos(yaw) * q - b.z) < 3.3) { d = Math.max(1.5, q); break; } pos = V3(c.x - Math.sin(yaw) * d, Math.max(.8, h), c.z - Math.cos(yaw) * d); at = V3(c.x + Math.sin(yaw) * 2.5, 1.7 - pitch * 5, c.z + Math.cos(yaw) * 2.5); k = CALM ? 1 : Math.min(1, dt * 5); }
  if (cameraWork.cut) { k = 1; cameraWork.cut = false; } camera.position.lerp(pos, k); look.lerp(at, k); camera.lookAt(look);
}
function atmosphere(dt) {
  const z = clamp(-you.g.position.z / 15, 0, 13), i = Math.min(12, Math.floor(z)), f = z - i; Sound.month(Math.round(Math.min(12, z))); hour.forEach((c, k) => c.copy(HOURS[i][k]).lerp(HOURS[i + 1][k], f).lerp(MIDNIGHT[k], night * clamp(z - 12, 0, 1))); night += ((finished || counting ? 1 : 0) - night) * Math.min(1, dt * .5); scene.fog.color.copy(hour[1]).lerp(hour[0], .22); sun.color.copy(hour[3]).lerp(WHITE, .55); hemi.color.copy(sun.color); hemi.groundColor.copy(hour[2]); lightFromSky(z + night * 2);
  const p = stage ? stage.root.position : you.g.position; sun.target.position.copy(p); sun.position.set(p.x + 11, 22, p.z + 13); sky.position.copy(camera.position); sky.material.uniforms.t.value = water.material.uniforms.t.value = time; water.position.x = p.x; water.position.z = p.z;
  let best = null, bd = 1e9; LAMPS.forEach((l, n) => { l.on += (l.goal - l.on) * Math.min(1, dt * 2.2); l.head.emissiveIntensity = l.on * 1.5; l.halo.material.opacity = l.on * (.6 + Math.sin(time * 2 + n) * .05); lampU[n].w = l.on; const d = l.w.distanceTo(p); if (d < bd) bd = d, best = l; });
  nearLight.position.copy(best.w).setY(3.4); nearLight.color.set(best.c); nearLight.intensity = best.on * 26; const b = lampU[12].w += ((finished ? 1 : 0) - lampU[12].w) * Math.min(1, dt * 1.5); bigHead.emissiveIntensity = b * 1.4; bigHalo.material.opacity = b * .8; beamMat.opacity = b * .13; beams.rotation.y = time * .5;
  floats.forEach(q => { q.g.position.y = -.78 + Math.sin(time * 1.3 + q.p) * .07; q.g.rotation.z = Math.sin(time + q.p) * .08; });
}
function fireworks(dt) { if (fire <= 0) return; fire -= dt; if ((fireworks.w = (fireworks.w || 0) - dt) < 0) { fireworks.w = .35 + Math.random() * .5; const b = STOPS[13], c = [0xff7f9f, 0xffdb5c, 0x6ff0d8, 0xd59bff, 0xffa24d][Math.random() * 5 | 0], p = V3(b.x + Math.random() * 34 - 17, 13 + Math.random() * 11, b.z - 6 - Math.random() * 10); burst(p, c, 110, 9, 3, 1.9); burst(p, 0xffffff, 24, 4, 3, 1.2); Sound.boom(); } }
function step(dt) {
  time += dt; if (mode === 'walk') walk(dt); else if (mode === 'game') updateGame(dt); raisePlanks(lit, dt); animateFolk(you, time, dt); animateFolk(pal, time + 1, dt); atmosphere(dt); fireworks(dt); updateSparks(dt);
  wishes = wishes.filter(w => { w.t += dt; w.g.position.y += dt * (.9 + w.t * .02); w.g.position.x += Math.sin(w.t * .6) * dt * .3; if (w.t > 60) scene.remove(w.g); return w.t <= 60; }); cameraWork(dt);
}
// If a device cannot keep up, draw fewer pixels, then drop to plain shadows.
let slow = 0, seen = 0; function pace(ms) { if (document.hidden || ms > 400 || ++seen < 30) return; slow += (ms - slow) * .05; if (seen % 60 || slow < 30) return; const r = renderer.getPixelRatio(); if (r > .8) { renderer.setPixelRatio(Math.max(.75, r * .8)); resize(); slow = 16; } else if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; slow = 16; } }
let last = 0; function frame(now) { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); pace(now - last); last = now; step(dt); renderer.render(scene, camera); }

function boot(d = {}) {
  const p = d.lit !== undefined ? d : store.get('progress') || {}; finished = !!p.finished; setLit(clamp(p.lit | 0, 0, 12), true); place(finished ? 13 : lit); names();
  $('begin').textContent = 'Start walking'; $('begin').disabled = $('personalise').disabled = false;
  if (lit || finished) { $('restart').hidden = false; $('begin').textContent = finished ? 'Back to the lighthouse' : `Carry on to ${lit < 12 ? MONTHS[lit] : 'the lighthouse'}`; }
  you.yaw = -.3; pal.yaw = -.6; resize(); cameraWork.cut = true; if (d.walking) enter('walk'); requestAnimationFrame(frame);
}
document.fonts?.load?.('76px Caprasimo').catch(() => {});
window.TWELVE = { step, get s() { return { lit, finished, mode, stage, action, you, pal }; }, setLit, place, guide, camera };   // handy from the console and in tests
window.claude?.hot?.ready ? window.claude.hot.ready(d => boot(d || {})) : boot(window.claude?.hot?.data ?? {});
}
