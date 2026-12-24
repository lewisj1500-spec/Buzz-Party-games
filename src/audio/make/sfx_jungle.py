"""The jungle games' own effects: one more file beside sfx.mp3, so that neither has to be rebuilt for the other.
  python sfx_jungle.py [names…]      renders to $WORK and writes assets/audio/sfx-jungle.mp3 and src/audio/jungle.js (names: only measure these, write nothing)
Every verb of the seven games has a family of its own: at least three takes, cut from different moments of a recording rather than one take repitched.
A blow is always built the same way: a contact (what touches), a body (100 to 400 Hz, with overtones a television can play), the material, and a short tail.
Recordings: assets/audio/SOURCES.md, part 'Jungle games'. Needs numpy scipy soundfile numba ffmpeg; FSD and KIT say where the samples are."""
import json, os, subprocess, sys
import numpy as np
import engine as E
import sfx as X
from engine import SR, eq, db, sat
from sfx import H, P, clip, fade, mix, norm, noise, sweepnoise, voice, wet, st, ape
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('WORK', '/tmp/mus/r/'); OUT = os.environ.get('OUT', os.path.join(HERE, '../../../assets/audio/')); TABLE = os.environ.get('TABLE', os.path.join(HERE, '../jungle.js'))
R = lambda s: np.random.default_rng(s)

def cut(k, a, n, rate=1., spec=None, up=.002, down=None): return clip(k, a, a + n * rate, rate, spec, up, n * .55 if down is None else down)
def hit(k, a, n, rate=1., spec=None, down=None, th=.22):
  """The same for a blow: starts exactly on it, wherever within 60 ms of `a` it is, so that every layer lands together."""
  x = E.load0(f'{X.FSD}{k}.wav'); i = max(0, int((a - .02) * SR)); m = np.abs(eq(x[i:i + int(.13 * SR)], 'hp90')).max(1); w = SR // 1000; e = np.array([m[j:j + w].max() for j in range(0, len(m) - w, w)]); return cut(k, max(0, i / SR + int(np.argmax(e > e.max() * th)) * .001 - .0015), n, rate, spec, .001, down)
def body(f, d=.16, drop=1.7, w=(1, .55, .3, .12), k=5., a=.002, drive=1.5):
  """The weight of a blow: a tone that falls onto its pitch in 30 ms, with overtones, so that small speakers have something to do."""
  t = np.arange(int(SR * d)) / SR; fr = f * (1 + (drop - 1) * np.exp(-t / .018)); ph = 2 * np.pi * np.cumsum(fr) / SR
  return sat(st(sum(v * np.sin(ph * (i + 1) + i * .4) for i, v in enumerate(w)) * np.minimum(1, t / a) * np.exp(-k * t / d)), drive)
def shape(x, *pts): t = np.arange(len(x)) / SR; return x * np.interp(t, [p[0] for p in pts], [p[1] for p in pts])[:, None]
def air(d, lo, hi, end, at=.45, q=1.4, seed=1, n=0): return sweepnoise(d, lo, hi, end, q, seed, at)
def breath(d, f, seed=1, up=.25):
  """Air through a throat: noise in two loose formants."""
  x = R(seed).standard_normal(int(SR * d)); y = X._svf(x, np.full(len(x), float(f)), 5.) + .5 * X._svf(x, np.full(len(x), f * 2.6), 6.); u = np.linspace(0, 1, len(x)); return norm(st(y * np.minimum(1, u / up) * (1 - u) ** 1.4))
def scatter(n, d, make, seed, g0=0, g1=-14, early=1.6):
  """n small things falling over d seconds, thinning out: [(sound, second, gain)]"""
  r = R(seed); return [(make(r, i), float(d * (r.random() ** early if early else i / n)), g0 + (g1 - g0) * i / max(1, n - 1) + r.uniform(-2, 2)) for i in range(n)]
def end(x, down=.06, up=.001): return fade(x, up, down)

S = {}   # name: loudness of the loudest 0.2 s when it is played with vol 1 (the games ask for less: docs/SOUND.md), seconds and dB the music steps back, importance 0 to 3, shortest time between two of them
def fx(name, target, duck=0, dip=0, pri=1, gap=.05, **k):
  def d(f): S[name] = dict(target=target, duck=duck, dip=dip, pri=pri, gap=gap, make=f, **k); return f
  return d

