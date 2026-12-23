"""Sound effects, laid out one after another in two files: sfx (mono) and crowd (stereo). Sampled instruments, recorded noises (CC0, listed in
assets/audio/SOURCES.md) and a little synthesis. Loudness is measured the way tools/audio-check.mjs does it: loudest 200 ms, without what a TV cannot play."""
import random, numpy as np, zlib
import engine as E
from engine import SR, eq, db, inst, conv, room, sat, midi
FSD = E.os.environ.get('FSD', '/tmp/mus/fsd/')
N = lambda s: s if isinstance(s, (int, float)) else midi(s)
t_ = lambda d: np.arange(int(SR * d)) / SR
st = lambda x: np.repeat(np.asarray(x, 'float32')[:, None], 2, 1) if np.ndim(x) == 1 else np.asarray(x, 'float32')
def P(i, m, d=.3, v=.7, r=random.Random(5)): return inst(i).note(N(m), d, v, r) * 8
def H(i, v=.7, tune=0, dur=0, r=random.Random(6)): return inst(i).note(tune, dur, v, r) * 6
def clip(k, a=0, b=None, rate=1., spec=None, up=.004, down=.05):
  x = E.load0(f'{FSD}{k}.wav'); x = x[int(a * SR):int(b * SR) if b else None]; x = x - x.mean(0)
  if rate != 1: q = np.arange(int(len(x) / rate) - 2) * rate; x = np.stack([np.interp(q, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
  x = eq(x, spec) if spec else x; return fade(norm(x), up, down)
def fade(x, up=.004, down=.05): x = np.array(x, 'float32'); a, b = max(2, int(up * SR)), max(2, min(len(x), int(down * SR))); x[:a] *= np.linspace(0, 1, min(a, len(x)))[:, None]; x[-b:] *= (np.linspace(1, 0, b) ** 1.5)[:, None]; return x
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def mix(*ls):
  """(sound, seconds, gain dB[, pan]) …"""
  n = max(int(l[1] * SR) + len(l[0]) for l in ls); y = np.zeros((n, 2), 'float32')
  for l in ls: x = st(l[0]); p = l[3] if len(l) > 3 else 0; a = (p + 1) * np.pi / 4; i = int(l[1] * SR); y[i:i + len(x)] += x * db(l[2]) * np.array([np.cos(a), np.sin(a)]) * 1.414
  return y
def wet(x, kind='studio', g=-14, tail=.6): x = np.concatenate([st(x), np.zeros((int(SR * tail), 2), 'float32')]); return fade(x + conv(eq(x, 'hp200'), room(kind), False) * db(g) * 1.6, .001, .2)
def tone(f, d, a=.005, k=5., w=(1,), glide=None):
  t = t_(d); fr = f * np.ones_like(t) if glide is None else np.interp(t / d, np.linspace(0, 1, len(glide)), glide) * f; ph = 2 * np.pi * np.cumsum(fr) / SR
  return st(sum(v * np.sin(ph * (i + 1)) for i, v in enumerate(w)) * np.minimum(1, t / a) * np.exp(-k * t / d))
def noise(d, spec, env, seed=1): t = t_(d); x = eq(st(np.random.default_rng(seed).standard_normal(len(t)) * .3), spec); return x * np.interp(t / d, [e[0] for e in env], [e[1] for e in env])[:, None]
def sweepnoise(d, f0, f1, f2, q=1.6, seed=2, at=.45):
  """Air: a band of noise whose centre moves."""
  n = int(SR * d); x = np.random.default_rng(seed).standard_normal(n); y = np.zeros(n); a = b = 0.; f = np.interp(np.arange(n) / n, [0, at, 1], [f0, f1, f2])
  return st(_svf(x, f.astype('float64'), q) * np.interp(np.arange(n) / n, [0, at, 1], [0, 1, 0]) ** 1.6)
@E.njit(cache=True)
def _svf(x, f, q):
  y = np.zeros(len(x)); lo = 0.; bd = 0.
  for i in range(len(x)): g = 2 * np.sin(np.pi * min(f[i], 7000.) / 44100); lo += g * bd; hi = x[i] - lo - bd / q; bd += g * hi; y[i] = bd
  return y
def voice(syll, base, size=1., seed=0, breath=.12):
  """A small ape: a rough glottis through three moving formants. syll: [(start, seconds, pitch from, pitch to, vowel from, vowel to, level)]"""
  V = {'u': (380, 900, 2500), 'o': (520, 1000, 2600), 'a': (900, 1500, 2900), 'i': (420, 2500, 3300), 'e': (650, 1950, 2900)}; rng = np.random.default_rng(seed); n = int(SR * (max(s[0] + s[1] for s in syll) + .06)); y = np.zeros(n)
  for s0, d, p0, p1, v0, v1, lv in syll:
    m = int(SR * d); u = np.linspace(0, 1, m); f = base * (p0 + (p1 - p0) * u ** .7) * (1 + .012 * np.cumsum(rng.standard_normal(m)) / 60 + .015 * np.sin(2 * np.pi * 27 * u * d)); ph = np.cumsum(f) / SR % 1
    g = (np.where(ph < .6, np.sin(np.pi * ph / .6) ** 2, 0) - .3) + breath * rng.standard_normal(m); g = np.diff(g, prepend=0) * 3 + g * .25; z = np.zeros(m)
    for i, bw, a in ((0, 6, 1), (1, 9, .55), (2, 10, .22)): z += _svf(g, (V[v0][i] + (V[v1][i] - V[v0][i]) * u) * size, float(bw)) * a
    env = np.minimum(1, u * d / .018) * np.minimum(1, (1 - u) * d / .05); i0 = int(s0 * SR); y[i0:i0 + m] += z * env * lv
  return norm(st(y))
def crowdmix(x, y=None, lag=.0137):
  """Mono recordings made wide: two takes, or one take and its own delayed twin."""
  a = st(x).mean(1); b = st(y).mean(1) if y is not None else np.roll(a, int(lag * SR)); n = min(len(a), len(b)) if y is not None else len(a); a, b = a[:n], b[:n]; return np.stack([a + .35 * b, b + .35 * a], 1).astype('float32')

S = {}   # name: (loudness target, seconds the music steps back, [variants])
def sfx(name, target, duck=0, file='sfx', **k):
  def d(f): S[name] = dict(target=target, duck=duck, file=file, make=f, **k); return f
  return d

# ---- studio: answers, clock, points ----
@sfx('join', -21)
def _(): return [wet(mix((P('vibeshard', 'C5', .2, .6), 0, 0), (P('vibeshard', 'G5', .5, .7), .09, 0), (H('woodh', .5), 0, -8)), g=-12)]
@sfx('lock', -23)
def _(): return [wet(mix((H('woodl', .7), 0, -2), (P('marimba', 'F4', .3, .7), .005, 0), (P('vibeshard', 'F5', .25, .5), .012, -7), (tone(120, .1, k=4), 0, -8)), g=-16, tail=.25)]
@sfx('lockin', -18, .5)
def _(): return [wet(mix((H('giant', .6), 0, 0), (H('anvil', .3) if 0 else P('vibeshard', 'D4', 1, .8), .01, -4), (P('pianoped', 'D2', 1.2, .9), 0, 0), (P('pianoped', 'A3', 1.2, .6), .01, -5), (sweepnoise(.22, 3000, 900, 200), 0, -14)), 'hall', -10, .9)]
BUZZ = [lambda: mix((P('tpt', 'C5', .3, .95), 0, -1), (P('tpt', 'A4', .3, .9), 0, -3), (P('tbn', 'F3', .32, .95), 0, 0)),
        lambda: mix((P('vibeshard', 'A5', .3, .9), 0, 0), (P('vibeshard', 'E5', .5, .9), .13, 0), (P('glock', 'A6', .3, .5), 0, -12), (P('glock', 'E6', .3, .5), .13, -12)),
        lambda: mix((P('sax', 'D4', .13, .95), 0, 0), (P('sax', 'D4', .28, .95), .17, 0), (P('sax', 'A3', .13, .9), 0, -3), (P('sax', 'A3', .28, .9), .17, -3)),
        lambda: mix(*[(P('xylo', n, .2, .9), i * .07, 0) for i, n in enumerate(('G5', 'B5', 'D6', 'G6'))], (P('marimba', 'G4', .3, .8), .21, -2)),
        lambda: mix((P('ep', 'E3', .4, 1), 0, 0), (P('ep', 'B3', .4, 1), 0, -2), (P('ep', 'G#4', .35, 1), .1, 0), (P('bass', 'E2', .4, .9), 0, -3))]
for i, f in enumerate(BUZZ): S[f'buzz{i}'] = dict(target=-17, duck=.5, file='sfx', make=lambda f=f: [wet(mix((f(), 0, 0), (tone(90, .16, k=4), 0, -8)), g=-13, tail=.3)])
@sfx('reveal', -18, .7)
def _(): return [wet(mix((H('timp', .7) if 0 else P('timp', 'F3', 1, .8), 0, -2), *[(P('horn', n, .5, .8), 0, -5) for n in ('F3', 'C4', 'A4')], *[(P('tptstac', n, .3, .8), 0, -6) for n in ('A4', 'C5', 'F5')], (H('susp', .5, dur=1), 0, -14), (P('vibeshard', 'F5', 1, .6), .01, -5)), 'hall', -10, .8)]
@sfx('right', -18, .6)
def _(): return [wet(mix(*[(P('vibeshard', n, .9, .7), i * .075, 0) for i, n in enumerate(('F5', 'A5', 'C6'))], *[(P('ep', n, .7, .7), .15, -5) for n in ('F4', 'A4', 'C5')], (P('glock', 'F6', .8, .6), .225, -9), (P('harp', 'F4', .8, .7), .15, -4)), g=-11, tail=.5)]
@sfx('wrong', -19, .6)
def _(): return [wet(mix(*[(P('bsnstac', n, .15, .8), 0, 0) for n in ('Bb2', 'E3')], *[(P('tbn', n, .42, .55), .17, -1) for n in ('A2', 'Eb3')], (P('pianoped', 'A1', .6, .8), .17, 0), (P('pianoped', 'Bb1', .6, .7), .17, -3)), g=-13, tail=.4)]
@sfx('tick', -27)
def _(): return [H('claves', .4, dur=.05), H('claves', .45, dur=.05)]
@sfx('tock', -27)
def _(): return [H('woodl', .5, dur=.06)]
@sfx('clock', -22, 0)
def _():
  """The last five seconds, second by second, onto a downbeat that never comes: the round supplies it (timeup)."""
  l = []
  for i in range(5): l += [(H('woodh', .7, dur=.06), i, -2), (H('woodl', .55, dur=.06), i + .5, -5), (H('framem', .5 + .1 * i), i, -3 + i * .6), (H('framem', .4 + .1 * i), i + .16, -8 + i * .6)]
  for i in range(4): l.append((H('woodh', .5, dur=.05), 4 + i * .25 + .125, -8))
  l += [(P('vlntrem', n, 4.9, .5) * np.linspace(.15, 1, len(P('vlntrem', n, 4.9, .5)))[:, None], 0, -8) for n in ('A5', 'Bb5')]; x = mix(*l)[:int(SR * 5)]; return [fade(x, .004, .06)]
@sfx('timeup', -18, .9)
def _(): return [wet(mix(*[(P('horn', n, .7, .95), 0, -1) for n in ('D3', 'A3', 'D4')], *[(P('tbn', n, .7, .9), 0, -3) for n in ('D3', 'G#3')], (P('timp', 'D3', 1, .9), 0, 0), (H('gong', .5, dur=1.2), 0, -12)), 'hall', -10, .8)]
@sfx('points', -23)
def _(): return [mix((P('vibeshard', 'F5', .12, .6), 0, 0), (P('marimba', 'F5', .1, .6), 0, -3))[:int(SR * .4)]]
@sfx('steal', -20)
def _(): return [wet(mix((sweepnoise(.3, 500, 3200, 900, seed=4), 0, -8), (P('vlapizz', 'C5', .1, .8), .18, 0), (P('vlapizz', 'F#4', .2, .9), .28, 0), (P('bsnstac', 'F#3', .15, .7), .28, -4)), g=-12, tail=.3)]
@sfx('drumroll', -19, 1.6, long=1)
def _():
  r = E.load0(E.KIT + E.K + 'snaremic/snare/snaremic_snare_roll_vl3.wav'); print('roll', len(r) / SR); r = r[int(.2 * SR):]; f = int(.25 * SR); base = r[:int(min(len(r), SR * 2.2))].copy(); L = [base]
  while sum(map(len, L)) < SR * 4.2: L.append(base)
  y = np.zeros((int(SR * 4.0), 2), 'float32'); p = 0
  for b in L:
    if p >= len(y): break
    z = b.copy(); z[:f] *= np.linspace(0, 1, f)[:, None] ** .5 if p else 1; z[-f:] *= np.linspace(1, 0, f)[:, None] ** .5; k = min(len(z), len(y) - p); y[p:p + k] += z[:k]; p += len(b) - f
  y = norm(eq(y, 'hp120 hi6000:2')) * np.interp(np.arange(len(y)) / SR, [0, 1.5, 4], [.18, .35, 1])[:, None]; return [fade(y, .05, .02)]
@sfx('rollhit', -18, .8)
def _(): return [wet(mix((H('kick', .9), 0, 0), (H('snare', .9), 0, 0), (H('crash', .8, dur=1.2), 0, -8), (P('timp', 'D3', .8, .8), 0, -5)), 'hall', -13, .6)]
@sfx('cymbal', -21)
def _(): return [fade(H('susp', .7, dur=1.6), .001, .3)]
@sfx('gong', -19, 1)
def _(): return [wet(mix((H('gong', .8, dur=2), 0, 0), (P('timp', 'D3', 1, .7), 0, -6)), 'hall', -12, .5)]
@sfx('winner', -17, 2.4, long=1)
def _():
  l = []
  for at, d, ns in ((0, .1, 'C'), (.13, .1, 'C'), (.26, .1, 'C'), (.39, .34, 'F'), (.78, .17, 'Bb'), (1.04, .17, 'G'), (1.3, 1.2, 'F')):
    ch = {'C': ('C4', 'E4', 'G4', 'C5'), 'F': ('F3', 'A4', 'C5', 'F5'), 'Bb': ('Bb3', 'F4', 'D5', 'F5'), 'G': ('C4', 'G4', 'E5', 'G5')}[ns]; ch = ch if at < 1.3 else ('F3', 'C4', 'A4', 'C5', 'F5', 'A5')
    for i, n in enumerate(ch): l.append((P('tptstac' if d < .2 else 'tpt', n, d, .9) if N(n) > 59 else P('tbnstac' if d < .2 else 'tbn', n, d, .9), at, -4, .3 - .15 * i))
    l.append((H('snare', .7), at, -8))
  l += [(H('crash', .8, dur=1.6), 1.3, -10), (P('timp', 'F3', 1.2, .9), 1.3, -3), (H('kick', .8), 1.3, -2), (H('marktree', .6), 1.35, -16)]; return [wet(mix(*l), 'hall', -11, .7)]
@sfx('wheelstop', -18, .7)
def _(): return [wet(mix((H('ratchet', .5, dur=.15), 0, -14), (H('woodl', .8), 0, 0), (H('stick', .9), .0, 0), (P('timp', 'F3', .8, .7), .16, -3), *[(P('vibeshard', n, 1, .7), .16, -3) for n in ('F4', 'A4', 'C5', 'F5')], (H('susp', .4, dur=.9), .16, -14)), 'hall', -12, .5)]
@sfx('peg', -24)
def _(): return [mix((H('stick', .6, dur=.05), 0, 0), (H('woodh', .4, dur=.05), 0, -6))[:int(SR * .12)], mix((H('stick', .5, dur=.05), 0, 0), (H('woodh', .5, dur=.05), 0, -6))[:int(SR * .12)]]
@sfx('wheelspin', -22)
def _(): return [mix((sweepnoise(.9, 250, 1300, 400, 1.3, seed=41, at=.3), 0, -3), (H('ratchet', .5, dur=.4), .02, -16), (H('framem', .5), .03, -8))]
@sfx('gate', -20, .4)
def _(): return [wet(mix((H('giant', .5, -2), 0, -2), (H('gong', .4, -5, 1.4), .02, -13), (sweepnoise(1.2, 90, 420, 160, 1.2, seed=43, at=.5), .05, -3), (clip(215472, 6.75, 7.4, rate=.7, spec='lp2500'), .0, -13)), 'hall', -11, .4)]
@sfx('passage', -23)
def _(): return [mix((sweepnoise(2.6, 200, 1100, 260, 1.2, seed=44, at=.35), 0, -3), (sweepnoise(1.6, 900, 3200, 700, 1.3, seed=45, at=.4), .15, -15), *[(clip(13849, .1 + i * .22, .4 + i * .22, spec='hp700'), .15 + i * .19, -15 - i, (-1) ** i * .5) for i in range(8)])]
@sfx('roundin', -21)
def _(): return [wet(mix((sweepnoise(.35, 300, 1500, 700, seed=46, at=.8), 0, -10), (P('vibeshard', 'D5', .8, .6), .28, 0), (P('vibeshard', 'A5', .8, .6), .28, -2), (P('pianoped', 'D3', .8, .6), .28, -4), (H('framem', .5), .28, -5)), 'hall', -12, .5)]
@sfx('heart', -23)
def _(): return [wet(mix((H('framem', .7), 0, 0), (H('framem', .5), .2, -4), (tone(62, .2, k=4, w=(1, .5, .25)), 0, 0)), g=-20, tail=.1)]
# ---- interface ----
@sfx('tap', -29)
def _(): return [fade(P('marimba', 'C5', .06, .4)[:int(SR * .12)], .001, .06)]
@sfx('select', -26)
def _(): return [wet(mix((P('marimba', 'F5', .1, .5), 0, 0), (P('vibeshard', 'C6', .2, .4), .06, -3)), g=-14, tail=.2)]
@sfx('back', -27)
def _(): return [wet(mix((P('marimba', 'C5', .1, .5), 0, 0), (P('marimba', 'F4', .15, .5), .07, 0)), g=-14, tail=.15)]
@sfx('pop', -25)
def _(): return [fade(mix((P('marimba', 'A4', .08, .7), 0, 0), (H('bongoh', .4, 4, .08), 0, -4))[:int(SR * .16)], .001, .06)]
# ---- air and bodies ----
@sfx('swoosh', -24)
def _(): return [mix((sweepnoise(.42, 350, 2300, 500, seed=i), 0, -4), (clip(k, rate=.55, spec='hp200 lp5000'), .0, -12)) for i, k in ((3, 60013), (5, 60023), (8, 60007))]
@sfx('whoosh', -22)
def _(): return [mix((sweepnoise(.75, 160, 1500, 220, 1.2, seed=11, at=.55), 0, -2), (clip(60017, rate=.4, spec='hp120 lp3500'), 0, -12))]
@sfx('rise', -23)
def _(): return [wet(mix((sweepnoise(1.1, 200, 900, 3600, 1.4, seed=12, at=.9), 0, -9), (H('swell', .6)[-int(SR * 1.2):], 0, -14), *[(P('harp', n, .5, .6), .1 + i * .1, -3) for i, n in enumerate(('D4', 'F4', 'A4', 'C5', 'D5', 'F5', 'A5', 'C6'))]), g=-12, tail=.3)]
@sfx('boing', -23)
def _():
  o = []
  for k, a, b in ((1, .75, 1.35), (2, .8, 1.45), (3, .7, 1.25)):
    up = tone(150, .17, .006, 2.2, (1, .35, .12), glide=(a, b * .92, b)); o.append(mix((up, 0, -3), (P('upright', 'A2' if k < 3 else 'G2', .1, .6), 0, -3), (sweepnoise(.2, 300, 1300, 500, seed=20 + k), .02, -14), (clip(13849, .2 + k * .3, .35 + k * .3, spec='hp300'), 0, -18)))
  return [fade(x, .002, .06) for x in o]
@sfx('step', -28)
def _(): return [fade(mix((clip(106115, a, a + .24, spec='hp90 lp7000'), 0, -3), (H('frame', .25, dur=.08), 0, -9))[:int(SR * .22)], .004, .08) for a in (.42, 1.05, 1.62, 2.02)] + [fade(clip(274679, .02, .26, spec='hp100'), .004, .08)]
@sfx('stepstone', -28)
def _(): return [fade(mix((H('woodl', .3, -9, .05), 0, -6), (H('cajonl', .3, 3, .06), 0, 0)), .001, .05)[:int(SR * .15)], fade(mix((H('woodl', .3, -7, .05), 0, -6), (H('cajonl', .35, 5, .06), 0, 0)), .001, .05)[:int(SR * .15)]]
@sfx('hit', -24)
def _():
  """Shoulder into fur: no edge on it, four takes, short."""
  o = []
  for i, (k, tn) in enumerate(((187136, 0), (332661, 3), (187136, 2), (332668, 4))): o.append(fade(mix((eq(H('djmute', .5, -4 + tn, .1), 'lp1800'), 0, 0), (clip(k, .36 if k == 187136 else 0, .6 if k == 187136 else .3, rate=1.1 + i * .06, spec='lp1500 hp70'), 0, -7), (tone(105 + 6 * i, .11, .003, 5, (1, .5, .25)), 0, -6), (P('marimba', 'A3', .05, .5), 0, -9), (clip(13849, .15 + .3 * i, .3 + .3 * i, spec='hp500 lp5000'), 0, -19)), .003, .08)[:int(SR * .28)])
  return o
@sfx('thump', -19, .3)
def _(): return [wet(mix((H('giant', .7, 1, .3), 0, 0), (clip(332667, .13, rate=.9, spec='lp2500'), 0, -7), (clip(106130, .2, .7, spec='hp400'), .02, -18)), 'forest', -16, .2), wet(mix((H('giant', .6, 3, .3), 0, 0), (clip(332668, rate=.85, spec='lp2500'), 0, -7)), 'forest', -16, .2)]
@sfx('splat', -21)
def _(): return [fade(mix((clip(360942, rate=r, spec='hp120 lp9000 peak1200:2'), 0, -3), (H('djmute', .4, 2, .08), 0, -7), (clip(148972, .15, .5, rate=r2, spec='hp300'), .02, -13)), .002, .12)[:int(SR * .5)] for r, r2 in ((1., .8), (1.18, .9), (.88, .7))]
@sfx('crash', -19, .4)
def _():
  R = random.Random(3); wood = [(H(R.choice(('woodl', 'woodh', 'logl', 'cajonh')), R.uniform(.4, .9), R.uniform(-9, 2), .1), .04 + i * R.uniform(.03, .06), -4 - i * 1.2, R.uniform(-.6, .6)) for i in range(9)]
  return [wet(mix((H('giants', .8), 0, -1), (clip(82802, .8, 1.4, spec='hp150'), 0, -4), (clip(215472, 6.75, 7.4, rate=1.1, spec='hp90'), .0, -4), *wood), 'forest', -14, .3), wet(mix((H('giants', .7, 2), 0, -1), (clip(319231, .55, 1), 0, -5), *wood[::-1][:5], *wood[:3]), 'forest', -14, .3)]
@sfx('clang', -21)
def _(): return [wet(mix((H('cowbell', .8, -5, .5), 0, 0), (H('agogol', .8, -7), 0, -4)), g=-13, tail=.3)]
@sfx('bank', -21)
def _(): return [wet(mix((H('cajonl', .5, 2, .12), 0, -1), (H('logh', .6, 0, .2), .0, -3), (clip(106130, .2, .55, rate=1.2, spec='hp600'), .01, -16), (P('marimba', a, .25, .7), .05, -1), (P('marimba', b, .4, .8), .13, 0), (P('kalimba', b, .5, .6), .13, -7)), 'forest', -15, .25) for a, b in (('C5', 'F5'), ('D5', 'G5'))]
@sfx('pickup', -25)
def _(): return [fade(mix((P('marimba', 'C5', .12, .6), 0, 0), (P('mbira', 'C5', .2, .6), .004, -5), (H('woodh', .3, dur=.04), 0, -12)), .001, .1)[:int(SR * .35)]]
@sfx('drop', -23)
def _(): return [fade(mix((H('logl', .5, 0, .15), 0, 0), (H('cajonl', .5, 0, .1), .0, -2), (H('logh', .35, -2, .12), .11, -5), (H('logh', .25, 0, .1), .19, -10)), .001, .1)]
@sfx('slip', -22)
def _(): return [fade(mix((clip(71224, 3.5, 3.95, rate=.62, spec='hp250 lp4200'), 0, -8), (sweepnoise(.42, 1500, 700, 260, 1.5, seed=31, at=.2), 0, -5), (clip(148972, .15, .5, rate=.8, spec='hp200'), 0, -8), (H('djmute', .5, -3, .1), .4, -2), (clip(187136, .36, .6, spec='lp1500'), .4, -8)), .004, .1)]
@sfx('twig', -23)
def _(): return [fade(clip(319231, .56, .85, spec='hp180'), .001, .1), fade(clip(319230, .55, .85, spec='hp180'), .001, .1), fade(clip(322415, .1, .42, spec='hp180'), .001, .12)]
@sfx('splash', -21)
def _(): return [fade(clip(9508, 0, 1.4, spec='hp80'), .003, .4), fade(clip(143257, 0, 1.0, rate=.8, spec='hp80'), .003, .4)]
@sfx('bubble', -24)
def _(): return [fade(clip(139769, a, a + .7, rate=.8, spec='hp100'), .05, .25) for a in (.4, 3.2)]
@sfx('sizzle', -25)
def _(): return [fade(clip(94227, 1.6, 2.9, spec='hp900'), .06, .5)]
@sfx('burp', -20, .5)
def _(): return [fade(clip(108926, rate=.72, spec='hp60 lp4000'), .004, .1)]
@sfx('snore', -23)
def _(): return [fade(np.concatenate([clip(26769, 1.0, 2.4, rate=.72, spec='hp110 lp2500 peak600:7', up=.5, down=.5), np.zeros((int(.35 * SR), 2), 'float32'), noise(.9, 'hp250 lp1300', [(0, 0), (.3, .55), (1, 0)], 9)]), .05, .3)]
@sfx('growl', -21, .8)
def _(): return [fade(mix((sat(clip(863, .1, 2.0, rate=.64, spec='hp90 lp2600 peak700:6', up=.35, down=.9), 3), 0, -2), (clip(26769, 1.2, 2.8, rate=.6, spec='hp60 lp1400', up=.3, down=.8), 0, -5)), .2, .7), fade(sat(clip(863, .8, 2.2, rate=.72, spec='hp90 lp2600 peak700:6', up=.25, down=.8), 3), .2, .5)]
@sfx('roar', -17, 1.2)
def _(): return [wet(mix((clip(53760, .15, 1.75, rate=.82, spec='hp90 lp6000 peak900:5', up=.05, down=.5), 0, 0), (clip(863, .2, 1.6, rate=.6, spec='hp45 lp1800', up=.05, down=.6), .02, -4)), 'forest', -14, .3)]
@sfx('burst', -18, .8)
def _(): return [mix((clip(82802, .8, 1.3, spec='hp200'), 0, -4), (clip(148972, .12, .6, rate=.7), .01, -5), (H('djmute', .8, -4), 0, -1), (fade(clip(94891, 9, 11.2, rate=1.35, spec='hp220 hi3000:4'), .08, 1.2), .04, -4), (fade(clip(372595, 20, 22, rate=1.25, spec='hp300'), .05, 1.2), .04, -10))]
@sfx('stung', -21)
def _(): return [fade(mix((clip(398486, .06, .62, rate=1.5, spec='hp250 hi3000:5'), 0, -3), (P('vlapizz', 'A5', .06, .8), .3, -4), (voice([(0, .13, 1.5, 1.15, 'i', 'a', 1)], 420, 1.1, 4), .31, -5)), .003, .06), fade(mix((clip(398487, .08, .5, rate=1.7, spec='hp250 hi3000:5'), 0, -3), (P('vlapizz', 'B5', .06, .8), .2, -4), (voice([(0, .12, 1.6, 1.1, 'i', 'a', 1)], 440, 1.1, 5), .21, -5)), .003, .06)]
@sfx('whistle', -22)
def _(): return [fade(E.load0(E.KIT + E.K + 'perc/mid/whistle/Main_BallWhistle_Short-001.wav')[:int(SR * .6)], .002, .05)]
@sfx('honk', -21)
def _(): return [wet(mix((P('tuba', 'Bb2', .2, .9), 0, 0), (P('bsnstac', 'Bb2', .2, .9), 0, -3)), g=-15, tail=.15)]
@sfx('quack', -22)
def _(): return [wet(mix((P('bsnstac', 'E4', .08, .9), 0, 0), (P('bsnstac', 'C4', .1, .9), .13, 0)), g=-16, tail=.1)]
@sfx('squeak', -25)
def _(): return [voice([(0, .09, 1.25, 1.7, 'u', 'i', 1)], 470, 1.15, 7), voice([(0, .08, 1.5, 1.2, 'i', 'u', 1)], 470, 1.15, 8)]
@sfx('slideup', -23)
def _(): return [wet(mix(*[(P('harp', 60 + n, .3, .6), i * .05, 0) for i, n in enumerate((0, 2, 5, 7, 9, 12, 14, 17, 19, 21, 24))]), g=-12, tail=.3)]
@sfx('slidedown', -23)
def _(): return [wet(mix(*[(P('harp', 60 + n, .3, .6), i * .055, 0) for i, n in enumerate((24, 20, 17, 14, 12, 8, 5, 2, 0))], (P('tbnfall', 'F3', .7, .6), .1, -4)), g=-12, tail=.3)]
# Five apes. pitch, throat size, breath, tempo, the vowels each likes, and what a chatter sounds like: (start, seconds, from, to)
APES = [(205, .84, .22, 1.25, 'ou', [(0, .13, 1, 1.1), (.18, .2, 1.15, .92)]), (275, .93, .10, 1.0, 'ua', [(0, .09, 1.25, 1.1), (.13, .09, 1.25, 1.1), (.27, .14, 1.05, 1.3)]), (345, 1.02, .30, .95, 'ae', [(0, .2, .95, 1.3), (.24, .08, 1.2, 1.1)]),
        (440, 1.1, .08, .78, 'ei', [(0, .07, 1.1, 1.2), (.1, .07, 1.1, 1.2), (.2, .07, 1.2, 1.3), (.3, .1, 1.35, 1.05)]), (550, 1.2, .16, 1.05, 'oi', [(0, .14, 1.3, .95), (.19, .12, 1.0, 1.35)])]
def ape(i, mood, take):
  b, z, br, sp, v, chat = APES[i]; k = 1 + .05 * take; u, w = v
  y = dict(chatter=[(a, d, p0 * k, p1 * (1.06 if take else 1), u, w, .8 + .2 * (j % 2)) for j, (a, d, p0, p1) in enumerate(chat[::-1] if take and i in (1, 3) else chat)], effort=[(0, .12 + .03 * take, .82 * k, 1.02, 'u', u, 1)], ouch=[(0, .05, 1.5 * k, 1.65, w, 'a', 1), (.05, .19, 1.62 * k, .92, 'a', u, 1)],
    triumph=[(0, .1, 1, 1.15, 'u', w, .8), (.13, .1, 1.18, 1.3, u, w, .9), (.26, .32 + .05 * take, 1.35 * k, 1.75, u, 'a', 1)], sulk=[(0, .2, 1.02, .92, 'o', 'u', .8), (.22, .42, .95 * k, .62, 'o', 'u', 1)])[mood]
  t = 0; out = []
  if mood == 'chatter' and take: y = sorted((sum(q[1] for q in y[:n]) + .05 * n, *q[1:]) for n, q in enumerate(y))
  return voice([(a * sp, d * sp, *r) for a, d, *r in y], b, z, 50 + i * 10 + take, br)
for i in range(5):
  for m, lv in (('chatter', -23), ('effort', -26), ('ouch', -22), ('triumph', -21), ('sulk', -24)): S[f'{m}{i}'] = dict(target=lv, duck=0, file='sfx', make=lambda i=i, m=m: [wet(eq(ape(i, m, t), 'peak3000:-2 lp7500'), 'forest', -18, .15) for t in (0, 1)])
# ---- people ----
@sfx('applause', -20, file='crowd')
def _(): return [fade(crowdmix(clip(338259, .5, 8.4), clip(361549, 0, 4.4)) if 0 else crowdmix(clip(338259, .6, 5.4, spec='hp120')), .25, 1.8)]
@sfx('applausebig', -18, file='crowd')
def _(): return [fade(crowdmix(clip(340357, .5, 7.5, spec='hp110'), clip(414985, .4, 7.4, spec='hp110')), .3, 2.6)]
@sfx('applausesmall', -23, file='crowd')
def _(): return [fade(crowdmix(clip(376006, 13.1, 15.9, spec='hp120')), .08, 1.4)]
@sfx('cheer', -19, file='crowd')
def _(): return [fade(crowdmix(clip(333404, 0, 3.0, spec='hp130'), clip(139972, .1, 3.1, spec='hp130')), .02, 1.2), fade(crowdmix(clip(333405, .1, 3.0, spec='hp130'), clip(139971, .2, 3.1, spec='hp130')), .02, 1.2)]
@sfx('laugh', -21, file='crowd')
def _(): return [fade(crowdmix(clip(262978, .1, 2.9, spec='hp130')), .03, 1.2), fade(crowdmix(clip(262983, .15, 2.8, spec='hp130')), .03, 1.0), fade(crowdmix(clip(262981, 0, 2.4, spec='hp130')), .03, .9)]
@sfx('chuckle', -24, file='crowd')
def _(): return [fade(crowdmix(clip(242239, .1, 1.4, spec='hp130')), .02, .5), fade(crowdmix(clip(333403, .3, 1.9, spec='hp130')), .02, .8)]
@sfx('aww', -21, file='crowd')
def _(): return [fade(crowdmix(clip(124996, .05, 1.9, spec='hp110')), .03, .6)]
@sfx('ooh', -21, file='crowd')
def _(): return [fade(crowdmix(clip(324890, .7, 3.6, spec='hp110')), .05, .8), fade(crowdmix(clip(324890, 5.9, 8.4, spec='hp110')), .05, .8)]
@sfx('gasp', -21, file='crowd')
def _(): return [fade(crowdmix(clip(207779, .1, 1.2, spec='hp130')), .02, .3)]
@sfx('murmur', -28, file='crowd')
def _(): return [fade(crowdmix(clip(338254, .5, 4.7, spec='hp120')), .5, 1.2)]
# ---- loops: [seconds of loop] ----
@sfx('buzzloop', -25, loop=1)
def _():
  x = mix((clip(372595, 4, 8.5, spec='hp150'), 0, 0), (clip(421726, .5, 5, rate=1.05, spec='hp150'), 0, -4), (clip(94920, 5, 9.4, rate=1.2, spec='hp150'), 0, -9))[:int(SR * 4)]; f = int(SR * .5); y = x[:len(x) - f].copy(); r = np.linspace(0, 1, f)[:, None]; y[:f] = x[:f] * np.sqrt(r) + x[len(x) - f:] * np.sqrt(1 - r); return [y]

def top(x):
  m = x.mean(1); y = E.sosfilt(np.array([E._biq('hi', 1500, 4), E._biq('hp', 150)]), m); w = SR // 20; n = max(1, len(y) // w); p = (np.resize(y, n * w).reshape(n, w) ** 2).mean(1); return 10 * np.log10(max(p[i:i + 4].mean() for i in range(max(1, n - 3))) + 1e-12)

# ---- places and rooms: no loops. The player strings random overlapping pieces of these together, so nothing comes round again ----
def place(spec, *ks, secs=14, off=0):
  """Two different stretches of one recording for left and right."""
  y = np.zeros((int(SR * secs), 2))
  for k, a, b, g in ks:
    x = clip(k, up=.05, down=.05).mean(1); n = len(y)
    for c, p in ((0, a), (1, b)): y[:, c] += np.resize(np.roll(x, -int(p * SR)), n) * db(g) / (np.sqrt((x ** 2).mean()) + 1e-6) * .05
  y = eq(y, spec); return fade(y + .3 * y[:, ::-1], .02, .02)
AMB = {}
AMB['murmur'] = (-38, lambda: (lambda a, b: fade(eq(np.stack([a + .4 * b, b + .4 * a], 1), 'hp140 hi4000:-3'), .02, .02))(*[np.resize(np.roll(eq(clip(338254).mean(1)[:, None], 'hp120')[:, 0], -int(s * SR)), int(16 * SR)) for s in (0, 7.3)]))
AMB['day'] = (-38, lambda: place('hp600 lp10000', ('395617', 3, 14, 0), ('207132', 1, 2.5, -8), ('403049', 0, 5, -9)))
AMB['dusk'] = (-38, lambda: place('hp200 lp9000 hi5000:-4', ('414411', 1, 10, 0), ('162438', 6, 9, -9)))
AMB['night'] = (-38, lambda: place('hp200 lp9000 hi5000:-5', ('414400', 2, 12, 0), ('162438', 6, 9, -4)))
AMB['water'] = (-38, lambda: place('hp160 lp9000 hi4000:-3', ('403049', 0, 5, 0), ('403047', 1, 4, -3)))
def wind(secs, seed):
  """Air moving through a gap: noise through a band that wanders."""
  rng = np.random.default_rng(seed); n = int(SR * secs); k = np.linspace(0, n, 9); k0 = rng.uniform(0, 1, 9); k0[-1] = k0[0]; u = np.interp(np.arange(n), k, k0); u = u * u * (3 - 2 * u); f = 180 + 520 * u
  return _svf(rng.standard_normal(n), f, 1.3) * (.25 + .75 * u)
AMB['ravine'] = (-38, lambda: (lambda a, b, w: fade(eq(np.stack([a + .4 * b, b + .4 * a], 1) / 4 + w * .12, 'hp110 lp5000'), .02, .02))(wind(14, 5), wind(14, 6), place('hp200 lp3000', ('410369', 1, 6, 0))))
