"""The mouths and paws of the monkeys: what they say when they quarrel, and what is heard when one of them touches another.
  python sfx_mouths.py [names…]      writes assets/audio/sfx-mouths.mp3 with src/audio/mouths.js (names: only measure these, write nothing)
The voices are people who do a monkey, laugh, gasp or snore, cut into single calls and put together again; each player's monkey says them higher or lower (BUILD in audio.js). Same tools as sfx_jungle.py; recordings: assets/audio/SOURCES.md, part 'Mouths and paws'."""
import sys
import sfx_jungle as J
from sfx_jungle import *
J.S.clear()
SOFT = 'hp170 peak3200:-3 lp7200'  # no edge: five of them at once must stay pleasant
def say(k, a, b, r=1., r1=None, spec=SOFT, up=.006, down=.035, lv=0):
  """seconds a to b of a recording, said higher or lower (r) and gliding to r1"""
  x = E.load0(f'{X.FSD}{k}.wav'); x = x[int(a * SR):int(b * SR)]; x = x - x.mean(0); n = len(x); r1 = r if r1 is None else r1; m = int(2 * n / (r + r1)); q = np.cumsum(np.linspace(r, r1, m)); q = q[q < n - 1]; y = np.stack([np.interp(q, np.arange(n), x[:, c]) for c in (0, 1)], 1); return fade(X.norm(eq(st(y.mean(1)), spec)), up, down) * db(lv)
# single calls: [recording, start, end]
A = [(392030, .95, 1.05), (392030, 1.09, 1.21), (392030, 1.245, 1.37), (392030, 1.41, 1.57), (392030, 1.63, 1.82), (392030, 1.88, 2.08), (392030, 2.14, 2.32), (392030, 2.395, 2.62), (392030, 2.655, 2.9), (392030, 2.95, 3.2), (392030, 3.25, 3.5)]  # oo oo oo oo … AH AH AH AH
B = [(417817, .05, .25), (417817, .31, .41), (417817, .455, .61), (417817, .665, .82)]
D = [(417823, .065, .19), (417823, .255, .35), (417823, .415, .575), (417823, .61, .73), (417823, .775, .94), (417823, .995, 1.15)]
def row(*l, gap=.03):
  """calls one after another: (call, higher, glides to, dB[, pause before it])"""
  o = []; t = 0
  for q in l: c, r, r1, lv = q[:4]; x = say(*c, r, r1); t += (q[4] if len(q) > 4 else gap) if o else 0; o.append((x, t, lv)); t += len(x) / SR - .02
  return mix(*o)
near = lambda x: end(wet(x, 'forest', -23, .12), .08)

# ---- what they say ----
@fx('quarrel', -24.5, pri=1, gap=.12)
def _():
  """Now look here! Short calls that climb over one another and don't let anybody else in."""
  return [near(row(*q)) for q in (
    ((D[0], 1., 1.1, -5), (D[1], 1.1, 1.05, -6), (D[2], 1.05, .92, 0), (D[3], 1.12, 1.15, -4), (D[4], 1.1, .95, -1), (D[5], 1.05, .85, -3)),
    ((A[7], .92, .98, -2), (A[4], 1.1, 1.05, -7), (A[8], .95, .9, 0), (A[9], .98, .84, -1, .05)),
    ((B[1], 1.1, 1.15, -5), (B[0], 1., 1.08, -1), (B[3], 1.05, .95, 0), (B[2], 1.08, .88, -3)),
    ((D[2], 1.15, 1.2, -1), (D[4], 1.15, 1.05, -2), (D[2], 1.2, 1.02, 0, .06), (D[5], 1.1, .85, -3)),
    ((A[8], 1.02, .96, 0), (A[5], 1.15, 1.2, -5), (A[7], 1.05, 1., -1), (A[6], 1.12, 1.05, -5), (A[10], .98, .82, 0)),
    ((B[3], 1.12, 1.18, -2), (D[1], 1.2, 1.2, -5), (B[3], 1.02, .86, 0, .06)))]
