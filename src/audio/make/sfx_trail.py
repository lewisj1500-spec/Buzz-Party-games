"""What came later to the jungle: the run through the leaves between the studio and the games, the nest that counts down, the fruit store, soft palms, a few mouths for the scenes before a game; and what two more places sound like.
  python sfx_trail.py [names…]      writes assets/audio/sfx-trail.mp3 with src/audio/trail.js, and assets/audio/amb-hollow.mp3, amb-store.mp3 (names: only measure these, write nothing)
A file of its own, so that sfx.mp3 and sfx-jungle.mp3 stay as they are. Same tools as sfx_jungle.py; recordings: assets/audio/SOURCES.md, part 'The way through the leaves …'."""
import sys
import sfx_jungle as J
from sfx_jungle import *
J.S.clear()

# ---- the run through the leaves: made of small pieces, so that it can last as long as the next place needs. Left and right are two different takes ----
def leaves(d, seed, pts, dense=9, lo=.8, hi=1.15, spec='hp450 lp9000'):
  """A thicket giving way: many handfuls of leaves over one another."""
  r = R(seed); G = [(411070, .6, .5), (411070, 1.95, .3), (411070, 2.66, .2), (411070, 4.44, .2), (411070, 4.8, .3), (411070, 6.36, .3), (411070, 7.08, .45), (421791, 3.58, .3), (421791, 4.34, .28), (106130, .16, .4), (379175, 2.35, .3)]; n = int(d * dense); l = []
  for i in range(n): k, a, m = G[int(r.integers(len(G)))]; l.append((cut(k, a, m, r.uniform(lo, hi), spec, .03), max(0, (i + r.random()) / dense - .05), r.uniform(-8, 0)))
  return shape(mix(*l), *pts)
@fx('leavesin', -21, .5, -2, pri=2, gap=.0)
def _():
  """The thicket closes behind whoever goes in: from outside to all round in six tenths of a second."""
  return [end(mix((leaves(.95, 600 + i, ((0, .12), (.3, .5), (.62, 1), (.95, 0)), 13), 0, 0), (air(.95, 300, 1100 + 120 * i, 420, .62, 1.1, 610 + i), 0, -8), (hit(400653, (1.32, 2.83)[i], .09, .8, 'hp300 lp5000'), .5, -12)), .25, .03) for i in range(2)]
@fx('brush', -25, pri=0, gap=.03)
def _():
  """One bough, one fern: there before you see it, gone behind the ear."""
  o = []
  for i, (k, a, n, r) in enumerate(((411070, 1.93, .34, 1.), (421791, 3.56, .36, 1.05), (411070, 2.64, .3, .85), (106130, .14, .38, 1.1), (411070, 4.42, .3, 1.1), (421791, 4.32, .34, .95), (411070, 6.33, .34, .95), (379175, 2.32, .34, .9), (411070, 5.68, .3, 1.))):
    o.append(end(mix((shape(cut(k, a, n, r, 'hp420 lp9000 hi5000:-2', .02), (0, .3), (.1, 1), (n * .55, .7), (n, 0)), 0, 0), (air(n, 700 + 90 * (i % 4), 1500 + 130 * (i % 3), 420, .3, 1.2, 620 + i), 0, -9)), .12, .012))
  return o
@fx('bough', -23, pri=1, gap=.1)
def _():
  """Something larger goes past, a trunk or a hanging root: more air than leaf."""
  return [end(mix((air(.52, 260, 760 + 80 * i, 170, .38, 1.1, 640 + i), 0, 0), (cut(77938, .25 + .05 * i, .5, (.92, 1.1, 1., 1.2)[i], 'hp330 lp3500', .1, .25), 0, -5), (shape(cut(k, a, .36, .8, 'hp380 lp7000', .03), (0, .3), (.14, 1), (.36, 0)), .06, -5)), .2, .03) for i, (k, a) in enumerate(((411070, 7.1), (421791, 3.6), (411070, 4.85), (106130, .16)))]
