"""Renders music/song.mp3: an original love theme in the style of a Hindi film song.
Every instrument is synthesised here. Needs numpy, scipy and ffmpeg.
Run: python3 tools/song.py"""
import numpy as np, subprocess, sys, os
from scipy.signal import lfilter, fftconvolve, butter, sosfilt
SR = 44100; BPM = 88; B = 60 / BPM; rng = np.random.default_rng(7)
BARS = 76; N = int((BARS * 4 * B + 6) * SR); dry = np.zeros((2, N)); wet = np.zeros((2, N))
hz = lambda m: 440 * 2 ** ((np.asarray(m, float) - 69) / 12)
LEVEL = {}
def put(x, beat, gain=1, pan=0, send=.25, late=0):
    who = sys._getframe(1).f_code.co_name; LEVEL[who] = LEVEL.get(who, 0) + float(np.sum((x * gain) ** 2))
    i = int((beat * B + late) * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:N - i]; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    for c, g in ((0, l), (1, r)): dry[c, i:i + len(x)] += x * gain * g; wet[c, i:i + len(x)] += x * gain * g * send
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)

# ---- plucked strings: a noise burst circulating in a tuned, damped loop ----
cache = {}
def pluck(m, dur=2.5, bright=.5, jawari=0., decay=.996):
    key = (m, round(dur, 2), bright, jawari)
    if key in cache: return cache[key]
    f = float(hz(m)); n = int(dur * SR); P = SR / f; L = int(P - .5); frac = P - .5 - L
    ex = np.zeros(n); k = int(P); burst = rng.uniform(-1, 1, k); burst = lfilter([bright], [1, bright - 1], burst); pos = max(1, int(k * .18)); burst = burst - np.roll(burst, pos); ex[:k] = burst
    a = np.zeros(L + 3); a[0] = 1; g = decay ** (110 / f * 1.0)
    for j, w in ((L, .5 * (1 - frac)), (L + 1, .5), (L + 2, .5 * frac)): a[j] -= g * w
    y = lfilter([1], a, ex)
    if jawari:   # the buzzing bridge of a sitar: overtones that bloom after the pluck
        t = np.arange(n) / SR; z = np.tanh(y * 5) - .55 * np.tanh(y * 2); y = y + jawari * filt(z, 'highpass', 1600) * np.minimum(1, t / .05) * np.exp(-t * 1.6)
    y *= np.minimum(1, np.arange(n)[::-1] / (.08 * SR)); y /= np.max(np.abs(y)) + 1e-9; cache[key] = y; return y

# ---- a sung or blown line: one continuous pitch, gliding from note to note ----
def line(notes, glide=.07, vib=.18, rate=5.4, ornament=True):
    """notes: (beat, length, midi). Returns time-aligned pitch and loudness curves."""
    end = max(b + l for b, l, _ in notes); n = int((end * B + .5) * SR); t = np.arange(n) / SR; p = np.full(n, float(notes[0][2])); a = np.zeros(n); since = np.zeros(n)
    for b, l, m in notes:
        i, j = int(b * B * SR), int((b + l) * B * SR); p[i:] = m; a[i:j] = 1; since[i:j] = np.arange(j - i) / SR
        if ornament and l >= 1.4:      # a quick turn from the note above, the way a singer leans into a long note
            k = int(.085 * SR); p[i:i + k] = m + (1 if (m % 12) in (1, 8, 5) else 2)
    s = np.exp(-1 / (glide * .42 * SR)); p = lfilter([1 - s], [1, -s], p, zi=[s * p[0]])[0]; p = lfilter([1 - s], [1, -s], p, zi=[s * p[0]])[0]
    sa = np.exp(-1 / (.035 * SR)); a = lfilter([1 - sa], [1, -sa], a); a = lfilter([1 - sa], [1, -sa], a)
    return t, p + vib * np.clip((since - .25) / .5, 0, 1) * np.sin(2 * np.pi * rate * t + .6 * np.sin(t * 1.7)), a
def bansuri(notes, beat, gain=.2, pan=-.15, send=.5):
    gain *= 1.35
    t, p, a = line(notes, .08, .22, 5.1); ph = 2 * np.pi * np.cumsum(hz(p)) / SR; br = filt(rng.normal(size=len(t)), 'bandpass', [1200, 5200], 1); swell = a * (.82 + .18 * np.sin(t * 2.1)); y = np.sin(ph + .25 * np.sin(ph)) + .22 * np.sin(2 * ph) * swell + .09 * np.sin(3 * ph) * swell ** 2
    put((y + br * .11) * swell, beat, gain, pan, send)
