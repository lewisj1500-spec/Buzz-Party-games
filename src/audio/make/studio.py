"""The studio band: kit, electric and upright bass, electric piano, vibraphone, section strings, a small brass section. All original.
One tune holds the evening together: HOOK. It opens the show in D minor, comes back in F when somebody wins, and goes home slowly in the credits."""
from engine import Bed, inst
P = {}
def bed(f): P[f.__name__] = f; return f
HOOK = ['A4:.5 D5 F5:.75 E5:.25 D5:.5 C5 A4:1', 'A4:.5 D5 G5:.75 F5:.25 E5:.5 F5 D5:1']
HOOKF = ['C5:.5 F5 A5:.75 G5:.25 F5:.5 E5 C5:1', 'C5:.5 F5 Bb5:.75 A5:.25 G5:.5 A5 F5:1']
BASS = dict(eq='hp38 peak90:2 peak800:3 lp5000', verb=-40, sat=1, comp=(-20, 3)); UP = dict(eq='hp38 peak100:2 peak900:2', verb=-28, comp=(-18, 3), lay=3)

def kit(b, s, bars, kick, snare, hat, g=0, times=1, ride=None, back='snare'):
  b.tr(s, 'kick', -5 + g, eq='peak65:3 lp7000', verb=-28).beat(0, kick, times=times)
  b.tr(s, back, -6 + g, .05, eq='hp150 peak200:1', verb=-13).beat(0, snare, times=times)
  if hat: b.tr(s, 'hat', -14 + g, -.3, eq='hp400').beat(0, hat, times=times)
  if ride: b.tr(s, 'ride', -14 + g, .35, eq='hp300', verb=-16).beat(0, ride, times=times)
def brass(b, s, bar, line, g=0, harm=True, vel=.85, gate=.85, low=True, inst='tpt'):
  b.tr(s, inst, -2 + g, .2, eq='hp200 peak2600:2', verb=-10).mel(bar, line, vel, gate); b.tr(s, 'sax', -7 + g, -.15, eq='hp150', verb=-11).mel(bar, line, vel, gate, tr=-12)
def strings(b, s, bar, ch, g=0, lo=60, vel=.6, dur=.98):
  for i, l, p, d in (('vln', lo + 5, -.45, 0), ('vla', lo - 5, .3, -1), ('vc', lo - 17, .45, -1)): b.tr(s, i, -9 + g + d, p, eq='hp90', verb=-8).comp_(bar, ch, '7---------------', lo=l, vel=vel, n=2)

@bed
def titles():
  """Twelve seconds of curtain-up: a run, the hook twice, a climb, three chords and out."""
  b = Bed('titles', 112, 5, loop=False, room='hall', lufs=-15, tail=2.4)
  b.tr('m', 'timp', -5, verb=-9).mel(0, 'D3:.25, D3, D3 D3 D3 D3 D3 D3 D3 D3 D3! D3! A2! A2! A2! A2! | D3:1! -:2 A2:1 | D3:1! -:2 G2:1 | F2:1! -:1 Bb2:1! -:1 | Bb2:1! C3:.5! D3:1.5! -:1', .7)
  b.tr('m', 'swell', -13, 0, verb=-10).at(0, 0, 3.9, .7); b.tr('m', 'crash', -10, .3, verb=-10).at(4, 0, 0, .8).at(17.5, 0, 0, .95); b.tr('m', 'marktree', -20, .3, verb=-5).at(17.5, 0, 0, .6)
  RUN = 'D4:.25 E4 F4 G4 A4 Bb4 C5 C#5 D5 E5 F5 G5 A5 Bb5 C6 C#6'
  b.tr('m', 'vlnspic', -5, -.4, verb=-9, lay=-6).mel(0, RUN + " | D6:.5'! D5:.25' D5' A5:.25' D5' F5' D5' D5' D5' F5' D5' A5' D5' F5' D5' | D5:.25' D5' G5' D5' Bb5' D5' G5' D5' D5' D5' G5' D5' Bb5' D5' G5' D5' | F5:.25' C5' F5' A5' C6' A5' F5' C5' F5:.25' Bb4' D5' F5' Bb5' F5' D5' Bb4' | -:4", .8)
  b.tr('m', 'vlaspic', -7, .3, verb=-9, lay=-6).mel(0, RUN + " | D5:.5'! A4:.25' A4' D5:.25' A4' D5' A4' A4' A4' D5' A4' D5' A4' D5' A4' | Bb4:.25' Bb4' D5' Bb4' G5' Bb4' D5' Bb4' Bb4' Bb4' D5' Bb4' G5' Bb4' D5' Bb4' | A4:.25' A4' C5' F5' A5' F5' C5' A4' D5:.25' F4' Bb4' D5' F5' D5' Bb4' F4' | -:4", .7, tr=-0)
  brass(b, 'm', 1, HOOK[0] + ' | ' + HOOK[1] + " | C5:.5 F5 A5:.75 G5:.25 A5:.5 Bb5 C6:1! | D6:1! C6:.5'! D6:1.5! -:1", 0, vel=.9)
  b.tr('m', 'tbn', -5, -.35, verb=-10, eq='peak1800:2').comp_(1, 'Dm | Gm | F Bb', '7..5....7--.....', lo=48, vel=.85, n=3); b.tr('m', 'horn', -7, -.1, verb=-7).comp_(1, 'Dm | Gm | F Bb', '6---------------', lo=57, vel=.75, n=3)
  for i, l in (('tbn', 48), ('horn', 58), ('tptstac', 67)):
    t = b.tr('m', i, -4, {'tbn': -.35, 'horn': -.1, 'tptstac': .35}[i], verb=-8)
    for at, d, ns in ((16, .8, (0, 4, 7)), (17, .4, (2, 6, 9)), (17.5, 2.2, (4, 8, 11))):
      for z in ns: k = 58 + z + (0 if l > 60 else -12 if l < 50 else 0); t.at(at, k, d, .9)
  b.tr('m', 'bass', -1, **BASS).bass(1, 'Dm | Gm | F Bb', 'R-.rr-8.R-.r8-5-').at(16, 34, .8, .9).at(17, 36, .4, .9).at(17.5, 38, 2.6, .95)
  b.tr('m', 'kick', -4, eq='peak65:3', verb=-22).beat(1, '9..4..8...7..4..|9..4..8...7..4..|9..4..8.9...8.8.|9...9.9.........'); b.tr('m', 'snare', -4, 0, eq='hp150', verb=-10).beat(0, '........33445678|....8..2.2..8..2|....8..2.2..8.35|....8..2....8.68|........').beat(4, '8...8.9.')
  b.tr('m', 'hat', -14, -.3).beat(1, '7363736373637363', times=3); b.tr('m', 'tamb', -16, .4).beat(1, '..5...5...5...5.', times=3)
  b.tr('m', 'glock', -14, .3, verb=-6).mel(1, HOOK[0] + ' | ' + HOOK[1] + ' | -:4 | -:1.5 D5:.5 -:2', .7, tr=24 - 12); b.tr('m', 'harp', -9, .4, verb=-7).mel(4, '-:1.5 D4:.0625 F#4 A4 D5 F#5 A5 D6 F#6 A6:.5 -:1.5', .7)
  return b

