"""The music of the short scenes that open the jungle games: one file for each, out of the same band, key and pace as the bed that follows.
  python cues.py render [names…]     renders the parts to $WORK (names: chase, or chase.open for one part)
  python cues.py pack                writes assets/audio/cue-*.mp3 and src/audio/cues.js
A cue has four parts: open (runs with the picture from its first frame), joke and sign (single hits, told when), hold (goes round, quietly, until the bed of the game takes over).
The times in the remarks are seconds from the start; what the picture does is in src/scene/games/_sketches.js."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
import engine as E
from engine import Bed, SR
HERE = os.path.dirname(os.path.abspath(__file__)); W = os.environ.get('WORK', '/tmp/mus/r/'); OUT = os.path.join(HERE, '../../../assets/audio/'); PAD = .1
C = {}  # name: {bpm, bars of the hold, how loud (LUFS) open, hold, joke, sign (the last two: their loudest 0.2 s), and what is played}
def cue(name, bed, bpm, **k):
  def d(f): C[name] = dict(bed=bed, bpm=bpm, make=f, **k); return f
  return d
class At:
  """a part whose notes are put by the clock: b(1.65) = the beat at 1.65 s"""
  def __init__(s, name, bpm, secs, **k): s.b = Bed(name, bpm, max(1, int(np.ceil(secs * bpm / 240))), loop=False, **{'room': 'forest', 'tail': .2, 'lufs': -20, **k}); s.q = 60 / bpm; s.secs = secs
  def __call__(s, t): return t / s.q
  def tr(s, *a, **k): return s.b.tr('m', *a, **k)
def roll(tr, a, b, v0, v1, step, tune=0, dur=0, even=1.):
  """a roll by hand from beat a to beat b, swelling"""
  n = max(2, round((b - a) / step))
  for i in range(n): u = i / n; tr.at(a + (b - a) * u, tune, dur, v0 + (v1 - v0) * u ** 1.4 * (1 if i % 2 == 0 else even))
  return tr
def line(tr, a, notes, step, dur, vel, tr2=0, cents=None):
  """notes one after another, `step` beats apart; None rests; (note, loudness)"""
  for i, n in enumerate(notes):
    if n is None: continue
    m, v = n if isinstance(n, tuple) else (n, 1); m = E.midi(m) if isinstance(m, str) else m; tr.at(a + i * step, m + tr2, dur, min(1, vel * v), 0 if cents is None else cents[i % len(cents)])
  return tr
def chordat(tr, a, notes, dur, vel):
  for n in notes: tr.at(a, E.midi(n) if isinstance(n, str) else n, dur, vel)
  return tr

@cue('chase', 'stampeder', 164, loud=(-25, -27, -16, -15), short=2.4, bars=4)
def _(part):
  """Run For It, E minor. A stone that hums, two creaks (0.8, 3.2), nobody breathes; it goes (5.15) and the drums with it, and at the sign (5.95) the gallop is there."""
  if part == 'open':
    x = At('chase-open', 164, 8, room='hall'); c = x.tr('vctrem', -5, -.2, verb=-12, eq='lp1800'); c.at(0, 40, x(3.1), .4); c.at(x(4.7), 40, x(3.3), .45); c.at(x(4.7), 41, x(3.3), .35)
    x.tr('cb', -4, 0, verb=-20, eq='lp900').at(0, 28, x(3.1), .5).at(x(4.6), 28, x(3.4), .5)
    g = x.tr('giant', -5, 0, verb=-13, eq='hp30 lp1400'); roll(g, x(.05), x(3.0), .12, .34, .5, even=.8); roll(g, x(4.6), x(8), .06, .45, .5, even=.8)
    h = x.tr('framem', -5, 0, verb=-12, eq='lp1600')  # the heart: only after the second creak
    for t in (3.55, 4.15, 4.72, 5.26, 5.78, 6.28, 6.76, 7.22, 7.66): h.at(x(t), 0, 0, .55); h.at(x(t + .16), 0, 0, .35)
    line(x.tr('marimba', -9, .25, verb=-9), x(1.25), ['E4', 'B3', 'E4', 'G4', None, None, 'F#4', 'D#4'], .5, .3, .5)  # somebody leans on it as if it were nothing
    x.tr('vlntrem', -14, .4, verb=-6, eq='hp500').at(x(3.3), 88, x(4.6), .35).at(x(3.3), 89, x(4.6), .25); x.tr('woodl', -17, -.4, verb=-8).at(x(.8), -5, 0, .5).at(x(3.2), -6, 0, .7); return x
  if part == 'joke':
    x = At('chase-joke', 164, 2.6); g = x.tr('giant', 0, 0, verb=-12, eq='hp32'); g.at(0, 0, 0, 1); roll(g, x(.36), x(2.6), .5, 1, .5, even=.7); t = x.tr('toml', -2, -.3, verb=-13); t.at(0, 0, 0, .9); roll(t, x(.2), x(2.6), .3, .95, .25, even=.65); roll(x.tr('djopen', -3, .3, verb=-13), x(.4), x(2.6), .3, .9, .25, even=.75)
    line(x.tr('tbn', -6, -.2, verb=-10), x(.36), ['E2', 'F2', 'F#2', 'G2', 'A2', 'A#2', 'B2'], .85, .8, .7, 12); x.tr('vctrem', -6, .2, verb=-10).at(x(.1), 40, x(2.4), .7).at(x(.1), 47, x(2.4), .7); return x
  if part == 'sign':
    x = At('chase-sign', 164, 2.4); b = x.tr('tbnstac', -2, -.3, verb=-9); t = x.tr('tptstac', -6, .3, verb=-9); chordat(b, 0, ['E3', 'B3', 'G3'], .7, .95); chordat(t, 0, ['G4', 'B4', 'E5'], .7, .9); x.tr('tuba', -3, 0, verb=-13).at(0, 40, .8, .95)
    line(x.tr('horn', -4, 0, verb=-8), 0, ['E4'], 1, 1.2, .95); line(x.tr('horn', -4, 0, verb=-8), 1.5, ['G4', 'B4'], .5, .5, .8); x.tr('horn', -4, 0, verb=-8).at(2.5, 76, 2, .85); x.tr('giant', 0, 0, verb=-12, eq='hp32').at(0, 0, 0, 1); x.tr('toml', -3, .2, verb=-12).at(0, 0, 0, .95); x.tr('crash', -12, .2, verb=-12).at(0, 0, 1.5, .7); return x
  b = Bed('chase-hold', 164, 4, room='forest', lufs=-20).stem('m', 4); CH = 'Em | Em | C | D'
  b.tr('m', 'djopen', 0, -.2, eq='hp50', verb=-14).beat(0, '7..47..47..47..4', times=4); b.tr('m', 'djhi', -5, .3, eq='hp120', verb=-13).beat(0, '..44..44..44..45', times=4); b.tr('m', 'kick', -2, eq='lp3000', verb=-26).beat(0, '8.......8.......', times=4); b.tr('m', 'shaker', -15, .5).beat(0, '6.446.446.446.44', times=4)
  b.tr('m', 'bass', -1, eq='hp38 peak90:2 peak800:3 lp4000', verb=-40, comp=(-20, 3)).bass(0, CH, 'R-rrR-rrR-rrR-r-', vel=.65); b.tr('m', 'vcspic', -8, -.35, verb=-13).bass(0, CH, 'r.rrr.rrr.rrr.rr', lo=40, vel=.5); return b

@cue('creep', 'creep', 72, loud=(-31, -33, None, -27), short=3.75, bars=2, joke=False)
def _(part):
  """Let It Lie, D minor. Next to nothing: a drop of bass for a step, and from the open eye (5.55) nothing at all. The sign (6.95) is a breath let go."""
  if part == 'open':
    x = At('creep-open', 72, 8.4, room='night'); line(x.tr('cbpizz', 0, 0, verb=-13, eq='hp40 peak110:3'), 0, ['D2'], 1, .6, .6); line(x.tr('cbpizz', 0, 0, verb=-13, eq='hp40 peak110:3'), x(1.67), ['A2', None, 'D2', None, 'G#2', 'A2', None, 'Bb2'], 1, .6, .55)
    k = x.tr('kalimba', -5, -.25, verb=-5, eq='hp120'); k.at(x(.83), E.midi('D5'), 1, .5).at(x(2.08), E.midi('A4'), 1, .4).at(x(4.6), E.midi('G#4'), 1, .45); p = x.tr('vlapizz', -8, .3, verb=-9); p.at(x(1.25), 65, .4, .4).at(x(2.92), 64, .4, .4); x.tr('cb', -14, -.1, eq='lp800', verb=-9).at(x(3.2), 38, x(5), .35); x.tr('vibesbow', -13, .4, verb=-4).at(x(3.4), 80, x(5), .35); return x
  if part == 'sign':
    x = At('creep-sign', 72, 3.2, room='night'); x.tr('giant', -4, 0, eq='lp420 hp30', verb=-10).at(0, 0, 0, .5); line(x.tr('cbpizz', 0, 0, verb=-12, eq='hp40 peak110:3'), 0, ['D2'], 1, 1.5, .75); k = x.tr('kalimba', -4, -.2, verb=-5, eq='hp120'); k.at(0, 74, 2, .6).at(.06, 77, 2, .45).at(1, 81, 2, .4); x.tr('vcpizz', -6, .2, verb=-10).at(0, 50, .8, .5).at(0, 57, .8, .4); return x
  b = Bed('creep-hold', 72, 2, room='night', lufs=-24).stem('m', 2); b.tr('m', 'cbpizz', 0, 0, eq='hp40 peak110:3', verb=-13).mel(0, "D2:.5' - -:1 A2:.5' - -:1 | D2:.5' - F2' - G#2' - A2' -", .55); b.tr('m', 'framem', -5, 0, eq='lp1300', verb=-14).beat(0, '6.3.....6.3.....', times=2); b.tr('m', 'vlapizz', -8, .3, verb=-10).mel(0, "-:1 F4:.5' - -:1 F4:.5' - | -:1 F4:.5' - -:1 E4:.5' -", .4); return b

@cue('shove', 'brawl', 100, loud=(-24, -26.5, -21, -15), short=3.95, bars=2)
def _(part):
  """Off You Go, D minor. Two who take a duel far too seriously: skins and low brass square up, a bow (2.75), a leap (3.0), a landing (3.5), then one long roll, for one finger (5.0). It stops. A splash. And round again, up to the sign (7.2)."""
  if part == 'open':
    x = At('shove-open', 100, 8); g = x.tr('giant', 0, 0, eq='hp35 peak70:3', verb=-13); s = x.tr('snare', -7, .1, eq='hp160', verb=-13); o = x.tr('tbnstac', -2, -.25, eq='peak1800:3', verb=-11); tu = x.tr('tuba', -5, 0, verb=-14)
    for b, v in ((0, .85), (1.5, .6), (2, .85), (4, .9), (5.9, 1)): g.at(b, 0, 0, v)
    for b, v in ((.5, .35), (.75, .35), (1, .6), (2.5, .35), (2.75, .35), (3, .65), (3.25, .3), (3.5, .4), (3.75, .5), (4, .8)): s.at(b, 0, 0, v)
    line(o, 0, ['D3', None, None, 'F3', 'G#3', None, 'A3', None, 'D3'], .5, .4, .8); line(tu, 0, ['D2', None, None, 'F2', 'G#2', None, 'A2', None, 'D2'], .5, .4, .75, 12); line(x.tr('balafon', -7, .3, verb=-11), 2, ["D5", "D5", "F5", "D5", ("G#5", 1.2)], .25, .2, .6)
    roll(x.tr('toml', -4, -.2, verb=-12), x(3.0), x(3.45), .3, .75, .25)  # through the air
    roll(x.tr('snare', -2, .05, eq='hp170', verb=-12), x(3.95), x(8), .1, .75, .125, even=.8); x.tr('timp', -9, 0, verb=-9).at(x(3.95), 45, .4, .3); roll(x.tr('giantrim', -16, .4, verb=-9), x(4.4), x(8), .2, .5, 1); return x
  if part == 'joke':
    x = At('shove-joke', 100, 3.4); x.tr('claves', -8, .2, verb=-10).at(0, 0, 0, .7); line(x.tr('upright', -1, 0, eq='hp38 peak90:3', verb=-26), x(.98), ['A2', 'G#2', 'D2'], .5, .3, .75); line(x.tr('balafon', -6, .25, verb=-11), x(.98), ['A4', 'G#4', 'D4'], .5, .25, .55)
    roll(x.tr('snare', -5, .05, eq='hp170', verb=-12), x(1.75), x(3.4), .12, .8, .125, even=.8); x.tr('timp', -8, 0, verb=-9).at(x(1.75), 45, .6, .4); return x
  if part == 'sign':
    x = At('shove-sign', 100, 2.6); x.tr('giant', 0, 0, verb=-12, eq='hp32').at(0, 0, 0, 1).at(1.5, 0, 0, .6).at(2, 0, 0, .8); chordat(x.tr('tbn', -2, -.25, verb=-10), 0, ['D3', 'A3', 'F3'], .8, .95); x.tr('horn', -6, .3, verb=-8).at(0, 62, .9, .9).at(0, 57, .9, .8); x.tr('tuba', -3, 0, verb=-13).at(0, 38, .7, .95).at(1.5, 44, .3, .7).at(2, 45, .5, .8); x.tr('tbnstac', -5, -.2, verb=-10).at(1.5, 56, .3, .75).at(2, 57, .4, .8); x.tr('crash', -12, .3, verb=-13).at(0, 0, 1.6, .7); x.tr('snare', -8, .1, eq='hp160', verb=-13).at(0, 0, 0, .9); return x
  b = Bed('shove-hold', 100, 2, room='forest', lufs=-20).stem('m', 2); b.tr('m', 'giant', 0, 0, eq='hp35 peak70:3', verb=-13).beat(0, '8.....6.7.......|8.....6.7...5.6.'); b.tr('m', 'djhi', -6, .3, eq='hp120', verb=-12).beat(0, '..4....45..4..54', times=2); b.tr('m', 'logl', -7, -.5, verb=-12).beat(0, '6..5....6..5..4.', times=2); b.tr('m', 'logh', -8, -.4, verb=-12).beat(0, '......6.....6..5', times=2); b.tr('m', 'giantrim', -12, .4, verb=-10).beat(0, '....7.......7...', times=2)
  b.tr('m', 'upright', -1, eq='hp38 peak90:3', verb=-30).bass(0, 'Dm | Dm', 'R--...8.r---....|R--...8.r---5.a.', vel=.7); return b

@cue('vines', 'mini1', 118, loud=(-26, -27, -19, -16), short=3.2, bars=2)
def _(part):
  """Look Out Below, A minor. It is a long way down: a high bowed note, a plucked line that can't keep its balance, two looks over the edge (2.6 and 4.9: it tips), and a head that is in the way (5.5)."""
  if part == 'open':
    x = At('vines-open', 118, 8, room='hall'); w = (0, 28, -10, -34, 12, 38, -22, 6); L = ['A4', 'E5', 'C5', 'G5', 'E5', 'B5', 'G5', 'D6']
    for g, p, i, tr2, v in ((-2, -.3, 'mbira', 0, .6), (-8, .35, 'harp', 0, .45)):
      t = x.tr(i, g, p, eq='hp150', verb=-9, loose=9); line(t, x(.35), L, .5, .9, v, tr2, w); line(t, x(2.6), ['C6', 'A5', 'F5', 'D5', 'B4', 'G#4'], .25, .6, v, tr2, w)  # there it goes
      line(t, x(3.75), ['A4', None, 'E5', 'D#5'], .5, .8, v * .9, tr2, w); line(t, x(4.75), ['E5', 'G5', 'B5', 'C6', 'D6', 'D#6', 'E6', 'F6', 'E6', 'F6', 'E6', 'F6', 'E6', 'F6'], .25, .5, v, tr2, w)
    x.tr('vibesbow', -12, .35, verb=-4).at(0, 88, x(3.4), .45).at(x(3.6), 87, x(4), .45); x.tr('cb', -15, 0, eq='lp900', verb=-14).at(0, 33, x(3.3), .45).at(x(3.6), 32, x(4), .5); x.tr('vlntrem', -15, -.4, verb=-6, eq='hp400').at(x(1.2), 76, x(1.6), .35).at(x(4.75), 83, x(3), .4); x.tr('djopen', -6, .1, eq='hp55', verb=-12).at(x(3.6), 0, 0, .5).at(x(3.75) + .75, 0, 0, .35); return x
  if part == 'joke':
    x = At('vines-joke', 118, 2.2, room='hall'); t = x.tr('mbira', 0, -.2, eq='hp120', verb=-10); chordat(t, 0, ['G#4', 'A4', 'D5'], .6, .85); line(t, .5, ['F5', 'D5', 'B4', 'G#4', 'F4', 'D4'], .25, .5, .6, 0, (20, -30, 34, -38, 30, -20)); x.tr('marimba', -3, .2, verb=-11).at(0, 56, .5, .85).at(0, 62, .5, .7); x.tr('logl', -4, 0, verb=-12).at(0, 0, 0, .8); x.tr('upright', -3, 0, verb=-24, eq='hp38').at(2.5, 40, .6, .7).at(3, 28, 1.2, .6); return x
  if part == 'sign':
    x = At('vines-sign', 118, 2.4); m = x.tr('mbira', -1, -.3, verb=-10, eq='hp140'); chordat(m, 0, ['A4', 'E5', 'G5'], 1, .9); line(m, .75, ['C5', 'D5', 'E5'], .25, .3, .7); m.at(1.5, 81, 1, .8); chordat(x.tr('recstac', -5, .2, eq='hp300', verb=-8), 0, ['A5', 'E5'], .3, .9); x.tr('recstac', -5, .2, eq='hp300', verb=-8).at(1.5, 81, .3, .7); chordat(x.tr('marimba', -3, .35, verb=-11), 0, ['A3', 'E4', 'C5'], .6, .85); x.tr('upright', 0, 0, verb=-24, eq='hp38 peak90:2').at(0, 33, 1, .95).at(1.5, 45, .5, .75); x.tr('djopen', -1, .1, verb=-13).at(0, 0, 0, 1).at(1.5, 0, 0, .7); x.tr('djhi', -5, .35, verb=-12).at(.75, 0, 0, .5).at(1, 0, 0, .6).at(1.25, 0, 0, .7); return x
  b = Bed('vines-hold', 118, 2, room='forest', lufs=-20).stem('m', 2); b.tr('m', 'mbira', -4, -.3, eq='hp150', verb=-13).mel(0, "A4:.5 E5:.25 C5 E4:.5 G4:.25 A4 C5:.5 E5:.25 G4 A4:.5 C5 | A4:.5 E5:.25 C5 E4:.5 G4:.25 A4 D5:.5 C5:.25 A4 G4:.5 E4", .5); b.tr('m', 'upright', 0, eq='hp38 peak90:2', verb=-28).bass(0, 'Am7 | Am7', 'R--..8.5r--...a.|R--..8.5r--.7.5.', vel=.62); b.tr('m', 'djopen', -4, .1, eq='hp55', verb=-15).beat(0, '7.....5.7..5....', times=2); b.tr('m', 'shaker', -17, .5).beat(0, '6.3.6.3.6.3.6.3.', times=2); return b

