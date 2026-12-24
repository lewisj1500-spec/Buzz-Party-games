import { unlock } from '../shared/lock.js';
// when a file of the page itself does not arrive, the page starts again, up to five times, instead of staying dark
const KEY = 'pq:again', times = (n) => { try { if (n === undefined) return +sessionStorage.getItem(KEY) || 0; sessionStorage.setItem(KEY, n); return n; } catch (e) { return 9; } };
unlock().then(() => import('./main.js')).then(() => times(0), (e) => { console.error(e); const n = times(); if (n < 5) setTimeout(() => { times(n + 1); location.reload(); }, 700 * (n + 1)); });
// a style sheet that failed is asked for again as well
const dress = (l, n) => { if (l.sheet || n > 4) return; const x = l.cloneNode(); x.onerror = () => setTimeout(() => dress(x, n + 1), 600 * (n + 1)); l.replaceWith(x); };
for (const l of document.querySelectorAll('link[rel=stylesheet]')) dress(l, 0);