@bed
def lobby():
  """The foyer: 92 to the minute, lazy sixteenths, electric piano and brushes. The tune only drops in now and then."""
  b = Bed('lobby', 92, 16, swing=.57, grid=16, room='studio', lufs=-18).stem('a', 8).stem('c', 8); CH = 'Dm9 | G13 | Bbmaj7 | A7#9 | Dm9 | G13 | Gm9 C13 | Fmaj9 A7b9'
  kit(b, 'a', 8, '8......4.7......|8......4.7....3.', '....6.2..2..6...|....6..2.2..6..2', '6353635363536353', g=-2, times=4, back='stick')
  b.tr('a', 'ghost', -17, .05, eq='hp200', verb=-14).beat(0, '..2..3.2.3.2..3.', times=8); b.tr('a', 'sshaker', -18, .45).beat(0, '5.3.5.3.5.3.5.3.', times=8); b.tr('a', 'conga', -13, .3, verb=-13).beat(0, '......5....4..6.|......5...45....', times=4)
  b.tr('a', 'upright', -3, **UP).bass(0, CH, 'R--...5.8-..r.a-|R--...5.r-..7.a-|R--...5.8-..r.a-|R--...3.5-..8.w-', vel=.74)
  b.tr('a', 'ep', -7, -.25, eq='hp140 peak2500:-1', verb=-10, width=1.2).comp_(0, CH, '7-----..5-..4...|..6---..5-......', lo=53, vel=.55, n=4, strum=.012); b.tr('a', 'vlapizz', -16, .5, verb=-9).comp_(0, CH, '..........4.5...', lo=62, vel=.5, n=2)
  A = 'A5:1.5 F5:.5 E5:.5 D5:1 A4:.5 | B4:1 D5:.5 E5 ~:2 | D5:1.5 F5:.5 A5:.5 F5:1 D5:.5 | C5:.5 C#5:1.5 -:2 | -:1 A5:.5 C6 A5:1 G5:.5 E5 | F5:1 E5:.5 D5 B4:2 | D5:.5 F5:1 Bb5:.5 A5:.5 G5:1 E5:.5 | C5:1.5 E5:.5 C#5:.5 Bb4:1.5'
  A2 = '-:4 | -:2 F5:.25 E5 D5:.5 B4:1 | -:4 | -:1 G5:.5 E5 C#5:.5 Bb4:1.5 | -:4 | -:2 A5:.25 G5 E5:.5 D5:1 | F5:.5 D5:1 Bb4:.5 E5:.5 D5:1 C5:.5 | A4:3 -:1'
  b.tr('b', 'vibes', -3, .2, verb=-8, eq='hp180').mel(0, A + ' | ' + A2, .6); b.tr('b', 'flute', -9, -.3, verb=-8, eq='hp250').mel(8, 'A5:4 | G5:2 -:2 | F5:4 | E5:2 -:2 | A5:4 | B5:2 -:2 | -:4 | -:4', .5)
  b.tr('c', 'harmon', -3, -.1, verb=-7, eq='hp250', delay=(.75, .35, -14)).mel(0, '-:1 A4:.5 C5 D5:1 ~:.5 F5:.5 | E5:.5 D5:1 B4:.5 ~:2 | -:1 D5:.5 F5 A5:1 G5:.25 F5 D5:.5 | E5:1.5 C#5:.5 A4:2 | -:4 | -:1 B4:.5 D5 F5:.75 E5:.25 D5:.5 B4 | Bb4:.5 D5 F5:1 E5:.5 D5 C5:1 | A4:2.5 -:1.5', .6)
  strings(b, 'c', 0, CH, g=-6, lo=62, vel=.45)
  b.laps = [dict(a=1), dict(a=1, b=1), dict(a=1), dict(a=1, c=1)]
  return b

@bed
def sting():
  """Round coming up: two bars that land on the one, so the next bed can start there."""
  b = Bed('sting', 120, 2, loop=False, room='hall', lufs=-15, tail=1.6)
  brass(b, 'm', 0, "A4:.5' D5' F5:.75 E5:.25 D5:.5' F5' G5:.5 G#5 | A5:.5'! -:.25 A5:.25' C6:.5'! B5:.25 C6 D6:1.5! -:.5", 0, vel=.92)
  b.tr('m', 'tbnstac', -4, -.35, verb=-10).comp_(0, 'Dm Bb | F G', '7..6..6.7..5..6.|7..67.6.........', lo=50, vel=.85, n=3); H = b.tr('m', 'horn', -5, -.1, verb=-7)
  for m in (50, 57, 62, 66): H.at(6, m, 1.8, .85)
  b.tr('m', 'bass', -1, **BASS).bass(0, 'Dm Bb | F G', 'R-.r8-.rR-.r8-a-|R-.r8-r-........').at(6, 38, 1.8, .95); b.tr('m', 'kick', -4, eq='peak65:3', verb=-24).beat(0, '9..5..8.9..5..8.|9..6..8.9.......'); b.tr('m', 'snare', -4, 0, eq='hp150', verb=-10).beat(0, '....8..2.2..8..5|....8.556.......')
  b.tr('m', 'hat', -14, -.3).beat(0, '7373737373737373|73737373........'); b.tr('m', 'crash', -10, .3, verb=-10).at(0, 0, 0, .5).at(6, 0, 0, .9); b.tr('m', 'vlnspic', -7, -.4, verb=-9).mel(0, "D5:.25' D5' A5' D5' F5' D5' A5' D5' D5' D5' Bb5' D5' F5' D5' Bb5' D5' | F5:.25' C5' F5' A5' G5' D5' G5' B5' D6:.5'! -:1.5", .7); b.tr('m', 'timp', -6, verb=-9).at(6, 50, 0, .9).at(5.5, 45, 0, .7).at(5.75, 45, 0, .8)
  return b