# ---- feet ----
@fx('footstone', -27, pri=0, gap=.07)
def _(): return [end(mix((hit(k, 0, .17, r, 'hp100 lp7000 peak3000:-3', th=.5), 0, 0), (body(f, .07, k=6), .002, -11), (hit(422762, .035, .1, 1.1, 'hp300'), .002, -10)), .05) for k, r, f in ((32635, .95, 190), (32638, .92, 210), (32642, 1., 200), (32643, .96, 180), (32639, 1.02, 205))]
@fx('footearth', -27, pri=0, gap=.07)
def _(): return [end(mix((hit(k, a, .2, r, 'hp90 lp5200'), 0, 0), (body(f, .08, k=6), .004, -6), (cut(379175, l, .12, 1.1, 'hp900 lp7000', .02), .01, -15)), .07) for k, a, r, f, l in ((422854, .56, .9, 120, .5), (422854, 1.15, .95, 130, 1.3), (422854, 1.71, .92, 115, 2.0), (353799, 1.32, 1.05, 125, 2.7), (353799, 3.21, 1.1, 118, 3.5))]
@fx('footwood', -26, pri=0, gap=.07)
def _(): return [end(mix((hit(k, a, .2, r, s, th=.6), 0, 0), (hit(q, 0, .12, .8, 'hp200 lp5000', th=.5), .001, -4), (H('logl', .3, t, .06), .002, -17)), .06) for k, a, r, t, s, q in ((388518, .5, .9, -4, 'hp110 lp6000', 32646), (388518, .9, .95, -3, 'hp110 lp6000', 32644), (388518, 1.88, .9, -5, 'hp110 lp6000', 32639), (119132, .41, .92, -2, 'hp110 lp6000', 32646), (106135, .54, 1., -3, 'hp130 lp6000', 32644))]
@fx('footwet', -26, pri=0, gap=.07)
def _(): return [end(mix((hit(48248, a, .22, r, 'hp250 lp7000', th=.6), 0, 0), (hit(166963, b, .1, .8, 'hp200 lp5000'), .0, -5), (body(150, .07, k=6), 0, -9)), .08) for a, r, b in ((.6, .9, .02), (1.23, .95, .22), (2.2, .9, .02), (4.67, .95, .22))]
@fx('skid', -22, pri=1, gap=.12)
def _(): return [end(mix((shape(cut(k, a, .42, r, 'hp350 lp5200 peak1500:3', .012), (0, .5), (.05, 1), (.42, .15)), 0, 0), (air(.36, f, f * .7, f * .35, .15, 2.2, 30 + i), 0, -9), (hit(353799, b, .16, 1.2, 'hp200 lp6000'), .22, -7), (body(130, .07), .25, -13)), .12) for i, (k, a, r, f, b) in enumerate(((353799, 5.12, 1.2, 1500, .33), (353799, 4.2, 1.1, 1300, 2.28), (401346, 4.45, 1.0, 1650, 1.32), (273384, 1.66, .95, 1400, 3.35)))]
@fx('leap', -22, pri=1, gap=.05)
def _(): return [end(mix((hit(k, a, .13, r, 'hp100 lp5000', th=.5), 0, 0), (body(f, .06, .8, k=6), 0, -8), (cut(w, .02, .18, 1., 'hp300 lp6000', .01), .004, -7)), .08) for k, a, r, f, w in ((422854, 1.71, 1.1, 150, 395368), (353799, .33, 1.2, 160, 60007), (422854, .56, 1.15, 145, 402657), (353799, 2.28, 1.15, 155, 60023), (422854, 1.15, 1.2, 148, 395341))]
@fx('land', -21, .12, -2, pri=1, gap=.06)
def _(): return [end(mix((hit(k, a, .36, r, 'hp60 lp6500', .2, th=.55), 0, 0), (hit(232358, q, .34, 1.2, 'hp80 lp5000', .2, th=.5), .003, -4), (body(f, .08, k=7), .002, -9), (cut(106130, .26, .3, 1.3, 'hp700 lp8000', .02), .03, -15), (hit(353799, b, .2, 1.2, 'hp400'), .05, -12)), .14) for k, a, r, f, b, q in ((422751, .06, 1., 98, .33, 2.995), (422419, .235, .95, 92, 1.32, 6.535), (412125, .09, 1.05, 105, 3.21, 4.615), (346694, .565, 1.0, 95, 2.28, 1.225))]

# ---- effort, blows, falls ----
@fx('lunge', -20.5, .1, -1.5, pri=2, gap=.04)
def _():
  """Pushing off: bare feet, cloth, a little breath. Over before the blow lands."""
  return [end(mix((hit(k, b, .14, r, 'hp110 lp5500', th=.5), 0, 0), (body(130, .06, 1.5, k=7), 0, -8), (hit(422419, .235, .12, 1.3, 'hp120 lp4000', th=.5), .003, -5), (cut(w, a, .17, .85, 'hp250 lp5500', .004), .005, -3), (breath(.13, 640 + 60 * i, 80 + i, .1), .02, -10)), .07) for i, (w, a, k, b, r) in enumerate(((395342, .05, 353799, .33, 1.1), (395341, .05, 422854, 1.15, 1.2), (395368, .02, 353799, 3.21, 1.15), (395342, .07, 422854, .56, 1.25)))]
@fx('thwack', -18.5, .28, -5, pri=3, gap=.04)
def _():
  """A shoulder into a chest: the weight, skin, the cloth of the air round it. No drum and hardly any room in it: it must not sound like the music."""
  return [end(mix((hit(232358, a, .46, r, 'hp75 lp9000', .3, th=.5), 0, 0), (hit(q, b, .2, 1., 'hp75 lp6000', th=.5), .001, -5), (body(f, .06, 2.4, k=8), 0, -12), (hit(s, 0, .1, .85, 'hp500 lp7500'), 0, -9), (cut(w, c, .3, .9, 'hp180 lp7500', .003), 0, -3)), .2) for a, r, q, b, f, s, w, c in ((.515, 1., 13857, 0, 104, 387705, 395342, .09), (1.225, 1.06, 13900, 0, 96, 387753, 395341, .03), (2.145, 1.04, 346692, .475, 110, 166963, 395342, .06), (3.735, 1., 13857, 0, 100, 387756, 395368, .02), (5.815, 1.08, 346694, .565, 106, 387705, 395342, .055))]
@fx('clash', -17.5, .32, -6, pri=3, gap=.08)
def _():
  """Head on: two bodies at nearly the same moment, bone in it."""
  return [end(wet(mix((hit(232358, a, .5, .9, 'hp70 lp8500', .3, th=.5), 0, 0), (hit(232358, b, .42, 1.02, 'hp70 lp8000', .3, th=.5), .02, 0), (body(98, .07, 2.3, k=8), 0, -10), (hit(386226, 0, .08, .75, 'hp300 lp4500'), 0, -11), (hit(387753, 0, .09, .8, 'hp500 lp7000'), .001, -8), (cut(w, .04, .3, .8, 'hp180 lp6500', .003), .004, -3)), 'forest', -27, .2), .2) for i, (a, b, w) in enumerate(((4.615, 1.225, 395342), (6.535, .515, 395341), (2.145, 5.815, 395342)))]
@fx('bonk', -22, pri=2, gap=.04)
def _():
  """Coconut: hollow, woody, no ring."""
  return [end(mix((H('logh', .7, t, .09), 0, 0), (body(f, .1, 1.25, (1, .3, .35, .1), 7, .001, .6), 0, -2), (H('woodl', .5, t - 3, .05), 0, -9), (hit(386226, 0, .1, 1.1, 'hp150 lp5000'), 0, -9), (body(140, .1), .002, -8)), .06) for t, f in ((-2, 430), (0, 470), (-4, 405), (1, 450))]
