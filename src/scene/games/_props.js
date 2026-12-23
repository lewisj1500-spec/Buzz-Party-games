// Loose things of the jungle games and the big cat (made in Blender: tools/blender/props_make.py and cat_make.py). Lit by the arena's lamps like the monkeys.
//   const n = await prop('nest');  → a fresh copy you may tint, move and drop, or null if the file can't be had: keep a plain fallback
//     Origin in the middle: nest hornet banana coconut pebble (they hang, fly or roll). Origin on the floor: bunch gold skin bucket fruitbowl.
//     hornet looks along +z and has a child 'hornetWings' (beat them with scale.y). bucket has a child 'bucketPaint': give its material a colour, it is this copy's own.
//   const C = await bigCat();  C.root lies along z, head end towards +z, face towards -x.  C.pose('sleep' | 'stir' | 'awake', ms), C.tail(t) every frame with the time in seconds, C.dispose()
//     C.pose starts as 'sleep'. A quicker, angrier tail: C.tail(t, 2).
import * as T from '../vendor/three.js';
import { glb } from '../glb.js';
const shadows = (o) => { o.traverse((x) => { if (!x.isMesh) return; const clear = x.material.transparent; x.castShadow = !clear; x.receiveShadow = !clear; }); return o; };

export async function prop(name) {
  let file; try { file = await glb('props'); } catch (e) { console.warn('props', e.message); return null; }
  const from = file.scene.getObjectByName(name); if (!from) return null;
  const o = shadows(from.clone(true)); o.position.set(0, 0, 0); o.traverse((x) => { if (x.name === 'bucketPaint') x.material = x.material.clone(); }); return o;
}

const POSES = ['sleep', 'stir', 'awake'];
export async function bigCat() {
  let file; try { file = await glb('cat'); } catch (e) { console.warn('cat', e.message); return null; }
  const root = new T.Group(), body = shadows(file.scene.clone(true)), parts = {}; root.name = 'big cat'; root.add(body); body.traverse((o) => { if (o.name) parts[o.name] = o; });
  if (!parts.sleep) return null; const tail = parts.tail, bend = []; if (tail) tail.traverse((o) => { if (o.morphTargetInfluences) { o.morphTargetInfluences = o.morphTargetInfluences.slice(); bend.push(o.morphTargetInfluences); } });
  let now = '', raf = 0, on = true; const show = (n) => { now = n; for (const p of POSES) if (parts[p]) parts[p].visible = p === n; }; show('sleep');
  /** the shape changes while it is pressed down a little, so that the eye reads one movement */
  const pose = (n, ms = 260) => {
    if (!parts[n] || !on) return; cancelAnimationFrame(raf); raf = 0; body.scale.set(1, 1, 1); if (n === now) return; if (!ms) { show(n); return; } const up = POSES.indexOf(n) > POSES.indexOf(now), t0 = performance.now(), dip = up ? 0.1 : 0.06;
    const f = () => { if (!on) return; const k = Math.min(1, (performance.now() - t0) / ms); if (k >= 0.35 && now !== n) show(n); const y = k < 0.35 ? -dip * Math.sin(k / 0.35 * Math.PI / 2) : Math.cos((k - 0.35) / 0.65 * Math.PI * 1.5) * -dip * (1 - (k - 0.35) / 0.65); body.scale.set(1 - y * 0.35, 1 + y, 1 - y * 0.35); raf = k < 1 ? requestAnimationFrame(f) : 0; if (!raf) body.scale.set(1, 1, 1); }; raf = requestAnimationFrame(f);
  };
  return {
    root, pose, get now() { return now; },
    tail(t, k = 1) { const w = Math.max(0, Math.sin(t * 0.9 * k)) ** 2, a = Math.sin(t * 2.3 * k) * 0.55 * w + Math.sin(t * 0.7) * 0.18, b = Math.max(0, Math.sin(t * 1.7 * k + 1)) * 0.6 * w; for (const m of bend) { m[0] = a * Math.min(1.6, k); m[1] = b; } },
    dispose() { on = false; cancelAnimationFrame(raf); if (root.parent) root.parent.remove(root); },
  };
}