@cue('paint', 'painter', 106, loud=(-25, -26.5, -21, -15.5), short=3.3, bars=2)
def _(part):
  """Paint Job, G7 with a swing. Somebody is pleased with the wall; from 1.45 somebody else walks across it, two steps to the beat, every one a little higher; 4.15: seen. Then only a finger that taps. Something wet flies (5.5 to 6)."""
  sw = dict(swing=.56, grid=16)
  if part == 'open':
    x = At('paint-open', 106, 8.2, **sw); m = x.tr('marimba', -1, .2, eq='hp140', verb=-12); line(m, 0, ['G3', 'B3', 'D4', 'F4', ('G4', 1.2)], .5, .35, .65); x.tr('shaker', -13, .45).at(0, 0, 0, .7).at(1, 0, 0, .7).at(2, 0, 0, .7); x.tr('bass', -4, 0, eq='hp38 lp4000', verb=-40).at(0, 31, .5, .7).at(1.5, 29, .3, .5).at(2, 31, .5, .7)
    S = ['G3', 'D4', 'G#3', 'D#4', 'A3', 'E4', 'A#3', 'F4', 'B3']; t = x(1.46)  # on tiptoe: one paw low, one paw high
    line(x.tr('vcpizz', -2, -.3, verb=-12), t, [S[i] if i % 2 == 0 else None for i in range(9)], .5, .3, .7); line(x.tr('vlapizz', -3, .3, verb=-12), t, [S[i] if i % 2 else None for i in range(9)], .5, .3, .65); line(m, t, S, .5, .2, .4); line(x.tr('stick', -12, .1, eq='hp200', verb=-12), t + .5, [(0, .7), None, (0, .7), None, (0, .8), None, (0, .8)], .5, 0, .6)
    line(x.tr('flutestac', -6, .15, eq='hp300', verb=-9), t + 1.5, ['D5', 'F5', None, None, None, None, 'E5', 'G5'], .25, .2, .6)
    line(x.tr('tuba', -5, 0, verb=-13), x(4.2), ['C#3'], 1, .5, .8); x.tr('marimba', -3, .2, verb=-11).at(x(4.2), 61, .4, .7).at(x(4.2), 55, .4, .6); k = x.tr('stick', -9, -.1, eq='hp250', verb=-11)
    for i in range(12): k.at(x(4.75) + i * .5, 0, 0, .35 + .03 * i)
    roll(x.tr('conga', -9, -.35, eq='hp120', verb=-12), x(4.75), x(8.2), .12, .55, .25, even=.7); return x
  if part == 'joke':
    x = At('paint-joke', 106, 2.6, **sw); line(x.tr('tuba', -1, 0, verb=-12), x(.32), ['D3', 'C#3', 'C3', 'B2'], .5, .42, .8); line(x.tr('bass', -3, 0, verb=-40, eq='hp38 lp4000'), x(.32), ['D2', 'C#2', 'C2', 'B1'], .5, .4, .7); line(x.tr('vcpizz', -5, -.2, verb=-12), x(.32), ['F3', 'E3', 'D#3', 'D3'], .5, .3, .6); x.tr('conga', -6, -.3, verb=-12).at(x(.32) + 2.25, 0, 0, .5).at(x(.32) + 2.5, 0, 0, .6).at(x(.32) + 2.75, 0, 0, .7); return x
  if part == 'sign':
    x = At('paint-sign', 106, 2.4, **sw); chordat(x.tr('tptstac', -4, .3, eq='peak2500:2', verb=-9), 0, ['B4', 'F5', 'D5'], .4, .95); chordat(x.tr('tbnstac', -3, -.3, verb=-10), 0, ['G3', 'F4', 'B3'], .4, .95); x.tr('tuba', -3, 0, verb=-13).at(0, 43, .5, .95).at(1.5, 41, .3, .7).at(1.75, 42, .3, .7).at(2, 43, .5, .9); f = x.tr('flutestac', -3, .15, eq='hp300', verb=-9); f.at(0, 79, .3, .9); line(f, .75, ['D5', 'E5', 'F5', 'F#5', None, 'G5'], .25, .2, .75); x.tr('kick', -1, 0, eq='lp5000', verb=-26).at(0, 0, 0, 1).at(2, 0, 0, .8); x.tr('snare', -5, .1, eq='hp160', verb=-12).at(0, 0, 0, .9); x.tr('clap', -9, 0, eq='hp500', verb=-9).at(0, 0, 0, .9).at(2, 0, 0, .7); c = x.tr('conga', -3, -.35, eq='hp120', verb=-13); [c.at(b, 0, 0, v) for b, v in ((0, .9), (.75, .5), (1, .6), (1.25, .6), (1.5, .7), (2, .8))]; return x
  b = Bed('paint-hold', 106, 2, room='forest', lufs=-20, **sw).stem('m', 2); b.tr('m', 'kick', -1, eq='lp4500', verb=-26).beat(0, '8.....3.7..6....|8.....3.7..6..4.'); b.tr('m', 'stick', -7, .1, eq='hp200', verb=-13).beat(0, '....7.......7...', times=2); b.tr('m', 'conga', -5, -.35, eq='hp120', verb=-14).beat(0, '..3.6..35.3.6.53|..3.6..35.4.7575'); b.tr('m', 'bass', 0, eq='hp38 peak90:2 peak800:3 lp4500', verb=-40, comp=(-20, 3)).bass(0, 'G7 | G7', 'R-.x..8.R-.r.7-5|R-.x..8.r-.5-7-a', vel=.65); b.tr('m', 'marimba', -9, .3, eq='hp160', verb=-12).comp_(0, 'G7 | G7', '..5..5..5..5.4..', lo=60, vel=.5, n=3); return b

