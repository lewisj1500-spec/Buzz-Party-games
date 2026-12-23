"""Builds assets/audio from the scores. python build.py render [names…]   renders pieces to $WORK (slow, about half a minute each)
                                         python build.py pack             encodes them and writes src/audio/tracks.js
Needs numpy scipy soundfile numba and ffmpeg; the samples named in assets/audio/SOURCES.md under $KIT and $FSD."""
import json, os, subprocess, sys, time
import numpy as np, soundfile as sf
import engine as E, jungle, studio
W = os.environ.get('WORK', '/tmp/mus/r/'); HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../../assets/audio/'); PAD = .1; os.makedirs(W, exist_ok=True)
ENDS = {**{k: jungle for k in jungle.P}, 'sink': studio, 'duel': studio}
# loudness in the room, LUFS at the finished mix (all layers on). The host speaks at -16.
PLAY = dict(titles=-19.5, tojungle=-20, tostudio=-20, roundintro=-22, sting=-20, outro=-20, winner=-20.5, credits=-22, finale=-22.5, quiet=-28, buzzwait=-26, creep=-28, sink=-25, duel=-22, wheel=-23)
STEP = ({'a': 0}, {'a': 0, 'b': 0}, {'a': 0, 'b': 0, 'c': 0}, {'a': 0, 'b': 0, 'c': 0, 'd': 0})
def save(n, x): sf.write(W + n + '.wav', x, E.SR, subtype='FLOAT')
def piece(n):
  if '-' in n:
    q, w = n.rsplit('-', 1); m = ENDS.get(q) or studio; b = studio.P[q]().intro() if w == 'intro' else m.ending(m.P[q](), w == 'win')
  else: b = (jungle.P.get(n) or studio.P.get(n))()
  st = E.master(b, b.render()); N = max(map(len, st.values())); mix = sum(np.tile(x, (int(np.ceil(N / len(x))), 1))[:N] for x in st.values()); info = dict(name=n, bpm=b.bpm, beats=b.bars * b.meter, meter=b.meter, len=N / E.SR, loop=b.loop, lufs=float(E.lufs(mix)), tv=float(E.lufs(mix, True)), peak=float(np.abs(mix).max()), stems={}, laps=getattr(b, 'laps', None))
  if not b.loop: info['beat'] = b.len / E.SR
  S = np.abs(np.fft.rfft(mix.mean(1))) ** 2; f = np.fft.rfftfreq(N, 1 / E.SR); T = S.sum(); info['bands'] = [round(float(10 * np.log10(S[(f >= a) & (f < c)].sum() / T + 1e-9)), 1) for a, c in ((20, 120), (120, 500), (500, 2000), (2000, 6000), (6000, 16000))]
  for k, x in st.items():
    m = x.mean(1); s = (x[:, 0] - x[:, 1]) / 2; info['stems'][k] = dict(len=len(x) / E.SR, lufs=float(E.lufs(x)), side=float(10 * np.log10((s ** 2).mean() / ((m ** 2).mean() + 1e-12) + 1e-9)))
    if b.loop: p = int(PAD * E.SR); x = np.concatenate([x[-p:], x, x[:p]])
    save(f'{n}.{k}', x)
  json.dump(info, open(W + n + '.json', 'w')); print(n, '%.1fs %.1f LUFS peak %.2f' % (N / E.SR, info['lufs'], info['peak']), info['bands'], {k: (round(v['lufs'], 1), round(v['side'])) for k, v in info['stems'].items()}, flush=True)
def everything(): return [*jungle.P, *studio.P, *[f'{k}-{w}' for k in ENDS for w in ('win', 'lose')], 'winner-intro']
def sounds():
  import sfx
  S = {}; files = {'sfx': [np.zeros((int(.1 * E.SR), 2), 'float32')], 'crowd': [np.zeros((int(.1 * E.SR), 2), 'float32')], 'amb': [np.zeros((int(.1 * E.SR), 2), 'float32')]}; pos = {k: .1 for k in files}
  def put(f, x): files[f] += [x, np.zeros((int(.06 * E.SR), 2), 'float32')]; at = pos[f]; pos[f] += len(files[f][-2]) / E.SR + int(.06 * E.SR) / E.SR; return [round(at, 4), round(len(x) / E.SR, 3)]
  for n, d in sfx.S.items():
    mono = d['file'] == 'sfx'; v = []
    for x in d['make']():
      x = E.eq(x, 'hp60'); x = np.repeat(x.mean(1, keepdims=True), 2, 1) if mono else x; e = np.abs(x).max(1); w = E.SR // 100; r = np.array([e[i:i + w].max() for i in range(0, len(e), w)])
      if not d.get('loop'): last = np.nonzero(r > r.max() * .015)[0][-1] + 1; first = max(0, np.nonzero(e > e.max() * .02)[0][0] - int(.003 * E.SR)) if d['file'] == 'sfx' else 0; x = sfx.fade(x[first:last * w], .001, .02)
      x = x * E.db(-14 - sfx.top(x)); G = E.limit(x, .8); x = x * G; p = int(.06 * E.SR); at, ln = put(d['file'], np.concatenate([x[-p:], x, x[:p]]) if d.get('loop') else x); at, ln = (round(at + .06, 4), round(len(x) / E.SR, 4)) if d.get('loop') else (at, ln); v.append([at, ln, round(d['target'] - sfx.top(x), 1), round(float(np.abs(x).max()), 2), round(sfx.top(x), 1)])
    S[n] = dict(file=d['file'], duck=d['duck'], target=d['target'], v=v, long=d.get('long'), loop=d.get('loop')); print(n, v, flush=True)
  A = {}
  for n, (play, make) in sfx.AMB.items(): x = make(); x = x * E.db(-24 - E.lufs(x)); x = x * E.limit(x, .8); save('_amb-' + n, x); A[n] = round(play - float(E.lufs(x)), 1); print(n, A[n], flush=True)
  for k, l in files.items():
    if k == 'amb': continue
    x = np.concatenate(l); x[int(.02 * E.SR):int(.02 * E.SR) + 4] = .5; save('_' + k, x); print(k, len(x) / E.SR)
  json.dump(dict(sfx=S, amb=A), open(W + '_sounds.json', 'w'))