def voice(notes, beat, gain=.2, pan=.1, send=.4, tone=(560, 1000, 2500)):
    """A warm bowed voice, close to a sarangi: a bright source through three resonances."""
    t, p, a = line(notes, .1, .25, 5.6); out = 0
    for det, g in ((0, 1), (.05, .5), (-.06, .5)):
        ph = 2 * np.pi * np.cumsum(hz(p + det)) / SR; out = out + g * sum(np.sin(k * ph) / k ** 1.15 * (hz(np.max(p)) * k < 9000) for k in range(1, 15))
    f = out * .25
    for fc, bw, g in zip(tone, (110, 150, 260), (1, .7, .35)):
        r = np.exp(-np.pi * bw / SR); th = 2 * np.pi * fc / SR; f = f + g * lfilter([(1 - r)], [1, -2 * r * np.cos(th), r * r], out) * .9
    put(filt(f, 'lowpass', 5200) * a * (.85 + .15 * np.sin(t * 1.3)), beat, gain * .33, pan, send)
def strings(ms, beat, beats, gain=.05, attack=.5):
    n = int((beats * B + .9) * SR); t = np.arange(n) / SR; env = np.minimum(1, t / attack) * np.clip((n / SR - t) / .9, 0, 1)
    for i, m in enumerate(ms):
        for j, (d, pan) in enumerate(((-.07, -.75), (.0, 0.1), (.08, .7))):
            f = hz(m + d + .05 * np.sin(2 * np.pi * (4.7 + j * .4) * t + i + j)); ph = np.cumsum(f) / SR + rng.random(); saw = sum(np.sin(2 * np.pi * k * ph) / k for k in range(1, max(2, min(18, int(7000 / hz(m)))))); put(filt(saw, 'lowpass', 2300, 1) * env, beat, gain, pan, .5)
def bass(m, beat, beats, gain=.3):
    n = int(beats * B * SR); t = np.arange(n) / SR; ph = 2 * np.pi * hz(m) * t; y = (np.sin(ph) + .35 * np.sin(2 * ph) * np.exp(-t * 4) + .15 * np.sin(3 * ph) * np.exp(-t * 7)) * np.minimum(1, t / .008) * np.exp(-t * .9) * np.clip((n / SR - t) / .05, 0, 1); put(y, beat, gain, 0, .03)

