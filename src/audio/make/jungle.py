"""The jungle band: hand drums, marimba, kalimba, bass, flutes, a little brass. Everything here is original."""
from engine import Bed, inst, midi
P = {}
def bed(f): P[f.__name__] = f; return f

@bed
def painter():
  """Cheeky, funky, in G. Bass and marimba do the talking, flute and brass gossip on top."""
  b = Bed('painter', 106, 8, swing=.56, grid=16, room='forest').stem('b', 4).stem('d', 4); CH = 'G7 | G7 | C9 | C9 | G7 | E7#9 | Am7 D9 | G7'
  b.tr('a', 'kick', 0, eq='peak60:3 lp6000', verb=-26).beat(0, '9.....3.8..7....|9.....3.8..7..5.', times=4)
  b.tr('a', 'stick', -5, .1, eq='hp200', verb=-13).beat(0, '....8.......8...|....8..3....8.3.', times=4)
  b.tr('a', 'conga', -4, -.35, eq='hp120').beat(0, '..3.7..36.3.7.63|..3.7..36.4.8685', times=4)
  b.tr('a', 'tumba', -4, -.2, eq='hp70').beat(0, '..........7..5..|......5...7.....', times=4)
  b.tr('a', 'bass', 1, eq='hp38 peak90:2 peak800:3 lp5000', verb=-40, sat=1.2, comp=(-20, 3)).bass(0, CH, 'R-.x..8.R-.r.7-5|R-.x..8.r-.5-7-a|R-.x..8.R-.r.7-5|r-.x..8.5-.r--w-|R-.x..8.R-.r.7-5|R-.x..8.r-.7.5-a|R-.x..8-R-.5.3-a|R-.x..8.r...r-8-')
  b.tr('a', 'marimba', -4, .3, eq='hp160', verb=-12).comp_(0, CH, '..6..6..6..6.5..|..6..6..6..7.3.5', lo=60, vel=.62, n=3)
  b.tr('a', 'marimba', -5, -.15, eq='hp110', verb=-14).bass(0, CH, 'R.....8.r.....5.', lo=43, vel=.6)
  b.tr('b', 'shaker', -15, .45, loose=4).beat(0, '7.4.7.4.7.4.7.4.', times=4); b.tr('b', 'shakeru', -17, .45, loose=4).beat(0, '.3.5.3.5.3.5.3.5', times=4)
  b.tr('b', 'cowbell', -13, -.5, eq='hp400', verb=-12).beat(0, '7...5..56...5...|7...5..56.5.5...', times=2)
  b.tr('b', 'bongoh', -9, .55, verb=-12).beat(0, '5.3353.35.3353.5|5.3353.35.357686', times=2); b.tr('b', 'bongol', -8, .5, verb=-12).beat(0, '......7.......6.', times=4)
  b.tr('b', 'guiro', -14, -.6, verb=-14).beat(0, '....6...........|....6.......5.5.', times=2); b.tr('b', 'cuica', -13, -.3, verb=-10).beat(0, '................|................|................|..........6..5..')
  M = "B4:.5' D5' G5:.25 F5 D5:.5' -:.25 B4 D5:.5' E5:.5 D5:.25 B4 | G4:.5' -:.5 Bb4:.25 B4 -:.5 D5:.5' -:1.5 | E5:.5' G5' A5:.25 G5 E5:.5' -:.25 C5 E5:.5' D5:.5 C5:.25 A4 | G4:.5' -:.5 A4:.25 Bb4 -:.5 C5:.5' -:1.5 | B4:.5' D5' G5:.25 F5 D5:.5' -:.25 B4 D5:.5' G5:.5 A5:.25 G5 | G#5:.25 E5 D5 B4 -:.5 G5:.5! -:.25 E5 D5:.5' B4:1 | C5:.5' E5' A5:.25 G5 E5 C5 F#5:.5' A5' C6:.25 A5 F#5 D5 | G5:.5!' -:1 D5:.25 E5 F5 F#5 G5:.5!' -:1"
  b.tr('c', 'flutestac', -1, .15, eq='hp300 hi5000:-1', verb=-10).mel(0, M, .75); b.tr('c', 'recstac', -8, .3, eq='hp300', verb=-9).mel(0, M, .6, tr=0)
  for i, p, g in (('tptstac', .35, -6), ('tbnstac', -.35, -5)): b.tr('c', i, g, p, eq='hp180 peak2500:2', verb=-10).comp_(1, 'G7 | C9 | C9 | G7 | E7#9 | Am7 D9 | G7', '..........7.8...|................|..........7..8..|................|............8...|................|..88........8...', lo=60 if i == 'tptstac' else 50, vel=.8, n=3)
  b.tr('c', 'tuba', -7, 0, verb=-14).at(4 * 7 + .5, 43, .3, .8).at(4 * 7 + .75, 43, .3, .85).at(4 * 7 + 3, 43, .4, .9)
  b.tr('d', 'snare', -6, .1, eq='hp160', verb=-14).beat(0, '..2.8.2..2.28.24|..2.8.2..2.28.55', times=2); b.tr('d', 'timbh', -8, .4, verb=-12).beat(0, '................|............5677', times=2)
  b.tr('d', 'hat', -13, -.4).beat(0, '7373737373737373', times=4); b.tr('d', 'agogoh', -14, -.55, verb=-10).beat(0, '6.6...5.5..6.6..', times=4); b.tr('d', 'agogol', -14, -.5, verb=-10).beat(0, '....6..5....5..5', times=4)
  b.tr('d', 'clap', -8, 0, eq='hp500', verb=-9).beat(0, '....7.......7...', times=4); b.tr('d', 'glock', -14, .5, verb=-6).mel(0, "G6:.5' D6' F6' D6' G6' D6' E6' F6' | G6:.5' D6' F6' D6' G6' D6' E6' F6' | G6:.5' D6' E6' D6' G6' D6' E6' F6' | G6:.5' D6' E6' D6' G6:.25 F6 E6 D6 G6:.5' -", .6)
  b.end = dict(bpm=106, key='G', win="G4:.25 B4 D5 F5 E5:.25 G5 C6 E6 D6:.25 B5 G5:.5! -:1", lose="Db6:.25 C6 Bb5 Ab5 G5 F5 Eb5 Db5 G4:.5' -:.5 G4:.5' -:.5", wc='C9 G7', lc='Ab7 G7', lead='flutestac', drum='conga')
  return b

