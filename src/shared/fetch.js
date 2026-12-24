// Whatever the game fetches while it runs. A line that stutters, a server that coughs once: it asks again and nobody notices. Something that really is not there is given up at once, so that whoever wanted it can do without.
const AGAIN = [300, 1200, 3500], QUIET = 12000, STUCK = 45000, REST = 500; // ms: between two tries; without a byte for anybody, and for this file alone (on a thin line one waits for the other), until it is asked for again; how long the line must have been free before something that has time may use it
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), now = () => performance.now();
let busy = 0, heard = 0, free = 0;
async function once(url) {
  const ac = typeof AbortController === 'undefined' ? null : new AbortController(); let mine = (heard = now()); const got = () => { mine = heard = now(); }, watch = ac && setInterval(() => { if (now() - heard > QUIET || now() - mine > STUCK) ac.abort(); }, 1000);
  try {
    const r = await fetch(url, ac ? { signal: ac.signal } : undefined); got(); if (!r.ok) { const e = new Error(`${r.status} ${url}`); e.gone = r.status >= 400 && r.status < 500 && r.status !== 408 && r.status !== 429; throw e; }
    if (!r.body || !r.body.getReader) return await r.arrayBuffer(); const parts = [], from = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await from.read(); got(); if (done) break; parts.push(value); n += value.length; }
    const all = new Uint8Array(n); n = 0; for (const p of parts) { all.set(p, n); n += p.length; } return all.buffer;
  } finally { clearInterval(watch); }
}
const again = async (f) => { for (let i = 0; ; i++) try { return await f(); } catch (e) { if ((e && e.gone) || i >= AGAIN.length) throw e; await sleep(AGAIN[i]); } }, urgent = async (f) => { busy++; try { return await f(); } finally { busy--; free = now(); } };
/** f() → promise; tried again when it fails. For pictures: await patient(() => loader.loadAsync(url)) */
export const patient = (f) => urgent(() => again(f));
let seen = false; const held = new Map(), had = new Set(), quiet = async () => { while (busy || now() - free < REST || (!seen && now() < 30000)) await sleep(200); };
/** the first picture of the stage is up: from now on the line may be used for what has time */
export const opened = () => { seen = true; };
/** the bytes of a file → ArrayBuffer */
export const get = (url) => urgent(async () => { had.add(url); const h = held.get(url); held.delete(url); const b = h && h.on ? await h.p : null; return b || again(() => once(url)); });
/** the same for what has time (music for later): it lets everything else go first */
export async function later(url) { await quiet(); return again(() => once(url)); }
/** fetched when the line is free, and kept until somebody asks get() for it. Comes back when it is here, or was asked for before that */
export function hold(url) { if (had.has(url)) return Promise.resolve(null); if (held.has(url)) return held.get(url).p; const h = { on: false }; h.p = quiet().then(() => { if (held.get(url) !== h) return null; h.on = true; return again(() => once(url)); }).catch(() => { if (held.get(url) === h) held.delete(url); return null; }); held.set(url, h); return h.p; }
/** what p brings, or null when it takes longer than ms or fails: the show goes on without it */
export const within = (ms, p) => { let t = 0; const most = end ? Math.max(LEAST, Math.min(ms, end - now())) : ms; return Promise.race([p.catch((e) => { console.warn(e.message); return null; }), new Promise((r) => { t = setTimeout(() => r(null), most); })]).then((x) => { clearTimeout(t); return x; }); };
/** behind closed leaves everybody waits: whatever is fetched there shares these ms, so that five slow files don't take five times as long. 0 = over */
export const share = (ms) => { end = ms ? now() + ms : 0; }; let end = 0; const LEAST = 2500;
/** f() → import(…); tried again when a file of it did not arrive, but not when it is broken */
export const bring = (f) => patient(() => f().catch((e) => { if (!/fetch|import|load/i.test(String(e && e.message))) e.gone = true; throw e; }));

/** which models lie there squeezed as well */
export const SQUEEZED = /^(studio|people-\w+)$/;
/** can this browser unpack them? */
export const able = typeof DecompressionStream !== 'undefined' && typeof Blob !== 'undefined' && !!Blob.prototype.stream;
/** a file that also lies there squeezed, as <url>.gz (tools/squeeze.mjs): fetched that way where the browser can unpack it, about half the bytes */
export async function thin(url) {
  if (able) try { const b = await get(url + '.gz'), h = new Uint8Array(b, 0, 2); return h[0] === 0x1f && h[1] === 0x8b ? await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; } catch (e) { console.warn('squeezed', e.message); }
  return get(url);
}