@bed
def outro():
  """Round over: the hook turned round, coming down the stairs to a warm chord."""
  b = Bed('outro', 108, 2, loop=False, room='hall', lufs=-16, tail=2)
  b.tr('m', 'tptmute', -2, .2, verb=-9, eq='hp200').mel(0, "C6:.5 A5 F5:.75 G5:.25 A5:.5 F5 D5:.5 C5 | F5:.5' -:.5 E5:.5 G5 F5:1.5 -:.5", .8); b.tr('m', 'vibeshard', -6, -.3, verb=-9).mel(0, "C6:.5 A5 F5:.75 G5:.25 A5:.5 F5 D5:.5 C5 | F5:.5' -:.5 E5:.5 G5 F5:1.5 -:.5", .7); b.tr('m', 'sax', -6, 0, verb=-11).mel(0, "A4:.5 F4 D4:.75 E4:.25 F4:.5 D4 Bb3:.5 A3 | D4:.5' -:.5 Bb3:.5 C4 A3:1.5 -:.5", .75)
  strings(b, 'm', 0, 'Fmaj9 Dm9 | Gm9 F69', g=-2, lo=62); b.tr('m', 'ep', -8, -.2, verb=-10).comp_(0, 'Fmaj9 Dm9 | Gm9 F69', '7-----..7-----..|7-......7-------', lo=54, vel=.65); b.tr('m', 'upright', -2, **UP).bass(0, 'F D | Gm F', 'R-...5a-R-...5a-').t if 0 else b.tr('m', 'upright', -2, **UP).at(0, 29, 1.4, .8).at(1.5, 36, .45, .7).at(2, 38, 1.4, .8).at(3.5, 32, .45, .7).at(4, 31, .9, .8).at(5, 36, .9, .8).at(6, 29, 2.4, .85)
  kit(b, 'm', 2, '8.....5.8.......|8...6...8.......', '....6...2.2.6..2|....6.35........', '6353635363536353|63536353........', g=-1); b.tr('m', 'crash', -16, .3, verb=-10).at(6, 0, 0, .5); b.tr('m', 'harp', -10, .4, verb=-7).mel(1, '-:2 F4:.125 A4 C5 D5 G5 A5 C6 F6 -:1', .6)
  return b

@bed
def tojungle():
  """Out of the studio and into the leaves: the band hands over to drums, marimba and flute, and lands."""
  b = Bed('tojungle', 120, 4, loop=False, room='hall', lufs=-15, tail=1.6); D = 'Dm Bb | Gm A7 | Dm7 | D5'
  brass(b, 'm', 0, "A4:.5' D5' F5:.75 E5:.25 D5:.5' C5' A4:.5! -:.5 | -:4 | -:4 | -:2 A4:.25' C5' D5:1.5!", 0, vel=.9); strings(b, 'm', 0, 'Dm Bb | Gm A7', g=1, lo=66, vel=.65); b.tr('m', 'swell', -14, 0, verb=-9).at(4, 0, 3.9, .7)
  b.tr('m', 'bass', -1, **BASS).bass(0, D, 'R-.r8-.rR-.r8-a-|R-.r8-.rR-.r8-a-|R-.x..8.R-.r.7-5|R-.x..8.r.r.r-..', vel=.8); b.tr('m', 'kick', -5, eq='peak65:3', verb=-24).beat(0, '9.......9.......|9.......9...6...|9.....3.8..7....|9.....3.8.8.9...')
  b.tr('m', 'conga', -5, -.35, verb=-13).beat(0, '................|........3.5.6.78|..3.7..36.3.7.63|..3.7..36.7.8...', vel=.9); b.tr('m', 'tumba', -5, -.2, verb=-13).beat(1, '..........6.7.8.|..........7..5..|......5...7.8...'); b.tr('m', 'shaker', -14, .45).beat(1, '........5.6.7.8.|7.4.7.4.7.4.7.4.|7.4.7.4.7.4.8...'); b.tr('m', 'giants', -8, 0, verb=-9).at(8, 0, 0, .7).at(14.5 - 1.5 + 0, 0, 0, .8)
  b.tr('m', 'marimba', -3, .3, eq='hp110', verb=-11).mel(1, "-:2 D4:.25 F4 G4 A4 C5 D5 F5 G5 | A5:.5' F5:.25' D5:.5' C5:.25' D5:.5' F5' D5:.25' C5' A4:.5' -:.5 | D5:.5' F5' G5:.25' A5' C6:.5' A5:.25' G5' D5:1.5", .8); b.tr('m', 'flutestac', -3, -.1, verb=-9).mel(2, "D6:.5' C6' A5:.25' C6' D6:.5' -:2 | F6:.5' D6' C6:.25' A5' G5:.5' A5:.25' C6' D6:1.5!", .8); b.tr('m', 'crash', -13, .3, verb=-9).at(0, 0, 0, .6).at(8, 0, 0, .7).at(14.5, 0, 0, .6)
  return b

@bed
def tostudio():
  """And back: four drum bars' worth of leaves in one, then the lights and the hook in the major."""
  b = Bed('tostudio', 118, 3, loop=False, room='hall', lufs=-15.5, tail=1.8)
  b.tr('m', 'conga', -5, -.35, verb=-12).beat(0, '7.37..37.7.6.878'); b.tr('m', 'tumba', -5, -.2, verb=-12).beat(0, '..........7...7.'); b.tr('m', 'marimba', -5, .3, eq='hp110', verb=-11).mel(0, "C4:.25 F4 G4 A4 C5 F5 G5 A5 C5 F5 G5 A5 C6 D6 E6 F6", .75); b.tr('m', 'swell', -14, 0, verb=-9).at(0, 0, 3.9, .7)
  brass(b, 'm', 1, "C5:.5' F5' A5:.75 G5:.25 F5:.5' A5' C6:.5'! Bb5:.25 A5 | G5:.5' Bb5' A5:.25 G5 F5:2! -:.5", 0, vel=.9); b.tr('m', 'tbnstac', -6, -.35, verb=-10).comp_(1, 'F Bb | C7 F', '7..6..6.7..5..6.|7..67.7.........', lo=50, vel=.8, n=3); strings(b, 'm', 1, 'F Bb | C7 F', g=0, lo=66, vel=.65)
  b.tr('m', 'bass', -1, **BASS).bass(0, 'F | F Bb | C7 F', 'R.r.r.r.r.r.r.r.|R-.r8-.rR-.r8-a-|R-.r8-r-R---....', vel=.8); b.tr('m', 'kick', -4, eq='peak65:3', verb=-24).beat(0, '9...9...9...9...|9..5..8.9..5..8.|9..6..8.9.......'); b.tr('m', 'snare', -5, 0, eq='hp150', verb=-10).beat(0, '........33445678|....8..2.2..8..5|....8.558.......'); b.tr('m', 'hat', -15, -.3).beat(1, '7373737373737373|73737373........'); b.tr('m', 'crash', -11, .3, verb=-10).at(4, 0, 0, .8).at(10, 0, 0, .7); b.tr('m', 'glock', -14, .3, verb=-7).mel(2, "G6:.5' Bb6' A6:.25 G6 F6:2 -:.5", .6)
  return b