@bed
def brawl():
  """Big skins, a stomp in D minor, low brass squaring up. Half as many notes as you would expect, twice the weight."""
  b = Bed('brawl', 100, 8, swing=.5, room='forest', lufs=-16).stem('d', 4); CH = 'Dm | Dm | Bb | A7 | Dm | Dm | Gm | A7#9'
  b.tr('a', 'giant', 0, 0, eq='hp35 peak70:3', verb=-13, comp=(-16, 3)).beat(0, '9.....7.8.......|9.....7.8...6.7.', times=4)
  b.tr('a', 'djopen', -2, -.3, eq='hp60', verb=-13).beat(0, '....7.....6.7...|....7..5..6.8.55', times=4); b.tr('a', 'djhi', -5, .3, eq='hp120', verb=-12).beat(0, '..5....56..5..65|..5....56..56.76', times=4)
  b.tr('a', 'giantrim', -10, .4, verb=-10).beat(0, '....8.......8...', times=8); b.tr('a', 'logl', -6, -.5, verb=-12).beat(0, '7..6....7..6..5.', times=8); b.tr('a', 'logh', -7, -.4, verb=-12).beat(0, '......7.....7..6', times=8)
  b.tr('a', 'upright', 0, eq='hp38 peak90:3', verb=-30, comp=(-18, 3)).bass(0, CH, 'R--...8.r---....|R--...8.r---5.a.|R--...8.r---....|R--...8.r-3-5-a-', vel=.8)
  b.tr('b', 'balafon', -4, .25, eq='hp200', verb=-12).mel(0, "D5:.5' D5' F5' D5' G#5' A5' F5' D5' | D5:.5' D5' F5' D5' A4' C5' D5:.5' - | D5:.5' D5' F5' Bb5' A5' F5' D5' F5' | E5:.5' C#5' E5' G5' A5' G5' E5' C#5' | D5:.5' D5' F5' D5' G#5' A5' F5' D5' | D5:.5' D5' F5' D5' C5' A4' D5' - | G5:.5' G5' Bb5' G5' D5' G5' Bb5' D6' | C#6:.5' A5' G5' E5' C5' C#5' E5' G5'", .75)
  b.tr('b', 'marimba', -5, -.25, eq='hp80', verb=-13).bass(0, CH, 'R.r.r.8.r.r.5.8.', lo=45, vel=.6); b.tr('b', 'cabasa', -15, .5).beat(0, '7.5.7.5.7.5.7.55', times=8); b.tr('b', 'claves', -13, -.45, verb=-9).beat(0, '7..7...7..7.....', times=8)
  LO = "D3:1.5! F3:.5 G#3:1! A3 | D3:1.5! C3:.5 D3:1' -:1 | Bb2:1.5! D3:.5 F3:1! G3 | A3:1! G3:.5 E3 C#3:1 A2 | D3:1.5! F3:.5 G#3:1! A3 | C4:1.5! A3:.5 D4:1' -:1 | Bb3:1.5! A3:.5 G3:1 D3 | C#3:.5!' E3!' G3!' C4!' A3:1.5! -:.5"
  b.tr('c', 'tbn', -2, -.25, eq='peak1800:3', verb=-11, sat=.4).mel(0, LO, .85, gate=.8); b.tr('c', 'horn', -7, .3, verb=-9).mel(0, LO, .8, gate=.85, tr=12); b.tr('c', 'tuba', -4, 0, verb=-14).mel(0, LO, .8, gate=.5, tr=0)
  b.tr('c', 'recbass', -7, .5, verb=-9).mel(1, "-:2 -:.5 A5:.25 C6 D6:.5! C6:.25' A5 | -:4 | -:4 | -:4 | -:2 -:.5 A5:.25 C6 D6:.5! F6:.25' D6 | -:4 | -:4", .7)
  b.tr('d', 'tomh', -3, .35, verb=-13).beat(0, '..5.6.5.6.5.6.56|..5.6.5.67556788', times=2); b.tr('d', 'toml', -1, -.3, verb=-13).beat(0, '7..6..7..6..7...', times=4); b.tr('d', 'snare', -7, .05, eq='hp160', verb=-13).beat(0, '3343834343348343', times=4)
  b.tr('d', 'crash', -12, .3, verb=-14).beat(0, '7...............|................|................|................'); b.tr('d', 'timp', -3, 0, verb=-10).mel(0, 'D3:1.5 D3:.5 -:1 A2:1 | D3:1.5 D3:.5 -:2 | D3:1.5 D3:.5 -:1 A2:1 | A2:1.5 A2:.5 A2:.25 A2 A2 A2 A2:1', .8); b.tr('d', 'shaker', -14, .5).beat(0, '7575757575757575', times=4)
  b.end = dict(bpm=100, key='D', win="D4:.25 F4 A4 D5 F5:.5! E5:.25 G5 F#5:.5! -:.5 -:1", lose="D5:.5 C5 Bb4 Ab4 A3:.5' -:.5 D3:.5' -:.5", wc='Bb C D', lc='Bb A7 Dm', lead='balafon', drum='giant', low=1)
  return b