@fx('chatter', -25, pri=1, gap=.1)
def _():
  """In a good temper: two or three small calls, round and low."""
  return [near(row(*q)) for q in (((A[3], .95, 1.02, -2), (A[4], 1., .95, 0), (A[2], 1., .92, -5)), ((D[0], .95, 1.02, -2), (D[2], .92, .86, 0)), ((A[1], 1.05, 1.1, -5), (A[3], 1.05, 1., -2), (A[5], .98, .9, 0)), ((B[1], .98, 1.03, -3), (B[2], .95, .85, 0)), ((A[5], .92, 1.02, 0), (A[2], 1.08, 1., -4, .06), (A[3], .98, .88, -3)))]
@fx('grumble', -25.5, pri=1, gap=.2)
def _():
  """Under the breath, not meant to be heard. Meant to be heard."""
  G = 'hp140 peak420:3 lp3600'; g = lambda a, b, r, r1, lv=0: say(427972, a, b, r, r1, G, .012, .06, lv)
  return [near(mix(*l)) for l in (((g(9.24, 9.54, 1.55, 1.3), 0, 0), (g(.6, .86, 1.75, 1.35), .2, -3)), ((g(3.27, 3.5, 1.6, 1.45), 0, -1), (g(9.24, 9.54, 1.4, 1.15), .17, 0)), ((g(13., 13.2, 1.6, 1.7), 0, -3), (g(3.27, 3.5, 1.5, 1.2), .15, 0), (g(.6, .86, 1.5, 1.2), .32, -5)), ((g(10.42, 10.72, 1.1, .85), 0, 0), (g(9.24, 9.5, 1.3, 1.05), .28, -4)), ((g(.6, .86, 1.9, 1.6), 0, -1), (g(14.2, 14.42, 1., .75), .17, 0)))]
@fx('huff', -26, pri=1, gap=.15)
def _():
  """Offended: hm, and a push of air through the nose."""
  o = []
  for i, (k, at, r, g, a, b, q) in enumerate(((399641, 1.17, 1.3, .3, 8.19, 8.36, 1.25), (399642, 1.42, 1.38, .27, 5.64, 5.78, 1.3), (399621, 1.04, 1.25, .33, 14.2, 14.42, 1.2), (399622, 1.36, 1.34, .29, 6.82, 7.04, 1.), (399641, 1.2, 1.5, .24, 14.2, 14.36, 1.3))):
    n = shape(say(k, at, at + .55 * r, r, r * .9, 'hp240 lp4200 peak1000:6', .01, .05), (0, 0), (.035, 1), (g * .45, .6), (g, .0)); v = say(427972, a, b, q, q * .8, 'hp200 lp2600', .008, .08); o.append(near(mix((v, 0, -2.5), (n, .06, 0))))
  return o
@fx('titter', -26.5, pri=1, gap=.15)
def _():
  """A laugh behind the hand: it gets out all the same."""
  H_ = 'hp220 peak750:5 lp1900 hi2500:-6'; s = lambda k, a, b, r, r1=None, lv=0: say(k, a, b, r, r1, H_, .008, .04, lv)
  return [near(mix(*l)) for l in (((s(343991, .18, .27, 1.05), 0, -4), (s(343991, .285, .58, 1.08, 1.), .1, 0), (s(343991, .63, .75, 1.1), .42, -5)), ((s(351170, .16, .24, 1.02), 0, -1), (s(351170, .26, .33, 1.), .1, -3), (s(351170, .34, .47, 1., .94), .19, 0)), ((s(333271, .44, .53, 1.35), 0, -1), (s(333271, .6, .69, 1.38), .11, 0), (s(333271, .79, .87, 1.4), .23, -3), (s(333276, .74, .83, 1.), .33, -7)), ((s(333276, .47, .56, 1.25), 0, 0), (s(333276, .59, .69, 1.22), .1, -1), (s(333276, .47, .56, 1.32), .22, -3), (s(333276, .59, .69, 1.3), .31, -5)),
    ((s(242686, .4, .6, .95), 0, -2), (s(242686, .62, .72, .98), .19, -1), (s(242686, .83, .93, 1.), .28, 0), (s(242686, 1.05, 1.15, 1.), .38, -3)))]