@fx('runstep', -25, pri=0, gap=.05)
def _():
  """A quick bare foot on a leafy track: soft, no heel."""
  return [end(mix((hit(k, a, .15, r, 'hp85 lp2600 peak360:5', th=.5), 0, 0), (body(f, .06, 1.4, k=7), .002, -7), (cut(q, l, .16, 1.15, 'hp700 lp4800', .015), .012, -13)), .07) for k, a, r, f, q, l in ((422854, .56, 1.1, 128, 421791, 1.46), (422854, 1.15, 1.16, 138, 379175, .15), (422854, 1.71, 1.08, 122, 421791, .68), (422854, 1.15, 1.05, 134, 429802, 3.42), (353799, 3.21, 1.2, 126, 429802, 4.13), (422854, .56, 1.24, 142, 429802, 4.86))]
@fx('lift', -20, .9, -3, pri=3, gap=.5)
def _():
  """Out into the open: the leaves part, the air rises with the light and lets go after 0.85 seconds; then only a breath of it is left."""
  o = []
  for i in range(2):
    sw = H('susp', .5, dur=1.2)[:int(SR * .86)][::-1]; rise = shape(eq(sw, 'hp500 lp8500'), (0, 0), (.5, .35), (.84, 1), (.86, .9)); go = noise(1.3, 'hp110 lp900', [(0, .9), (.12, 1), (1, 0)], 660 + i)
    o.append(end(wet(mix((leaves(.95, 650 + i, ((0, .15), (.45, .8), (.72, 1), (.95, 0)), 12), 0, -2), (air(.98, 260, 2300 + 250 * i, 1500, .86, 1.3, 655 + i), 0, -3), (rise, 0, -9), (shape(go, (0, 1), (.4, .35), (1.3, 0)), .84, -9), (body(92, .3, 1.5, k=4), .84, -10), (leaves(.5, 670 + i, ((0, .7), (.5, 0)), 8, .9, 1.3, 'hp1200 lp9500'), .86, -13)), 'forest', -20, .5), .6, .03))
  return o
def ring(x, d, k=.35): return J.ring(x, d, k)
@fx('airloop', -29, loop=1)
def _():
  """The air of whoever runs, with small leaves in it."""
  n = 4.4; r = R(680); u = np.arange(int(SR * n)) / SR; w = 1 + .28 * np.sin(2 * np.pi * u / 1.46) + .12 * np.sin(2 * np.pi * u / .73 + 1); a = eq(st(r.standard_normal(len(u)) * .3), 'hp180 lp1500 peak520:4') * w[:, None]
  return [ring(mix((norm(a), 0, 0), (leaves(4.4, 681, ((0, 1), (4.4, 1)), 10, .9, 1.25, 'hp900 lp7500'), 0, -11)), 4.02)]

# ---- the nest that counts down ----
def wings(d, f, n, seed, w=(1, .62, .42, .22, .15, .09), wander=.035):
  """Many wings at nearly the same speed: n of them, each a little off and never steady. This is what gives a swarm a pitch."""
  r = R(seed); m = int(SR * d); y = np.zeros((m, 2)); u = np.linspace(0, d * 1.6, m)
  for i in range(n):
    k = int(d * 1.6) + 2; q = np.interp(u, np.arange(k), r.standard_normal(k)); fr = f * (1 + wander * r.standard_normal() + wander * .5 * q); ph = 2 * np.pi * (np.cumsum(fr) / SR + r.random()); a = .6 + .4 * np.interp(u, np.arange(k), r.random(k)); p = r.uniform(0, np.pi / 2); z = sum(v * np.sin(ph * (j + 1) + j * r.random() * 6) for j, v in enumerate(w)) * a; y += z[:, None] * np.array([np.cos(p), np.sin(p)])
  return norm(y)
def nest(a, d, r, spec): return mix((clip(164486, a, a + d * r, r, spec, .01, .05), 0, 0), (clip(345793, a % 1.5, a % 1.5 + d * r * .95, r * .95, spec, .01, .05), 0, -3), (clip(94891, 6 + a % 4, 6 + a % 4 + d * r, r, spec, .01, .05), 0, -4))
BUZZ = 1, .9, .8, .6, .45, .35, .25, .18, .12 # how strong the overtones of a wing are: with these it is an insect, with fewer a hum, with several swarms at different pitches an engine
def hive(seed, n, wander=.035): return mix((nest(.3, 4.5, .92, 'hp250 lp6500 hi900:8'), 0, 0), (eq(wings(4.5, 196, n, seed, BUZZ, wander), 'hp200 lp5000 hi700:4'), 0, 0))
@fx('nestloop', -25, loop=1)
def _():
  """They are in there: one clear note, so that it can be heard to climb."""
  return [ring(hive(690, 26), 4.)]