@bed
def hornets():
  """Itchy. A mbira that cannot sit still, violas that buzz, one wrong note that keeps coming back. Speeds up as the nest wakes."""
  b = Bed('hornets', 124, 8, room='forest').stem('b', 4); CH = 'Em | Em | F | Em | Em | Am | F | B7'
  b.tr('a', 'upright', 0, eq='hp38 peak90:2', verb=-30, comp=(-18, 3)).bass(0, CH, 'R...8...r...8.a.|R...8...r.5.8.7.', vel=.72)
  b.tr('a', 'kick', -4, eq='lp3000', verb=-26).beat(0, '7.......7.......', times=8); b.tr('a', 'sshaker', -13, .5, loose=3).beat(0, '5343534353435343', times=8); b.tr('a', 'dark3', -7, .35, verb=-13).beat(0, '....6..3....6.33', times=8)
  OST = "E5:.25' F5' E5' B4' E5' G5' E5' B4' E5' F5' E5' B4' G5' E5' B4' G4'"; O2 = "F5:.25' G5' F5' C5' F5' A5' F5' C5' F5' G5' F5' C5' A5' F5' C5' A4'"; O3 = "E5:.25' A5' E5' C5' E5' A5' E5' C5' E5' A5' E5' C5' B5' A5' E5' C5'"; O4 = "D#5:.25' F#5' D#5' B4' A5' F#5' D#5' B4' C6' B5' A5' F#5' D#5' F#5' A5' B5'"
  L = ' | '.join([OST, OST, O2, OST, OST, O3, O2, O4]); b.tr('a', 'marimba', -6, -.2, eq='hp200', verb=-15, loose=3).mel(0, L, .55); b.tr('a', 'vlnpizz', -8, .35, verb=-12).comp_(0, CH, '..5...5...5...5.|..5...5...5..55.', lo=62, vel=.6, n=3)
  Z = b.tr('b', 'vlatrem', -8, -.4, eq='hp400 hi3500:4', verb=-12); Z2 = b.tr('b', 'vlntrem', -10, .45, eq='hp500 hi3500:4', verb=-12)
  for bar, m in enumerate((64, 65, 64, 63)):
    for i in range(4): Z.at(bar * 4 + i, m + (0, 1, 2, 1)[i], .95, (.35, .5, .75, .5)[i]); Z2.at(bar * 4 + i, m + 7 + (1, 0, 1, 2)[i], .95, (.5, .4, .6, .8)[i])
  b.tr('b', 'claves', -13, .5, verb=-10).beat(0, '..6..6..6..6..6.', times=4); b.tr('b', 'cabasa', -15, -.5).beat(0, '4545454545454545', times=4); b.tr('b', 'bongoh', -8, -.35, verb=-13).beat(0, '5..5..5.5..5.355|5..5..5.5..55687', times=2)
  b.tr('c', 'clarstac', -2, .15, verb=-11).mel(0, "B5:.5' - B5:.25' C6' B5' G5' E5:.5' - -:1 | -:1 E6:.25' F6' E6' B5' G5:.5' - -:1 | C6:.5' - C6:.25' D6' C6' A5' F5:.5' - -:1 | -:1 E6:.25' F6' E6' B5' E5:.5' - -:1 | B5:.5' - B5:.25' C6' B5' G5' E5:.5' - -:1 | -:1 A5:.25' C6' E6' C6' A5:.5' - -:1 | C6:.25' A5' F5' A5' C6' A5' F5' A5' C6:.5' - F6' - | F#5:.25' A5' B5' D#6' F#6:.5'! -:1.5 B5:.25' C6' B5' A#5'", .75)
  b.tr('c', 'piccstac', -9, .4, verb=-10).mel(0, "-:4 | -:3 E6:.25' F6' E6:.5' | -:4 | -:3 E6:.25' F6' E6:.5' | -:4 | -:3 A6:.25' B6' A6:.5' | -:4 | -:2 F#6:.25' G6' F#6' D#6' B5:.5' -", .7)
  b.tr('c', 'timbh', -8, .3, verb=-12).beat(0, '................|............5.6.|................|............5677', times=2); b.tr('c', 'snare', -9, 0, eq='hp200', verb=-14).beat(0, '2222722222227222', times=8); b.tr('c', 'cbspic', -5, -.1, verb=-14).bass(0, CH, 'R.r.r.r.r.r.r.r.', lo=28, vel=.6)
  b.end = dict(bpm=124, key='E', win="E5:.25 G#5 B5 E6 C#6:.25 E6 A6 E6 G#6:.5! -:.5 -:1", lose="F6:.25 E6 F6 E6 D6 C6 B5 A5 F5:.5' -:.5 E4:.5'! -:.5", wc='A E', lc='F Em', lead='clarstac', drum='dark3')
  return b