# ---- drums ----
def drum(f0, f1, drop, dec, n=.6, parts=((1, 1), (2.0, .35), (3.01, .18)), click=.25):
    t = np.arange(int(n * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t / drop); ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(g * np.sin(k * ph) * np.exp(-t / dec * k ** .6) for k, g in parts); c = rng.normal(size=len(t)) * np.exp(-t / .004); return (y + click * filt(c, 'highpass', 900)) * np.minimum(1, t / .001) * np.clip((n - t) / .05, 0, 1)
NA = drum(385, 370, .01, .1, .4, ((1, .8), (2.0, .45), (3.0, .16), (4.02, .1)), .8); TIN = drum(372, 370, .01, .42, .9, ((1, 1), (2.0, .4), (3, .15)), .15); TE = drum(300, 260, .01, .035, .2, ((1, .8), (1.6, .7), (2.3, .5)), .7)
GE = np.concatenate([drum(78, 98, .16, .33, .8, ((1, 1), (2, .25)), .12)]); KE = drum(170, 120, .01, .04, .2, ((1, .8), (1.7, .5)), .6); DHOL = drum(120, 62, .035, .22, .6, ((1, 1), (1.6, .3)), .35); TAK = drum(520, 430, .012, .06, .25, ((1, .7), (1.5, .6), (2.2, .4)), .9)
def shaker(l=.06): t = np.arange(int(l * 3 * SR)) / SR; return filt(rng.normal(size=len(t)), 'highpass', 6000) * np.exp(-t / l) * np.minimum(1, t / .006)
_t = np.arange(int(.9 * SR)) / SR; GHUNGROO = sum(np.sin(2 * np.pi * f * _t + i) * np.exp(-_t / d) for i, (f, d) in enumerate(((5230, .13), (6110, .1), (7390, .09), (8420, .07), (4680, .16)))) * .3; MANJIRA = sum(g * np.sin(2 * np.pi * f * _t) * np.exp(-_t / d) for f, d, g in ((2910, .5, 1), (4377, .35, .6), (6890, .2, .4)))
# Keherwa, the eight-beat cycle under most film love songs:  Dha Ge Na Ti | Na Ke Dhi Na
def groove(bar, full=True, fill=False):
    b = bar * 4; h = lambda: rng.normal(0, .004)
    for s, hits in enumerate(('NA GE', 'GE', 'NA', 'TE', 'NA', 'KE', 'TIN GE', 'NA')):
        for d in hits.split(): put(globals()[d], b + s * .5, {'NA': .2, 'GE': .42, 'TE': .1, 'KE': .14, 'TIN': .2}[d] * (1.1 if s == 0 else .92) * rng.uniform(.9, 1.06), {'GE': -.12}.get(d, .16), .14, h())
    for s in (3.25, 3.75) if bar % 2 else (1.75,): put(TE, b + s, .09, .16, .14, h())
    if full:
        for s, g in ((0, .34), (1.5, .2), (2.5, .28)): put(DHOL, b + s, g, -.05, .07, h())
        for s, g in ((1, .13), (3, .15), (3.5, .07)): put(TAK, b + s, g, .28, .2, h())
        for s in range(8): put(shaker(.03 if s % 2 else .05), b + s * .5, .035 if s % 2 else .055, -.4, .1, h())
        put(MANJIRA, b + 1, .018, .5, .4); put(MANJIRA, b + 3, .022, .5, .4); put(GHUNGROO, b + 2, .02, -.5, .3)
    if fill:
        for i, s in enumerate((2, 2.25, 2.5, 2.75, 3, 3.17, 3.33, 3.5, 3.67, 3.83)): put((NA, TE, NA, TIN)[i % 4], b + s, .11 + i * .012, .16, .2)

# ---- the song ----
CH = {'F#m': (42, (54, 61, 66, 69)), 'D': (38, (54, 57, 62, 66)), 'A': (45, (52, 57, 61, 64)), 'E': (40, (52, 56, 59, 64)), 'Bm': (47, (54, 59, 62, 66)), 'C#': (37, (53, 56, 61, 65))}
MUKHDA = 'F#m D A E F#m D Bm C#'.split(); ANTARA = 'Bm A D C# F#m D Bm C#'.split(); BRIDGE = 'D E F#m F#m D E A C#'.split()
def seq(bars):
    out, t = [], 0
    for l, m in bars:
        if m: out.append((t, l * .97, m))
        t += l
    return out
T1 = [(1.5, 73), (.5, 71), (1, 69), (.5, 68), (.5, 69), (1, 71), (.5, 69), (2.5, 66), (.5, 69), (.5, 71), (1, 73), (1.5, 76), (.5, 74), (.5, 73), (1.5, 71), (1.5, 68), (.5, 0)]
T2 = [(1.5, 73), (.5, 74), (1, 73), (.5, 71), (.5, 69), (1.5, 78), (.5, 76), (1, 74), (1, 73), (.5, 74), (.5, 73), (1, 71), (1, 69), (1, 71), (.5, 68), (.5, 69), (1, 71), (2, 65 + 3)]
END = T2[:-4] + [(.5, 68), (.5, 69), (.5, 68), (2.5, 66)]
A1 = [(1, 74), (.5, 74), (.5, 76), (2, 78), (1, 76), (.5, 73), (.5, 74), (2, 76), (1, 78), (1.5, 81), (.5, 80), (1, 78), (1.5, 80), (.5, 78), (2, 77)]
A2 = [(1.5, 78), (.5, 76), (2, 73), (1, 74), (.5, 76), (.5, 74), (1, 73), (1, 69), (1, 71), (.5, 73), (.5, 74), (1, 76), (1, 74), (2, 73), (.5, 71), (.5, 69), (1, 68)]
RIFF = [(.5, 66), (.5, 69), (.5, 73), (.5, 74), (1, 73), (.5, 71), (.5, 69), (.5, 68), (.5, 71), (.5, 76), (.5, 74), (1, 73), (1, 71), (.5, 69), (.5, 71), (.5, 73), (.5, 76), (1.5, 78), (.5, 76), (2, 73), (1, 69), (1, 73)]
def santoor(notes, beat, gain, pan=.45):   # a shimmer of struck strings, each long note rolled
    gain *= 4.5
    for b, l, m in notes:
        k = max(1, int(l / .25))
        for i in range(k): put(pluck(m + 12, 1.1, .75), beat + b + i * .25, gain * (1 if i == 0 else .45), pan, .4)
def sitar(notes, beat, gain, pan=-.35):
    gain *= 4.2
    for b, l, m in notes:
        put(pluck(m - 12, 2.2, .8, .5), beat + b, gain, pan, .3, .012)
        if l >= 1.4: put(pluck(m - 12, 1.4, .8, .5), beat + b + l - .5, gain * .5, pan, .3)
def backing(bar, c, guitar=.1, pad=.02, low=True):
    root, ch = CH[c]; b = bar * 4; guitar *= 2.6
    for i, s in enumerate((0, 2, 1, 3, 2, 1, 3, 2)): put(pluck(ch[s], 1.6, .42), b + i * .5, guitar * (1.15 if i % 4 == 0 else .85), .38, .22, rng.normal(0, .004))
    if pad: strings(ch[1:], b, 4, pad)
    if low:
        for s, l, m in ((0, 1.4, 0), (1.5, 1, 0), (2.5, 1.4, 7 if root < 43 else -5)): bass(root + m, b + s, l, .3)
for b in range(0, BARS * 4 - 4, 4):    # the tanpura breathing underneath
    for i, m in enumerate((49, 54, 54, 42)): put(pluck(m, 4.2, .6, .7), b + i, .045, (-.5, .3, .5, -.2)[i], .4)
bar = 0
# opening: flute alone over guitar
bansuri(seq([(1, 0), (1, 61), (1.5, 66), (.5, 68), (3, 69), (.5, 71), (.5, 69), (2, 68), (1, 66), (1, 64), (3, 66), (1, 0), (1, 69), (1, 71), (3, 73), (.5, 74), (.5, 73), (1.5, 71), (.5, 69), (1, 68), (.5, 66), (.5, 68), (4, 66)]), 0, .17)
for i, c in enumerate('F#m D E F#m D A C# F#m'.split()): backing(i, c, .1, .012 if i > 3 else 0, False)
groove(7, False, True); bar = 8
def verse(start, lead, full, harmony=False):
    for i, c in enumerate(MUKHDA * 2): backing(start + i, 'F#m' if i == 15 else c, .1, .02 if full else .014); groove(start + i, full, i in (7, 15))
    a, b, e = seq(T1), seq(T2), seq(END)
    for k, part in enumerate((a, b, a, e)):
        bt = (start + k * 4) * 4; lead(part, bt)
        if harmony or k > 1: sitar(part, bt, .07)
        if harmony: santoor(part, bt, .03); bansuri([(x, l, m + 12) for x, l, m in part if l >= 1], bt, .035, -.4, .6)
verse(bar, lambda p, b: voice(p, b, .24), False); bar = 24
for i, c in enumerate(BRIDGE): backing(bar + i, c, .09, .028); groove(bar + i, True, i == 7)
for k in (0, 4): santoor(seq(RIFF), (bar + k) * 4, .07); voice([(x, l, m + (12 if k else 0)) for x, l, m in seq(RIFF)], (bar + k) * 4, .1, -.3, .5); sitar(seq(RIFF), (bar + k) * 4, .05)
bar = 32
for i, c in enumerate(ANTARA * 2): backing(bar + i, c, .1, .022); groove(bar + i, i > 7, i in (7, 15))
for k, (p, f) in enumerate(((A1, bansuri), (A2, bansuri), (A1, voice), (A2, voice))): f(seq(p), (bar + k * 4) * 4, .2 if f is bansuri else .23); k > 1 and bansuri([(x, l, m - 12 + 3 * 0) for x, l, m in seq(p) if l >= 1.5], (bar + k * 4) * 4, .07, -.45, .6)
verse(48, lambda p, b: voice(p, b, .25), True, True); bar = 64
for i, c in enumerate('D E F#m F#m D E C# F#m'.split()): backing(bar + i, c, .1, .02, True); groove(bar + i, i < 4, i == 7) if i < 7 else None
bansuri(seq(T1[:6] + [(1, 69), (1, 71), (1, 0)] + [(2, 73), (.5, 71), (.5, 69), (1, 68), (4, 66)]), bar * 4, .15); voice(seq([(1, 69), (1, 71), (2, 73), (1.5, 76), (.5, 74), (2, 71), (2, 68), (2, 65), (4, 66)]), (bar + 4) * 4, .16)
for i, m in enumerate((54, 61, 66, 69, 73, 78)): put(pluck(m, 4, .5), (bar + 8) * 4 + i * .16, .1, -.4 + i * .16, .5)

# ---- a hall to play it in, then level it ----
n = int(2.4 * SR); t = np.arange(n) / SR; out = np.zeros((2, N))
for c in (0, 1):
    ir = rng.normal(size=n) * np.exp(-t * 2.9) * np.minimum(1, t / .02); ir = filt(filt(ir, 'lowpass', 4200, 1), 'highpass', 220, 1); ir /= np.sqrt(np.sum(ir ** 2)); out[c] = dry[c] + .62 * fftconvolve(filt(wet[c], 'highpass', 180, 1), np.concatenate([np.zeros(int(.018 * SR)), ir]))[:N]
out = np.stack([(lambda c: c + .9 * filt(c, 'highpass', 3200, 1))(filt(c, 'highpass', 32)) for c in out]); stop = int((72 * 4 * B + 5) * SR); out = out[:, :stop]; out *= np.clip((stop - np.arange(stop)) / (3 * SR), 0, 1)
out /= np.percentile(np.abs(out), 99.9); out = np.tanh(out * .95) * .85
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'music', 'song.mp3'); dest = sys.argv[1] if len(sys.argv) > 1 else here
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', '-b:a', '128k', dest], input=out.T.astype(np.float32).tobytes(), check=True)
print({k: round(10 * np.log10(v / stop), 1) for k, v in LEVEL.items()}); print('seconds', out.shape[1] / SR)
