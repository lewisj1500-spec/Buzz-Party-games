"""Records the host's script with Chatterbox (MIT), checks every take with a speech recogniser, and keeps the best one.
python record.py script.json ref.wav outdir shard shards [exaggeration cfg]   (see voice.md)"""
import sys, json, os, re, time, difflib, torch, soundfile as sf
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel
src, ref, out, k, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
ex, cfg = (float(x) for x in (sys.argv[6:8] or (.9, .35)))
torch.set_num_threads(max(1, os.cpu_count() // n)); os.makedirs(out, exist_ok=True)
tts = ChatterboxTTS.from_pretrained(device='cpu'); tts.prepare_conditionals(ref, exaggeration=ex); asr = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=max(1, os.cpu_count() // n))
flat = lambda s: re.sub(r'[^a-z ]', '', s.lower()).split()
for i, x in enumerate(json.load(open(src))):
    f = f"{out}/{x['id']}.wav"
    if i % n != k or os.path.exists(f): continue
    best = (-1, None, '')
    for take in range(4):
        torch.manual_seed(100 * take + i); s = time.time(); w = tts.generate(x['text'], exaggeration=ex, cfg_weight=cfg, temperature=.8).squeeze().numpy(); sf.write(f + '.tmp.wav', w, tts.sr)
        heard = ' '.join(t.text for t in asr.transcribe(f + '.tmp.wav', initial_prompt='Kerfuffle, Gloria Fanfare, Bongo, Wallop, Crumbs, Truffle, Boogie, Hocus, Sprout, Bramble, Splosh, Widget, Tango, Riff, Whizz.')[0])
        want, got = flat(x['text']), flat(heard); m = difflib.SequenceMatcher(None, ''.join(want), ''.join(got)).ratio(); m -= .3 * (len(w) / tts.sr > 1.8 + .62 * len(want))  # rambling on
        if m > best[0]: best = (m, w, heard)
        if m > .93: break
    sf.write(f, best[1], tts.sr); os.remove(f + '.tmp.wav'); print(f"{best[0]:.2f} take {take + 1} {len(best[1]) / tts.sr:.1f}s {x['id']} {x['bank']} | {x['text']} | {best[2]}", flush=True)
print('all done', flush=True)