@bed
def heist():
  """On tiptoe with a sack of bananas. C minor, swung, plenty of air between the footsteps."""
  b = Bed('heist', 96, 8, swing=.62, room='forest').stem('b', 4); CH = 'Cm6 | Cm6 | Fm7 | Cm6 | Ab7 | Cm6 | D7b9 | G7+'
  b.tr('a', 'upright', 1, eq='hp38 peak100:2 peak900:2', verb=-26, comp=(-18, 3), lay=4).bass(0, CH, 'r-3-5-a-|r-8-7-5-|r-3-5-a-|r-5-3-w-|r-3-5-a-|r-8-5-a-|r-3-5-a-|r-3-5.rr', vel=.75)
  b.tr('a', 'clap', -15, .1, eq='hp900 lp7000', verb=-9).beat(0, '..6...6.', times=8); b.tr('a', 'cabasa', -16, .45).beat(0, '5.46.45.', times=8); b.tr('a', 'dark1', -7, -.3, verb=-13).beat(0, '6....3..|6....36.', times=4); b.tr('a', 'claves', -15, -.5, verb=-8).beat(0, '.......5|........', times=4)
  b.tr('a', 'marimba', -6, .35, eq='hp180', verb=-12).comp_(0, CH, '.5...5..|...5.5.3', lo=60, vel=.55, n=3)
  M = "C4:.5' Eb4' G4' F#4' G4:1 -:1 | -:.5 G4:.5' Bb4' A4' G4' Eb4' C4:.5' - | F4:.5' Ab4' C5' B4' C5:1 -:1 | -:.5 G4:.5' Eb4' D4' C4:.5' - G3' - | Ab3:.5' C4' Eb4' Gb4' F4:1 Eb4 | D4:.5' Eb4' G4' A4' G4:1 -:1 | F#4:.5' A4' C5' Eb5' D5:1 C5:.5' A4' | G4:.5' B4' Eb5' D5' B4:.5' G4:.5'! -:1"
  b.tr('c', 'bsnstac', -2, -.2, verb=-12).mel(0, M, .75); b.tr('c', 'clarstac', -5, .25, verb=-11).mel(0, M, .65, tr=12)
  b.tr('b', 'vlapizz', -6, -.4, verb=-13).comp_(0, 'Cm6 | Cm6 | Fm7 | Cm6', '4.5.4.5.', lo=55, vel=.55, n=3); b.tr('b', 'sshaker', -14, .5).beat(0, '53545354', times=4); b.tr('b', 'logh', -8, .4, verb=-11).beat(0, '6..5..6.|6..5.565', times=2); b.tr('b', 'logl', -8, .3, verb=-11).beat(0, '..5.....|..5.....', times=2); b.tr('b', 'kick', -5, eq='lp2500', verb=-24).beat(0, '8...7...|8...7..5', times=2)
  H = b.tr('c', 'harmon', -6, .45, verb=-8); H.mel(1, "-:3 Eb5:.5 D5:.5' | -:4 | -:2 Eb5:.5 E5 G5:.5' - | -:4 | -:2 G5:.5 F#5 G5:.5' - | -:4 | -:3 B4:.5'! -", .75)
  b.tr('d', 'snare', -9, 0, eq='hp200', verb=-13).beat(0, '..6...6.|..6..26.', times=4); b.tr('d', 'hat', -14, .4).beat(0, '64746474', times=8); b.stem('d', 4); b.t[-1].n = [x for x in b.t[-1].n if x[0] < 16]; b.t[-2].n = [x for x in b.t[-2].n if x[0] < 16]
  b.tr('d', 'saxstac', -4, -.35, verb=-11).mel(0, "C3:.5' - C3' Eb3' -:2 | C3:.5' - C3' Eb3' -:1 G3:.5' F#3' | F3:.5' - F3' Ab3' -:2 | C3:.5' - C3' Eb3' G3:.5' F3' Eb3' D3'", .8); b.tr('d', 'tbnstac', -6, .3, verb=-10).comp_(0, 'Cm6 | Cm6 | Fm7 | Cm6', '.......6|..6....6|.......6|..6.....', lo=52, vel=.75, n=3)
  b.end = dict(bpm=96, key='C', win="G4:.5' C5' Eb5' E5' G5:.5! C6:.5'! -:1", lose="C5:.5' B4' Bb4' A4' Ab4:.5' G4' C3:.5'! -", wc='F7 C69', lc='Ab7 G7+ Cm', lead='clarstac', drum='dark1')
  return b