@fx('nestwildloop', -22, loop=1)
def _():
  """They have had enough: the same note, so the climb stays true, but close, and it shakes about nine times a second and never evenly."""
  x = hive(692, 16, .03); n = len(x); r = R(740); k = int(n / SR * 9) + 3; q = np.interp(np.arange(n) * 9 / SR, np.arange(k), r.random(k) ** 1.3); return [ring(np.array(x * (.45 + .55 * q)[:, None], 'float32'), 4.)]
@fx('nestknock', -23, pri=2, gap=.04)
def _():
  """One of them flies against the paper from inside."""
  return [end(mix((hit(k, a, .09, r, 'hp220 lp4200', th=.5), 0, 0), (body(f, .06, 1.25, (1, .4, .3, .1), 7, .001, .8), 0, -4), (hit(400653, b, .06, .9, 'hp700 lp5000'), .001, -9), (shape(nest(1. + .7 * i, .16, 1.5, 'hp250 lp4500'), (0, 1), (.16, 0)), .0, -11)), .05) for i, (k, a, r, f, b) in enumerate(((215473, .05, 1.5, 250, .47), (215473, 3.4, 1.6, 265, 1.32), (215472, .84, 1.4, 240, 2.83), (215473, 4.63, 1.55, 258, 4.14), (215472, 1.83, 1.5, 246, 5.23)))]

# ---- the store: fruit, wood and wicker. No drums, no marimba: it is a quiet afternoon ----
def wicker(d, seed, n, f=1., spec='hp500 lp6500'):
  """A basket under a hand: many small dry creaks of cane."""
  r = R(seed); G = E.KIT + 'vcsl/Idiophones/Struck Idiophones/Guiro/'; x = np.concatenate([E.load0(G + 'Guiro_Slow_rr2_Mid.wav'), E.load0(G + 'Guiro_Med_rr1_Mid.wav')]); m = x.mean(1); w = SR // 200; e = np.array([np.abs(m[i:i + w]).max() for i in range(0, len(m) - w, w)]); on = [i * w for i in range(2, len(e) - 6) if e[i] > .25 * e.max() and e[i] >= e[i - 1] and e[i] > e[i + 1]]; l = []
  for i in range(n): a = on[int(r.integers(len(on)))]; q = x[max(0, a - 90):a + int(.03 * SR)]; k = r.uniform(.5, .95) * f; z = np.arange(int(len(q) / k) - 2) * k; l.append((fade(eq(np.stack([np.interp(z, np.arange(len(q)), q[:, c]) for c in (0, 1)], 1), spec), .001, .02), float(d * (i + r.random()) / n), r.uniform(-11, 0)))
  return norm(mix(*l))
def fruit(i, r=1.): k, a = ((215473, .05), (204026, .02), (215473, 3.4), (204026, 1.71), (215473, 7.82), (204026, 3.79))[i % 6]; return hit(k, a, .16, r, 'hp95 lp3800', th=.5)
@fx('take', -23, pri=2, gap=.04)
def _():
  """Fruit off a leaf or out of a crate: it leaves the others, a hand closes, the wood under it answers softly."""
  return [end(mix((fruit(i, r), 0, 0), (hit(395375, a, .08, r - .1, 'hp200 lp5000'), .004, -5), (H('logl' if i % 2 else 'logh', .25, t, .06), .006, -12), (cut(379175, .15 + .55 * i, .16, 1.2, 'hp900 lp8000', .01), .0, -10), (wicker(.12, 700 + i, 7), .02, -13)), .08) for i, (a, r, t) in enumerate(((.25, 1.2, -5), (1.01, 1.32, -9), (1.77, 1.1, -7), (2.98, 1.25, -4), (.25, 1.38, -6)))]
@fx('swipe', -20.5, pri=2, gap=.06)
def _():
  """Out of somebody else's tray: a quick arm, the cane complains."""
  return [end(mix((cut(w, 0, .22, 1.05, 'hp300 lp7000', .01), 0, 0), (wicker(.26, 710 + i, 22, 1.1), .05, -4), (fruit(i + 1, 1.25), .11, -2), (hit(395375, a, .08, .9, 'hp200 lp6000'), .12, -6)), .1) for i, (w, a) in enumerate(((395368, .25), (60007, 1.01), (60023, 1.77)))]
