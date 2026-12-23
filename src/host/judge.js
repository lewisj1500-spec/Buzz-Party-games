// Claude as judge of typed answers, through the private host's own /judge address. Everywhere else (and when it is slow
// or fails) the answer is null and the round uses its own lists. Scores are the judge's estimate, never a survey.
let off = !/(^|;\s*)pq_in=1/.test(document.cookie), fails = 0;
export const judging = () => !off;

/** kind 'rarity' | 'match'; answers: up to five strings; known: the wanted answers. Resolves within ms to [{ok, score 0-100 (100 = most obvious), canon, slot}] in the same order, or null. */
export async function judge(kind, prompt, answers, o) {
  const { known = [], ms = 2500 } = o || {}; if (off || !answers.length) return null;
  const at = answers.map((a, i) => i).filter((i) => String(answers[i] || '').trim()), blank = { ok: false, score: 100, canon: '', slot: -1 }; if (!at.length) return answers.map(() => blank);
  const ac = new AbortController(), timer = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch('judge', { method: 'POST', signal: ac.signal, credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: String(prompt).slice(0, 200), answers: at.map((i) => String(answers[i]).trim().slice(0, 60)), wanted: kind === 'match' ? known : [] }) });
    if (r.status === 503 || r.status === 401 || r.status === 404) off = true; // not set up here: stop asking
    if (!r.ok) throw new Error('judge ' + r.status);
    const got = (await r.json()).results; if (!Array.isArray(got) || got.length !== at.length || got.some((g) => !g)) throw new Error('judge: odd answer');
    const out = answers.map(() => blank); at.forEach((i, k) => { out[i] = got[k]; }); fails = 0; return out;
  } catch (e) { if (++fails >= 4) off = true; console.warn(e.message); return null; } finally { clearTimeout(timer); }
}