@bed
def creep():
  """Hardly there: a big cat is asleep. Level 0 is breath and a drop of kalimba now and then; then tiptoe pizzicato, then a heartbeat, then nerves."""
  b = Bed('creep', 72, 8, room='night', lufs=-21).stem('b', 8).stem('c', 2).stem('d', 4)
  b.tr('a', 'kalimba', -4, -.25, verb=-5, eq='hp120', delay=(.75, .45, -12)).mel(0, 'D5:1 -:.5 A4:.5 -:2 | -:4 | F5:1 -:.5 E5:.5 -:2 | -:4 | Bb4:1 -:.5 A4:.5 -:2 | -:4 | -:1 C#5:.5 D5 G#4:1 -:1 | -:4', .55)
  b.tr('a', 'cb', -11, -.1, eq='lp1000', verb=-9).at(0, 38, 7, .4).at(8, 38, 6.5, .4).at(16, 34, 7, .4).at(24, 33, 5, .4)
  b.tr('a', 'vibesbow', -13, .4, verb=-4).at(3, 81, 4, .4).at(19, 80, 5, .4); b.tr('a', 'recorder', -10, .5, verb=-3, delay=(1, .4, -11)).mel(4, '-:4 | -:4 | -:2 A5:.5 G#5 F5:1 | -:4', .5)
  b.tr('b', 'cbpizz', -3, 0, eq='hp40 peak110:3', verb=-13).mel(0, "D2:.5' - -:1 A2:.5' - -:1 | D2:.5' - F2' - G#2' - A2' - | D2:.5' - -:1 A2:.5' - -:1 | C3:.5' - B2' - Bb2' - A2' - | Bb1:.5' - -:1 F2:.5' - -:1 | Bb1:.5' - D2' - E2' - F2' - | G2:.5' - G#2' - A2' - -:1 | A2:.5' - -:3", .6)
  b.tr('b', 'vlapizz', -5, .3, verb=-10).mel(0, "-:1 F4:.5' - -:1 F4:.5' - | -:1 F4:.5' - -:1 E4:.5' - | -:1 A4:.5' - -:1 A4:.5' - | -:1 G#4:.5' - -:1 G4:.5' - | -:1 F4:.5' - -:1 F4:.5' - | -:1 F4:.5' - -:1 D4:.5' - | -:1 E4:.5' - -:1 C#4:.5' E4' | G4:.5' - -:3", .5); b.tr('b', 'vcpizz', -7, -.35, verb=-11).mel(0, "-:1 A3:.5' - -:1 A3:.5' - | -:1 A3:.5' - -:1 D4:.5' - | -:1 D4:.5' - -:1 D4:.5' - | -:1 D4:.5' - -:1 C#4:.5' - | -:1 D4:.5' - -:1 D4:.5' - | -:1 D4:.5' - -:1 Bb3:.5' - | -:1 Bb3:.5' - -:1 G3:.5' A3' | C#4:.5' - -:3", .5)
  b.tr('b', 'fcym', -20, .5, verb=-6).at(14, 0, 0, .4).at(30, 0, 0, .4)
  b.tr('c', 'framem', -4, 0, eq='lp1500', verb=-14).beat(0, '7.4.....7.4.....|7.4.....7.4.....'); b.tr('c', 'giant', -8, 0, eq='lp500 hp30', verb=-12).beat(0, '5.......5.......|5.......5.......'); b.tr('c', 'cabasa', -22, .4, verb=-12).beat(0, '....3.......3.3.|....3.......3...')
  b.tr('d', 'vlntrem', -11, .35, eq='hp400', verb=-8).at(0, 74, 7.8, .35).at(0, 75, 7.8, .3).at(8, 77, 3.9, .45).at(8, 78, 3.9, .4).at(12, 80, 3.5, .55).at(12, 81, 3.5, .5); b.tr('d', 'xylo', -9, -.4, verb=-9).mel(0, "-:2 D6:.25' Eb6' D6' - -:1 | -:4 | -:2 F6:.25' F#6' F6' - -:1 | -:1 G#6:.25' A6' G#6' A6' -:2", .5)
  b.tr('d', 'bsnstac', -6, -.3, verb=-10).mel(0, "D3:.5' - -:1 F3:.5' E3' -:1 | D3:.5' - -:1 G#3:.5' A3' -:1 | F3:.5' - -:1 G#3:.5' F3' -:1 | E3:.5' - Bb3:.5' A3' G#3:.5' A3' -:1", .65)
  b.end = dict(bpm=88, key='D', win='D5:.5 F#5 A5 D6 -:.25 C#6 E6 A6:.25 F#6:1!', lose="F5:.25' E5' Eb5' D5' C#5' C5' B4' Bb4' D4:.5'! -:.5 D4:1'!", wc='G D69', lc='Bb7 Dm', lead='kalimba', drum='giant')
  return b

