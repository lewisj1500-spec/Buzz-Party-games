"""Trims, levels and compresses the recordings, and writes src/content/voiced-<pack>.js.   python pack-voice.py recordings-dir vic   (run from the repository, see voice.md)"""
import sys, glob, os, subprocess, numpy as np, soundfile as sf
out = {}; pack = sys.argv[2]; assert pack.isalnum(); os.makedirs(f'voice/{pack}', exist_ok=True)
for f in sorted(glob.glob(sys.argv[1] + '/*.wav')):
    if '.tmp' in f: continue
    y, sr = sf.read(f); y = y - y.mean(); h = sr // 100; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h, h)]); loud = np.where(e > e.max() * .02)[0]
    y = y[max(0, loud[0] - 2) * h:(loud[-1] + 12) * h]; n = min(len(y), sr // 12); y[-n:] *= np.linspace(1, 0, n)
    y = y * (10 ** (-17 / 20) / np.sqrt(np.mean(e[e > e.max() * .1] ** 2))); y = np.tanh(y * 1.1) / 1.1 * .97; i = os.path.basename(f)[:-4]
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-b:a', '56k', f'voice/{pack}/{i}.mp3'], input=y.astype('f4').tobytes(), check=True); out[i] = round(len(y) / sr * 1000)
open(f'src/content/voiced-{pack}.js', 'w').write('// Written by tools/pack-voice.py: the recordings in voice/' + pack + '/ and how long each lasts (ms). Named by clipId() in src/host/voice.js.\nexport const VOICED = {' + ', '.join(f"'{k}': {v}" for k, v in out.items()) + '};\n')
print(len(out), 'clips', sum(os.path.getsize(f'voice/{pack}/{i}.mp3') for i in out) // 1024, 'KB', round(sum(out.values()) / 1000), 's')