def mp3(src, dst, kbps, mono, sr=44100, air=0):
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', W + src + '.wav', '-af', f'treble=g={air}:f=5500:w=0.7,aresample', '-ac', '1' if mono else '2', '-ar', str(sr), '-c:a', 'libmp3lame', '-abr', '1', '-b:a', f'{kbps}k', '-cutoff', str(int(sr * .41)), '-map_metadata', '-1', OUT + dst + '.mp3'], check=True); return os.path.getsize(OUT + dst + '.mp3')
def pack(only=None):
  os.makedirs(OUT, exist_ok=True); R = {}; size = 0; per = {}
  for n in everything():
    if not os.path.exists(W + n + '.json'): print('missing', n); continue
    i = json.load(open(W + n + '.json')); base = n.split('-')[0]; one = n != base or not i['loop']; g = (-24 if base == 'duel' and n != base else PLAY.get(base, -24)) + (3 if n != base and n != 'winner-intro' else 0); t = dict(g=round(g - i['lufs'], 1), q=round(60 / i['bpm'], 7), len=round(i['len'], 5), s={})
    for k, s in i['stems'].items():
      mono = s['side'] < -17; f = n + ('' if len(i['stems']) == 1 else '-' + k); low = s['lufs'] < i['lufs'] - 6; b = (40 if low else 48) if mono else (40 if low else 50); b += 6 if one or base in ('winner', 'credits', 'titles') else 0
      if only is None or base in only: per[n] = per.get(n, 0) + mp3(f'{n}.{k}', f, b, mono, 32000, 3)
      t['s'][k] = [f, round(s['len'], 5)]
    if i['loop']: t['beats'] = i['beats']; t['meter'] = i['meter']
    else: t['beat'] = round(i.get('beat', i['len']), 4)
    if i.get('laps'): t['laps'] = i['laps']
    R[n] = t
  d = json.load(open(W + '_sounds.json'))
  if only is None or 'sounds' in only:
    per['sfx'] = mp3('_sfx', 'sfx', 56, True); per['crowd'] = mp3('_crowd', 'crowd', 72, False, 32000);
    for n in d['amb']: per['amb-' + n] = mp3('_amb-' + n, 'amb-' + n, 56, False, 32000)
  J = lambda x: json.dumps(x, separators=(',', ':')); fx = {n: [s['file'], s['duck'], [[v[0], v[1], round(v[2] - 3.5, 1)] for v in s['v']]] for n, s in d['sfx'].items()}
  with open(os.path.join(HERE, '../tracks.js'), 'w') as o:
    o.write('// Written by src/audio/make/build.py: do not edit. What is in assets/audio, and how loud to play it.\n// g: gain dB · q: seconds a beat · len: seconds · s: layers [file, seconds of loop] (loops carry 0.1 s of themselves before and after) · beat: when a sting hands over\nexport const TRACKS = {\n' + ''.join(f'  {json.dumps(n)}: {J(t)},\n' for n, t in R.items()) + '};\n// [file, seconds the music steps back, [[start, seconds, gain dB] …takes]]\nexport const FX = {\n' + ''.join(f'  {n}: {J(v)},\n' for n, v in fx.items()) + f'}};\n// gain dB\nexport const PLACES = {J(d["amb"])};\n')
  print(per, sum(os.path.getsize(OUT + f) for f in os.listdir(OUT)) / 1e6, 'MB')
if __name__ == '__main__':
  a = sys.argv[1:]
  if a[0] == 'render':
    for n in a[1:] or everything():
      t = time.time()
      try: sounds() if n == 'sounds' else piece(n)
      except Exception: import traceback; print('FAILED', n); traceback.print_exc()
  else: pack(a[1:] or None)