@bed
def stampeder():
  """Running for it, E minor. Gallop in the drums, marimba feet, a horn call over the hill."""
  b = Bed('stampeder', 164, 16, room='forest', lufs=-16).stem('a', 8).stem('b', 8).stem('d', 4); CH = 'Em | Em | C | D | Em | Em | Am7 | B7'
  b.tr('a', 'djopen', 0, -.2, eq='hp50', verb=-14).beat(0, '8..58..58..58..5', times=8); b.tr('a', 'djhi', -4, .3, eq='hp120', verb=-13).beat(0, '..66..66..66..66|..66..66..66.677', times=4); b.tr('a', 'kick', -1, eq='lp5000', verb=-26).beat(0, '9...7...9...7...', times=8); b.tr('a', 'shaker', -14, .5).beat(0, '7.557.557.557.55', times=8)
  b.tr('a', 'bass', 0, eq='hp38 peak90:2 peak800:3 lp5000', verb=-40, sat=1, comp=(-20, 3)).bass(0, CH, 'R-rrR-rrR-rrR-8-|R-rrR-rrR-rr5-a-', vel=.75)
  b.tr('a', 'marimba', -3, .2, eq='hp200', verb=-14, loose=4).mel(0, "E5:.5' B4:.25' E5' G5:.5' E5:.25' G5' B5:.5' G5:.25' E5' G5:.5' E5' | E5:.5' B4:.25' E5' G5:.5' E5:.25' G5' A5:.5' G5:.25' F#5' G5:.5' E5' | E5:.5' C5:.25' E5' G5:.5' E5:.25' G5' C6:.5' G5:.25' E5' G5:.5' E5' | F#5:.5' D5:.25' F#5' A5:.5' F#5:.25' A5' D6:.5' A5:.25' F#5' A5:.5' F#5' | E5:.5' B4:.25' E5' G5:.5' E5:.25' G5' B5:.5' G5:.25' E5' G5:.5' E5' | E5:.5' B4:.25' E5' G5:.5' E5:.25' G5' D6:.5' B5:.25' G5' B5:.5' G5' | E5:.5' C5:.25' E5' A5:.5' E5:.25' A5' C6:.5' A5:.25' E5' G5:.5' E5' | D#5:.5' B4:.25' D#5' F#5:.5' D#5:.25' F#5' A5:.5' F#5:.25' A5' B5:.5' D#6'", .62)
  b.tr('b', 'vcspic', -5, -.35, verb=-13).bass(0, CH, 'r.rrr.rrr.rrr.rr', lo=40, vel=.65); b.tr('b', 'vlaspic', -7, .35, verb=-12).comp_(0, CH, '5.555.555.555.55', lo=59, vel=.6, n=3); b.tr('b', 'tamb', -14, .5).beat(0, '..7...7...7...7.', times=8); b.tr('b', 'snare', -6, 0, eq='hp160', verb=-13).beat(0, '....7..3....7.33|....7..3....7356', times=4)
  T = 'B4:1.5 E5:.5 G5:1 F#5:.5 E5 | D5:1.5 E5:.5 B4:2 | C5:1.5 E5:.5 G5:1 A5:.5 G5 | F#5:1.5 E5:.5 D5:2 | B4:1.5 E5:.5 G5:1 A5:.5 B5 | D6:1.5 B5:.5 G5:2 | A5:1.5 G5:.5 E5:1 C5 | D#5:1 F#5 B4:2 | E5:1.5! B5:.5 B5:1 A5:.5 G5 | F#5:.5 G5 A5 B5 E5:2 | E5:1.5! C6:.5 C6:1 B5:.5 A5 | G5:.5 A5 F#5 D5 A5:2 | G5:1.5! B5:.5 E6:1 D6:.5 B5 | D6:1.5 C6:.5 B5:2 | C6:1 A5 E5 A5 | F#5:.5 A5 B5 D#6 B5:1! -:1'
  b.tr('c', 'horn', -1, -.2, verb=-9).mel(0, T, .85, gate=.9, tr=-12); b.tr('c', 'tpt', -5, .25, eq='peak2500:2', verb=-10).mel(8, ' | '.join(T.split(' | ')[8:]), .8, gate=.85); b.tr('c', 'recorder', -7, .45, verb=-9).mel(0, ' | '.join(T.split(' | ')[:8]), .7)
  b.tr('d', 'toml', -2, -.35, verb=-13).beat(0, '8..88..88..88..8|8..88..88.888888', times=2); b.tr('d', 'tomh', -3, .35, verb=-13).beat(0, '..77..77..77..77', times=4); b.tr('d', 'crash', -12, -.2, verb=-14).beat(0, '7...............|................|6...............|................'); b.tr('d', 'tbnstac', -3, -.3, verb=-11).comp_(0, 'Em | Em | Em | Em', '8.....8.....8...|8.....8.....8.88', lo=52, vel=.85, n=3); b.tr('d', 'snare', -7, .1, eq='hp200', verb=-13).beat(0, '4244424442444266', times=4)
  b.end = dict(bpm=164, key='E', win="B4:.5 E5 G5 B5 A5:.5 C6 E6:1 E6:.5! B5:.25 E6 G#6:1! -:2", lose="E6:.5 D6 C6 B5 A5 G5 F#5 F5 E5:.5' -:.5 B4:.5' -:.5 E4:1'! -", wc='C D E', lc='Am7 B7 Em', lead='xylo', drum='djopen', bars=3)
  return b

