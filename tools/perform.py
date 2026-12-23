"""Performs lines with a designed voice: several takes of each, for pack or for choosing by ear and by measurement.
python perform.py package:Class model-dir lines.json outdir first-take last-take [threads] [at once]
package:Class is the speech library in use and its model class; it must offer generate_voice_design(text, language, instruct).
lines.json: [{"id": "...", "text": "what is said", "direct": "who says it, and how"}]   made by script.mjs --direct, or by hand. "frames" (12 a second) caps the length
Files are outdir/<id>-<take>.wav; what exists is skipped. The voice is only ever described in words: never a recording, never the name of a real person."""
import sys, os, json, time, importlib, torch, soundfile as sf
pack, cls = sys.argv[1].split(':'); model, src, out, a, b = sys.argv[2], sys.argv[3], sys.argv[4], int(sys.argv[5]), int(sys.argv[6]); torch.set_num_threads(int(sys.argv[7]) if len(sys.argv) > 7 else 2); os.makedirs(out, exist_ok=True)
tts = getattr(importlib.import_module(pack), cls).from_pretrained(model, device_map='cpu', dtype=torch.bfloat16); print('loaded', flush=True)
dec = tts.model.speech_tokenizer.decode
def one_by_one(l): # turning many long takes into sound at once needs more memory than a plain computer has. What was performed is kept first, in case it still goes wrong
    torch.save([x['audio_codes'] for x in l], f'{out}/performed-{int(time.time())}.pt'); r = [dec([x]) for x in l]; return [y[0][0] for y in r], r[0][1]
tts.model.speech_tokenizer.decode = one_by_one
many = int(sys.argv[8]) if len(sys.argv) > 8 else 24
todo = [(x, k) for k in range(a, b) for x in json.load(open(src)) if not os.path.exists(f"{out}/{x['id']}-{k}.wav")]; todo.sort(key=lambda x: len(x[0]['text']))
for i in range(0, len(todo), many): # many at once: on a plain computer 24 take little longer than one. Similar lengths together, so nobody waits for a long one
    l = todo[i:i + many]; torch.manual_seed(700 + 17 * a + i); t = time.time(); w, sr = tts.generate_voice_design(text=[x.get('say') or x['text'] for x, k in l], language=['English'] * len(l), instruct=[x['direct'] for x, k in l], max_new_tokens=max(x.get('frames') or 36 + 4 * len(x['text'].split()) for x, k in l))
    for (x, k), y in zip(l, w): f = f"{out}/{x['id']}-{k}.wav"; sf.write(f + '.part', y, sr, format='WAV'); os.rename(f + '.part', f); print(x['id'], k, f'{len(y) / sr:.1f}s', flush=True)
    print(f'  {len(l)} in {time.time() - t:.0f}s', flush=True)
print('all done', flush=True)