@cue('hornets', 'hornets', 124, loud=(-26, -26.5, -17, -17), short=3.3, bars=4)
def _(part):
  """Pass It On, E minor that will not settle. Dusk; something hums. A finger (1.4), a creak (2.4), it falls (2.6) and goes from hand to hand (3.4, 3.85, 4.3, 4.75), every time another voice, further to the right. The last one thinks it is a present: a little major (5.2). It is not (6.65)."""
  if part == 'open':
    x = At('hornets-open', 124, 8.2); z = x.tr('vlatrem', -7, -.3, eq='hp350 hi3500:3', verb=-11); z.at(0, 64, x(2.5), .35).at(x(1.4), 65, x(1.1), .4).at(x(2.7), 64, x(2.5), .45).at(x(2.7), 65, x(2.5), .4); z.at(x(5.25), 64, x(2.9), .3); x.tr('cb', -9, 0, eq='lp900', verb=-14).at(0, 28, x(2.5), .4).at(x(5.2), 28, x(3), .35)
    p = x.tr('marimba', -5, -.2, eq='hp200', verb=-13); line(p, x(.48), ['E4', None, 'B4', None, 'F4'], .5, .3, .5); line(x.tr('claves', -13, .5, verb=-9), x(1.4), [(0, 1), None, (0, .8)], .2, 0, .5); line(x.tr('upright', -3, 0, eq='hp38', verb=-24), x(2.62), ['E2', None, 'F2', 'E2'], .4, .3, .75)
    for i, (t, n, inn, pan) in enumerate(((3.4, ['E4', 'F4', 'E4', 'B3'], 'vcpizz', -.8), (3.85, ['G4', 'A4', 'G4', 'E4'], 'vlapizz', -.3), (4.3, ['B4', 'C5', 'B4', 'G4'], 'clarstac', .3), (4.75, ['E5', 'F5', 'E5', 'B4'], 'vlnpizz', .8))): line(x.tr(inn, -1 + .5 * i, pan, verb=-11), x(t), n, .23, .2, .7); x.tr('dark3', -6, pan * .6, verb=-12).at(x(t), 0, 0, .55 + .1 * i)
    k = x.tr('mbira', -2, .3, eq='hp200', verb=-8); line(k, x(5.24), ['E5', 'G#5', 'B5', 'E6', 'D#6', 'B5'], .5, .8, .6); line(k, x(6.72), ['C#6', 'A5', 'F#5', 'G5', 'E5', 'F5'], .5, .5, .5); line(x.tr('harp', -7, -.2, verb=-9), x(5.24), ['E4', None, 'B4', None, 'G#4', None, 'A4'], .5, .9, .5); return x
  if part == 'joke':
    x = At('hornets-joke', 124, 1.6); c = x.tr('clarstac', -2, .15, verb=-10); p = x.tr('piccstac', -9, .4, verb=-10); r = ['F6', 'E6', 'F6', 'D#6', 'F6', 'E6', 'F6', 'D#6', 'F6', 'E6', 'F6', 'F#6']; line(c, 0, r, .2, .15, .85); line(p, 0, r, .2, .15, .6); z = x.tr('vlntrem', -4, -.3, eq='hp400', verb=-10); z.at(0, 76, x(1.5), .8).at(0, 77, x(1.5), .8); x.tr('vlatrem', -5, .3, verb=-10).at(0, 70, x(1.5), .8).at(0, 71, x(1.5), .7); x.tr('dark3', -1, 0, verb=-12).at(0, 0, 0, 1); roll(x.tr('timbh', -8, .3, verb=-12), .2, x(1.6), .4, .8, .2); x.tr('tbnstac', -4, -.2, verb=-10).at(0, 53, .4, .9).at(0, 46, .4, .9); return x
  if part == 'sign':
    x = At('hornets-sign', 124, 2.3); chordat(x.tr('tbnstac', -3, -.3, verb=-10), 0, ['E3', 'B3', 'F4'], .4, .95); chordat(x.tr('tptstac', -6, .3, verb=-9), 0, ['B4', 'E5', 'F5'], .4, .9); c = x.tr('clarstac', -2, .15, verb=-10); c.at(0, 88, .3, .9); line(c, 1, ['B5', 'C6', 'B5', 'G5', 'E5'], .25, .2, .75); x.tr('piccstac', -9, .4, verb=-10).at(0, 88, .3, .8); u = x.tr('upright', 0, 0, eq='hp38 peak90:2', verb=-24); u.at(0, 28, .8, .95).at(1.5, 29, .3, .7).at(2, 28, .8, .85); x.tr('kick', -1, 0, verb=-20, eq='lp4000').at(0, 0, 0, 1).at(2, 0, 0, .8); x.tr('dark3', -4, .35, verb=-12).at(0, 0, 0, .95).at(1.5, 0, 0, .5).at(1.75, 0, 0, .6).at(2, 0, 0, .8); x.tr('crash', -14, -.2, verb=-13).at(0, 0, 1.4, .7); return x
  b = Bed('hornets-hold', 124, 2, room='forest', lufs=-20).stem('m', 2); b.tr('m', 'upright', 0, eq='hp38 peak90:2', verb=-30).bass(0, 'Em | Em', 'R...8...r...8.a.|R...8...r.5.8.7.', vel=.62); b.tr('m', 'kick', -4, eq='lp2500', verb=-26).beat(0, '7.......7.......', times=2); b.tr('m', 'sshaker', -14, .5).beat(0, '4232423432324232', times=2); b.tr('m', 'dark3', -8, .35, verb=-13).beat(0, '....5..3....5.33', times=2); O = "E4:.25' F4' E4' B3' E4' G4' E4' B3' E4' F4' E4' B3' G4' E4' B3' G3'"; b.tr('m', 'marimba', -7, -.2, eq='hp150', verb=-14).mel(0, O + ' | ' + O, .5); b.tr('m', 'vlatrem', -15, -.4, eq='hp400', verb=-12).at(0, 64, 3.9, .3).at(4, 65, 3.9, .35); return b