@fx('trip', -22.5, .15, -2, pri=2, gap=.06)
def _():
  """The foot catches, two stumbling steps, then the whole monkey."""
  return [end(mix((hit(386226, 0, .09, .8, 'hp200 lp4500'), 0, -6), (hit(353799, a, .16, 1.2, 'hp200 lp6000'), .01, -4), (hit(422854, b, .12, 1.1, 'hp80 lp5000'), .1, -7), (hit(k, c, .4, r, 'hp60 lp6500', .25, th=.5), .19, -1), (hit(232358, q, .42, 1.1, 'hp70 lp7000', .28, th=.5), .19, -1), (body(f, .08, k=7), .19, -11), (cut(379175, 2.0 + i * .7, .35, 1., 'hp900 lp8000', .03), .2, -13)), .16) for i, (a, b, k, c, r, f, q) in enumerate(((.33, .56, 346694, .47, 1.05, 100, 8.365), (1.32, 1.15, 346692, .47, .95, 94, 5.815), (3.21, 1.71, 235929, .52, 1.1, 104, 3.735), (2.28, .56, 133282, .22, 1., 98, 6.535)))]
@fx('squash', -18, .5, -6, pri=3, gap=.15)
def _():
  """Something much too big rolls over somebody: weight first, gravel under it, then what is left of the air."""
  return [end(wet(mix((hit(k, a, .5, r, 'hp55 lp6000', .3, th=.5), 0, 0), (hit(232358, b, .5, .8, 'hp60 lp7000', .3, th=.5), .008, 0), (body(80, .1, 2., k=7), 0, -7), (H('giant', .5, 0, .3), 0, -14), (hit(422747, .1 + .02 * i, .3, .8, 'hp200 lp7000'), .02, -6), (breath(.34, 430 - 40 * i, 95 + i, .1), .14, -12), (hit(88511, 3.33, .2, .7, 'hp200 lp4000'), .07, -13)), 'forest', -25, .2), .25) for i, (k, a, r, b) in enumerate(((146977, .135, .85, 7.385), (13900, 0, .7, 8.365), (332661, .02, .85, 1.225)))]
@fx('jab', -21, .1, -2, pri=2, gap=.08)
def _():
  """A sting: one hornet dives, higher as it comes, and the hot point."""
  o = []
  for i, (a, r) in enumerate(((2.0, 1.4), (.05, 1.5), (1.5, 1.45))):
    x = clip(94920, a, a + .7, 1., 'hp180 hi2500:3 lp5200', .005, .02).mean(1); m = int(SR * .24); q = np.cumsum(r * np.linspace(.9, 1.2, m)); y = np.interp(np.minimum(q, len(x) - 1), np.arange(len(x)), x)
    o.append(end(mix((shape(eq(st(y), 'hp220'), (0, .15), (.19, 1), (.235, .9), (.24, 0)), 0, 0), (hit(166963, .02, .07, 1.3, 'hp900 lp5000'), .236, -7), (hit(387705, 0, .06, 1.1, 'hp600 lp5000'), .236, -7), (body(230, .07, 1.5), .236, -10)), .05))
  return o

# ---- water ----
def drops(n, d, seed, g0=-8, g1=-22): return scatter(n, d, lambda r, i: hit(50623, (.09, 1.75, 4.29, 5.4, 7.21, 8.68)[int(r.integers(6))], .12, r.uniform(1.1, 1.9), 'hp500 lp9000'), seed, g0, g1, 1.2)
@fx('splish', -25, pri=1, gap=.06)
def _(): return [end(mix((hit(50623, a, .42, r, 'hp120 lp9000', th=.6), 0, 0), (hit(404829, .04, .3, 1.2, 'hp200 lp8000', th=.5), 0, -4), (body(230, .08, .6), .004, -6)), .14) for a, r in ((.165, .72), (4.29, .78), (7.21, .7), (10.045, .8))]
@fx('plunge', -18.5, .35, -5, pri=3, gap=.1)
def _():
  """A whole monkey: the slap of the surface, the hole in the water closing, then rain."""
  return [end(wet(mix((hit(k, a, .5, r, 'hp70 lp9000'), 0, 0), (body(82, .26, 1.7), .004, -4), (shape(cut(417752, w, 1.05, 1., 'hp200 lp7000', .05), (0, .5), (.12, 1), (.5, .4), (1.05, 0)), .03, -5), (hit(174788, .295, .5, .7, 'hp80 lp3000'), .1, -8), (cut(139769, .5 + i, .5, .7, 'hp150 lp2500', .08), .28, -13), *[(x, t + .35, g) for x, t, g in drops(9, .8, 100 + i)]), 'forest', -25, .2), .4) for i, (k, a, r, w) in enumerate(((143257, .15, .75, .5), (404829, .04, .7, .9), (398039, .18, .72, 1.3)))]

# ---- things that fly and land ----
@fx('toss', -20.5, pri=1, gap=.05)
def _(): return [end(mix((cut(w, a, .24, r, 'hp300 lp8000', .015), 0, 0), (air(.26, 500, 2300 + 250 * i, 1100, .5, 1.6, 110 + i), 0, -6), (hit(395375, h, .05, 1.1, 'hp300'), .0, -13)), .08) for i, (w, a, r, h) in enumerate(((402657, .07, .95, .25), (395368, .03, .8, 1.01), (60023, .03, .85, 1.77), (389458, .11, .9, 2.98)))]
@fx('fruitland', -20.5, .15, -2, pri=2, gap=.05)
def _():
  """Ripe fruit on wood or stone: the skin splits, the inside follows."""
  return [end(wet(mix((hit(204026, a, .36, r, 'hp90 lp8500'), 0, 0), (body(128, .13, 1.8), 0, -4), (hit(411743, b, .16, .8, 'hp200 lp7000'), .012, -7), (cut(148972, .19, .22, .9 + .1 * i, 'hp400 lp7000', .02), .05, -11)), 'forest', -28, .12), .14) for i, (a, r, b) in enumerate(((.02, .85, .28), (1.71, .88, .48), (3.79, .84, .7), (6.2, .9, 1.26)))]
