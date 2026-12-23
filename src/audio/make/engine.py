"""Offline band: a sampler, a mixer and a mastering chain in numpy. Turns the arrangements in studio.py and jungle.py into loops.
Samples are CC0 and are NOT in this repository: see assets/audio/SOURCES.md for where they come from and how to lay them out under KIT."""
import os, re, glob, random, zlib
import numpy as np, soundfile as sf
from scipy.ndimage import map_coordinates
from scipy.signal import sosfilt, butter, resample_poly, lfilter
from numba import njit

SR = 44100
KIT = os.environ.get('KIT', '/tmp/mus/s/')
PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
db = lambda x: 10 ** (x / 20)
V, W, K = 'vsco/', 'vcsl/', 'virtuosity_drums/Samples/'
SI, MSM = W + 'Idiophones/Struck Idiophones/', W + 'Membranophones/Struck Membranophones/'

# ---- samples ----------------------------------------------------------------------------------------------------------------
# name: (glob, octave shift of the file names so that C4 = 60, attack kind, release s, longest s)
PITCHED = {
  'bass': ('karoryfer.pastabass/samples/fetuccine/*', 'hit', .07, 3), 'upright': ('karoryfer.meatbass/Samples/pizz/[a-g]*_vl*', 'hit', .09, 3),
  'ep': (W + 'Electrophones/TX81Z/FM Piano/*', 'hit', .16, 4), 'piano': (W + 'Chordophones/Zithers/Grand Piano, Steinway B/NoSus/*', 'hit', .14, 4), 'pianoped': (W + 'Chordophones/Zithers/Grand Piano, Steinway B/Sus/*', 'hit', .3, 6),
  'vibes': (SI + 'Vibraphone/Soft Mallets/*', 'hit', .5, 5), 'vibeshard': (SI + 'Vibraphone/Hard Mallets/*', 'hit', .35, 4), 'vibesbow': (SI + 'Vibraphone/Bowed/*', 'soft', .8, 8),
  'marimba': (SI + 'Marimba/*', 'hit', .4, 2.5), 'balafon': (SI + 'Balafon/Traditional Mallet/*', 'hit', .3, 1.5), 'xylo': (SI + 'Xylophone/Medium Mallets/*', 'hit', .3, 1.2),
  'kalimba': (W + 'Idiophones/Plucked Idiophones/Kalimba, Tanzania/*', 'hit', .4, 3), 'mbira': (W + 'Idiophones/Plucked Idiophones/Nyunga*/*', 'hit', .4, 3),
  'glock': (SI + 'Glockenspiel/*', 'hit', .8, 3), 'bells': (SI + 'Tubular Bells 1/*', 'hit', 1.2, 6), 'chimes': (SI + 'Hand Chimes/*', 'hit', .8, 5), 'harp': (V + 'Strings/Harp/*', 'hit', .6, 4),
  'flute': (V + 'Woodwinds/Flute/susvib/*', 'soft', .12, 5), 'flutestac': (V + 'Woodwinds/Flute/stac/*', 'hit', .12, 1), 'piccstac': (V + 'Woodwinds/Piccolo/Stac/*', 'hit', .1, 1),
  'recorder': (W + 'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*', 'soft', .09, 4), 'recstac': (W + 'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Staccato/*', 'hit', .1, 1), 'recbass': (W + 'Aerophones/Edge-blown Aerophones/Baroque Bass Recorder/Staccato/*', 'hit', .1, 1),
  'ocarina': (W + 'Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/*', 'soft', .1, 4),
  'clar': (V + 'Woodwinds/Clarinet/susLong/*', 'soft', .1, 6), 'clarstac': (V + 'Woodwinds/Clarinet/stac/*', 'hit', .1, 1), 'bsnstac': (V + 'Woodwinds/Bassoon/stac/*', 'hit', .1, 1), 'bsn': (V + 'Woodwinds/Bassoon/sus/*', 'soft', .1, 4),
  'sax': (W + 'Aerophones/Reed Aerophones/Tenor Saxophone/Non-Vibrato/*', 'soft', .09, 4), 'saxstac': (W + 'Aerophones/Reed Aerophones/Tenor Saxophone/Staccato/*', 'hit', .08, 1),
  'tpt': (V + 'Brass/Trumpet/sus/*', 'soft', .09, 4), 'tptstac': (V + 'Brass/Trumpet/stac/*', 'hit', .1, 1), 'harmon': (V + 'Brass/Trumpet/harmonM-sus/*', 'soft', .1, 5), 'tptmute': (V + 'Brass/Trumpet/straightM-sus/*', 'soft', .08, 4),
  'tbn': (V + 'Brass/Tenor Trombone/sus/*', 'soft', .1, 5), 'tbnstac': (V + 'Brass/Tenor Trombone/stac/*', 'hit', .1, 1), 'tbnfall': (V + 'Brass/OldTrombone/Fall/*', 'hit', .2, 2),
  'horn': (V + 'Brass/F Horn/sus/*', 'soft', .18, 5), 'hornstac': (V + 'Brass/F Horn/stac/*', 'hit', .15, 1), 'tuba': (V + 'Brass/Tuba/stac/*', 'hit', .1, 1), 'tubasus': (V + 'Brass/Tuba/sus/*', 'soft', .12, 4),
  'vln': (V + 'Strings/Violin Section/susVib/*', 'soft', .22, 6), 'vlnspic': (V + 'Strings/Violin Section/Spic/*', 'hit', .15, 1), 'vlnpizz': (V + 'Strings/Violin Section/Pizz/*', 'hit', .3, 1.5), 'vlntrem': (V + 'Strings/Violin Section/Trem/*', 'soft', .2, 6),
  'vla': (V + 'Strings/Viola Section/susvib/*', 'soft', .22, 6), 'vlaspic': (V + 'Strings/Viola Section/spic/*', 'hit', .15, 1), 'vlapizz': (V + 'Strings/Viola Section/pizz/*', 'hit', .3, 1.5), 'vlatrem': (V + 'Strings/Viola Section/trem/*', 'soft', .2, 6),
  'vc': (V + 'Strings/Cello Section/susvib/*', 'soft', .22, 6), 'vcspic': (V + 'Strings/Cello Section/spic/*', 'hit', .15, 1), 'vcpizz': (V + 'Strings/Cello Section/pizzT/*', 'hit', .3, 1.5), 'vctrem': (V + 'Strings/Cello Section/trem/*', 'soft', .2, 6),
  'cb': (V + 'Strings/Solo Contrabass/SusVib/*', 'soft', .2, 6), 'cbspic': (V + 'Strings/Solo Contrabass/Spic/*', 'hit', .15, 1), 'cbpizz': (V + 'Strings/Solo Contrabass/Pizz/*', 'hit', .3, 2),
  'timp': (MSM + 'Timpani 1/Hit/*', 'hit', .5, 3),
}
KITS = {  # several microphones of the same take: [(glob, gain)]
  'kick': [(K + 'kickmic/kick/kickmic_kick_snoff_*', 1), (K + 'mid/kick/mid_kick_snoff_*', .5), (K + 'oh/kick/oh_kick_snoff_*', .6)],
  'snare': [(K + 'snaremic/snare/snaremic_snare_center_*', 1), (K + 'mid/snare/mid_snare_center_*', .7), (K + 'oh/snare/oh_snare_center_*', 1)],
  'stick': [(K + 'snaremic/snare/snaremic_snare_crossstick_*', 1), (K + 'mid/snare/mid_snare_crossstick_*', .7), (K + 'oh/snare/oh_snare_crossstick_*', 1)],
  'ghost': [(K + 'snaremic/snare/snaremic_snare_offcenter_*', 1), (K + 'oh/snare/oh_snare_offcenter_*', .7)],
  'hat': [(K + 'mid/hh/mid_hh_closed_*', .7), (K + 'oh/hh/oh_hh_closed_*', 1)], 'hathalf': [(K + 'mid/hh/mid_hh_half_*', .7), (K + 'oh/hh/oh_hh_half_*', 1)],
  'ride': [(K + 'mid/ride/mid_ride_ride_*', .7), (K + 'oh/ride/oh_ride_ride_*', 1)], 'bell': [(K + 'mid/ride/mid_ride_bell_*', .7), (K + 'oh/ride/oh_ride_bell_*', 1)],
  'crash': [(K + 'mid/crash/mid_crash_crash_*', .6), (K + 'oh/crash/oh_crash_crash_*', 1)],
  'tomh': [(K + 'mid/htom/mid_htom_center_*', 1), (K + 'oh/htom/oh_htom_center_*', .8)], 'toml': [(K + 'mid/ltom/mid_ltom_center_*', 1), (K + 'oh/ltom/oh_ltom_center_*', .8)],
  'agogoh': [(K + 'perc/mid/agogo/Agogo_High_*', 1)], 'agogol': [(K + 'perc/mid/agogo/Agogo_Low_*', 1)], 'bongoh': [(K + 'perc/close/bongoh/*', 1), (K + 'perc/mid/bongoh/*', .7)], 'bongol': [(K + 'perc/close/bongol/*', 1), (K + 'perc/mid/bongol/*', .7)],
  'cabasa': [(K + 'perc/mid/cabasa/*', 1)], 'claves': [(K + 'perc/mid/claves/*', 1)], 'conga': [(K + 'perc/close/conga/Conga_22*', 1), (K + 'perc/mid/conga/Conga_22*', .7)], 'congam': [(K + 'perc/close/conga/Conga_17*', 1), (K + 'perc/mid/conga/Conga_17*', .7)],
  'tumba': [(K + 'perc/close/tumba/*', 1), (K + 'perc/mid/tumba/*', .7)], 'cowbell': [(K + 'perc/mid/cowbell/*', 1)], 'guiro': [(K + 'perc/mid/guiro/Guiro_Med*', 1)], 'guirof': [(K + 'perc/mid/guiro/Guiro_Fast*', 1)],
  'shaker': [(K + 'perc/mid/shaker/*1D*', 1)], 'shakeru': [(K + 'perc/mid/shaker/*1U*', 1)], 'tamb': [(K + 'perc/mid/tambourine/*', 1)], 'tri': [(K + 'perc/mid/triangle/Triangle1_Hit_*', 1)], 'trim': [(K + 'perc/mid/triangle/Triangle1_HitM_*', 1)],
  'vslap': [(K + 'perc/mid/vibraslap/*', 1)], 'cuica': [(K + 'perc/oh/cuica/*', 1)], 'timbh': [(K + 'perc/oh/timbales/timb13*', 1)], 'timbl': [(K + 'perc/oh/timbales/timb14*', 1)], 'woodh': [(K + 'perc/oh/woodblock/woodblock_hi*', 1)], 'woodl': [(K + 'perc/oh/woodblock/woodblock_lo*', 1)],
  'belltree': [(K + 'perc/mid/belltree/*', 1)], 'clap': [(SI + 'Claps/Clap*', 1)], 'sshaker': [(SI + 'Shaker, Small/Mid_ShakerHighFaster_Down*', 1)], 'logh': [(SI + 'Slit Drum/LogDrumHi*', 1)], 'logl': [(SI + 'Slit Drum/LogDrumLo*', 1)],
  'frame': [(MSM + 'Frame Drum/HDrumL_Hit_*', 1)], 'framem': [(MSM + 'Frame Drum/HDrumL_HitMuted*', 1)], 'frames': [(MSM + 'Frame Drum/HDrumS_Hit_*', 1)], 'dark1': [(MSM + 'Darbuka/Darbuka_1*', 1)], 'dark3': [(MSM + 'Darbuka/Darbuka_3*', 1)], 'dark5': [(MSM + 'Darbuka/Darbuka_5*', 1)],
  'giant': [(V + 'VSCO 1 Percussion/drums/other/ethnic/giant/mallet/*', 1)], 'giants': [(V + 'VSCO 1 Percussion/drums/other/ethnic/giant/sticks/*', 1)], 'gianth': [(V + 'VSCO 1 Percussion/drums/other/ethnic/giant/hand/*_hit_*', 1)], 'giantrim': [(V + 'VSCO 1 Percussion/drums/other/ethnic/giant/*rimshot*', 1)],
  'djopen': [(V + 'VSCO 1 Percussion/drums/other/ethnic/congo/open/ethnicLow*', 1)], 'djhi': [(V + 'VSCO 1 Percussion/drums/other/ethnic/congo/open/ethnicHigh*', 1)], 'djmute': [(V + 'VSCO 1 Percussion/drums/other/ethnic/congo/muted/*', 1)],
  'bd': [(MSM + 'Bass Drum 1/*', 1)], 'gong': [(SI + 'Gong 1/gong_[fm]*', 1)], 'swell': [(SI + 'Suspended Cymbal 1/*cresc_4s*', 1)], 'swell7': [(SI + 'Suspended Cymbal 2/*cresc_7s*', 1)], 'susp': [(SI + 'Suspended Cymbal 1/susCymb1_hit_[fm]*', 1)],
  'slap': [(SI + 'Slapstick/slapstick_rr*', 1)], 'ratchet': [(SI + 'Ratchet/Ratchet2_Fast*', 1)], 'marktree': [(SI + 'Mark Trees/Legacy/windchimes_asc1*', 1)], 'marktreedn': [(SI + 'Mark Trees/Legacy/windchimes_desc1*', 1)], 'cajonl': [(SI + 'Cajon/Cajon_hit1*', 1)], 'cajonh': [(SI + 'Cajon/Cajon_hit3*', 1)], 'fcym': [(SI + 'Finger Cymbals/*', 1)],
}

