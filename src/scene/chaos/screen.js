// PLEASE STAND BY: the old picture that every television station has in a drawer for evenings like this one. Greys, a grid, a circle, and in the circle a photograph of the presenter, taken a second ago.
import * as T from '../vendor/three.js';

const INK = '#12151c', PAPER = '#d9d6cb', NIGHT = '#1b2a55', BRASS = '#e9b872', RED = '#9c2a26', W = 1920, H = 1080;
let page = null;
/** everything but the photograph; drawn once */
function draw(g) {
  g.fillStyle = '#5d6068'; g.fillRect(0, 0, W, H); g.fillStyle = PAPER; for (let x = 0; x <= 16; x++) g.fillRect(x * 120 - 2, 0, 4, H); for (let y = 0; y <= 9; y++) g.fillRect(0, y * 120 - 2, W, 4);
  // the edge: blocks, black and white in turn
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? INK : PAPER; g.fillRect(i * 120, 0, 120, 44); g.fillRect(i * 120, H - 44, 120, 44); } for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? PAPER : INK; g.fillRect(0, i * 120, 44, 120); g.fillRect(W - 44, i * 120, 44, 120); }
  // left: bars that get finer; right: a staircase of greys
  for (let r = 0; r < 4; r++) { const n = [4, 7, 11, 18][r], w = 220 / (n * 2 - 1); g.fillStyle = INK; g.fillRect(118, 268 + r * 136, 244, 124); g.fillStyle = PAPER; for (let i = 0; i < n; i++) g.fillRect(130 + i * w * 2, 280 + r * 136, w, 100); }
  for (let i = 0; i < 6; i++) { const v = Math.round(20 + i * 42); g.fillStyle = `rgb(${v},${v},${v + 3})`; g.fillRect(W - 362, 268 + i * 90.6, 244, 91); }
  g.fillStyle = INK; g.beginPath(); g.arc(960, 540, 492, 0, 7); g.fill(); g.fillStyle = PAPER; g.beginPath(); g.arc(960, 540, 480, 0, 7); g.fill();
}
/** the words across the circle */
function words(g) {
  g.save(); g.fillStyle = INK; g.fillRect(372, 700, 1176, 176); g.fillStyle = BRASS; g.fillRect(372, 700, 1176, 6); g.fillRect(372, 870, 1176, 6); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = PAPER; g.font = '900 122px Gabarito, Archivo, sans-serif'; g.fillText('PLEASE STAND BY', 960, 796, 1110);
  g.fillStyle = RED; g.fillRect(560, 876, 800, 74); g.fillStyle = PAPER; g.font = '800 42px Gabarito, Archivo, sans-serif'; g.fillText('We are just picking him up', 960, 915, 740); g.restore();
}
/** his face as it is now, two colours, printed badly: n × n pixels */
export function portrait(world, host, n = 720) {
  const head = host.body.joints.head, at = head.getWorldPosition(new T.Vector3()), q = new T.Vector3(0, 0, 1).transformDirection(host.root.matrixWorld), cam = new T.PerspectiveCamera(15, 16 / 9, 0.1, 60), r = world.r, film = r.getRenderTarget();
  cam.up.set(0, 1, 0).applyQuaternion(host.root.getWorldQuaternion(new T.Quaternion())); at.addScaledVector(cam.up, 0.055); cam.position.copy(at).addScaledVector(q, 2.5); cam.lookAt(at); cam.updateMatrixWorld(); r.setRenderTarget(null); r.render(world.scene, cam); const k = r.domElement, s = k.height;
  const c = document.createElement('canvas'); c.width = c.height = n; const d = c.getContext('2d'); d.filter = 'grayscale(1) contrast(1.55) brightness(1.28)'; d.drawImage(k, (k.width - s) / 2, 0, s, s, 0, 0, n, n); r.setRenderTarget(film); d.filter = 'none'; d.globalCompositeOperation = 'lighten'; d.fillStyle = NIGHT; d.fillRect(0, 0, n, n); d.globalCompositeOperation = 'multiply'; d.fillStyle = '#f3dfbd'; d.fillRect(0, 0, n, n); return c;
}
function photo(g, c) {
  if (!c) return;
  g.save(); g.beginPath(); g.arc(960, 540, 466, 0, 7); g.clip(); g.drawImage(c, 960 - 466, 540 - 466, 932, 932); g.globalAlpha = 0.16; g.fillStyle = INK; for (let y = 74; y < 1006; y += 6) g.fillRect(480, y, 960, 2); g.restore();
}
/** puts it over the whole picture → takes it away again. c: his portrait, taken while he was still standing: once he lies there a podium is in front of him */
export function card(tv, c) {
  if (!page) { page = document.createElement('canvas'); page.width = W; page.height = H; page.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:60'; }
  const g = page.getContext('2d'); draw(g); try { photo(g, c); } catch (e) { console.error('stand by', e); } words(g); tv.root.append(page); return () => { page.remove(); };
}

/** The house goes dark and one lamp is looking for somebody: → move(x, y, size, k) in pixels of the 1920 × 1080 board, k: how bright; off() */
export function beam(tv) {
  const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1;pointer-events:none'; tv.root.append(d);
  /** k = 0: nothing but the dark */ const c = (a) => `rgba(4,7,20,${a.toFixed(3)})`;
  return { move(x, y, r, k = 1, dark = 0.9) { d.style.background = k <= 0 ? c(dark) : `radial-gradient(ellipse ${r}px ${Math.round(r * 1.08)}px at ${Math.round(x)}px ${Math.round(y)}px, rgba(255,214,150,0.100) 0, rgba(255,214,150,0.040) 82%, ${c(dark * 0.75)} 93%, ${c(dark)} 100%)`; }, off() { d.remove(); } };
}