@fx('gasped', -25.5, pri=2, gap=.05)
def _():
  """In goes the breath, and stays there."""
  return [near(x) for x in (say(232472, 4.58, 4.88, 1.12, 1.2, 'hp250 lp7000 peak3000:-3', .02, .05), say(232472, 6.72, 7.05, 1.15, 1.22, 'hp250 lp7000 peak3000:-3', .02, .05), say(232472, 9.01, 9.25, 1.05, 1.18, 'hp250 lp7000 peak3000:-3', .015, .05), say(414213, .52, .8, 1.02, 1.1, 'hp250 lp6500 peak3000:-3', .02, .05), say(171942, 6.35, 6.66, 1.6, 1.75, 'hp250 lp6500 peak3000:-3', .02, .05))]
@fx('squeal', -24.5, pri=2, gap=.15)
def _():
  """Caught off guard: up and gone. The brightest one they have, so it is short and has its top taken off."""
  Q = 'hp300 peak2600:-6 lp4200'; s = lambda a, b, r, r1, lv=0: say(219816, a, b, r, r1, Q, .012, .07, lv)
  return [near(mix(*l)) for l in (((s(1.84, 2., .8, 1.), 0, -3), (s(2.42, 2.66, .85, .72), .13, 0)), ((s(1.65, 1.79, .9, 1.1), 0, -2), (s(2.08, 2.31, .82, .68), .11, 0)), ((s(2.75, 3.02, .7, .82), 0, 0),), ((s(3.82, 4.07, .72, .86), 0, 0), (s(4.11, 4.34, .95, .7), .23, -5)))]
@fx('ha', -23.5, pri=2, gap=.15)
def _():
  """Got you."""
  return [near(row(*q)) for q in (((A[9], 1., .84, 0),), ((A[2], 1.1, 1.2, -8), (A[10], 1.02, .84, 0, .0)), ((A[8], 1.06, .9, 0), (A[9], 1., .82, -2, .02)), ((B[3], .95, .8, 0),), ((A[7], 1.05, 1., -3), (A[10], .95, .78, 0, .03)))]
@fx('raspberry', -25.5, pri=2, gap=.3)
def _():
  """The last word in many an argument."""
  T_ = 'hp150 lp5200 peak2500:-3'; s = lambda a, b, r, r1, lv=0: say(195146, a, b, r, r1, T_, .008, .03, lv); o = []
  for l in (((s(.06, .185, .8, .74), 0, -1), (s(.3, .425, .76, .7), .145, 0), (s(.55, .69, .72, .62), .3, -2)), ((s(.55, .69, .85, .78), 0, 0), (s(.06, .185, .8, .7), .15, -2)), ((s(.8, .92, .8, .76), 0, -2), (s(.3, .425, .78, .74), .135, 0), (s(.8, .92, .74, .6), .28, -3)), ((s(.3, .425, .9, .84), 0, 0), (s(.55, .69, .84, .8), .125, -1), (s(.06, .185, .78, .72), .275, -2), (s(.8, .92, .7, .58), .43, -5))): o.append(near(mix(*l)))
  return o
@fx('snooze', -27, pri=0, gap=.6)
def _():
  """Asleep on duty: in through the nose, out with a sigh."""
  return [near(mix((say(108519, a, b, r, None, 'hp140 lp4200 peak500:2', .04, .06), 0, 0), (say(108519, c, d, r * .9, None, 'hp250 lp3800', .05, .12), (b - a) / r + .05, -5))) for a, b, c, d, r in ((.58, .86, 1.0, 1.2, 1.05), (1.35, 1.58, 1.7, 2., 1.), (2.12, 2.36, 2.46, 2.7, 1.1), (2.89, 3.12, 3.23, 3.48, .98))]
