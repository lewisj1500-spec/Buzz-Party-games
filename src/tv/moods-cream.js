// A custard pie on the inside of the television: it lands, covers everything, and slides down, slowly first. Three pictures (assets/tv/cream-*.webp, made by tools/cream.mjs) that are only moved: transform, opacity. Used by moods.js for Just Desserts.
import { el } from './kit.js';

const { sin, max, min, PI } = Math, art = (n, w, h) => el('img', { src: `assets/tv/cream-${n}.webp`, alt: '', style: { position: 'absolute', left: '0', top: '0', width: w + 'px', height: h + 'px', opacity: '0', willChange: 'transform' } });

/** → { ready: a promise: the pictures are there · hit(): it lands · slide(ms): down it goes · off() } */
export function cream(tv, c) {
  const A = art('sheet', 1980, 1444), B = art('runs', 1920, 1400), S = art('burst', 1500, 1500), cherry = el('i', { style: { position: 'absolute', left: '0', top: '0', width: '104px', height: '104px', borderRadius: '50%', opacity: '0', background: 'radial-gradient(circle at 34% 26%,#fff 0 4%,rgba(255,190,200,.9) 8%,rgba(255,120,140,0) 22%),radial-gradient(circle at 40% 34%,#e0304c 0,#b8142f 45%,#5e0516 88%)', boxShadow: '0 10px 16px rgba(110,70,30,.55),0 0 0 7px rgba(255,248,232,.35)' } });
  const all = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', zIndex: '8', overflow: 'hidden', pointerEvents: 'none' } }, B, A, S, cherry); tv.root.append(all); const offs = []; let t1 = 0, long = 0;
  const show = (n, tr, o = 1) => { n.style.transform = tr; n.style.opacity = o; };
  return {
    ready: Promise.all([A, B, S].map((i) => (i.decode ? i.decode() : Promise.resolve()))).catch(() => {}),
    hit() {
      const t0 = c.t(); offs.push(c.raf(() => {
        const t = c.t() - t0, k = min(1, t / 110), e = 1 - (1 - k) * (1 - k); show(S, `translate(210px,-210px) scale(${(0.12 + 2.3 * e).toFixed(3)})`, t < 170 ? 1 : 0); if (k < 1) return; const y = min(1, t / 400), sag = 26 * sin(min(1, t / 240) * PI) * (1 - y); let u = 0; if (long) { const q = min(1, (c.t() - t1) / long); u = 0.12 * q + 0.88 * q * q * q; }
        show(A, `translate(-30px,${Math.round(-230 + sag + u * 1330)}px) scale(1,${(1 + 0.16 * u).toFixed(3)})`); show(cherry, `translate(${Math.round(905 + u * 46)}px,${Math.round(376 + max(0, u - 0.05) * 1180)}px) rotate(${Math.round(u * 160)}deg)`, u < 1 ? 1 : 0); show(B, `translate(0,${Math.round(-130 + u * 330)}px)`, u > 0.02 ? max(0, 1 - max(0, u - 0.55) * 2.2) : 0);
      }));
    },
    slide(ms) { t1 = c.t(); long = ms; }, off() { for (const f of offs) f(); all.remove(); },
  };
}