_files = {}
def load(f, longest=4.0, kind='hit'):
  """Stereo, 44.1 kHz, silence before the attack removed."""
  k = (f, longest, kind)
  if k in _files: return _files[k]
  try: i = sf.info(f); x, r = sf.read(f, always_2d=True, dtype='float32', frames=int(i.samplerate * (longest + 1.5)))
  except sf.LibsndfileError: _files[k] = None; return None
  x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
  x = x - x.mean(0)
  if r != SR: from math import gcd; g = gcd(int(r), SR); x = resample_poly(x, SR // g, int(r) // g, axis=0).astype('float32')
  e = np.abs(x).max(1); w = 64; n = len(e) // w; env = e[:n * w].reshape(n, w).max(1); th = env.max() * (.06 if kind == 'hit' else .10); a = int(np.argmax(env > th)) * w
  a = max(0, a - int(SR * .002)); x = x[a:a + int(SR * longest)].copy(); f0 = min(len(x), 60); x[:f0] *= np.linspace(0, 1, f0)[:, None]; m = min(len(x), int(SR * .03)); x[-m:] *= np.linspace(1, 0, m)[:, None]
  _files[k] = x; return x

def loudness_of(x): n = int(SR * .02); m = x.mean(1)[:int(SR * .5)]; c = len(m) // n; return float(np.sqrt((m[:c * n].reshape(c, n) ** 2).mean(1)).max()) + 1e-9

def semis_off(x, k):
  """How far (in semitones) the sound really is from what the file name says, looking near whole octaves only."""
  m = x.mean(1)[int(SR * .08):int(SR * .08) + 12000].astype(float)
  if len(m) < 5000 or not m.any(): return None
  c = []
  for o in (24, 12, 0, -12, -24):
    b = (-1, 0)
    for d in np.arange(-.8, .81, .05):
      L = SR / (440 * 2 ** ((k + o + d - 69) / 12)); i = int(L)
      if i < 8 or i > 3000: continue
      n = len(m) - i - 1; y = m[i:i + n] * (1 - L + i) + m[i + 1:i + 1 + n] * (L - i); r = float((m[:n] * y).sum() / np.sqrt((m[:n] ** 2).sum() * (y ** 2).sum() + 1e-12)); b = max(b, (r, o + d))
    c.append(b)
  top = max(c)[0]; return next(x[1] for x in c if x[0] > .9 * top) if top > .3 else None

OCT = {'bass': -12}; OCT.update({k: 12 for k in 'vibes vibeshard vibesbow marimba balafon xylo kalimba mbira glock bells chimes flute flutestac piccstac recorder recstac recbass ocarina clar clarstac bsnstac bsn sax saxstac tpt tptstac harmon tptmute tbn tbnstac tbnfall horn hornstac tuba tubasus vln vlnspic vlnpizz vlntrem vla vlaspic vlapizz vlatrem vc vcspic vcpizz vctrem cb cbspic cbpizz'.split()})  # semitones to add to the file names (measured with semis_off)
class Pitched:
  def __init__(s, name):
    g, s.kind, s.rel, s.longest = PITCHED[name]; s.name = name; s.n = {}; rx = re.compile(r'(?:^|_)([A-Ga-g])(#|b)?(-?\d)(?=[_.])'); s.fix = {41: .5, 46: .55, 49: .3, 52: -.05, 54: .35} if name == 'timp' else {}
    for f in sorted(glob.glob(KIT + g.replace('[a-g]', '[a-g]'))):
      b = os.path.basename(f); m = rx.search(b if name != 'timp' else {'1': '_F2_', '2': '_A#2_', '3': '_C#3_', '4': '_E3_', '5': '_F#3_'}[b[7]])
      if m: s.n.setdefault(PC[m[1].lower()] + (1 if m[2] == '#' else -1 if m[2] == 'b' else 0) + 12 * (int(m[3]) + 1), []).append(f)
    assert s.n, name
    s.oct = OCT.get(name, 0); s.n = {k + s.oct: v for k, v in s.n.items()}; s.rank = {}; s.last = {}; s.cache = {}
  def pick(s, m, vel, rnd):
    k = min(s.n, key=lambda q: abs(q - m) + (.3 if q < m else 0))
    if k not in s.rank: s.rank[k] = sorted(((loudness_of(load(f, s.longest, s.kind)), f) for f in s.n[k] if load(f, s.longest, s.kind) is not None))
    r = s.rank[k]; c = vel * (len(r) - 1); near = sorted(range(len(r)), key=lambda i: abs(i - c))[:max(1, min(4, round(len(r) / 3)))]
    if len(near) > 1 and s.last.get(k) in near: near.remove(s.last[k])
    if k not in s.fix: q = semis_off(load(r[len(r) // 2][1], s.longest, s.kind), k); s.fix[k] = q if q is not None and abs(q) < .8 else 0
    i = rnd.choice(near); s.last[k] = i; return k, r[i]
  def note(s, m, dur, vel, rnd, cents=0):
    k, (lv, f) = s.pick(m, vel, rnd); x = load(f, s.longest, s.kind); r = 2 ** ((m - k - s.fix[k] + cents / 100) / 12)
    need = min(len(x), int((SR * (dur + s.rel * 3)) * r) + 64); q = min(len(x), (need // 11025 + 1) * 11025); x = x[:q]; key = (f, round(r, 4), q); y = s.cache.get(key)
    if y is None:
      if abs(r - 1) < 1e-4: y = x
      else: t = np.arange(int(len(x) / r) - 2) * r; y = np.stack([map_coordinates(x[:, c], [t], order=3, mode='nearest') for c in (0, 1)], 1).astype('float32')
      if len(s.cache) < 400: s.cache[key] = y
    n = min(len(y), int(SR * (dur + s.rel * 3))); y = y[:n] * (.12 / lv) * vel ** 1.4
    a = int(SR * dur)
    if a < n: y[a:] = y[a:] * np.exp(-np.arange(n - a) / (SR * s.rel / 2.2))[:, None].astype('float32'); y[-min(n, 200):] *= np.linspace(1, 0, min(n, 200))[:, None]
    return y

class Hit:
  def __init__(s, name):
    s.name = name; s.f = []; mics = [(sorted(glob.glob(KIT + g)), v) for g, v in KITS[name]]; assert mics[0][0], name + ' ' + KITS[name][0][0]
    for i, f in enumerate(mics[0][0]): s.f.append([(m[i], v) for m, v in mics if i < len(m)])
    s.r = None; s.last = -1; s.cache = {}
  def make(s, i):
    if i not in s.cache:
      a = [load0(f) * v for f, v in s.f[i]]; n = max(map(len, a)); y = np.zeros((n, 2), 'float32')
      for q in a: y[:len(q)] += q
      e = np.abs(y).max(1); o = int(np.argmax(e > e.max() * .05)); y = y[max(0, o - 60):][:int(SR * 4)]; y[:30] *= np.linspace(0, 1, 30)[:, None]; m = min(len(y), 1500); y[-m:] *= np.linspace(1, 0, m)[:, None]; s.cache[i] = y
    return s.cache[i]
  def note(s, m, dur, vel, rnd, cents=0):
    if s.r is None: s.r = sorted((loudness_of(s.make(i)), i) for i in range(len(s.f)))
    c = vel * (len(s.r) - 1); near = sorted(range(len(s.r)), key=lambda i: abs(i - c))[:max(1, min(5, round(len(s.r) / 3)))]
    if len(near) > 1 and s.last in near: near.remove(s.last)
    q = rnd.choice(near); s.last = q; lv, i = s.r[q]; y = s.make(i) * (.16 / lv) * vel ** 1.5
    if m: r = 2 ** (m / 12); t = np.arange(int(len(y) / r) - 2) * r; y = np.stack([np.interp(t, np.arange(len(y)), y[:, c]) for c in (0, 1)], 1).astype('float32')
    if dur and dur < len(y) / SR: a = int(SR * dur); y = y.copy(); y[a:] *= np.exp(-np.arange(len(y) - a) / (SR * .03))[:, None].astype('float32'); y = y[:a + int(SR * .25)]
    return y
def load0(f):
  if (f, 0) not in _files:
    x, r = sf.read(f, always_2d=True, dtype='float32'); x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x[:, :2]
    if r != SR: from math import gcd; g = gcd(int(r), SR); x = resample_poly(x, SR // g, int(r) // g, axis=0).astype('float32')
    _files[(f, 0)] = x
  return _files[(f, 0)]
_inst = {}
def inst(name):
  if name not in _inst: _inst[name] = Pitched(name) if name in PITCHED else Hit(name)
  return _inst[name]

# ---- notation: the same as src/audio/score.js ----------------------------------------------------------------------------------
def midi(s): m = re.match(r'^([A-G])(#|b)?(-?\d)$', s); assert m, s; return PC[m[1].lower()] + (1 if m[2] == '#' else -1 if m[2] == 'b' else 0) + 12 * (int(m[3]) + 1)
def parse(s):
  """'C5:1 D5:.5! E5, -:1 | ~:2 [C5+E5]:1' → bars of [(notes, beats, accent)]. ! louder, a comma softer, ' short (one word may carry several)."""
  out, bars, L = [], [0], 1.
  for w in s.split():
    if w == '|': bars.append(0); continue
    acc = 1.18 ** w.count('!') * .78 ** w.count(',') ; short = "'" in w; w = re.sub(r"[!,']", '', w); n, _, d = w.partition(':')
    if d: L = float(d)
    bars[-1] += L
    if n == '~': out[-1][1] += L
    else: out.append([[] if n == '-' else [midi(q) for q in n.split('+')], L, acc, short])
  return out, bars
KIND = {'': (0, 4, 7), 'm': (0, 3, 7), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9), '7': (0, 4, 7, 10), 'm7': (0, 3, 7, 10), 'maj7': (0, 4, 7, 11), 'm9': (0, 3, 7, 10, 14), '9': (0, 4, 7, 10, 14), 'maj9': (0, 4, 7, 11, 14), '69': (0, 4, 7, 9, 14), 'o': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10),
        '7sus': (0, 5, 7, 10), 'sus': (0, 5, 7, 10), '9sus': (0, 5, 7, 10, 14), '13': (0, 4, 10, 14, 21), '7b9': (0, 4, 7, 10, 13), '7#9': (0, 4, 7, 10, 15), '7+': (0, 4, 8, 10), 'm11': (0, 3, 7, 10, 14, 17), '5': (0, 7), 'mmaj7': (0, 3, 7, 11), 'add9': (0, 4, 7, 14), 'madd9': (0, 3, 7, 14), '7#11': (0, 4, 7, 10, 18)}
def chord(n): m = re.match(r'^([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$', n); r = midi(m[1] + '4') % 12; return r, [r + i for i in KIND[m[2]]], midi(m[3] + '4') % 12 if m[3] else r
def prog(s, meter=4):
  out = []
  for i, bar in enumerate(s.split('|')):
    cs = bar.split(); out += [(i * meter + j * meter / len(cs), meter / len(cs), *chord(c)) for j, c in enumerate(cs)]
  return out
def voicing(pcs, lo, n=4, prev=None, rootless=True):
  """n notes from lo upwards; keeps close to the previous chord."""
  p = [x % 12 for x in pcs]; p = list(dict.fromkeys(p));
  if rootless and len(p) > 3: p = p[1:]
  while len(p) > n: p.pop(1 if len(p) > 4 else 0)
  best, bc = None, 1e9
  for base in range(lo - 3, lo + 6):
    v, k = [], base
    for _ in range(len(p)):
      while k % 12 not in p or k % 12 in [q % 12 for q in v]: k += 1
      v.append(k); k += 1
    c = sum(min(abs(a - b) for b in prev) for a in v) + .25 * abs(v[0] - lo) if prev else abs(v[0] - lo)
    if c < bc: best, bc = v, c
  return best

# ---- tone ---------------------------------------------------------------------------------------------------------------------
def _biq(kind, f, g=0, q=.707):
  w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); A = 10 ** (g / 40); al = s / (2 * q)
  if kind == 'peak': b, a = [1 + al * A, -2 * c, 1 - al * A], [1 + al / A, -2 * c, 1 - al / A]
  elif kind == 'lo': k = 2 * np.sqrt(A) * al; b, a = [A * (A + 1 - (A - 1) * c + k), 2 * A * (A - 1 - (A + 1) * c), A * (A + 1 - (A - 1) * c - k)], [A + 1 + (A - 1) * c + k, -2 * (A - 1 + (A + 1) * c), A + 1 + (A - 1) * c - k]
  elif kind == 'hi': k = 2 * np.sqrt(A) * al; b, a = [A * (A + 1 + (A - 1) * c + k), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - k)], [A + 1 - (A - 1) * c + k, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - k]
  elif kind == 'hp': b, a = [(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]
  else: b, a = [(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]
  return np.array([*[x / a[0] for x in b], 1, a[1] / a[0], a[2] / a[0]])
def eq(x, spec, loop=False):
  """'hp80 peak400:-3 hi6000:2'"""
  if not spec: return x
  sos = []
  for w in spec.split(): m = re.match(r'(hp|lp|lo|hi|peak)(\d+)(?::(-?[\d.]+))?(?:q([\d.]+))?', w); sos.append(_biq(m[1], float(m[2]), float(m[3] or 0), float(m[4] or .707)))
  sos = np.array(sos)
  if loop: n = len(x); return sosfilt(sos, np.concatenate([x[-min(n, SR * 2):], x]), axis=0)[-n:].astype('float32')
  return sosfilt(sos, x, axis=0).astype('float32')
_ir = {}
def room(kind):
  """Made, not recorded: early reflections, then noise that gets darker as it dies."""
  if kind in _ir: return _ir[kind]
  T, pre, dark, early = {'studio': (1.0, .012, 5200, .9), 'hall': (2.3, .024, 4200, .5), 'forest': (.75, .018, 3600, 1.1), 'night': (2.9, .03, 2600, .5), 'plate': (1.6, .004, 7000, .1)}[kind]
  rng = np.random.default_rng(zlib.crc32(kind.encode())); n = int(SR * T * 1.25); t = np.arange(n) / SR; y = np.zeros((n, 2))
  for lo, hi, k in ((120, 500, 1.05), (500, 2000, 1.), (2000, 5000, .7), (5000, 12000, .42)):
    s = butter(2, [lo, hi], 'band', fs=SR, output='sos'); y += sosfilt(s, rng.standard_normal((n, 2)), axis=0) * np.exp(-6.9 * t / (T * k))[:, None] * (.6 if lo > 2000 else 1)
  y *= np.minimum(1, t / .015)[:, None]; s = butter(1, dark, 'low', fs=SR, output='sos'); y = sosfilt(s, y, axis=0); y /= np.sqrt((y ** 2).sum(0))
  for i in range(10): d = int(SR * (.004 + rng.random() * .045)); y[d, i % 2] += early * .16 * rng.choice([-1, 1]) * (1 - i / 14)
  y = np.concatenate([np.zeros((int(SR * pre), 2)), y]).astype('float32'); _ir[kind] = y; return y
def conv(x, ir, loop):
  if loop: n = len(x); h = np.zeros((n, 2), 'float32'); [np.add(h[:len(ir[i:i + n])], ir[i:i + n], out=h[:len(ir[i:i + n])]) for i in range(0, len(ir), n)]
  else: n = len(x) + len(ir); n = int(2 ** np.ceil(np.log2(n))); h = ir
  return np.fft.irfft(np.fft.rfft(x, n, axis=0) * np.fft.rfft(h, n, axis=0), n, axis=0)[:len(x)].astype('float32')
@njit(cache=True)
def _comp(x, th, ratio, at, rel, knee):
  n = len(x); g = np.empty(n, np.float32); e = 0.
  for i in range(n):
    l = 20 * np.log10(max(abs(x[i, 0]), abs(x[i, 1])) + 1e-7) - th
    r = 0. if l < -knee else (l + knee) ** 2 / (4 * knee) * (1 - 1 / ratio) if l < knee else l * (1 - 1 / ratio)
    e = r + (e - r) * (at if r > e else rel); g[i] = 10 ** (-e / 20)
  return g
def comp(x, th=-18, ratio=3, at=.01, rel=.15, knee=6, loop=False):
  n = len(x); y = np.concatenate([x[-min(n, SR * 2):], x]) if loop else x; return x * _comp(y, th, ratio, np.exp(-1 / (SR * at)), np.exp(-1 / (SR * rel)), knee)[-n:, None]
@njit(cache=True)
def _lim(p, ceil, look, rel):
  n = len(p); g = np.ones(n, np.float32); e = 1.
  for i in range(n):
    m = 0.
    for j in range(i, min(n, i + look), 4): m = max(m, p[j])
    t = min(1., ceil / (m + 1e-9)); e = e + (t - e) * (.02 if t < e else rel); e = min(e, 1.); g[i] = e
  return g
def limit(x, ceil=.89, loop=False):
  n = len(x); p = np.abs(x).max(1); p = np.maximum(p, np.concatenate([p[1:], p[:1]])); q = np.concatenate([p[-min(n, SR):], p, p[:min(n, 500)]]) if loop else np.concatenate([p, np.zeros(500)]); q = np.maximum.reduce([q, np.roll(q, -1), np.roll(q, -2), np.roll(q, -3)])
  g = _lim(q, ceil, 260, 1 - np.exp(-1 / (SR * .08))); return (g[min(n, SR):min(n, SR) + n] if loop else g[:n])[:, None]
sat = lambda x, d: x if not d else np.tanh(x * (1 + d)) / (1 + d * .75)
def lufs(x, tv=False):
  """Integrated, BS.1770. tv: without what a small speaker cannot play."""
  y = sosfilt(np.array([_biq('hi', 1500, 4), _biq('hp', 150 if tv else 38)]), x, axis=0); w = int(SR * .4); h = w // 4
  if len(y) < w: return 10 * np.log10((y ** 2).mean(0).sum() + 1e-12) - .691
  c = np.concatenate([[0], np.cumsum((y ** 2).sum(1))]); p = (c[w::h] - c[:-w:h][:len(c[w::h])]) / w; p = p[p > 1e-7]
  if not len(p): return -99.
  q = p[p > p.mean() * .1]; return 10 * np.log10(q.mean()) - .691

# ---- arranging ----------------------------------------------------------------------------------------------------------------
class Track:
  def __init__(t, bed, stem, name, gain=0, pan=0, verb=-14, eq=None, sat=0, loose=6, lay=0, width=1, comp=None, delay=None):
    t.b, t.stem, t.i, t.gain, t.pan, t.verb, t.eq, t.sat, t.loose, t.lay, t.width, t.comp, t.delay, t.n = bed, stem, name, gain, pan, verb, eq, sat, loose, lay, width, comp, delay, []
  def at(t, beat, m=0, dur=0, vel=.7, cents=0): t.n.append((beat, m, dur, vel, cents)); return t
  def mel(t, bar, s, vel=.7, gate=.95, tr=0, harm=None):
    ns, bars = parse(s); M = t.b.meter
    for i, x in enumerate(bars): assert abs(x - M) < 1e-6, f'bar {bar + i}: {x} beats in {s}'
    b = bar * M
    for ps, d, acc, short in ns:
      for j, p in enumerate(ps): t.at(b, p + tr, d * (.45 if short else gate), min(1, vel * acc * (1 if j == len(ps) - 1 else .85)))
      if harm and ps:
        for h in harm: t.at(b, ps[-1] + tr + h, d * (.45 if short else gate), min(1, vel * acc * .8))
      b += d
    return t
  def comp_(t, bar, ch, pat, lo=55, vel=.6, dur=.4, n=4, strum=0, times=1, rootless=True):
    """pat: one string of digits/dots for each bar, or one for all. '-' holds."""
    M = t.b.meter; cs = prog(ch, M); bars = len(ch.split('|')); pats = pat.split('|'); prev = None
    vs = []
    for c in cs: prev = voicing(c[3], lo, n, prev, rootless); vs.append(prev)
    for r in range(times):
      for i in range(bars):
        p = pats[i % len(pats)].strip(); st = M / len(p)
        for j, q in enumerate(p):
          if q in '.-': continue
          k = j + 1
          while k < len(p) and p[k] == '-': k += 1
          B = i * M + j * st; c = max(x for x in range(len(cs)) if cs[x][0] <= B + 1e-6)
          # an anticipation belongs to the chord it leans into
          if c + 1 < len(cs) and cs[c + 1][0] - B <= .5 + 1e-6 and k * st + i * M > cs[c + 1][0] + 1e-6: c += 1
          for z, m in enumerate(vs[c]): t.at((bar + r * bars) * M + B + z * strum, m, (k - j) * st * (dur if k - j == 1 else .97), vel * (int(q) / 7) * (1 if z else .92))
    return t
  def bass(t, bar, ch, pat, lo=28, vel=.75, times=1, gate=.9):
    """pat of steps: r root, 5 fifth, 8 octave, 3 third, 7 seventh, a semitone below next root, b above, w whole below; capital R louder; - hold, . rest."""
    M = t.b.meter; cs = prog(ch, M); bars = len(ch.split('|')); pats = pat.split('|'); put = lambda p: lo + (p - lo) % 12
    for r in range(times):
      for i in range(bars):
        p = pats[i % len(pats)].strip(); st = M / len(p)
        for j, q in enumerate(p):
          if q in '.-': continue
          k = j + 1
          while k < len(p) and p[k] == '-': k += 1
          B = i * M + j * st; c = max(x for x in range(len(cs)) if cs[x][0] <= B + 1e-6); _, _, root, tones, bs = cs[c]; nxt = put(cs[(c + 1) % len(cs)][4]); R = put(bs)
          iv = [x - root for x in tones]; third = next((x for x in iv if x in (3, 4, 5)), 7); sev = next((x for x in iv if x in (9, 10, 11)), 12); fif = next((x for x in iv if x in (6, 7, 8)), 7)
          m = {'r': R, 'R': R, '8': R + 12, '5': put(root + fif), 'F': put(root + fif), 'f': put(root + fif) - (12 if put(root + fif) > R else 0), '3': put(root + third), '7': put(root + sev), 's': R + sev, 'a': nxt - 1, 'b': nxt + 1, 'w': nxt - 2, 'x': R}[q]
          if m < 23: m += 12
          t.at((bar + r * bars) * M + B, m, (.06 if q == 'x' else (k - j) * st * t.b.q * gate) / t.b.q, vel * (1.15 if q.isupper() else .55 if q == 'x' else 1))
    return t
  def beat(t, bar, pat, vel=.8, times=1, tune=0, dur=0):
    """Digits 1-9 are how hard. Bars split by |, repeated `times`."""
    M = t.b.meter; ps = [p.replace(' ', '') for p in pat.split('|')]
    for r in range(times):
      for i, p in enumerate(ps):
        for j, q in enumerate(p):
          if q != '.': t.at((bar + r * len(ps) + i) * M + j * M / len(p), tune, dur, vel * int(q) / 8)
    return t

class Bed:
  def __init__(b, name, bpm, bars, meter=4, swing=.5, grid=8, loop=True, room='studio', lufs=-17, tail=2.5, seed=0):
    b.name, b.meter, b.bars, b.swing, b.grid, b.loop, b.room, b.target, b.tail, b.t = name, meter, bars, swing, grid, loop, room, lufs, tail, []
    n = round(bars * meter * 60 / bpm * SR / 64) * 64 if loop else round(bars * meter * 60 / bpm * SR); b.q = n / SR / (bars * meter); b.bpm = 60 / b.q; b.len = n; b.rnd = random.Random(zlib.crc32(name.encode()) + seed); b.stems = {}; b.glue = True
  def tr(b, stem, name, *a, **k): t = Track(b, stem, name, *a, **k); b.t.append(t); return t
  def stem(b, s, bars): b.stems[s] = bars; return b
  def time(b, x):
    if b.swing == .5: return x * b.q
    u = 8 / b.grid; i = np.floor(x / u + 1e-9); f = x / u - i; w = b.swing; return (i + (f * 2 * w if f < .5 else w + (f - .5) * 2 * (1 - w))) * u * b.q
  def render(b, only=None):
    """→ {stem: stereo}. Stems are rendered at their own length and are perfect circles when the bed loops."""
    out = {}; b.levels = []; names = list(dict.fromkeys(t.stem for t in b.t)); R = b.rnd
    drift = [R.gauss(0, .0018) for _ in range(int(b.bars * b.meter) + 2)]  # the band breathes together
    for s in names:
      n = round(b.stems.get(s, b.bars) * b.meter * b.q * SR); N = n if b.loop else n + int(SR * b.tail); dry = np.zeros((N, 2), 'float32'); send = np.zeros((N, 2), 'float32')
      for t in b.t:
        if t.stem != s or (only and t.i not in only): continue
        I = inst(t.i); y = np.zeros((N, 2), 'float32')
        for beat, m, dur, vel, cents in t.n:
          vel = float(np.clip(vel * (1 + R.gauss(0, .055)), .05, 1)); at = b.time(beat) + t.lay / 1000 + max(-.018, min(.018, R.gauss(0, t.loose / 1000))) * .75 + drift[int(beat) % len(drift)]
          z = I.note(m, dur * b.q if dur else 0, vel, R, cents + (R.choice((-3, 0, 3)) if isinstance(I, Pitched) else 0)); p = int(at * SR)
          if b.loop:
            p %= N
            while len(z): k = min(len(z), N - p); y[p:p + k] += z[:k]; z = z[k:]; p = 0
          else:
            p = max(0, p); k = min(len(z), N - p)
            if k > 0: y[p:p + k] += z[:k]
        y = eq(y, t.eq, b.loop)
        if t.comp: y = comp(y, *t.comp, loop=b.loop)
        y = sat(y * 2, t.sat) / 2 if t.sat else y
        if t.width != 1: mid = y.mean(1, keepdims=True); y = mid + (y - mid) * t.width
        a = (t.pan + 1) * np.pi / 4; y = y * np.array([np.cos(a), np.sin(a)], 'float32') * 1.414
        if t.delay:
          d, fb, lv = t.delay; k = int(d * b.q * SR); e = eq(y, 'hp300 lp3500', b.loop)
          for q in range(1, 6): z = np.roll(e, k * q, 0) if b.loop else np.concatenate([np.zeros((min(N, k * q), 2), 'float32'), e])[:N]; y = y + z[:, ::(-1 if q % 2 else 1)] * db(lv) * fb ** (q - 1)
        g = db(-20 + t.gain - lufs(y)) if t.n else 1; y = y * min(g, 40) # faders mean what they say: 0 = as loud as a lead
        dry += y; send += y * db(t.verb); b.levels.append((s, t.i, round(float(lufs(y)), 1)))
      out[s] = dry + conv(eq(send, 'hp220 lp9000', b.loop), room(b.room), b.loop) * 1.6
    return out
def master(b, st, target=None, ceil=.86):
  """Glue on each stem, then one gain and one limiter curve for the whole, so that the stems still add up to the finished mix."""
  L = b.loop; T = b.target if target is None else target; N = max(len(x) for x in st.values()); tile = lambda x: x if len(x) == N else np.tile(x, (int(np.ceil(N / len(x))), 1))[:N]
  st = {k: eq(x, 'hp32 peak320:-1.5 peak3200:2.5 hi7500:4', L) for k, x in st.items()}
  g = db(-18 - lufs(sum(tile(x) for x in st.values()))); st = {k: comp(x * g, -20, 1.8, .025, .2, 8, L) for k, x in st.items()}
  for _ in range(3):
    mix = sum(tile(x) for x in st.values()); g = db(T - lufs(mix)); y = mix * g; G = limit(y, ceil, L); red = G
    st2 = {}
    for k, x in st.items():
      n = len(x)
      if n == N: q = red
      else: m = int(np.ceil(N / n)); r = np.concatenate([red, np.ones((m * n - N, 1), 'float32')]).reshape(m, n); q = r.min(0)[:, None]
      st2[k] = x * g * q
    st = st2
  return st