@bed
def roundintro():
  """The host at the camera, the name of the round behind: the hook on muted trumpet over walking bass, an arrival, room to talk."""
  b = Bed('roundintro', 112, 3, swing=.58, loop=False, room='studio', lufs=-17, tail=1.8)
  b.tr('m', 'tptmute', -2, .2, verb=-9, eq='hp200').mel(0, "A4:.5 D5 F5:.75 E5:.25 D5:.5 C5 A4:1 | C5:.5' D5' F5:.5 G5:.25 G#5 A5:.5' -:.5 E5:.5' G5' | A5:.5'! C6:1.5 -:2", .8); b.tr('m', 'vibeshard', -8, -.3, verb=-8).mel(1, "C5:.5' D5' F5:.5 G5:.25 G#5 A5:.5' -:.5 E5:.5' G5' | A5:.5'! C6:1.5 -:2", .7); b.tr('m', 'ep', -8, -.25, verb=-11, eq='hp130').comp_(0, 'Dm9 Bbmaj7 | Gm9 A7b9 | Dm9', '7--..5..7--..5..|7--..5..7--..5..|7.7-------------', lo=55, vel=.65)
  b.tr('m', 'upright', -1, **UP).bass(0, 'Dm Bb | Gm A7 | Dm', 'R---5---R---a---|R---5---R---a---|R.R-----........', vel=.75); kit(b, 'm', 3, '8......5..8.....|8......5..8.....|8.8.............', '....7..2.2..7..2|....7..2.2..7.45|7.7.............', '7373737373737373|7373737373737373|................', g=-1); b.tr('m', 'tbnstac', -8, -.35, verb=-10).comp_(2, 'Dm', '7.8.............', lo=50, vel=.8, n=3); b.tr('m', 'crash', -16, .3, verb=-9).at(8.5, 0, 0, .6)
  return b

@bed
def think():
  """The question. A dry pizzicato clockwork in D minor; bass and rim arrive, then strings lean in, then every sixteenth is awake."""
  b = Bed('think', 120, 8, lufs=-17).stem('b', 4).stem('d', 4); CH = 'Dm9 | Bbmaj7 | Gm9 | A7b9 | Dm9 | Fmaj7 | Bbmaj7 | A7sus A7'
  O = ["D4:.5' A4:.25' D5' F5:.5' A4' E5:.5' A4:.25' D5' F5:.5' A4'", "D4:.5' Bb4:.25' D5' F5:.5' Bb4' A5:.5' Bb4:.25' D5' F5:.5' D5'", "G4:.5' Bb4:.25' D5' F5:.5' Bb4' A5:.5' Bb4:.25' D5' G5:.5' D5'", "G4:.5' A4:.25' C#5' E5:.5' A4' G5:.5' A4:.25' C#5' Bb5:.5' G5'", "D4:.5' A4:.25' D5' F5:.5' A4' E5:.5' A4:.25' D5' A5:.5' F5'", "C4:.5' A4:.25' C5' E5:.5' A4' F5:.5' A4:.25' C5' A5:.5' F5'", "D4:.5' Bb4:.25' D5' F5:.5' Bb4' A5:.5' F5:.25' D5' Bb4:.5' F4'", "D4:.5' A4:.25' D5' G5:.5' E5' C#5:.5' A4:.25' C#5' E5:.5' G5'"]
  b.tr('a', 'vlapizz', -3, -.25, verb=-11).mel(0, ' | '.join(O), .6); b.tr('a', 'vibes', -10, .35, verb=-9).mel(0, ' | '.join(O), .4); b.tr('a', 'ep', -10, .1, verb=-9, eq='hp150').comp_(0, CH, '6-------........', lo=55, vel=.5)
  b.tr('a', 'cbpizz', -5, verb=-16, eq='hp38 peak90:2').bass(0, CH, 'R.......r.....a.', lo=33, vel=.65); b.tr('a', 'claves', -20, .4, verb=-10, eq='hp800').beat(0, '6...4...5...4...', times=8); b.tr('a', 'hat', -18, -.35).beat(0, '..4...4...4...4.', times=8)
  b.tr('b', 'upright', -3, **UP).bass(0, 'Dm9 | Dm9 | Dm9 | Dm9', 'R--..r8.r--.5-7-|R--..r8.r-5.7-8.', vel=.72); b.tr('b', 'kick', -7, eq='lp6000 peak65:2', verb=-28).beat(0, '8.....5.8..3....', times=4); b.tr('b', 'stick', -11, .1, verb=-12).beat(0, '....6..2....6.2.', times=4); b.tr('b', 'sshaker', -18, .45).beat(0, '5353535353535353', times=4)
  b.t[-4].n = []; b.t[-4].bass(0, 'D5 | D5 | D5 | D5', 'R--..r8.r--.r-5-|R--..r8.r-5.r-8.', vel=.72)  # a pedal: it has to sit under all eight chords
  strings(b, 'c', 0, CH, g=0, lo=64, vel=.6); b.tr('c', 'clar', -8, .1, verb=-9).mel(0, '-:4 | -:2 F5:1 A5 | G5:3 F5:1 | E5:2 C#5:2 | -:4 | -:2 A5:1 C6 | Bb5:3 A5:1 | G5:2 E5:2', .6)
  b.tr('d', 'vcspic', -5, .3, verb=-13).mel(0, ' | '.join(["D3:.25'! D3' D3' D3' D3'! D3' D3' D3' D3'! D3' D3' D3' D3'! D3' C3' C#3'"] * 4), .75); b.tr('d', 'vlnspic', -7, -.35, verb=-11).mel(0, "A5:.5' A5' A5' A5' A5' A5' A5' A5' | Bb5:.5' Bb5' Bb5' Bb5' Bb5' Bb5' Bb5' Bb5' | B5:.5' B5' B5' B5' B5' B5' B5' B5' | C6:.5' C6' C6' C6' C#6' C#6' C#6' C#6'", .7)
  b.tr('d', 'timp', -6, verb=-12).mel(0, ' | '.join(['D3:.5 D3:1.5 D3:.5 D3:1.5'] * 3 + ['D3:.5 D3:1.5 A2:.5 A2 A2 A2']), .75); b.tr('d', 'woodh', -12, .4, verb=-11).beat(0, '8...5...8...5...', times=4); b.tr('d', 'snare', -15, 0, eq='hp250', verb=-14).beat(0, '3242324232423242', times=4)
  return b

@bed
def buzzwait():
  """Who dares? Upright bass on its own, clarinet looking over its shoulder."""
  b = Bed('buzzwait', 104, 8, swing=.6, lufs=-19); CH = 'Dm | Dm | Gm | A7 | Dm | Bb7 | E7#9 | A7#9'
  b.tr('a', 'upright', -7, **UP).bass(0, CH, 'r-3-5-s-|8-s-5-a-|r-3-5-s-|r-5-3-w-', vel=.72); b.tr('a', 'clap', -17, .1, eq='hp1000 lp7000', verb=-9).beat(0, '..5...5.', times=8); b.tr('a', 'hat', -17, -.35).beat(0, '5.45.45.|5.45..45', times=4); b.tr('a', 'ghost', -17, 0, verb=-13).beat(0, '.2..2..3|..2..2.3', times=4)
  b.tr('a', 'clarstac', -4, .15, verb=-10).mel(0, "-:4 | -:2 D5:.5' Eb5' E5' F5' | -:4 | -:2 A5:.5' Ab5' G5' E5' | -:4 | -:2 F5:.5' Ab5' Bb5:.5' Ab5' | G#5:.5' B5' D6' G5' E5:.5' -:1.5 | C#5:.5' E5' G5' C6' A5:1' -", .7); b.tr('a', 'ep', -11, -.3, verb=-10).comp_(0, CH, '...6....|...6...5', lo=57, vel=.55); b.tr('a', 'vibesbow', -14, .4, verb=-6).at(4, 74, 3.5, .4).at(20, 77, 3.5, .4)
  return b