@cue('heist', 'heist', 96, loud=(-24.5, -26.5, -17, -15.5), short=3.3, bars=2)
def _(part):
  """Banana Bandits, C minor on tiptoe. A walking bass that looks over its shoulder; one is missing (3.05); two pull (3.45 to 5.4), up by a semitone each time, and sit down. Not a sound. Where is the rest? (6.55) Oh. (6.85)"""
  sw = dict(swing=.62)
  if part == 'open':
    x = At('heist-open', 96, 7.6, **sw); u = x.tr('upright', 1, eq='hp38 peak100:2 peak900:2', verb=-24, comp=(-18, 3)); line(u, 0, ['C2', 'D#2', 'G2', 'A2', 'G2', 'F#2'], .84, .7, .75)  # 0 to 3 s
    c = x.tr('clap', -14, .1, eq='hp900 lp7000', verb=-9); [c.at(.84 * i, 0, 0, .7) for i in (1, 3, 5)]; line(x.tr('cabasa', -15, .45), 0, [(0, 1), None, (0, .8), (0, 1.1)] * 3, .42, 0, .55); line(x.tr('dark1', -7, -.3, verb=-13), 0, [(0, 1), None, None, None, None, (0, .6), (0, 1)], .84, 0, .6)
    B = x.tr('bsnstac', -1, -.2, verb=-11); line(B, x(1.65), ['C4', 'Eb4', 'G4', 'F#4'], .42, .25, .75); K = x.tr('clarstac', -4, .25, verb=-11); line(K, x(3.08), ['G5'], 1, .2, .7)  # got one
    for i, t in enumerate((3.45, 3.95, 4.42, 4.86)): line(B, x(t), [60 + i, 63 + i], .36, .3, .75 + .05 * i); line(K, x(t) + .4, [72 + i, 75 + i], .2, .2, .7 + .05 * i); u.at(x(t), 36 + i, .3, .75); u.at(x(t) + .4, 43 + i, .3, .6); x.tr('logh', -8, .4, verb=-11).at(x(t), 0, 0, .6).at(x(t) + .4, 0, 0, .7)
    line(u, x(5.4), [(39, 1.2), 32, 24 + 7], .14, .3, .8); x.tr('giant', -7, 0, eq='hp35 lp900', verb=-14).at(x(5.42), 0, 0, .6); x.tr('claves', -12, -.5, verb=-7).at(x(5.98), 0, 0, .5); u.at(x(6.2), 43, .25, .5); x.tr('claves', -12, .5, verb=-7).at(x(7.1), 0, 0, .5); return x
  if part == 'joke':
    x = At('heist-joke', 96, 1.4, **sw); x.tr('saxstac', -2, -.3, verb=-10).at(0, 55, .3, .9); x.tr('tbnstac', -3, .3, verb=-10).at(0, 55, .3, .85).at(0, 59, .3, .85).at(0, 65, .3, .85); x.tr('upright', 0, 0, eq='hp38 peak100:2', verb=-24).at(0, 31, .4, .95); x.tr('snare', -7, 0, eq='hp200', verb=-12).at(0, 0, 0, .8); x.tr('clap', -10, .1, eq='hp900 lp7000', verb=-9).at(0, 0, 0, .8); return x
  if part == 'sign':
    x = At('heist-sign', 96, 2.6, **sw); chordat(x.tr('tbnstac', -3, .3, verb=-10), 0, ['Eb4', 'G4', 'A4'], .4, .95); x.tr('saxstac', -2, -.3, verb=-10).at(0, 60, .4, .95); h = x.tr('harmon', -3, .4, verb=-7); h.at(0, 84, .5, .85); h.at(1, 75, .5, .75).at(1.5, 76, .45, .8).at(2, 79, .7, .85); u = x.tr('upright', 0, 0, eq='hp38 peak100:2 peak900:2', verb=-24); u.at(0, 36, .8, .95).at(1, 39, .7, .7).at(2, 43, .7, .75).at(3, 42, .6, .7); x.tr('clap', -9, .1, eq='hp900 lp7000', verb=-9).at(0, 0, 0, .9).at(1, 0, 0, .6).at(3, 0, 0, .6); x.tr('dark1', -3, -.3, verb=-12).at(0, 0, 0, .95); x.tr('snare', -7, 0, eq='hp200', verb=-12).at(0, 0, 0, .9); x.tr('crash', -15, -.2, verb=-13).at(0, 0, 1.4, .6); return x
  b = Bed('heist-hold', 96, 2, room='forest', lufs=-20, **sw).stem('m', 2); b.tr('m', 'upright', 1, eq='hp38 peak100:2 peak900:2', verb=-26, comp=(-18, 3)).bass(0, 'Cm6 | Cm6', 'r-3-5-a-|r-8-7-5-', vel=.68); b.tr('m', 'clap', -15, .1, eq='hp900 lp7000', verb=-9).beat(0, '..6...6.', times=2); b.tr('m', 'cabasa', -16, .45).beat(0, '5.46.45.', times=2); b.tr('m', 'dark1', -8, -.3, verb=-13).beat(0, '6....3..|6....36.'); b.tr('m', 'marimba', -8, .35, eq='hp180', verb=-12).comp_(0, 'Cm6 | Cm6', '.4...4..|...4.4.3', lo=60, vel=.45, n=3); return b