@bed
def mini1():
  """Out on the trail, A dorian. Kalimba and hand drums, easy to live with; the all-purpose jungle bed."""
  b = Bed('mini1', 118, 8, room='forest'); CH = 'Am7 | Am7 | D9 | D9 | Fmaj7 | G | Am7 | E7#9'
  b.tr('a', 'mbira', -3, -.3, eq='hp150', verb=-13, loose=5).mel(0, "A4:.5 E5:.25 C5 E4:.5 G4:.25 A4 C5:.5 E5:.25 G4 A4:.5 C5 | A4:.5 E5:.25 C5 E4:.5 G4:.25 A4 D5:.5 C5:.25 A4 G4:.5 E4 | A4:.5 F#5:.25 D5 F#4:.5 A4:.25 D5 E5:.5 D5:.25 A4 F#4:.5 A4 | A4:.5 F#5:.25 D5 F#4:.5 A4:.25 D5 C5:.5 A4:.25 F#4 D4:.5 F#4 | A4:.5 F5:.25 C5 F4:.5 A4:.25 C5 E5:.5 C5:.25 A4 F4:.5 A4 | B4:.5 G5:.25 D5 G4:.5 B4:.25 D5 E5:.5 D5:.25 B4 G4:.5 B4 | A4:.5 E5:.25 C5 E4:.5 G4:.25 A4 C5:.5 E5:.25 G4 A4:.5 C5 | G#4:.5 D5:.25 B4 E4:.5 G#4:.25 B4 D5:.5 G5:.25 F5 D5:.5 B4", .66)
  b.tr('a', 'upright', 0, eq='hp38 peak90:2', verb=-28, comp=(-18, 3)).bass(0, CH, 'R--..8.5r--...a.|R--..8.5r--.7.5.', vel=.74); b.tr('a', 'djopen', -2, .1, eq='hp55', verb=-15).beat(0, '8.....6.8..6....', times=8); b.tr('a', 'djhi', -6, .35, eq='hp120', verb=-13).beat(0, '..45.35...45.355|..45.35...45.576', times=4); b.tr('a', 'shaker', -15, .5).beat(0, '7.4.7.4.7.4.7.4.', times=8); b.tr('a', 'claves', -15, -.5, verb=-9).beat(0, '6..6...6..6.....', times=8)
  M = "E5:1 G5:.5 A5 C6:.75 B5:.25 A5:.5 G5 | A5:1.5 E5:.5 G5:1' -:1 | F#5:1 A5:.5 B5 D6:.75 C6:.25 B5:.5 A5 | B5:1.5 F#5:.5 A5:1' -:1 | A5:1 G5:.5 F5 E5:.75 F5:.25 G5:.5 A5 | B5:1 A5:.5 G5 D6:1.5 B5:.5 | C6:.75 B5:.25 A5:.5 G5 A5:1 E5 | G#5:.5' B5' D6' G5' E5:1! -:1"
  b.tr('c', 'recorder', -2, .15, eq='hp300', verb=-9).mel(0, M, .75); b.tr('c', 'marimba', -7, .4, eq='hp180', verb=-12).comp_(0, CH, '...5..5....5..5.', lo=60, vel=.55, n=3); b.tr('c', 'flutestac', -9, -.4, verb=-9).mel(1, "-:3 E6:.25' D6' C6' A5' | -:4 | -:3 F#6:.25' E6' D6' A5' | -:4 | -:4 | -:3 E6:.25' D6' C6' A5' | -:4", .6)
  b.tr('c', 'conga', -7, -.35, verb=-13).beat(0, '..3.6..3..3.6.65', times=8)
  b.end = dict(bpm=118, key='A', win="E5:.25 A5 C6 E6 D6:.25 F#6 A6:.5 E6:.5! C#6:.25 E6 A6:.5! -:.5", lose="C6:.25' B5' Bb5' A5' Ab5' G5' F#5' F5' E5:.5' -:.5 A4:.5'! -:.5", wc='D9 A', lc='Bb7 E7#9 Am', lead='recstac', drum='djopen')
  return b

@bed
def mini2():
  """Sunny side of the canopy, F major, three-three-two all the way."""
  b = Bed('mini2', 112, 8, swing=.54, grid=16, room='forest'); CH = 'F | Bb6 | C7 | F | Dm7 | Bb6 | Gm7 C7 | F'
  b.tr('a', 'marimba', -2, -.25, eq='hp160', verb=-13, loose=5).mel(0, "C5:.75' A4' C5:.5' F5:.25' C5' A4' C5' D5:.5' C5' | D5:.75' Bb4' D5:.5' G5:.25' D5' Bb4' D5' F5:.5' D5' | E5:.75' Bb4' E5:.5' G5:.25' E5' C5' E5' Bb5:.5' G5' | A5:.75' F5' C5:.5' A4:.25' C5' F5' C5' A4:.5' C5' | D5:.75' A4' D5:.5' F5:.25' D5' A4' D5' C5:.5' A4' | D5:.75' Bb4' D5:.5' G5:.25' D5' Bb4' D5' F5:.5' D5' | D5:.75' Bb4' G4:.5' E5:.25' G5' Bb5' G5' E5:.5' C5' | F5:.75' C5' A4:.5' F4:.25' A4' C5' E5' F5:.5' -", .62)
  b.tr('a', 'bass', 0, eq='hp38 peak90:2 peak800:2 lp4500', verb=-40, sat=.8, comp=(-20, 3)).bass(0, CH, 'R--5--8.r--5--a.|R--5--8.r--5-.w.', vel=.74); b.tr('a', 'conga', -3, .3, eq='hp120', verb=-14).beat(0, '..3.7.36..3.7.65', times=8); b.tr('a', 'tumba', -3, .2, verb=-15).beat(0, '7..6....7..6....', times=8); b.tr('a', 'kick', -3, eq='lp4000', verb=-26).beat(0, '8.....6.8.......', times=8); b.tr('a', 'cabasa', -15, -.5).beat(0, '6.446.446.446.44', times=8); b.tr('a', 'woodh', -13, .5, verb=-9).beat(0, '6..6..6...6..6..', times=8)
  M = "A5:.75' C6' A5:.5' F5:1 C5:.5 F5 | G5:.75' F5' D5:.5' Bb4:1' -:1 | E5:.75' G5' Bb5:.5' C6:1 Bb5:.5 G5 | A5:.75' G5' F5:.5' C5:1' -:1 | F5:.75' A5' C6:.5' D6:1 C6:.5 A5 | Bb5:.75' A5' G5:.5' F5:1 D5 | G5:.75' Bb5' D6:.5' C6:.75' Bb5:.25 A5:.5' G5' | F5:.75'! C5' F5:.5'! -:2"
  b.tr('c', 'flutestac', 0, .2, eq='hp300', verb=-10).mel(0, M, .78); b.tr('c', 'ocarina', -8, -.2, verb=-9).mel(0, M, .6); b.tr('c', 'clarstac', -7, -.35, verb=-11).mel(0, M, .65, tr=-5 if 0 else -12)
  b.tr('c', 'tptstac', -8, .4, verb=-10).comp_(1, 'Bb6 | C7 | F | Dm7 | Bb6 | Gm7 C7 | F', '..........6..6..|................|..........6..6..|................|................|................|..........6..7..', lo=60, vel=.75, n=3); b.tr('c', 'agogoh', -15, -.5, verb=-9).beat(0, '6...5.5...6.5...', times=8)
  b.end = dict(bpm=112, key='F', win="C5:.25 F5 A5 C6 D6:.25 Bb5 D6 F6 E6:.25 G6 F6:.5! -:1", lose="F5:.25' E5' Eb5' D5' Db5' C5' B4' Bb4' C5:.5' -:.5 F4:.5'! -:.5", wc='Bb6 C7 F', lc='Db7 C7 Fm', lead='flutestac', drum='conga')
  return b