@fx('fruithit', -18, .3, -5, pri=3, gap=.05)
def _():
  """The same fruit on a head: more slap, more body, and it drips."""
  return [end(wet(mix((hit(204026, a, .34, r, 'hp90 lp8500'), .003, -1), (hit(377157, .03, .24, .85 + .08 * i, 'hp80 lp6000'), 0, -4), (hit(187136, .358, .2, .95, 'hp80 lp6000'), 0, -4), (body(f, .18, 1.9), 0, -2), (hit(387756, 0, .07, .9, 'hp700 lp7000'), 0, -9), (cut(88511, b, .2, .8, 'hp300 lp5000', .02), .11, -13)), 'forest', -25, .2), .18) for i, (a, r, f, b) in enumerate(((1.71, .8, 104, 3.33), (6.2, .82, 112, 4.7), (.02, .78, 100, 4.86), (3.79, .8, 108, 3.33)))]
@fx('paintslap', -21, .12, -1.5, pri=2, gap=.05)
def _():
  """A bag of paint on stone: flat, wet, then flecks."""
  return [end(mix((hit(k, a, .3, r, 'hp90 lp8000', th=.5), 0, 0), (hit(387749, b, .09, .75, 'hp250 lp6000'), 0, -5), (body(140, .11, 1.6), 0, -6), (cut(344537, .3 + .3 * i, .4, 1.2, 'hp500 lp7500', .03), .03, -14), *[(x, t + .06, g) for x, t, g in drops(5, .32, 120 + i, -13, -22)]), .14) for i, (k, a, r, b) in enumerate(((360942, 0, .85, .0), (402402, .03, .8, .365), (360942, .012, 1.05, .615), (411743, 1.69, .7, .0)))]
@fx('painthit', -18.5, .28, -5, pri=3, gap=.05)
def _(): return [end(wet(mix((hit(k, a, .3, r, 'hp80 lp8500'), 0, 0), (hit(187136, .358, .2, .9 + .06 * i, 'hp80 lp6000'), 0, -3), (body(108 + 5 * i, .18, 1.9), 0, -2), (hit(387753, 0, .08, .75, 'hp400 lp7000'), 0, -6), (cut(344537, .5 + .3 * i, .4, 1.1, 'hp400 lp7500', .03), .03, -13), *[(x, t + .1, g) for x, t, g in drops(5, .3, 130 + i, -14, -22)]), 'forest', -26, .15), .16) for i, (k, a, r) in enumerate(((360942, 0, .8), (402402, .03, .72), (360942, .015, .95)))]

# ---- bananas ----
def pluck(n, v=.5, d=.12): return mix((P('marimba', n, d, v), 0, 0), (P('kalimba', n, d * 1.5, v), .003, -8))
@fx('grab', -22, pri=2, gap=.04)
def _():
  """A hand round fruit, a leaf, and one soft wooden note underneath."""
  return [end(mix((hit(395375, a, .08, r, 'hp180 lp6500'), 0, 0), (hit(166963, b, .08, r - .1, 'hp200 lp5000'), 0, (-6, -3, -9, -5)[i]), (cut(106130, .24 + .05 * i, .16, (1.4, 1.15, 1.65, 1.28)[i], 'hp800 lp9000', .01), .0, (-5, -7, -4, -3)[i]), (P('marimba', 'D4', .1, .5), .004, -13), (P('vlapizz', 'D4', .08, .5), .004, -14)), .1)[:int(SR * .3)] for i, (a, b, r) in enumerate(((.25, .02, .8), (1.01, .22, .92), (1.77, .02, .7), (2.98, .22, .86)))]
@fx('snatch', -18.5, pri=2, gap=.06)
def _():
  """Somebody else's banana: a swipe, the pull, two plucks going down."""
  return [end(mix((cut(w, 0, .24, 1.05, 'hp300 lp8000', .01), 0, 0), (hit(395375, a, .08, .9, 'hp200'), .11, -2), (cut(106130, .24, .2, 1.3, 'hp700', .01), .11, -5), (P('vlapizz', 'D4', .07, .8), .12, -3), (P('vlapizz', n, .14, .8), .2, -2)), .12) for w, a, n in ((395368, .25, 'G#3'), (60007, 1.01, 'A3'), (60023, 1.77, 'G#3'))]
@fx('spill', -19, pri=2, gap=.08)
def _():
  """Everything they carried, one after another."""
  L = ((204026, .02), (346694, .565), (204026, 1.71), (422419, .235), (204026, 3.79))
  return [end(mix(*[(mix((hit(*L[(i + j) % 5], .16, r.uniform(1.15, 1.45), 'hp130 lp7000', th=.5), 0, 0), (body(r.uniform(170, 230), .05, k=7), 0, -9)), t, g) for j, (t, g) in enumerate(((0, 0), (.075 + .02 * i, -2), (.17 + .03 * i, -3), (.28 + .02 * i, -7)))], (cut(379175, .5 + i, .4, 1., 'hp700 lp9000', .02), .0, -9)), .1) for i, r in enumerate((R(140), R(141), R(142)))]
@fx('stash', -21.5, .1, -1.5, pri=2, gap=.06)
def _():
  """Home: fruit into the basket, and two wooden notes that say so."""
  return [end(wet(mix((hit(215473, a, .24, (1.1, .96, 1.24)[i], 'hp110 lp6000', th=.5), 0, 0), (hit(204026, (.02, 1.71, 3.79)[i], .12, (1.2, 1.35, 1.05)[i], 'hp120 lp4000'), .02, (-6, -3, -8)[i]), (cut(106130, .2 + .06 * i, .36, 1.05 + .2 * i, 'hp600'), .005, -5), (H('cajonl', .4, 2 + i, .08), 0, -8), (P('marimba', 'D4', .2, .6), .06, -4), (P('marimba', 'A4', .35, .65), .15, -3), (P('vlapizz', 'A4', .2, .5), .15, -9)), 'forest', -24, .15), .2) for i, a in enumerate((.05, 3.4, 7.82))]

