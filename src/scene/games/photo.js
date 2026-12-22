// Say Cheese: a tortoise photographer, a log stage, and real prints of whatever the camera caught.
import { T, v3, sculpt, group, droplets, spots } from './_a.js';
import { el } from '../../shared/util.js';

/** seen from behind, so the shell does the acting */
function tortoise() {
  const S = '#8a5a2b', G = '#7fb04a', s = sculpt();
  s.ball(1.0, '#6b3f1d', [0, 1.0, 0], [1.12, 1.0, 0.8], [0, 0, 0], 28).ring(1.02, 0.12, '#e8c27a', [0, 0.92, -0.12], [0.1, 0, 0], [1.1, 0.96, 1]);
  for (const [x, y, r] of [[0, 1.12, 0.38], [-0.62, 1.25, 0.29], [0.62, 1.25, 0.29], [-0.42, 0.58, 0.29], [0.42, 0.58, 0.29], [0, 1.72, 0.27]]) s.add(new T.CylinderGeometry(r * 0.72, r, 0.14, 6), '#c98a3c', [x, y, 0.8 * Math.sqrt(Math.max(0.05, 1 - (x / 1.12) ** 2 - (y - 1) ** 2)) - 0.02], 1, [Math.PI / 2 - (y - 1) * 0.9, 0, -x * 0.9]);
  for (const q of [1, -1]) s.pill(0.24, 0.24, G, [q * 0.5, 0.16, 0], [0, 0, 0]).pill(0.16, 0.6, G, [q * 0.98, 1.32, -0.35], [0.7, 0, q * 0.7]);
  s.cone(0.14, 0.4, G, [0, 0.2, 0.8], [1.9, 0, 0]);
  const shell = s.mesh({ rough: 0.55 });
  const h = sculpt().ball(0.42, G, [0, 0.26, 0], [1, 0.95, 1]).cyl(0.2, 0.24, 0.5, G, [0, -0.08, 0]);
  // straw boater
  h.cyl(0.62, 0.62, 0.06, '#f4d58a', [0, 0.52, 0], [0, 0, 0], 26).cyl(0.38, 0.4, 0.28, '#f4d58a', [0, 0.66, 0], [0, 0, 0], 22).cyl(0.405, 0.41, 0.1, '#e8344e', [0, 0.59, 0], [0, 0, 0], 22);
  const head = group(h.mesh({ rough: 0.6 })); head.position.set(0, 1.95, -0.1); return { root: group(shell, head), shell, head, S };
}
function camera() {
  const b = sculpt().box(0.95, 0.72, 0.5, '#7a4526').box(1.02, 0.08, 0.56, '#ffc931', [0, 0.36, 0]).box(1.02, 0.08, 0.56, '#ffc931', [0, -0.36, 0]).cyl(0.26, 0.3, 0.34, '#2b2f45', [0, 0, -0.4], [Math.PI / 2, 0, 0]).ring(0.29, 0.05, '#ffc931', [0, 0, -0.56]);
  for (let i = 0; i < 4; i++) b.box(0.8 - i * 0.05, 0.6 - i * 0.04, 0.05, i % 2 ? '#d43b4e' : '#a82a3c', [0, 0, 0.28 + i * 0.05]); b.ball(0.07, '#8ef06a', [0.34, 0.24, 0.27]);
  const body = b.mesh({ rough: 0.4 }), legs = sculpt(); for (const [x, z] of [[-0.42, 0.25], [0.42, 0.25], [0, -0.45]]) legs.cyl(0.045, 0.045, 1.5, '#e8b25a', [x * 0.6, -0.95, z * 0.6], [z * 0.5, 0, -x * 0.5], 8);
  const f = sculpt().cyl(0.05, 0.05, 0.75, '#c7cede', [-0.72, 0.1, 0]).cone(0.34, 0.3, '#eef2fa', [-0.72, 0.62, 0], [Math.PI, 0, 0], 1, 22).ball(0.18, '#fff6c9', [-0.72, 0.72, 0]).mesh({ rough: 0.25 });
  return { root: group(body, legs.mesh(), f), body };
}
export function scene(ctx, players, host) {
  const W = ctx.world, n = players.length, shot = { pos: [0, 3.1, 13.4], look: [0, 2.0, 0], fov: 30 }; W.shot(shot, 0); const fx = droplets(W, 140);
  // stage: a long log platform hung with bunting and lamps
  const at = spots(W, n, 690, 0), y0 = 0.78, half = 6.3, s = sculpt(); at.forEach((v) => (v.y = y0 + 0.02));
  for (let i = 0; i < 4; i++) s.cyl(0.3, 0.3, half * 2, i % 2 ? '#a8703c' : '#94602f', [0, y0 - 0.3, 0.85 - i * 0.56], [0, 0, Math.PI / 2], 14); for (const x of [-half, half]) for (let i = 0; i < 4; i++) s.cyl(0.2, 0.2, 0.04, '#e8c08a', [x + Math.sign(x) * 0.02, y0 - 0.3, 0.85 - i * 0.56], [0, 0, Math.PI / 2]);
  for (let i = 0; i < 14; i++) s.ball(0.2 + Math.random() * 0.1, ['#4f9f45', '#68b84a', '#3f8a3c'][i % 3], [-half + i * 0.97, 0.1, 1.2 + Math.random() * 0.2], [1.5, 0.9, 1], [0, 0, 0], 8);
  for (const x of [-half + 0.1, half - 0.1]) s.cyl(0.1, 0.13, 3.9, '#a8703c', [x, 2.4, -0.7], [0, 0, 0], 10).ball(0.2, '#ffc931', [x, 4.4, -0.7]);
  const cols = ['#e8344e', '#ffc931', '#17a7a0', '#ff8fb8', '#8ed13c']; for (let i = 0; i < 21; i++) { const k = (i + 0.5) / 21, x = (k * 2 - 1) * (half - 0.2), y = 4.2 - Math.sin(k * Math.PI) * 0.42; s.cone(0.22, 0.42, cols[i % 5], [x, y - 0.22, -0.7], [Math.PI, Math.PI / 4, 0], [1, 1, 0.2], 4); }
  s.tube(Array.from({ length: 13 }, (_, i) => [((i / 12) * 2 - 1) * (half - 0.1), 4.24 - Math.sin(i / 12 * Math.PI) * 0.42, -0.7]), 0.03, '#fffaf0', 40, 6); W.add(s.mesh({ rough: 0.65 }));
  const k = Math.min(1.15, n > 1 ? Math.abs(at[1].x - at[0].x) * 1.02 : 1.15), tort = tortoise(), cam = camera(), rig = group(tort.root, cam.root); rig.position.set(-0.1, W.point(960, 915, 3.9).y, 3.9); rig.scale.setScalar(n > 8 ? 0.46 : 0.56); // low enough to hide shins, never faces
  W.add(rig); cam.root.position.set(-0.75, 1.2, -0.5);
  const st = { up: 0, want: 0, sneeze: 0, hop: 0, busy: false }, state = new Map();
  players.forEach((p, i) => { const a = W.actor(p); state.set(p, { dance: false, i }); if (!a) return; a.quiet = true; a.root.scale.setScalar(k); a.put(at[i], 0); a.play('idle').face('smug'); });
  let snap = null;
  W.tick((dt, t) => {
    st.up += (st.want - st.up) * Math.min(1, dt * 9); st.hop = Math.max(0, st.hop - dt * 3); if (st.sneeze > 0) st.sneeze = Math.max(0, st.sneeze - dt);
    cam.root.position.y = 0.95 + st.up * 0.5; const inh = st.sneeze > 0.35 ? (1 - st.sneeze) * 0.16 : 0, ach = st.sneeze > 0 && st.sneeze < 0.35 ? st.sneeze / 0.35 : 0;
    tort.shell.scale.set(1 + inh - ach * 0.1, 1 + inh * 1.4 - ach * 0.14, 1); tort.root.position.set(0.75 - st.up * 0.28 + Math.sin(t * 1.4) * 0.06, Math.sin(st.hop * Math.PI) * 0.35, 0); tort.root.rotation.z = Math.sin(t * 1.4) * 0.03 + st.up * 0.1; tort.root.rotation.y = 0.25 + st.up * 0.25; tort.head.position.y = 1.95 + inh * 1.6 + st.up * 0.05 - ach * 0.4; tort.head.rotation.set(-0.12 - inh * 3 + ach * 0.9, st.up > 0.5 ? 0 : Math.sin(t * 0.9) * 0.9, 0); cam.root.rotation.z = Math.sin(t * 40) * ach * 0.14;
    for (const [p, s] of state) { const a = W.actor(p); if (!a) continue; a.root.position.y = at[s.i].y + (s.dance ? Math.abs(Math.sin(t * 9 + s.i)) * 0.12 : 0); a.root.rotation.y = s.dance ? Math.sin(t * 5 + s.i) * 0.55 : 0; if (s.dance && Math.random() < dt * 5) fx.one(a.root.position.clone().add(v3((Math.random() - 0.5) * 0.8, 1.5 * k, 0.3)), v3((Math.random() - 0.5) * 1.2, 1.4, 0.2), p.color, 0.05, { g: 1.5, life: 0.7 }); }
    if (snap) { const f = snap; snap = null; f(t); }
  });
  const shootFrame = (eye) => (W.__off ? W.__off(W.scene, eye) : W.r.render(W.scene, eye)); // __off: the picture tool in tools/ gates normal frames
  /** a real photograph: the stage from the tortoise's side, with the dancers exposed several times over */
  const expose = (blurred) => new Promise((done) => {
    const c = el('canvas', { width: 840, height: 290 }); if (!W.on) { done(null); return; } let sent = false; const send = (x) => { if (!sent) { sent = true; done(x); } }; ctx.wait(1500).then(() => send(null), () => send(null));
    snap = () => {
      const g = c.getContext('2d'), eye = new T.PerspectiveCamera(30, 1920 / 1080, 0.1, 200), span = Math.max(4.4, Math.abs(at[n - 1].x - at[0].x) + 1.3), cv = W.canvas, dist = span / 2 / (Math.tan(Math.PI / 12) * 16 / 9); eye.position.set(0, y0 + 1.35, dist); eye.lookAt(0, y0 + 1.12 * k, 0); eye.updateMatrixWorld();
      rig.visible = false; const steps = blurred.length ? (W.low ? 3 : 5) : 1; const was = blurred.map((p) => { const a = W.actor(p); return a && [a, a.root.position.clone(), a.root.rotation.clone()]; }).filter(Boolean); was.forEach(([a]) => a.body.face('laugh'));
      for (let i = 0; i < steps; i++) { const u = steps === 1 ? 0 : steps < 5 ? [-0.4, 0.4, 0][i] : [-0.5, 0.5, -0.24, 0.24, 0][i]; was.forEach(([a, v, r], j) => { a.root.position.set(v.x + u * 0.5, v.y + Math.abs(u) * 0.35, v.z + 0.15); a.root.rotation.set(0, r.y + u * 0.9, u * (j % 2 ? 0.7 : -0.7)); }); W.scene.updateMatrixWorld(); shootFrame(eye); g.globalAlpha = i && i === steps - 1 ? 0.42 : 1 / (i + 1); const h = cv.width * 290 / 840; g.drawImage(cv, 0, (cv.height - h) / 2, cv.width, h, 0, 0, 840, 290); }
      was.forEach(([a, v, r]) => { a.root.position.copy(v); a.root.rotation.copy(r); a._m = ''; }); rig.visible = true; send(c);
    };
  });
  const line = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '850px', zIndex: 5 } }); host.append(line); let shown = 0;
  const flash = el('div', { style: { position: 'absolute', left: '0', top: '0', width: '1920px', height: '1080px', background: '#fffdf0', opacity: 0, transition: 'opacity .15s', zIndex: 6 } }); host.append(flash);
  return {
    dance(p, on) { const s = state.get(p), a = W.actor(p); s.dance = on; if (a) { a.play(on ? 'dance' : 'idle', { fade: on ? 0.08 : 0.04 }).face(on ? 'laugh' : 'smug'); if (!on) a.react('tada', { len: 0.5 }); } },
    ready() { st.want = 0; st.sneeze = 0; for (const [p, s] of state) { const a = W.actor(p); if (a && !s.dance) a.play('idle').face('smug'); } },
    raise() { st.want = 1; st.hop = 1; }, sneeze() { st.sneeze = 1; },
    async shoot(blurred, caption) {
      flash.style.opacity = 0.85; setTimeout(() => (flash.style.opacity = 0), 170); W.bump(0.08); const c = await expose(blurred), i = shown++;
      const card = el('div', { style: { position: 'absolute', left: '500px', top: '250px', width: '920px', padding: '24px 34px 20px', background: '#fffaf0', color: '#23304f', textAlign: 'center', borderRadius: '10px', boxShadow: '0 18px 50px rgba(0,0,0,.45)', transform: 'scale(.2) rotate(9deg)', transition: 'transform .35s cubic-bezier(.2,1.5,.5,1)', font: '800 50px/64px Sansita,"Trebuchet MS",sans-serif' } }, c, el('div', caption)); line.append(card); void card.offsetWidth; card.style.transform = `rotate(${i % 2 ? 2 : -2}deg)`;
      for (const p of blurred) { state.get(p).dance = false; const a = W.actor(p); if (a) a.play('dizzy').face('shock'); }
      return () => { card.style.transition = 'transform .5s'; card.style.transform = `translate(${(i - 2) * 330}px,${-262 + Math.abs(i - 2) * -8}px) scale(.27) rotate(${i % 2 ? 4 : -4}deg)`; };
    },
    done() { for (const p of players) { const a = W.actor(p); if (a) { a.quiet = false; a.root.rotation.y = 0; } } }, still() { for (const s of state.values()) s.dance = false; },
  };
}