def ending(b, win):
  """The last word of a bed: same band, same key, on the beat. The run lands on bar two."""
  e = b.end; bars = e.get('bars', 2); x = Bed(f'{b.name}-{"win" if win else "lose"}', e['bpm'], bars, swing=b.swing, grid=b.grid, loop=False, room='forest' if b.name != 'creep' else 'hall', lufs=-16 if b.name != 'creep' else -18, tail=1.5, seed=3)
  s = e['win' if win else 'lose'].split(); B, out, n = 0, [], 0.  # split the line into bars wherever it adds up
  L = .5; cur = []
  for w in s:
    d = w.split(':'); L = float(d[1].strip("!,'")) if len(d) > 1 else L; cur.append(w if len(d) > 1 else w + f':{L}'); n += L
    if n >= 4 - 1e-6 and len(out) < bars - 1: out.append(' '.join(cur)); cur = []; n -= 4
  if n < 4 - 1e-6: cur.append(f'-:{4 - n}')
  out.append(' '.join(cur)); line = ' | '.join(out); lead = e['lead']
  x.tr('m', lead, 1, .15, verb=-9, eq='hp200').mel(0, line, .85); x.tr('m', 'marimba', -4, -.3, verb=-12).mel(0, line, .75, tr=-12 if midi(line.split(':')[0].strip("'!,")) > 74 else 0)
  hits = [z for z in x.t[0].n if z[3] > .9] or [x.t[0].n[-1]]; ch = e['wc' if win else 'lc'].split(); land = hits[-1][0]
  import engine as E
  cs = [E.chord(c) for c in ch]; when = [land * (i / max(1, len(cs) - 1)) for i in range(len(cs) - 1)] + [land]; prev = None
  if len(cs) == 2 and land > 3: when[0] = land - 2 if land >= 4 else land / 2
  if len(cs) == 3: when = [max(0, land - 2), land - 1, land]
  T, H, U, BS = x.tr('m', 'tptstac', -4, .35, verb=-9), x.tr('m', 'tbnstac' , -2, -.35, verb=-10), x.tr('m', 'horn', -7, 0, verb=-8), x.tr('m', 'bass' if win else 'upright', 0, verb=-30, eq='hp38 peak90:2')
  for i, (w, c) in enumerate(zip(when, cs)):
    prev = E.voicing(c[1], 62, 3, prev); last = i == len(cs) - 1
    for m in prev: (T if win else H).at(w, m if win else m - 12, .5, .95 if last else .7); H.at(w, m - 12, .5, .9 if last else .65)
    if last and win:
      for m in prev: U.at(w, m - 12, 1.6, .8)
    r = 28 + (c[2] - 28) % 12; BS.at(w, r, 1.4 if last else .6, .9 if last else .75)
  D = x.tr('m', e['drum'], 0, -.1, verb=-13); K = x.tr('m', 'giant', -1, 0, verb=-12, eq='hp35')
  for i in range(int(max(0, land) * 4)):
    if i % 4 in (0, 3) or i > land * 4 - 4: D.at(i / 4, 0, 0, .45 + .4 * i / (land * 4))
  D.at(land, 0, 0, .95); K.at(land, 0, 0, .95 if not win else .8)
  if win: x.tr('m', 'crash', -11, .2, verb=-13).at(land, 0, 1.8, .7); x.tr('m', 'glock', -12, .4, verb=-6).at(land, 84 + (cs[-1][0] % 12), 1, .7).at(land, 91 + (cs[-1][0] % 12) if cs[-1][0] % 12 < 8 else 79 + cs[-1][0] % 12, 1, .6)
  else: x.tr('m', 'tuba', -3, 0, verb=-13).at(land, 40 + (cs[-1][0] - 40) % 12, .5, .9); x.tr('m', 'vslap', -14, .4, verb=-8).at(land + .02, 0, 0, .6)
  return x