# ---- hornets ----
def bees(a, d, r=1., spec='hp170 hi3000:4'):
  """Many of them, in the open: three recordings on top of one another."""
  return mix((clip(164486, a, a + d * r, r, spec, .01, .05), 0, 0), (clip(345793, a % 1.5, a % 1.5 + d * r * .95, r * .95, spec, .01, .05), 0, -2), (clip(94891, 6 + a % 4, 6 + a % 4 + d * r, r, spec, .01, .05), 0, -7))
@fx('flyby', -25, pri=1, gap=.25)
def _():
  """One of them passes an ear: louder, closer, and lower as it goes."""
  o = []
  for k, a, n, r in ((94920, 3.0, .75, 1.35), (94920, 7.95, .7, 1.42), (361448, .02, .8, 1.5), (390733, .05, .7, 1.4)):
    x = clip(k, a, a + n * r * 1.2, 1., 'hp140 hi2500:4', .02, .05).mean(1); m = int(SR * n); u = np.linspace(0, 1, m); v = r * (1.1 - .24 / (1 + np.exp(-(u - .5) * 22))); q = np.cumsum(v); y = np.interp(np.minimum(q, len(x) - 1), np.arange(len(x)), x); o.append(end(st(y * np.exp(-((u - .45) / .2) ** 2)), .08, .03))
  return o
@fx('pass', -19.5, .22, -4, pri=3, gap=.06)
def _():
  """The nest changes hands: dry paper, a soft thud, and all of them at once."""
  return [end(mix((hit(k, a, .22, r, 'hp90 lp6500', th=.5), 0, 0), (body(f, .07, 2., k=7), 0, -9), (hit(400653, b, .1, .8, 'hp400 lp7000'), .005, -6), (shape(bees(c, .8, 1.15 + .06 * i), (0, .15), (.07, 1), (.3, .8), (.8, 0)), 0, 1)), .2) for i, (k, a, r, f, b, c) in enumerate(((215473, .05, 1.1, 124, .47, 2.), (232358, 2.995, 1.2, 116, 2.83, 4.), (215473, 4.63, 1.15, 130, 4.14, 6.)))]
@fx('nestburst', -17, .8, -7, pri=3, gap=.3)
def _():
  """It gives way: the crack, the shell in pieces, and the whole swarm out."""
  return [end(wet(mix((hit(k, a, .36, r, 'hp100 lp8500', .2, th=.5), 0, 3), (hit(232358, b, .4, .8, 'hp70 lp5000', .2, th=.5), 0, 0), (cut(349271, .36, .5, 1.05 + .08 * i, 'hp250 lp7000'), .02, -2), (hit(400653, 1.32 + 1.5 * i, .12, .8, 'hp250 lp7000'), .03, -3), (shape(bees(1.5 + 2 * i, 1.9, 1.15 + .08 * i), (0, .15), (.16, 1), (.8, .8), (1.9, 0)), .03, 1)), 'forest', -26, .15), .4) for i, (k, a, r, b) in enumerate(((82802, .9, .85, 7.385), (82802, .9, .7, 1.225), (322415, .235, .8, 8.365)))]

# ---- the cat ----
def rumble(k, a, n, r, spec, d=3., up=.12, down=.3): return sat(hit(k, a, n, r, spec, up, down), d)
@fx('catstir', -23, .5, -4, pri=3, gap=.3)
def _():
  """Not awake yet. A question in the throat, straw moving."""
  return [end(wet(mix((sat(hit(69571, a, .8, r, 'hp120 lp2200 peak700:6', .4), 2.), 0, 0), (rumble(863, .05 + i, .9, .62, 'hp80 lp2000 peak650:4', 2.5, .1, .4), .05, -5), (cut(379175, 3.2 + i, .5, .8, 'hp700 lp6000', .1), .05, -11)), 'night', -26, .3), .3, .01) for i, (a, r) in enumerate(((1.78, .8), (4.83, .72), (.2, .75)))]
@fx('catwake', -18.5, .6, -7, pri=3, gap=.4)
def _():
  """Awake. Up out of the chest, and it ends looking at you."""
  return [end(wet(mix((sat(shape(hit(69571, a, .95, r, 'hp130 lp5000 peak900:7', .4), (0, 2.2), (.12, 2), (.4, 1.1), (1, .9)), 2.), 0, 0), (shape(rumble(863, 1. + .25 * i, .9, .74, 'hp85 lp3200 peak800:5', 3., .01, .4), (0, 1.3), (.3, 1), (.9, .8)), .0, -5), (H('giant', .5, 0, .3), 0, -13)), 'night', -24, .35), .35, .003) for i, (a, r) in enumerate(((4.86, .92), (10.1, .9), (16.62, .88)))]
@fx('catpounce', -18.5, .9, -8, pri=3, gap=.4)
def _():
  """The roar goes with the leap, and it lands."""
  return [end(wet(mix((sat(hit(69571, a, .85, r, 'hp130 lp7000 peak1100:8', .3), 3.), 0, 1), (hit(97380, b, .7, .85, 'hp110 lp6000 peak1400:3', .3), .02, -4), (air(.42, 200, 1300, 260, .6, 1.2, 150 + i), .02, -14), (H('giant', .8, 1, .3), .4, -9), (hit(232358, c, .5, .85, 'hp60 lp6000', .3, th=.5), .4, -2), (hit(353799, 4.2, .35, .9, 'hp250 lp6000'), .42, -13)), 'night', -23, .4), .4, .003) for i, (a, r, b, c) in enumerate(((7.53, .84, 6.92, 7.385), (12.57, .86, 8.33, 1.225), (14.44, .82, 5.1, 8.365)))]
@fx('caught', -20, .3, -4, pri=3, gap=.2)
def _():
  """Its eyes have found somebody: one hiss through the teeth, right before the paw."""
  return [end(wet(mix((hit(395917, a, .5, r, 'hp350 lp6500 peak1500:3', .3, th=.3), 0, 0), (rumble(863, 1. + .3 * i, .45, .8, 'hp110 lp2200', 2.5, .01, .3), 0, -7)), 'night', -26, .2), .2, .003) for i, (a, r) in enumerate(((.25, .8), (1.76, .85), (3.14, .75)))]