def pipe(notes, seed):
  """Somebody whistles: nearly a pure tone, a little air round it, never quite steady. (semitones over E6, seconds, glides from)"""
  r = R(seed); y = []; f0 = 0
  for n, d, g in notes:
    m = int(SR * d); t = np.arange(m) / SR; f = 1318.5 * 2 ** ((n + g * np.exp(-t / .035)) / 12) * (1 + .007 * np.sin(2 * np.pi * 5.6 * t + r.random()) * np.minimum(1, t / .15)) * (1 + .003 * np.interp(t, np.linspace(0, d, 8), r.standard_normal(8)))
    ph = 2 * np.pi * np.cumsum(f) / SR + f0; f0 = ph[-1]; e = np.minimum(1, t / .025) * np.minimum(1, (d - t) / .045) * (1 - .25 * t / d); a = X._svf(r.standard_normal(m) * .5, f.astype('float64'), 9.) * .1; y.append((np.sin(ph) + .035 * np.sin(2 * ph) + a) * e)
  return st(np.concatenate(y))
@fx('whistling', -29, pri=1, gap=.5)
def _():
  """Me? I was only standing here. Written in E, moved to the key of the scene by audio.js."""
  return [end(wet(eq(pipe(q, 960 + i), 'lp6000'), 'forest', -17, .3), .2) for i, q in enumerate((((0, .2, -2), (4, .2, -1), (7, .4, -1)), ((7, .16, -1), (4, .16, 1), (5, .16, -1), (2, .16, 1), (0, .4, 1)), ((0, .3, -3), (-1, .15, 0), (0, .15, 0), (4, .45, -2)), ((4, .22, -1), (2, .22, 1), (4, .12, -1), (2, .12, 0), (-5, .4, 2)), ((7, .5, -5), (4, .16, 1), (0, .36, 1))))]
@fx('effort', -27, pri=1, gap=.08)
def _():
  """Hup."""
  G = 'hp160 peak500:2 lp4200'; return [near(say(427972, a, b, r, r1, G, .008, .05)) for a, b, r, r1 in ((5.64, 5.79, 1.25, 1.35), (8.19, 8.36, 1.3, 1.2), (6.82, 7.04, 1.05, 1.15), (14.2, 14.42, 1.35, 1.25), (10.42, 10.6, 1.4, 1.5))]
@fx('ouch', -24.5, pri=2, gap=.1)
def _():
  """More surprised than hurt."""
  G = 'hp190 peak3000:-3 lp5600'; return [near(x) for x in (say(404327, .69, .97, 1.45, 1.15, G, .006, .08), say(404327, 2.76, 3.05, 1.4, 1.1, G, .006, .1), say(404327, 1.54, 1.8, 1.65, 1.3, G, .006, .08), mix((say(*B[3], 1.15, .9), 0, 0), (say(*A[5], .95, .7, lv=-5), .12, 0)), say(*D[2], 1.2, .8))]
@fx('triumph', -23.5, pri=2, gap=.2)
def _():
  """The whole ladder: oo, oo, oo, AH, AH."""
  return [near(row(*q)) for q in (((A[3], 1.1, 1.12, -6), (A[4], 1.1, 1.12, -4), (A[5], 1.12, 1.15, -3), (A[8], 1.02, 1., 0), (A[10], 1.05, .9, 0)), ((A[4], 1.05, 1.15, -4), (A[8], 1., 1., -1), (A[9], 1.05, 1.02, 0), (A[10], 1.05, .86, 0)), ((D[0], 1.05, 1.1, -5), (D[2], 1.08, 1.12, -3), (A[7], 1.05, 1.02, -1), (A[9], 1.05, .88, 0)), ((B[1], 1., 1.1, -5), (B[2], 1.05, 1.1, -3), (B[3], 1.1, 1.08, 0), (A[10], 1.02, .85, 0)))]
@fx('sulk', -26, pri=1, gap=.2)
def _():
  """A long face: a call that sinks."""
  return [near(x) for x in (say(*A[5], .95, .62, down=.09), mix((say(*A[3], .95, .85, lv=-3), 0, 0), (say(*A[4], .88, .58, down=.09), .19, 0)), say(*B[2], .92, .58, down=.08), mix((say(*D[0], .9, .82, lv=-4), 0, 0), (say(*D[2], .85, .55, down=.09), .17, 0)))]