@bed
def wager():
  """How sure are you? A slow tango with one eyebrow raised."""
  b = Bed('wager', 100, 8, lufs=-18, room='studio'); CH = 'Dm | Dm | A7 | Dm | Gm | Dm | E7 | A7'
  M = 'A4:1.5 G#4:.5 A4:1 D5 | F5:1.5 E5:.5 D5:2 | C#5:.5 D5 E5 C#5 A4:2 | D5:1 -:.5 A4 D5:1 -:1 | Bb4:1.5 A4:.5 Bb4:1 G5 | F5:1.5 E5:.5 D5:1 A4 | G#4:.5 B4 D5 F5 E5:2 | C#5:.5 E5 G5 Bb5 A5:1 -:1'
  b.tr('a', 'clar', -2, .1, verb=-9).mel(0, M, .7, gate=.97); b.tr('a', 'vlnpizz', -9, -.4, verb=-10).comp_(0, CH, '....6.....6.6...', lo=62, vel=.6, n=3); b.tr('a', 'vcpizz', -4, .2, verb=-12, eq='hp60').bass(0, CH, 'R--...5-8-..5-a-', lo=38, vel=.72); b.tr('a', 'cbpizz', -4, verb=-15, eq='hp38').bass(0, CH, 'R-----......5-a-', lo=33, vel=.7)
  b.tr('a', 'pianoped', -9, -.15, verb=-11, eq='hp120').comp_(0, CH, '7.....5.6...5...', lo=57, vel=.5, n=3); b.tr('a', 'stick', -14, .1, verb=-11).beat(0, '......5.....5...', times=8); b.tr('a', 'ghost', -16, .1, verb=-12).beat(0, '..2.2...3.2.2.33', times=8); b.tr('a', 'vc', -12, .35, verb=-8).comp_(0, CH, '6---------------', lo=50, vel=.5, n=1); b.tr('a', 'kick', -10, eq='lp3000').beat(0, '7.....4.6.......', times=8)
  return b

@bed
def sink():
  """The slow reveal: the bass goes down a step at a time and nobody breathes. Level adds a heartbeat, then high strings."""
  b = Bed('sink', 76, 8, room='night', lufs=-18).stem('b', 4).stem('c', 4); CH = 'Dm | Dm/C | G/B | Bbmaj7 | Dm/A | G#o | Gm6 | A7sus A7'
  for i, (n, lo) in enumerate((('cb', 0), ('vc', 12))): b.tr('a', n, -5 - i * 2, (-.1, .3)[i], verb=-9).mel(0, 'D2:3.5 -:.5 | C2:3.5 -:.5 | B1:3.5 -:.5 | Bb1:3.5 -:.5 | A1:3.5 -:.5 | G#1:3.5 -:.5 | G1:3.5 -:.5 | A1:3.5 -:.5', .6, tr=lo)
  b.tr('a', 'vla', -10, -.35, verb=-7).comp_(0, CH, '6---------------', lo=57, vel=.5, n=2); b.tr('a', 'pianoped', -6, .1, verb=-7, eq='hp100').mel(0, 'D4:1 A4 D5 A4 | D4:1 A4 F5 A4 | D4:1 G4 D5 G4 | D4:1 A4 F5 A4 | D4:1 A4 D5 A4 | D4:1 G#4 F5 G#4 | D4:1 Bb4 E5 Bb4 | D4:1 A4 C#5 G4', .5); b.tr('a', 'vibesbow', -14, .45, verb=-5).at(2, 81, 5, .4).at(18, 80, 5, .4)
  b.tr('a', 'claves', -23, .4, verb=-9, eq='hp900').beat(0, '5...5...5...5...', times=8)
  b.tr('b', 'giant', -3, eq='lp700 hp32', verb=-13).beat(0, '7..4....7..4....', times=4); b.tr('b', 'timp', -8, verb=-9).at(14, 45, 0, .5).at(15, 45, 0, .6).at(0, 50, 0, .5); b.tr('b', 'vcpizz', -8, -.3, verb=-11).mel(0, ' | '.join(["D3:.5' D3' -:1 D3:.5' D3' -:1"] * 4), .55)
  b.tr('c', 'vlntrem', -7, -.35, verb=-8, eq='hp300').at(0, 74, 4, .5).at(4, 75, 4, .55).at(8, 76, 4, .6).at(12, 77, 4, .7); b.tr('c', 'vlatrem', -9, .35, verb=-9, eq='hp250').at(0, 69, 8, .5).at(8, 70, 8, .6); b.tr('c', 'sshaker', -20, .4, verb=-12).beat(0, '4242424242424242', times=4)
  b.ends = dict(win=_safe, lose=_out)
  return b
def _safe():
  x = Bed('sink-win', 76, 1, loop=False, room='hall', lufs=-18, tail=2.6); strings(x, 'm', 0, 'F69', g=2, lo=64, vel=.7); x.tr('m', 'harp', -3, .2, verb=-7).mel(0, 'F4:.125 A4 C5 D5 G5 A5 C6 F6 A6:1 -:2', .7); x.tr('m', 'vibes', -5, -.3, verb=-7).at(1, 81, 2, .6).at(1, 84, 2, .5); x.tr('m', 'cb', -5, verb=-10).at(0, 41, 3.4, .6); x.tr('m', 'horn', -7, 0, verb=-7).at(0, 60, 3, .5).at(0, 65, 3, .5); return x
def _out():
  x = Bed('sink-lose', 76, 1, loop=False, room='hall', lufs=-16, tail=2.6)
  for i, m, g in (('tbn', 45, -3), ('tbn', 44, -4), ('horn', 50, -5), ('tubasus', 38, -2), ('cb', 38, -3)): x.tr('m', i, g, 0, verb=-8).at(0, m, 1.7, .9)
  x.tr('m', 'giant', 0, verb=-10).at(0, 0, 0, .95); x.tr('m', 'timp', -3, verb=-9).at(0, 50, 0, .9).at(1.5, 46, 0, .5).at(2, 45, 0, .6); x.tr('m', 'gong', -9, 0, verb=-10).at(0, -7, 0, .7); x.tr('m', 'pianoped', -4, 0, verb=-9).at(0, 38, 3, .9).at(0, 50, 3, .8).at(0, 57, 3, .7); return x

