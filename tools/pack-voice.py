"""Trims, levels and compresses the recordings, and writes src/content/voiced-<pack>.js.   python tools/pack-voice.py recordings-dir [more-dirs …] [vic]   (run from the repository, see voice.md)
Takes <id>.wav, one line each (ids: node tools/script.mjs); whatever else lies in there is left alone. What was packed earlier stays unless it comes again, so pages can be added as they are finished. Ends with what is still missing."""
import sys, glob, os, re, json, subprocess, numpy as np
dirs = sys.argv[1:]; pack = 'vic' if os.path.isdir(dirs[-1]) else dirs.pop(); assert pack.isalnum() and dirs, __doc__; missing = [d for d in dirs if not os.path.isdir(d)]; assert not missing, 'no such folder: ' + ' '.join(missing); os.makedirs(f'voice/{pack}', exist_ok=True); js = f'src/content/voiced-{pack}.js'
want = {x['id']: x for x in json.loads(subprocess.run(['node', 'tools/script.mjs'], capture_output=True, check=True).stdout)}
out = {k: int(v) for k, v in re.findall(r"'?([0-9a-f]{8})'?: (\d+)", open(js).read())} if os.path.exists(js) else {}; out = {k: v for k, v in out.items() if k in want and os.path.exists(f'voice/{pack}/{k}.mp3')}; strange, odd, new = [], [], 0
for f in sorted(x for d in dirs for x in glob.glob(d + '/*.wav')):
    i = os.path.basename(f)[:-4]
    if not re.fullmatch(r'[0-9a-f]{8}', i): continue
    if i not in want: strange.append(i); continue
    sr = 44100; y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').copy(); y = y - y.mean(); h = sr // 100; e = np.array([np.sqrt(np.mean(y[k:k + h] ** 2)) for k in range(0, len(y) - h, h)]); loud = np.where(e > e.max() * .012)[0] if len(e) else []
    if len(loud) < 8: odd.append(f"{i}  nothing in it: {want[i]['text'][:60]}"); continue
    y = y[max(0, loud[0] - 5) * h:(loud[-1] + 14) * h]; n = min(len(y), sr // 12); y[-n:] *= np.linspace(1, 0, n); y[:h] *= np.linspace(0, 1, h);  # room for a soft f, h or th in front
    secs = len(y) / sr; rate = len(want[i]['text']) / secs
    if rate > 34 or (rate < 3.2 and secs > 3): odd.append(f"{i}  {secs:.1f} s for {want[i]['text'][:60]}")
    y = y * (10 ** (-17 / 20) / np.sqrt(np.mean(e[e > e.max() * .1] ** 2))); y = np.tanh(y * 1.1) / 1.1 * .97
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '56k', f'voice/{pack}/{i}.mp3'], input=y.astype('f4').tobytes(), check=True); out[i] = round(secs * 1000); new += 1
open(js, 'w').write('// Written by tools/pack-voice.py: the recordings in voice/' + pack + '/ and how long each lasts (ms). Named after their words: clipId() in src/content/lines.js.\nexport const VOICED = {' + ', '.join(f"'{k}': {v}" for k, v in sorted(out.items())) + '};\n')
print(f'{new} packed now,', len(out), 'of', len(want), 'recorded,', sum(os.path.getsize(f'voice/{pack}/{i}.mp3') for i in out) // 1024, 'KB,', round(sum(out.values()) / 60000, 1), 'min')
if odd: print('listen to these:\n  ' + '\n  '.join(odd))
if strange: print('no line has this name any more:', ' '.join(strange))
gone = {}
for i, x in want.items():
    if i not in out: k = f"{x['version']} {x['stages']}"; gone[k] = gone.get(k, 0) + 1
print('missing: ' + (', '.join(f'{k}: {n}' for k, n in gone.items()) or 'nothing. Set VOICE_PACK in src/content/voicepack.js'))