@fx('catsettle', -26, pri=2, gap=.4)
def _():
  """It decides against it: a long breath out through the nose, the head goes down."""
  return [end(wet(mix((shape(breath(.8, 480 - 30 * i, 160 + i, .2), (0, .6), (.3, 1), (.8, 0)), 0, 0), (rumble(26769, 1.1 + .3 * i, .8, .62, 'hp90 lp1500', 1.5, .2, .4), .05, -4), (hit(346692, .475, .22, .75, 'hp60 lp2500'), .6, -8), (cut(379175, 5.2 + i, .4, .8, 'hp800 lp6000', .1), .55, -13)), 'night', -25, .3), .3, .03) for i in range(3)]

# ---- the vines and the leaves ----
@fx('creak', -25, pri=0, gap=.5)
def _(): return [end(mix((shape(cut(k, a, n, r, s, .05, .15), (0, .4), (n * .5, 1), (n, 0)), 0, 0), (hit(400653, b, .1, .6, 'hp300 lp3500'), n * .55, -12)), .1, .02) for k, a, n, r, s, b in ((13837, 1.2, .5, .62, 'hp180 lp3500', 1.32), (117289, .15, .42, .5, 'hp200 lp3000', 2.12), (13837, .0, .5, .55, 'hp180 lp3500', 5.23), (264154, .04, .5, .42, 'hp180 lp2800', 6.05))]
@fx('swing', -23, pri=0, gap=.3)
def _(): return [end(mix((cut(k, a, n, r, 'hp140 lp4500', .12, .25), 0, 0), (cut(106130, .12, .5, 1., 'hp900 lp9000', .1), .12, -13), (air(n, 220, 800 + 90 * i, 260, .5, 1.1, 170 + i), 0, -5)), .15, .02) for i, (k, a, n, r) in enumerate(((77938, .2, .75, 1.), (394443, .24, .6, .75), (77938, .35, .7, 1.15)))]
@fx('rustle', -24, pri=0, gap=.1)
def _(): return [end(mix((cut(k, a, .4, r, 'hp500 lp9500', .02), 0, 0), (hit(400653, b, .08, .9, 'hp600 lp7000'), .06, -9)), .16, .004) for k, a, r, b in ((106130, .16, 1., 1.32), (379175, 2.25, .95, 2.83), (379175, .42, .9, 4.5), (106130, .22, 1.3, 5.7))]

# ---- the ground ----
def rubble(d, seed, lo=.45, hi=.95, dense=24):
  """Stones on the move: many short pieces of feet in gravel, slowed down to the size of rocks, thick enough to run together."""
  r = R(seed); G = [(353799, a) for a in (.33, 1.32, 2.28, 3.21, 4.2, 5.12)] + [(394859, .05), (394859, .9), (401346, .4), (401346, 1.9), (422747, .08), (273384, 1.6)]; n = int(d * dense)
  return mix(*[(cut(*G[int(r.integers(len(G)))], .34, r.uniform(lo, hi), 'hp80 lp7000', .003), float((i + r.random()) / dense), r.uniform(-9, 0)) for i in range(n)])[:int(SR * d)]
def stones(n, d, seed, g0=-2, g1=-16): return scatter(n, d, lambda r, i: mix((hit(353799, (.33, 1.32, 2.28, 3.21, 4.2, 5.12)[int(r.integers(6))], .12, r.uniform(.7, 1.3), 'hp250 lp6500'), 0, -2), (hit(422762, .035, .1, r.uniform(.6, 1.1), 'hp300 lp6000'), .004, 0)), seed, g0, g1)
@fx('rumble', -18, 1.2, -2, pri=2, gap=.6, long=1)
def _():
  """The edge is about to go: it grinds, and small stones start to jump."""
  return [end(mix((shape(sat(noise(1.7, 'hp90 lp420', [(0, .4), (1, 1)], 180 + i), 3), (0, 0), (1.2, 1), (1.7, .2)), 0, -3), (shape(eq(rubble(1.6, 400 + i, .35, .7), 'hp130 lp3800'), (0, .2), (1.2, 1), (1.6, .3)), 0, 0), *[(x, 1.5 - t, g) for x, t, g in stones(9, 1.3, 190 + i, -8, -18)]), .3, .1) for i in range(3)]
@fx('crumble', -17.5, .6, -6, pri=3, gap=.4)
def _():
  """A ring of stone breaks off, falls, and the water takes it."""
  return [end(wet(mix((hit(k, a, .5, r, 'hp60 lp7000', .3, th=.5), 0, -1), (hit(232358, b, .5, .7, 'hp60 lp7000', .3, th=.5), .01, -3), (H('giant', .7, 1 - i, .3), 0, -9), (body(74, .12, 2., k=6), 0, -9), (shape(rubble(1.1, 410 + i, .45, 1., 34), (0, 1.4), (.2, .9), (.5, .7), (1.1, 0)), .0, 1), (shape(cut(422747, .05, .9, .7, 'hp150 lp7000', .01, .4), (0, 1), (.9, 0)), .06, -3), *[(x, t + .05, g) for x, t, g in stones(10, .8, 200 + i, -2, -13)], (shape(cut(417752, .6 + .4 * i, .9, 1., 'hp200 lp6500', .1), (0, 0), (.12, 1), (.9, 0)), .5, -9)), 'forest', -25, .3), .45) for i, (k, a, r, b) in enumerate(((349266, .375, .7, 7.385), (232358, 8.34, .7, 2.145), (146977, .135, .75, 8.365)))]