@bed
def duel():
  """One against the rest. The engine room runs all the time; woodwind means the runners are ahead, low brass means the chaser is."""
  b = Bed('duel', 132, 8, lufs=-16).stem('b', 4).stem('x', 4).stem('y', 4); CH = 'Dm | Dm | Dm | Dm | Bb | C | Dm | Dm'
  kit(b, 'a', 8, '9.....7.9..5....|9.....7.9..5..6.', '....8..2.2..8...|....8..2.2..8.25', '7373737373737373', g=-1, times=4)
  b.tr('a', 'bass', -2, **BASS).bass(0, CH, 'R-rr..r.R-rr5-7-|R-rr..r.R-r.8-r-', vel=.76); S = "D5:.25' D5' A4' D5' F5' D5' A4' D5' D5' D5' A4' D5' E5' D5' A4' D5'"; S2 = S.replace('A4', 'Bb4'); S3 = "C5:.25' C5' G4' C5' E5' C5' G4' C5' C5' C5' G4' C5' G5' E5' C5' E5'"
  b.tr('a', 'vlaspic', -5, .3, verb=-12).mel(0, ' | '.join([S, S, S, S, S2, S3, S, S]), .65); b.tr('a', 'vcspic', -8, -.3, verb=-13).bass(0, CH, 'R..R..R.R..R..R.', lo=40, vel=.7); b.tr('a', 'ep', -12, -.2, verb=-11).comp_(0, CH, '..6.....6..6....', lo=57, vel=.6)
  b.tr('b', 'tomh', -7, .35, verb=-13).beat(0, '..5.5...5.5...55|..5.5...5.556678', times=2); b.tr('b', 'toml', -5, -.3, verb=-13).beat(0, '7.....6...6..6..', times=4); b.tr('b', 'tamb', -16, .45).beat(0, '5.7.5.7.5.7.5.7.', times=4); b.tr('b', 'vlntrem', -10, -.4, verb=-9, eq='hp300').at(0, 81, 8, .6).at(8, 82, 4, .7).at(12, 81, 4, .7)
  X = "A5:.25' D6' C6' A5' G5:.5' A5' F5:.25' G5' A5' G5' D5:.5' -:.5 | A5:.25' D6' C6' A5' G5:.5' A5' C6:.5' D6' A5:.5' -:.5 | F5:.25' A5' G5' F5' E5:.5' F5' D5:.25' E5' F5' E5' A4:.5' -:.5 | A5:.25' C6' D6' F6' E6:.5' D6' C6:.25' A5' G5' E5' D5:.5' -:.5"
  b.tr('x', 'flutestac', -2, .2, verb=-10, eq='hp300').mel(0, X, .8); b.tr('x', 'clarstac', -5, -.2, verb=-11).mel(0, X, .75, tr=-12); b.tr('x', 'xylo', -11, .4, verb=-10).mel(0, X, .6, tr=0)
  Y = "D3:1! -:.5 F3:.5'! E3:.5'! D3' G#2:1! | A2:1.5! C3:.5' D3:1! -:1 | D3:1! -:.5 F3:.5'! G3:.5'! F3' G#3:1! | A3:1! F3:.5' E3' D3:1! C#3:1"
  b.tr('y', 'tbn', -1, -.3, verb=-11, eq='peak1800:3', sat=.3).mel(0, Y, .92, gate=.85); b.tr('y', 'tuba', -4, 0, verb=-14).mel(0, Y, .9, gate=.5); b.tr('y', 'horn', -6, .3, verb=-9).mel(0, Y, .85, tr=12); b.tr('y', 'timp', -6, verb=-11).mel(0, 'D3:1.5 D3:.5 -:1 A2:1 | A2:1.5 A2:.5 D3:1 -:1 | D3:1.5 D3:.5 -:1 A2:1 | A2:2 D3:.5 D3 D3 D3', .8)
  b.ends = dict(win=lambda: _hit('duel-win', 132, 'Bb C D', 'A5:.25 D6 C6 A5 C6:.5 D6 F#6:1! -:1', 'flutestac'), lose=lambda: _hit('duel-lose', 132, 'Bb7 A7 Dm', "F5:.25' E5' D5' C5' Bb4:.5' A4' D4:1'! -:1", 'tptstac', False))
  return b
def _hit(name, bpm, ch, line, lead, win=True):
  import engine as E
  x = Bed(name, bpm, 1, loop=False, room='hall', lufs=-15.5, tail=2)
  x.tr('m', lead, -3, .1, verb=-8).mel(0, line, .85); cs = [E.chord(c) for c in ch.split()]; prev = None; T, L, H, B = x.tr('m', 'tptstac', -5, .35, verb=-9), x.tr('m', 'tbn', -4, -.35, verb=-9), x.tr('m', 'horn', -6, 0, verb=-7), x.tr('m', 'bass', -2, **BASS)
  for at, d, c in zip((0, 1, 2), (.8, .8, 1.8), cs):
    prev = E.voicing(c[1], 60, 3, prev); B.at(at, 28 + (c[2] - 28) % 12, d, .85)
    for m in prev: L.at(at, m - 12, d, .85); H.at(at, m, d, .7); win and T.at(at, m + 0, .5, .8)
  x.tr('m', 'kick', -4, eq='peak65:3').beat(0, '8...8...9.......'); x.tr('m', 'snare', -5, verb=-11).beat(0, '..3...568.......'); x.tr('m', 'crash', -11, .3, verb=-10).at(2, 0, 0, .8); x.tr('m', 'timp', -5, verb=-9).at(2, 50, 0, .9).at(1.5, 45, 0, .7).at(1.75, 45, 0, .7)
  return x

@bed
def wheel():
  """Round and round: one chord that keeps climbing on the spot."""
  b = Bed('wheel', 126, 4, lufs=-18); b.tr('a', 'vibeshard', -5, .3, verb=-9).mel(0, "A4:.25' C#5' E5' G5' Bb4' C#5' E5' G5' A4' C#5' E5' G5' Bb4' C#5' E5' G5' | Bb4:.25' D5' F5' Ab5' B4' D5' F5' Ab5' Bb4' D5' F5' Ab5' B4' D5' F5' Ab5' | B4:.25' D#5' F#5' A5' C5' D#5' F#5' A5' B4' D#5' F#5' A5' C5' D#5' F#5' A5' | C5:.25' E5' G5' Bb5' C#5' E5' G5' Bb5' C5' E5' G5' Bb5' C#5' E5' G5' Bb5'", .6)
  b.tr('a', 'vlnpizz', -7, -.35, verb=-11).mel(0, "A4:.5' E5' A4' E5' A4' E5' A4' E5' | Bb4:.5' F5' Bb4' F5' Bb4' F5' Bb4' F5' | B4:.5' F#5' B4' F#5' B4' F#5' B4' F#5' | C5:.5' G5' C5' G5' C#5' G5' C#5' G5'", .6); b.tr('a', 'bass', -3, **BASS).mel(0, "A1:.5' - A1' A2' A1' - A1' A2' | Bb1:.5' - Bb1' Bb2' Bb1' - Bb1' Bb2' | B1:.5' - B1' B2' B1' - B1' B2' | C2:.5' - C2' C3' C#2' - C#2' C#3'", .75)
  kit(b, 'a', 4, '8...8...8...8...', '..2...2...2...2.|..2...2...2.2.22|..2...2...2...2.|2.2.2.3.33334455', '7.5.7.5.7.5.7.5.', g=-2); b.tr('a', 'sshaker', -16, .45).beat(0, '6464646464646464', times=4); b.tr('a', 'vlntrem', -13, .3, verb=-9, eq='hp300').at(0, 76, 4, .5).at(4, 77, 4, .55).at(8, 78, 4, .6).at(12, 79, 4, .7)
  return b

