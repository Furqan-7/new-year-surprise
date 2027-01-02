// The song (music/song.mp3, or the one named in memories.js) and the effects, which are
// synthesised here. If the song cannot be played, a slow generative tune takes its place.
const Sound = (() => {
  let ac, out, on = true, step = 0, month = 0, timer, song, level = 0;
  const LOUD = .5;
  const SCALE = [0, 2, 4, 7, 9];
  const hz = n => 220 * 2 ** (n / 12);
  const deg = d => SCALE[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5);

  function start() {
    if (!song) sing(); if (ac) return ac.resume();
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    out = ac.createGain(); out.gain.value = on ? .5 : 0;
    const lp = ac.createBiquadFilter(); lp.frequency.value = 3800;
    const echo = ac.createDelay(1), fb = ac.createGain(); echo.delayTime.value = .38; fb.gain.value = .32;
    out.connect(lp); lp.connect(ac.destination); lp.connect(echo); echo.connect(fb); fb.connect(echo); fb.connect(ac.destination);
  }
  const hum = () => { song.broken = true; timer ||= setInterval(tick, 430); };
  function sing() {
    song = new Audio(window.MEMORIES?.song || 'music/song.mp3'); song.loop = true; song.volume = 0; song.onerror = hum; play();
    setInterval(() => { if (level < LOUD) song.volume = level = Math.min(LOUD, level + .02); }, 100);   // comes in gently
    document.addEventListener('visibilitychange', () => document.hidden ? song.pause() : play());
  }
  function play() { if (on && song && !song.broken) song.play().catch(e => { if (e.name === 'NotSupportedError') hum(); }); }
  function tone(f, len = .8, vol = .2, type = 'triangle', delay = 0, slide = 0) {
    if (!ac || !on) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .05);
  }
  function noise(len = .5, vol = .2, freq = 900, delay = 0) {
    if (!ac || !on) return;
    const n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(out); s.start(ac.currentTime + delay);
  }
  let walk = 4;
  function tick() {
    if (document.hidden || !on) return;
    const root = [0, 3, -2, 5, 2, 7, 5, -3, 0, -5, -2, 3, 0][month % 13], bar = step % 16;
    if (bar % 8 === 0) { const c = [0, 3, 1, 4][(step / 8 | 0) % 4]; tone(hz(root + deg(c) - 12), 3.4, .09, 'sine'); tone(hz(root + deg(c + 2) - 12), 3.2, .05, 'sine', .06); }
    if (Math.random() < (bar % 2 ? .28 : .62)) { walk = Math.max(0, Math.min(11, walk + (Math.random() * 5 | 0) - 2)); tone(hz(root + deg(walk)), 1.5, .055); }
    step++;
  }
  return {
    start, tone, noise,
    bell: (d, v = .2) => { tone(hz(deg(d) + 12), 1.6, v, 'sine'); tone(hz(deg(d) + 12) * 2.76, .5, v * .25, 'sine'); },
    good: () => tone(hz(deg(6)), .35, .16), bad: () => tone(150, .25, .14, 'sine', 0, .6),
    light: () => [0, 2, 4, 5, 7, 9].forEach((d, i) => tone(hz(deg(d) + 5), 1.4, .13, 'triangle', i * .1)),
    step: () => noise(.07, .05, 420), splash: () => noise(.3, .2, 1100), boom: () => { noise(1.1, .4, 420); noise(.7, .12, 3200, .1); },
    get song() { return song; },
    month: m => month = m,
    toggle() { on = !on; if (out) out.gain.value = on ? .5 : 0; on ? play() : song?.pause(); return on; }
  };
})();