# ---- the game itself: drums and voices without a key, because the music is always in one ----
@fx('count', -23, .1, -2, pri=3, gap=.1)
def _(): return [end(wet(mix((H('logl', .8, 3, .14), 0, 0), (H('framem', .5), 0, -5), (H('woodl', .4, -2, .05), 0, -12)), 'forest', -17, .15), .1) for i in range(3)]
@fx('go', -18.5, .3, -4, pri=3, gap=.2)
def _(): return [end(wet(mix((H('giant', .8, 3, .5), 0, 0), (H('logl', .9, 3, .2), 0, -2), (H('logh', .9, 3 + i, .25), .085, -2), (H('djopen', .8, 0, .3), 0, -5), (H('susp', .4, dur=.5), 0, -17)), 'forest', -14, .3), .25) for i in range(3)]
@fx('phew', -20.5, pri=2, gap=.15)
def _():
  """That was close: it goes past, and somebody lets their breath out."""
  return [end(mix((cut(k, a, .16, r, 'hp350 lp7000', .008), 0, -5), (shape(breath(.36, 760 + 70 * i, 220 + i, .18), (0, .2), (.06, 1), (.2, .7), (.36, 0)), .07, 0)), .08, .004) for i, (k, a, r) in enumerate(((395368, .03, .9), (60007, .02, .9), (395341, .05, 1.), (60023, .03, .9)))]
@fx('fallin', -21.5, pri=2, gap=.1)
def _(): return [end(mix((air(.62, 1500 + 150 * i, 900, 260, .25, 1.5, 230 + i), 0, 0), (cut(60017, .25, .5, .7 + .06 * i, 'hp200 lp4500', .1), .05, -6), (hit(353799, a, .14, 1.2, 'hp250 lp6000'), 0, -7)), .2, .02) for i, a in enumerate((.33, 3.21, 1.32))]
@fx('comeback', -24, pri=2, gap=.1)
def _():
  """Back in play: up over the edge, a shake, both feet down."""
  return [end(wet(mix((air(.24, 400, 1500 + 150 * i, 1100, .8, 1.4, 240 + i), 0, -5), (hit(422419, .235, .25, 1.1 + .05 * i, 'hp80 lp6000'), .2, 0), (body(125, .12), .2, -4), (H('logh', .6, 2, .12), .2, -7), (H('logh', .6, 7, .16), .29, -6), *[(x, t + .22, g) for x, t, g in drops(4, .25, 250 + i, -12, -20)]), 'forest', -26, .15), .12) for i in range(3)]
@fx('dud', -24, pri=2, gap=.08)
def _(): return [end(mix((hit(386226, 0, .1, r, 'hp150 lp2800'), 0, 0), (hit(k, a, .12, .8, 'hp120 lp3000', th=.5), .001, -4), (cut(w, .03, .16, .7, 'hp250 lp3500', .01), 0, -10)), .05) for r, k, a, w in ((.72, 106135, .54, 395368), (.64, 32639, .0, 60007), (.78, 119132, .41, 60023))]
@fx('out', -19, .7, -6, pri=3, gap=.3)
def _():
  """Out of the game: a door closing in wood, three steps down, no joke about it."""
  return [end(wet(mix((H('giant', .7, -2, .5), 0, 0), (H('logl', .9, 2, .2), 0, -1), (H('logl', .8, -2 - (i == 1), .2), .17 + .01 * i, -2), (H('logl', .8, -7, .3), .36 + .01 * i, -1), (H('giant', .5, -5, .5), .36 + .01 * i, -4), (H('gong', .3, -3, 1.), 0, -19)), 'night', -19, .5), .4) for i in range(3)]
@fx('lastlife', -20, .4, -3, pri=3, gap=.5)
def _():
  """One life each. One low drum, and the hand stays on it."""
  return [end(wet(mix((H('giant', .7, -3 + .5 * i, .6), 0, 0), (H('djopen', .5, -4, .3), .004, -8), (H('logl', .5, -7, .2), .002, -6)), 'night', -20, .4), .35) for i in range(3)]
@fx('lasttwo', -18.5, .8, -5, pri=3, gap=.5)
def _():
  """Only two left: everybody else stops drumming."""
  return [end(wet(mix((H('giant', .8, 0, .4), 0, 0), (H('giant', .9, 3, .5), .3, 0), (H('djopen', .9, -2, .3), 0, -5), (H('djopen', .9, 1, .3), .3, -4), *[(H('djmute', .3 + .06 * j, 1, .06), .3 + .3 * (j + 1) / 7 * (1.7 - .07 * j) / 1.2, -15 + j * 1.2) for j in range(6)], (H('giantrim', .8, i, .2), .3, -9), (H('susp', .4, dur=.8), .3, -19)), 'night', -17, .5), .4) for i in range(3)]
@fx('victory', -18, .5, -2, pri=3, gap=.5)
def _():
  """Somebody has won: drums on the way up, and the whole troop answers."""
  o = []
  for i in range(3):
    l = [(H('djmute', .5 + .06 * j, j * .5, .08), j * .068, -8 + j * .8) for j in range(7)] + [(H('giant', .9, 3, .5), .49, 0), (H('djopen', .9, 1, .3), .49, -4), (H('logh', .9, 3, .3), .49, -5), (H('susp', .5, dur=1.), .49, -15)]
    for j, w in enumerate([(0, 3), (1, 4), (2, 0), (3, 1), (4, 2)]): a = w[(i + j) % 2]; l.append((eq(ape(a, 'triumph', (i + j) % 2), 'peak3000:-3 lp7000'), .47 + .06 * j + .03 * ((i * j) % 3), -9 - (j > 2) * 2))
    o.append(end(wet(mix(*l), 'forest', -14, .35), .4))
  return o

# ---- that go on ----
def ring(x, d, k=.35):
  """A piece of d seconds that closes on itself: the end is faded into what came before the start."""
  n, m = int(SR * d), int(SR * k); x = np.array(x[:n + m], 'float32'); w = np.sqrt(np.linspace(0, 1, m))[:, None]; x[n:n + m] = x[n:n + m] * w[::-1] + x[:m] * w; return x[m:n + m]