@bed
def scores():
  """Standings: the hook in F, hands in pockets."""
  b = Bed('scores', 108, 8, swing=.55, grid=16, lufs=-17); CH = 'Fmaj9 | Dm9 | Gm9 | C13 | Am7 | D7b9 | Gm9 C13 | F69'
  M = HOOKF[0] + ' | A4:.5 D5 F5:.75 E5:.25 D5:.5 C5 A4:1 | Bb4:.5 D5 F5:.75 G5:.25 A5:.5 G5 F5:.5 D5 | E5:1.5 D5:.5 C5:1 -:1 | E5:.5 G5 C6:.75 B5:.25 A5:.5 G5 E5:1 | F#5:.5 A5 C6:.75 Bb5:.25 A5:.5 F#5 Eb5:1 | D5:.5 F5 Bb5:.75 A5:.25 G5:.5 E5 D5:.5 E5 | F5:1.5 C5:.5 F5:1 -:1'
  b.tr('a', 'vibeshard', -3, .15, verb=-9).mel(0, M, .65); b.tr('a', 'tptmute', -6, -.2, verb=-9).mel(0, M, .65); b.tr('a', 'ep', -9, -.3, verb=-10, eq='hp140').comp_(0, CH, '7--..5..4-..5...', lo=54, vel=.55); kit(b, 'a', 8, '8..4..5.8.3.....|8..4..5.8.3...4.', '....7..2.2..7..2', '7353735373537353', g=-1, times=4); b.tr('a', 'upright', -2, **UP).bass(0, CH, 'R-..r.5-8-..r.a-', vel=.75)
  b.tr('a', 'tbnstac', -9, .35, verb=-10).comp_(0, CH, '................|......5..6......', lo=52, vel=.65, n=3); b.tr('a', 'saxstac', -8, .2, verb=-10).comp_(0, CH, '................|......5..6......', lo=60, vel=.6, n=2); b.tr('a', 'tamb', -18, .45).beat(0, '....6.......6...', times=8); b.tr('a', 'conga', -13, .3, verb=-13).beat(0, '..3...5..3.3..5.', times=8)
  return b

@bed
def finale():
  """Last round. Four layers over D minor: pulse, bass, band, brass."""
  b = Bed('finale', 124, 8, lufs=-16).stem('b', 4); CH = 'Dm | Dm | Bb | C | Dm | F | Gm | A7'
  O = lambda a, c, d: f"{a}:.25' {c}' {d}' {c}' {a}' {c}' {d}' {c}' {a}' {c}' {d}' {c}' {a}' {c}' {d}' {c}'"
  b.tr('a', 'vlaspic', -4, .25, verb=-12).mel(0, ' | '.join([O('D5', 'A4', 'F5'), O('D5', 'A4', 'E5'), O('D5', 'Bb4', 'F5'), O('E5', 'C5', 'G5'), O('D5', 'A4', 'F5'), O('F5', 'C5', 'A5'), O('D5', 'Bb4', 'G5'), O('E5', 'C#5', 'G5')]), .6); b.tr('a', 'cb', -8, verb=-12).bass(0, CH, 'R---------------', lo=33, vel=.55); b.tr('a', 'pianoped', -9, -.2, verb=-10, eq='hp120').comp_(0, CH, '7-------........', lo=57, vel=.55); b.tr('a', 'woodh', -16, .4, verb=-10).beat(0, '7...4...6...4...', times=8); b.tr('a', 'timp', -9, verb=-11).at(0, 50, 0, .7).at(8, 46, 0, .7).at(16, 50, 0, .7).at(28, 45, 0, .6).at(30, 45, 0, .7).at(31, 45, 0, .8)
  b.tr('b', 'kick', -4, eq='peak65:3 lp7000', verb=-28).beat(0, '9...6...9...6...|9...6...9...6.5.', times=2); b.tr('b', 'bass', -2, **BASS).bass(0, 'D5 | D5 | D5 | D5', 'R.rrR.r.R.rrR.8.', vel=.75); b.tr('b', 'hat', -15, -.3).beat(0, '..7...7...7...7.', times=4); b.tr('b', 'sshaker', -17, .4).beat(0, '5353535353535353', times=4)
  b.tr('c', 'snare', -4, .05, eq='hp150', verb=-12).beat(0, '....8..2.2..8..2|....8..2.2..8.35', times=4); b.tr('c', 'tamb', -16, .4).beat(0, '5.7.5.7.5.7.5.7.', times=8); b.tr('c', 'tomh', -9, .3, verb=-13).beat(0, '................|................|................|..........556677', times=2); strings(b, 'c', 0, CH, g=2, lo=66, vel=.7); b.tr('c', 'vcspic', -7, -.3, verb=-13).bass(0, CH, 'R.rrR.rrR.rrR.rr', lo=40, vel=.7)
  M = ' | '.join(HOOK) + " | D5:.5 F5 Bb5:.75 A5:.25 G5:.5 F5 D5:1 | E5:.5 G5 C6:.75 Bb5:.25 G5:.5 E5 C5:1 | A4:.5 D5 F5:.75 E5:.25 D5:.5 F5 A5:1 | C6:.5 A5 F5:.75 G5:.25 A5:.5 C6 A5:1 | Bb5:.5 G5 D5:.75 E5:.25 F5:.5 G5 Bb5:1 | A5:1.5! G5:.5 E5:.5 C#5 A4:1"
  brass(b, 'd', 0, M, 0, vel=.88); b.tr('d', 'horn', -7, -.3, verb=-8).comp_(0, CH, '7-------6-------', lo=57, vel=.75, n=3); b.tr('d', 'tbnstac', -7, .35, verb=-11).comp_(0, CH, '7..6..6...6..6..', lo=50, vel=.8, n=3); b.tr('d', 'crash', -13, .3, verb=-11).at(0, 0, 0, .7).at(16, 0, 0, .6)
  return b