@fx('tray', -21, .1, -1.5, pri=2, gap=.06)
def _():
  """Home: two or three of them into the woven tray, and the cane settles."""
  return [end(mix((fruit(i, .98), 0, 0), (fruit(i + 2, 1.12), .07 + .012 * i, -3), (fruit(i + 3, 1.2), .15 + .01 * i, -7), (H('cajonl', .3, 3 + i, .08), 0, -9), (wicker(.42, 720 + i, 26, .85), .01, -8), (H('logl', .35, 2, .1), .07, -10), (H('logl', .4, 7, .14), .17, -9)), .15) for i in range(4)]
@fx('tumble', -20, pri=2, gap=.18)
def _():
  """Everything they carried, over the trodden earth."""
  return [end(mix((hit(395375, .25 + .76 * i, .08, .8, 'hp180 lp6000'), 0, -6), *[(fruit(i + j, r.uniform(.95, 1.25)), .03 + .07 * j + r.uniform(0, .03), -1.6 * j) for j in range(5)], (wicker(.3, 730 + i, 12, .9), .02, -14), (hit(353799, (.33, 1.32, 3.21)[i], .2, 1.1, 'hp250 lp5000'), .06, -11)), .14) for i, r in enumerate(R(740 + q) for q in range(3))]

# ---- hands ----
@fx('palms', -27, pri=0, gap=.02)
def _():
  """One soft clap: warm palms, slightly hollow, meeting slowly. Nothing sharp in it."""
  return [end(mix((hit(k, a, .16, r, f'hp170 lp{lp} peak650:4 hi2200:-7', th=.4), 0, 0), (body(f, .05, 1.1, (1, .3, .1), 7, .004, .3), .001, -12)), .08, .004) for k, a, r, lp, f in ((430716, .21, .92, 3400, 230), (430716, 1.58, .98, 3200, 250), (430716, 3.44, .9, 3000, 220), (399666, .6, .86, 2800, 235), (399666, 1.35, .9, 2700, 245), (399666, 2.29, .84, 2800, 225), (399666, 3.26, .88, 2900, 240), (430716, 1.58, .86, 3000, 215))]

# ---- mouths and a finger, for the scenes before a game: breath only, no words; how high each is follows the size of the monkey ----
@fx('shh', -24, pri=1, gap=.1)
def _():
  """A finger on the lips: air between the teeth, a little brighter in the middle, and it stops."""
  return [end(mix((shape(noise(d, f'hp{lo} lp7800 peak{pk}:9', [(0, 1), (1, 1)], 760 + i), (0, 0), (.05, .8), (d * .45, 1), (d * .8, .75), (d, 0)), 0, 0), (shape(noise(d, 'hp1300 lp2600', [(0, 1), (1, 1)], 770 + i), (0, 0), (.09, 1), (d, 0)), 0, -11)), .05, .01) for i, (d, lo, pk) in enumerate(((.52, 2100, 3300), (.46, 2300, 3600), (.58, 2000, 3100)))]
@fx('gulp', -24, pri=1, gap=.02)
def _():
  """Everybody stands still: one short breath in."""
  return [end(mix((cut(319247, .0, .24, r, 'hp350 lp7000', .004, .1), 0, 0), (air(.2, 700, 1700 + 200 * i, 1500, .7, 2.2, 780 + i), .0, -7)), .06, .004) for i, r in enumerate((1., 1.12, .9, 1.05))]
@fx('snigger', -24, pri=1, gap=.1)
def _():
  """Behind a paw: it wants out through the nose."""
  return [end(cut(418368, a, d, r, 'hp280 lp4600 hi3500:-3', .004, .1), .08) for a, d, r in ((13.775, .56, 1.12), (16.13, .56, 1.16), (19.815, .5, 1.08))]
@fx('boop', -24, pri=1, gap=.05)
def _():
  """One finger on a nose, or on paper: dry and small."""
  return [end(mix((hit(395375, a, .07, 1.5, 'hp260 lp3400', th=.5), 0, 0), (body(f, .11, 1.12, (1, .3, .1), 5, .003, .6), .001, 1)), .05) for a, f in ((.25, 330), (1.01, 360), (1.77, 310), (2.98, 345))]