@fx('swarmloop', -24, loop=1)
def _(): return [ring(bees(.3, 4.5, 1.12), 4.)]
@fx('boulderloop', -24, loop=1)
def _():
  """Stone on earth, coming: a turn and a half a second, never even."""
  n = 4.4; r = R(300); l = [(sat(noise(n, 'hp80 lp380', [(0, 1), (1, 1)], 301), 3), 0, -7), (eq(rubble(4.4, 420, .35, .6), 'hp110 lp3000'), 0, -7)]
  for i in range(15): t = i * .28 + r.uniform(-.05, .05); l += [(mix((hit(422854, (.56, 1.15, 1.71)[i % 3], .25, r.uniform(.45, .6), 'hp60 lp2500'), 0, 0), (body(r.uniform(88, 118), .16, 1.4), 0, -3)), max(0, t), r.uniform(-5, 0)), (hit(353799, (.33, 1.32, 3.21, 4.2)[i % 4], .25, r.uniform(.6, .85), 'hp200 lp4000'), max(0, t + .05), r.uniform(-12, -7))]
  return [ring(mix(*l), 3.9)]
@fx('sleeploop', -27, loop=1)
def _():
  """The cat asleep: purr in, sigh out, once in three and a half seconds."""
  a = clip(395918, .3, 3.2, .62, 'hp95 lp2200 peak500:5', .02, .02); n = int(SR * 3.9); a = np.resize(a, (n, 2)); t = np.arange(n) / SR % 3.5; e = np.interp(t, [0, .25, 1.3, 1.7, 1.95, 2.8, 3.5], [.05, .6, 1, .12, .5, .75, .05])[:, None]
  b = shape(noise(3.9, 'hp250 lp1200', [(0, 1), (1, 1)], 310), (0, 0), (1.75, 0), (2.1, .5), (3.3, 0), (3.9, 0)); return [ring(np.array(sat(a, 1.5) * e + b, 'float32'), 3.5)]

def measure(x):
  """What an ear would have to tell us: loudness, attack, length, brightness, where the energy lies."""
  m = x.mean(1); w = SR // 200; e = np.sqrt(np.array([(m[i:i + w] ** 2).mean() for i in range(0, max(1, len(m) - w), w)]) + 1e-14); pk = int(e.argmax()); on = int(np.argmax(e > e.max() * .1)); q = m * np.hanning(len(m)) if len(m) < 64 else m
  F = np.abs(np.fft.rfft(q, max(len(q), 4096))) ** 2; f = np.fft.rfftfreq(max(len(q), 4096), 1 / SR); T = F.sum() + 1e-20; band = lambda a, b: round(float(10 * np.log10(F[(f >= a) & (f < b)].sum() / T + 1e-9)), 1)
  return dict(secs=round(len(m) / SR, 3), top=round(float(X.top(x)), 1), peak=round(float(np.abs(x).max()), 3), attack=(pk - on) * 5, t20=round(float((np.nonzero(e > e.max() * .1)[0][-1] - on) * .005), 2), centre=int((F * f).sum() / T), bands=[band(60, 150), band(150, 500), band(500, 2000), band(2000, 6000), band(6000, 16000)])

def render(only=None):
  gap = np.zeros((int(.06 * SR), 2), 'float32'); y = [np.zeros((int(.1 * SR), 2), 'float32')]; at = .1; T = {}; M = {}
  for n, d in S.items():
    if only and n not in only: continue
    v = []; M[n] = []
    for x in d['make']():
      x = eq(np.asarray(x, 'float32'), 'hp60', bool(d.get('loop'))); x = np.repeat(x.mean(1, keepdims=True), 2, 1); e = np.abs(x).max(1); w = SR // 100; r = np.array([e[i:i + w].max() for i in range(0, len(e), w)])
      if not d.get('loop'): last = np.nonzero(r > r.max() * .012)[0][-1] + 1; first = max(0, np.nonzero(e > e.max() * .02)[0][0] - int(.002 * SR)); x = fade(x[first:last * w], .001, .02)
      x = x * db(-14 - X.top(x)); x = x * E.limit(x, .82, bool(d.get('loop'))); x = x * min(1, .84 / np.abs(x).max()); p = int(.06 * SR); z = np.concatenate([x[-p:], x, x[:p]]) if d.get('loop') else x
      v.append([round(at + (.06 if d.get('loop') else 0), 4), round(len(x) / SR, 4), round(d['target'] - X.top(x) - 3.5, 1)]); M[n].append(dict(measure(x), target=d['target'])); y += [z, gap]; at += (len(z) + len(gap)) / SR
    T[n] = [d['duck'], d['dip'], d['pri'], d['gap'], v]; q = M[n]; print(f"{n:12s} {len(q)} takes  top {[m['top'] for m in q]}  secs {[m['secs'] for m in q]}  attack {[m['attack'] for m in q]} ms  centre {[m['centre'] for m in q]}  peak {[m['peak'] for m in q]}", flush=True)
  return np.concatenate(y), T, M
def pack(y, T, kbps=50, file='sfx-jungle', table=TABLE, name='JUNGLE', by='sfx_jungle.py', more=''):
  import soundfile as sf; os.makedirs(W, exist_ok=True); y = y.copy(); y[int(.02 * SR):int(.02 * SR) + 4] = .5; sf.write(W + f'_{file}.wav', y, SR, subtype='FLOAT'); f = os.path.join(OUT, file + '.mp3')
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', W + f'_{file}.wav', '-ac', '1', '-ar', str(SR), '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{kbps}k', '-cutoff', str(int(SR * (.36 if kbps > 45 else .25))), '-map_metadata', '-1', f], check=True)
  J = lambda x: json.dumps(x, separators=(',', ':'))
  with open(table, 'w') as o: o.write(f'// Written by src/audio/make/{by}: do not edit. The jungle effects in assets/audio/{file}.mp3; what each one is for is in docs/SOUND.md.\n// name: [seconds the music steps back, by how many dB, importance 0-3, shortest seconds between two, [[start, seconds, gain dB] …takes]]\nexport const {name} = {{\n' + ''.join(f'  {n}: {J(v)},\n' for n, v in T.items()) + '};\n' + more)
  print(f'{len(y) / SR:.1f} s, {os.path.getsize(f) / 1000:.0f} kB, {len(T)} sounds, {sum(len(v[4]) for v in T.values())} takes')
if __name__ == '__main__':
  y, T, M = render(set(sys.argv[1:]) or None)
  os.makedirs(W, exist_ok=True); json.dump(M, open(W + '_jungle.json', 'w'))
  if len(sys.argv) < 2: pack(y, T)