# ---- what paws do: dry, close, small ----
SNAP = ((425670, .52), (425670, 1.25), (425670, 2.12)); PAT = (.4, .93, 2.46, 2.93, 4.62, 5.08, 6.45, 6.92, 9.22, 9.71)
def fur(d, seed, spec='hp300 lp3600', r=1.):
  """a paw through a coat"""
  a = .05 + (seed * .37) % .6; return shape(cut(13849, a, d, r, spec, .015), (0, .3), (d * .35, 1), (d, 0))
def back(i, n=.14, r=1., spec='hp90 lp3200'): return hit(428207, PAT[i % 10] - .02, n, r, spec, th=.4)
@fx('tailtug', -27, pri=1, gap=.1)
def _():
  """Taken hold of, and one short pull."""
  return [end(mix((back(i, .08, 1.3, 'hp250 lp3500'), 0, -7), (fur(.2, 11 + i, 'hp450 lp4200', 1.1 + .06 * i), .01, 0), (body(170 + 12 * i, .05, .8, k=7), .07, -6), (air(.16, 500, 1100, 420, .4, 1.5, 980 + i), .05, -10)), .06) for i in range(4)]
@fx('earflick', -27, pri=1, gap=.05)
def _():
  """A finger lets go of the thumb; an ear is in the way."""
  return [end(mix((hit(k, a - .02, .05, r, 'hp500 lp5200', th=.5), 0, -4), (body(f, .035, 1.2, k=8), .001, -3), (back(3 * i + 1, .06, 1.7, 'hp350 lp3600'), .002, -2)), .03) for i, ((k, a), r, f) in enumerate(((SNAP[0], .8, 330), (SNAP[1], .74, 300), (SNAP[2], .85, 350), (SNAP[1], .9, 315)))]
@fx('slapfight', -27, pri=1, gap=.05)
def _():
  """Paw on paw, all noise and no weight."""
  return [end(mix((back(i, .09, 1.5 + .07 * (i % 3), 'hp220 lp4600'), 0, 0), (body(230 + 14 * i, .04, .8, k=8), 0, -8), (fur(.08, 21 + i, 'hp600 lp4500', 1.2), .004, -10)), .04) for i in range(7)]
@fx('shoving', -25, pri=1, gap=.1)
def _():
  """Two coats, two tummies."""
  return [end(mix((back(2 * i, .16, .82 + .05 * i, 'hp70 lp1800'), 0, 0), (body(105 + 9 * i, .11, 1.2, k=5), 0, -2), (fur(.2, 31 + i, 'hp260 lp2600'), .0, -4)), .08) for i in range(5)]
@fx('scuffle', -26, pri=1, gap=.3)
def _():
  """Six tenths of a second of nobody winning."""
  o = []
  for i in range(4):
    r = R(990 + i); l = [(fur(.3, 41 + i + 3 * j, 'hp280 lp3200', r.uniform(.9, 1.25)), .15 * j, r.uniform(-3, 0)) for j in range(4)]
    for j in range(4): t = .06 + .14 * j + r.uniform(0, .05); l += [(back(int(r.integers(10)), .1, r.uniform(.9, 1.3), 'hp90 lp2400'), t, r.uniform(-7, -2)), (body(r.uniform(110, 160), .07, k=6), t, r.uniform(-9, -5))]
    o.append(end(mix(*l), .12))
  return o
@fx('bananagrab', -26, pri=2, gap=.08)
def _():
  """Mine. Skin against a dry palm, and gone."""
  return [end(mix((back(i + 4, .06, 1.6, 'hp350 lp4500'), 0, 0), (body(260 + 20 * i, .05, .75, k=7), 0, -6), (say(13849, .1 + .2 * i, .2 + .2 * i, 1.7, 2.2, 'hp900 lp6000', .01, .04), .01, -8), (air(.15, 700, 1900 + 150 * i, 900, .5, 1.5, 1000 + i), .02, -9)), .05) for i in range(4)]