PARTS = ('open', 'joke', 'sign', 'hold')
def top(x): m = E.sosfilt(np.array([E._biq('hi', 1500, 4), E._biq('hp', 38)]), x, axis=0); w = int(SR * .2); s = np.concatenate([[0], np.cumsum((m ** 2).sum(1))]); return 10 * np.log10(max((s[w:] - s[:-w])[::200]) / w + 1e-12) - .691
def render(n, part):
  c = C[n]
  if part == 'joke' and c.get('joke') is False: return
  r = c['make'](part); b = r.b if isinstance(r, At) else r; st = E.master(b, b.render()); x = sum(st.values()); hold = part == 'hold'; i = PARTS.index(part); want = c['loud'][(0, 2, 3, 1)[i]]
  if hold: p = int(PAD * SR); lv = E.lufs(x); q = b.len / SR; x = np.concatenate([x[-p:], x, x[:p]])
  else:
    d = r.secs + (.9 if part == 'sign' else .5 if part == 'joke' else 0); x = x[:int(d * SR)]; f = int((.7 if part == 'sign' else .35) * SR); x = np.array(x, 'float32'); x[-f:] *= (np.linspace(1, 0, f) ** 1.5)[:, None]; lv = E.lufs(x) if part == 'open' else top(x); q = r.secs
  sf.write(f'{W}cue-{n}.{part}.wav', x, SR, subtype='FLOAT'); json.dump(dict(g=round(want - lv, 1), len=round(q, 5), dur=round(len(x) / SR, 4), bpm=b.bpm), open(f'{W}cue-{n}.{part}.json', 'w')); print(n, part, '%.2f s, %.1f LUFS, gain %.1f, peak %.2f' % (len(x) / SR, lv, want - lv, np.abs(x).max()), flush=True)