# ---- two more places: a bed without events that would come round again; the creak in the tree is played live ----
AMB = {}
def hollow():
  """Blue dusk at the tree: one thin line of insects, two slow crickets a long way off, and the tree itself, which hums."""
  secs = 16; far = lambda k, r, spec: eq(clip(k, 0, None, r, None, .05, .05), spec)
  def lay(x, p, g): x = x.mean(1); x = x / (np.sqrt((x ** 2).mean()) + 1e-6) * .05 * db(g); return np.resize(np.roll(x, -int(p * SR)), int(secs * SR))
  thin, slow = far(429181, .8, 'hp2200 lp5200 hi4000:-4'), far(134772, .72, 'hp1500 lp3600'); a = np.stack([lay(thin, 1, -2) + lay(slow, 0, 0), lay(thin, 7, -2) + lay(slow, 5.3, -3)], 1); u = np.arange(int(secs * SR)) / SR
  hum = ring(mix((eq(wings(secs + .8, 104, 40, 695, wander=.03), 'lp1000'), 0, 0), (eq(wings(secs + .8, 156, 14, 696, wander=.03), 'lp1000'), 0, -9)), secs, .6); hum = hum / np.sqrt((hum ** 2).mean()) * .05 * db(3) * (.8 + .2 * np.sin(2 * np.pi * u / 8))[:, None]; return fade(hum + a + .2 * a[:, ::-1], .05, .05)
AMB['hollow'] = hollow
def store():
  """Late sun: a light wind in large leaves, small birds far behind the trees, and once in a while the long call of a koel."""
  secs = 18; u = np.arange(int(secs * SR)) / SR; swell = lambda p: (.55 + .45 * np.sin(2 * np.pi * (u / 9 + p)) ** 2)
  def lay(k, p, g, spec, r=1.): x = clip(k, 0, None, r, spec, .05, .05).mean(1); x = x / (np.sqrt((x ** 2).mean()) + 1e-6) * .05 * db(g); return np.resize(np.roll(x, -int(p * SR)), len(u))
  y = np.stack([lay(390849, 0, 0, 'hp700 lp6500 hi2500:4') * swell(0) + lay(427085, 2, -7, 'hp2200 lp6000'), lay(390849, 4.4, 0, 'hp700 lp6500 hi2500:4') * swell(.3) + lay(427085, 9, -9, 'hp2200 lp6000')], 1)
  for t, a, g, p in ((3.2, .0, -27, -.6), (4.95, 1.83, -28, -.6), (12.4, 3.6, -30, .7)): x = wet(clip(398080, a, a + .85, .93, 'hp700 lp2600', .03, .2), 'forest', -5, .8); i = int(t * SR); c = (p + 1) * np.pi / 4; y[i:i + len(x)] += x * db(g) * np.array([np.cos(c), np.sin(c)])
  return fade(y + .3 * y[:, ::-1], .05, .05)
AMB['store'] = store

def places(names=('hollow', 'store'), write=True):
  import soundfile as sf; P_ = {}
  for n in names:
    x = np.asarray(AMB[n](), 'float32'); x = x * db(-24 - E.lufs(x)); x = x * E.limit(x, .32); P_[n] = round(-38 - float(E.lufs(x)), 1); print(n, 'plays at', P_[n], 'peak', round(float(np.abs(x).max()), 2), flush=True); os.makedirs(W, exist_ok=True); sf.write(W + f'_amb-{n}.wav', x, SR, subtype='FLOAT')
    if write: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', W + f'_amb-{n}.wav', '-ar', '32000', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', '56k', '-map_metadata', '-1', os.path.join(OUT, f'amb-{n}.mp3')], check=True)
  return P_
if __name__ == '__main__':
  only = set(sys.argv[1:]); amb = [n for n in AMB if n in only] if only else list(AMB); y, T, M = J.render(only or None) if not only or only - set(AMB) else (None, {}, {}); json.dump(M, open(W + '_trail.json', 'w')); A = places(amb, not only)
  if not only: J.pack(y, T, 50, 'sfx-trail', os.path.join(HERE, '../trail.js'), 'TRAIL', 'sfx_trail.py', '/** what the two later places sound like, dB, beside PLACES in tracks.js */\nexport const NEARBY = ' + json.dumps(A) + ';\n')