@fx('leaftoss', -28, pri=0, gap=.1)
def _():
  """A leaf doesn't weigh anything. It flutters."""
  return [end(mix((cut(k, a, .16, r, 'hp700 lp8000', .012), 0, 0), (air(.2, 500, 1500, 700, .4, 1.5, 1010 + i), .01, -7), (shape(cut(q, l, .3, 1.3, 'hp1200 lp8000', .02), (0, .8), (.06, .2), (.12, .7), (.18, .15), (.23, .5), (.3, 0)), .15, -8)), .08) for i, (k, a, r, q, l) in enumerate(((379175, 2.33, 1.1, 411070, 1.95), (106130, .16, 1.2, 411070, 2.66), (379175, .42, 1., 421791, 4.34), (411070, .62, 1.15, 379175, 2.4)))]
@fx('handstand', -26, pri=1, gap=.1)
def _():
  """Two paws go down, one after the other, and the rest follows."""
  return [end(mix((hit(422854, a, .12, 1.1, 'hp100 lp3000', th=.5), 0, 0), (back(i, .09, 1.1, 'hp160 lp3200'), .002, -4), (hit(422854, b, .12, 1.2, 'hp100 lp3000', th=.5), .085 + .012 * i, -2), (body(130 + 8 * i, .08, k=6), .087 + .012 * i, -5), (fur(.22, 61 + i, 'hp400 lp3500'), .1, -9)), .06) for i, (a, b) in enumerate(((.56, 1.15), (1.15, 1.71), (1.71, .56), (.56, 1.71)))]
@fx('saluting', -29, pri=0, gap=.1)
def _():
  """Fingertips at the brow: a tick, and the air that came with it."""
  return [end(mix((air(.12, 600, 1700, 900, .8, 1.5, 1020 + i), 0, -5), (hit(k, a - .02, .035, .7, 'hp450 lp3800', th=.5), .1, -5), (body(300 + 25 * i, .03, k=8), .1, 0), (back(i + 5, .05, 1.8, 'hp400 lp3500'), .101, -2)), .03) for i, (k, a) in enumerate((SNAP[0], SNAP[1], SNAP[2], SNAP[0]))]
@fx('pawtap', -29, pri=0, gap=.05)
def _():
  """Two fingers on a shoulder."""
  return [end(mix((back(i, .06, 1.4, 'hp200 lp2600'), 0, 0), (body(210 + 15 * i, .04, k=8), 0, -4)), .03) for i in range(5)]
@fx('pat', -27, pri=0, gap=.05)
def _():
  """A flat paw on a back."""
  return [end(mix((back(i, .13, .95 + .05 * (i % 3), 'hp90 lp2600'), 0, 0), (body(135 + 10 * i, .07, k=6), 0, -4), (fur(.1, 71 + i), .0, -10)), .06) for i in range(6)]
@fx('plump', -24.5, pri=1, gap=.15)
def _():
  """Sat down before they meant to."""
  return [end(mix((back(3 * i, .2, .7, 'hp55 lp1500'), 0, 0), (body(88 + 7 * i, .16, 1.4, k=4.5), 0, 0), (hit(422854, a, .2, .8, 'hp80 lp2400', th=.5), .004, -4), (fur(.24, 81 + i, 'hp250 lp2600'), .02, -7)), .1) for i, a in enumerate((.56, 1.15, 1.71))]

if __name__ == '__main__':
  only = set(sys.argv[1:]); y, T, M = J.render(only or None); os.makedirs(W, exist_ok=True); json.dump(M, open(W + '_mouths.json', 'w'))
  import soundfile as sf; sf.write(W + '_mouths-test.wav', y, SR, subtype='FLOAT') if only else J.pack(y, T, 40, 'sfx-mouths', os.path.join(HERE, '../mouths.js'), 'MOUTHS', 'sfx_mouths.py')