def pack(kbps=36):
  R, tot = {}, 0
  for n, c in C.items():
    l = [np.zeros((int(.1 * SR), 2), 'float32')]; at = .1; d = {}; gap = np.zeros((int(.05 * SR), 2), 'float32'); l[0][int(.02 * SR):int(.02 * SR) + 4] = .5; q = 60 / c['bpm']
    for p in PARTS:
      f = f'{W}cue-{n}.{p}'
      if not os.path.exists(f + '.json'): continue
      i = json.load(open(f + '.json')); x, _ = sf.read(f + '.wav', dtype='float32', always_2d=True); d[p] = [round(at + (PAD if p == 'hold' else 0), 4), i['len'] if p == 'hold' else round(len(x) / SR, 4), i['g']]; q = 60 / i['bpm'] if p == 'hold' else q; l += [x, gap]; at += (len(x) + len(gap)) / SR
    y = np.concatenate(l); sf.write(f'{W}_cue-{n}.wav', y, SR, subtype='FLOAT'); o = os.path.join(OUT, f'cue-{n}.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{W}_cue-{n}.wav', '-af', 'treble=g=3:f=5500:w=0.7,aresample', '-ac', '2', '-ar', '32000', '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{kbps}k', '-cutoff', '11500', '-map_metadata', '-1', o], check=True); s = os.path.getsize(o); tot += s; R[n] = dict(bed=c['bed'], q=round(q, 7), short=c['short'], **d); print(n, '%.1f s %.0f kB' % (len(y) / SR, s / 1000))
  J = lambda x: json.dumps(x, separators=(',', ':'))
  with open(os.path.join(HERE, '../cues.js'), 'w') as o: o.write('// Written by src/audio/make/cues.py: do not edit. The music of the scenes that open the jungle games, assets/audio/cue-*.mp3; src/audio/cue.js plays it.\n// bed: what follows · q: seconds a beat · short: where the short version comes in · open, joke, sign, hold: [start, seconds, gain dB]; hold goes round and carries 0.1 s of itself before and after\nexport const CUES = {\n' + ''.join(f'  {n}: {J(v)},\n' for n, v in R.items()) + '};\n')
  print('%.0f kB' % (tot / 1000))
if __name__ == '__main__':
  if sys.argv[1] == 'pack': pack(*map(int, sys.argv[2:]))
  else:
    for a in sys.argv[2:] or C:
      n, _, p = a.partition('.')
      for q in ([p] if p else PARTS): render(n, q)