@bed
def winner():
  """Two bars of ta-da, then the hook with everything lit."""
  b = Bed('winner', 116, 8, room='hall', lufs=-15); CH = 'F | Bb/F | Dm7 | Gm7 C7 | F/A | Bb Bm7b5 | F/C C7 | F'
  M = ' | '.join(HOOKF) + ' | A5:.5 F5 D5:.75 E5:.25 F5:.5 A5 C6:1 | Bb5:.5 A5 G5:.75 F5:.25 G5:.5 E5 C5:1 | C5:.5 F5 A5:.75 G5:.25 F5:.5 A5 C6:1 | D6:.5 C6 Bb5:.75 A5:.25 B5:.5 D6 F6:1! | C6:.5 A5 F5:.75 A5:.25 G5:.5 A5 Bb5:.5 G5 | F5:1! C5:.5 A4 F5:1! -:1'
  brass(b, 'a', 0, M, 0, vel=.88); b.tr('a', 'glock', -14, .35, verb=-7).mel(0, M, .6, tr=12); kit(b, 'a', 8, '9..4..8.9.4...4.|9..4..8.9.4..5..', '....8..2.2..8..2|....8..2.2..8.35', '7373737373737373', g=0, times=4); b.tr('a', 'bass', -1, **BASS).bass(0, CH, 'R-.r8-r.R-.r8-a-', vel=.78); strings(b, 'a', 0, CH, g=1, lo=67, vel=.7)
  b.tr('a', 'tbnstac', -5, -.35, verb=-10).comp_(0, CH, '7..6..6.7..6....', lo=50, vel=.8, n=3); b.tr('a', 'piano', -9, .2, verb=-12, eq='hp150').comp_(0, CH, '7.5.7.5.7.5.7.5.', lo=58, vel=.6, n=3); b.tr('a', 'tamb', -14, .45).beat(0, '5.7.5.7.5.7.5.7.', times=8); b.tr('a', 'crash', -12, .3, verb=-11).at(0, 0, 0, .7).at(16, 0, 0, .6); b.tr('a', 'timp', -8, verb=-10).at(0, 41, 0, .8).at(28, 41, 0, .8).at(30, 36 + 12, 0, .7).at(31, 48, 0, .8)
  def intro():
    x = Bed('winner-intro', 116, 2, loop=False, room='hall', lufs=-14.5, tail=.05)
    brass(x, 'm', 0, "F5:.25' F5' F5:.5' A5:1! G5:.5' A5' Bb5:.75! G5:.25 | A5:.5'! C6'! F6:1.5! E6:.25 D6 C6:.5 Bb5:.5", 0, vel=.95); x.tr('m', 'horn', -4, -.1, verb=-7).comp_(0, 'F Bb | F C7', '7---7---7-------|7---7-------7---', lo=57, vel=.85, n=3); x.tr('m', 'tbn', -4, -.35, verb=-9).comp_(0, 'F Bb | F C7', '7---7---7-------|7---7-------7---', lo=48, vel=.85, n=3)
    x.tr('m', 'timp', -3, verb=-9).mel(0, 'F2:1! F2 A#2:1! A#2 | F2:1! F2:.5 F2 C#3:.0625 C#3 C#3 C#3 C#3 C#3 C#3 C#3 C#3:.125 C#3 C#3 C#3 C#3 C#3 C#3 C#3 C#3:.5', .8, tr=0) if 0 else x.tr('m', 'timp', -3, verb=-9).mel(0, 'F2:1! F2 Bb2:1! Bb2 | F2:1! F2:1 F2:.25 F2 F2 F2 F2 F2 F2 F2', .8)
    x.tr('m', 'swell', -12, 0, verb=-9).at(4, 0, 3.95, .8); x.tr('m', 'crash', -9, .3, verb=-9).at(0, 0, 0, .9); x.tr('m', 'snare', -5, verb=-10).beat(0, '8.88........8.88|8...8...33445678'); x.tr('m', 'kick', -4).beat(0, '9...9...9...9...|9...9...9.......'); x.tr('m', 'bass', -2, **BASS).mel(0, 'F1:1 F1 Bb1 Bb1 | F1:1 A1 C2 C2:.5 E1', .85); x.tr('m', 'vlnspic', -8, -.4, verb=-9).mel(0, "F5:.25' A5' C6' A5' F5' A5' C6' A5' F5' Bb5' D6' Bb5' F5' Bb5' D6' Bb5' | F5' A5' C6' A5' F5' A5' C6' F6' E6' C6' Bb5' G5' E5' G5' Bb5' C6'", .7)
    return x
  b.intro = intro
  return b

@bed
def credits():
  """Everybody home. The hook on tenor, slow, with the lights coming up."""
  b = Bed('credits', 84, 8, swing=.6, grid=16, room='studio', lufs=-17); CH = 'Fmaj9 | Dm9 | Bbmaj7 | Gm9 C13 | Am7 | D7b9 | Gm9 Bbm6 | F69 C13'
  M = 'C4:.5 F4 A4:.75 G4:.25 F4:.5 E4 C4:1 | ~:.5 A3 D4 F4 E4:.5 D4:.25 C4 A3:1 | D4:.5 F4 A4:.75 Bb4:.25 C5:.5 A4 F4:1 | G4:1 Bb4:.5 A4 G4:.75 E4:.25 D4:1 | C4:.5 E4 G4:.75 A4:.25 C5:1 B4:.25 A4 G4:.5 | F#4:.5 A4 C5:.75 Eb5:.25 D5:.5 C5 A4:1 | Bb4:.5 D5 F5:.75 D5:.25 Db5:.5 Bb4 G4:.5 F4 | A4:.5 G4 F4:2 -:1'
  b.tr('a', 'sax', -1, .05, verb=-9, eq='hp120').mel(0, M, .7, gate=.97); b.tr('a', 'ep', -7, -.3, verb=-10, eq='hp130').comp_(0, CH, '7---..5-..4-5-..', lo=53, vel=.55, strum=.012); strings(b, 'a', 0, CH, g=-2, lo=64, vel=.5); kit(b, 'a', 8, '8......4..7.....|8......4..7..3..', '....7..2.2..7..2|....7..2.2..7.23', '6353635363536353', g=-2, times=4); b.tr('a', 'upright', -2, **UP).bass(0, CH, 'R--..r5-8-..5.a-', vel=.74); b.tr('a', 'vibes', -10, .4, verb=-7).mel(0, '-:4 | -:3 A5:.5 C6 | -:4 | -:3 E5:.5 A5 | -:4 | -:4 | -:4 | -:2 C6:.5 A5 G5 D5', .5); b.tr('a', 'sshaker', -18, .45).beat(0, '5353535353535353', times=8)
  return b

@bed
def quiet():
  """Rules and reading: chords, not much else."""
  b = Bed('quiet', 80, 8, room='hall', lufs=-20); CH = 'Fmaj9 | Dm9 | Bbmaj9 | C9sus | Fmaj9 | Dm9 | Gm9 | C9sus'
  b.tr('a', 'ep', -4, -.15, verb=-7, eq='hp120').comp_(0, CH, '7-------....5---', lo=54, vel=.5, strum=.015); strings(b, 'a', 0, CH, g=-3, lo=64, vel=.45); b.tr('a', 'vibes', -7, .3, verb=-6).mel(0, 'C5:1.5 G5:.5 A5:2 | -:4 | D5:1.5 A5:.5 C6:2 | -:2 G5:1 F5 | -:4 | -:2 A5:1 E5 | F5:1.5 Bb5:.5 A5:2 | G5:2 -:2', .45); b.tr('a', 'upright', -5, **UP).bass(0, CH, 'R-----......5-a-', vel=.6); b.tr('a', 'sshaker', -21, .4, verb=-13).beat(0, '4242424242424242', times=8)
  return b

def ending(b, win): return b.ends['win' if win else 'lose']()
