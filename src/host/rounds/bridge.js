// Four rope bridges to four piles of fruit. The heaviest one snaps. Morning: outguess. Evening: shake a rival's bridge. Night: lanterns show the crowd.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle, pick as any } from '../../shared/util.js';
import { bridges } from '../../scene/games/bridge.js';

const CROSSINGS = [1, 2, 2, 3, 3], PICK = 5000, NIGHT = 7000, MISCHIEF = 4200, GRAB = 750, NAMES = ['Star', 'Bolt', 'Moon', 'Heart'];
const RULE = { 1: ['Pick a bridge', 'The fullest one snaps'], 2: ['Shake a rival’s bridge', 'Pick a bridge first'], 3: ['Lanterns show the crowd', 'Double fruit. You can switch twice'] };
export default {
  id: 'bridge', name: 'Wobbly Bridges', kind: 'mini', tag: 'mind', min: 2, secs: 90, how: ['Pick a bridge. The fullest one snaps!', 'Falling? Hit the buzzer to grab the rope.'],
  practice: { dome: { label: 'Grab!' }, bars: NAMES.map((text) => ({ text })) },
  async play(ctx) {
    const m = new Mini(ctx), set = bridges(ctx, m); let worth = [], stage = 0;
    /** the bridge that goes: heaviest, then the best fruit */
    const goes = (load) => { const most = Math.max(...load); let bad = -1; if (most > 0) load.forEach((n, i) => { if (n === most && (bad < 0 || worth[i] > worth[bad])) bad = i; }); return bad; };
    try {
      for (let r = 0; r < CROSSINGS.length; r++) {
        let next; do next = shuffle([1, 2, 3, 4]); while (next.join() === worth.join()); worth = next; const was = stage; stage = CROSSINGS[r]; const x = stage === 3 ? 2 : 1;
        m.ui.clear(); m.ui.head(...RULE[stage]);
        if (stage !== was) { set.stage(stage); ctx.look(RULE[stage][0]); await stageBanner(ctx, stage, RULE[stage][0], { ms: 1800 }); }
        set.ready(worth, x); ctx.sfx('swoosh'); await ctx.wait(450);
        const on = await this.choose(ctx, m, set, worth, x, stage), walkers = [].concat(...on); ctx.look('Hold on tight!');
        m.ui.clear(); m.ui.head(walkers.length ? 'Off they go!' : 'Nobody dares!', ''); ctx.sfx('whistle'); set.walk(on); for (let i = 0; i < 6; i++) ctx.sfx('step', { delay: i * 0.24, pitch: 1 + (i % 2) * 0.15 }); await ctx.wait(1450);
        if (!m.live.length) break; if (!walkers.length) continue;
        const load = on.map((a) => a.length); if (stage > 1) await this.mischief(ctx, m, set, on, load, goes);
        await this.snap(ctx, m, set, on, goes(load), load, worth, x);
      }
      set.home(); m.ui.clear(); await m.finish('Bridge closed!', '');
    } finally { set.done(); }
  },
  /** secret choice; at night each one hangs up a lantern, so everybody sees how many (never who) */
  async choose(ctx, m, set, worth, x, stage) {
    const night = stage === 3, ms = night ? NIGHT : PICK, pick = new Map(), moves = new Map(), crowd = [0, 0, 0, 0], t0 = ctx.t(); let open = true, settled = 0;
    const left = (p) => 3 - (moves.get(p) || 0), pad = (p) => ({ multi: true, bars: worth.map((v) => ({ text: v * x > 1 ? `${v * x} fruits` : '1 fruit', off: night && !left(p) })), note: !pick.has(p) ? 'Pick a bridge' : !night ? 'You can still switch' : left(p) ? `${left(p)} ${left(p) > 1 ? 'switches' : 'switch'} left` : 'No more switches', picked: pick.has(p) ? [pick.get(p)] : [] });
    const h = ctx.open({ w: 'pad', p: pad,
      input: (p, k, d, at) => {
        if (!open || k !== 'press' || !(d >= 0 && d < 4) || at > ms || pick.get(p) === d || (night && !left(p))) return;
        if (night) { if (pick.has(p)) { crowd[pick.get(p)]--; ctx.sfx('swoosh', { vol: 0.5 }); } crowd[d]++; set.lanterns(crowd); moves.set(p, (moves.get(p) || 0) + 1); }
        pick.set(p, d); settled = ctx.t(); h.set(p, pad(p)); m.ui.state(p, 'on'); m.ui.text(p, 'Ready'); ctx.sfx('lock', { player: p.look });
      },
      bot: async (p, emit, wait) => {
        // everybody wants the big fruit; the clever ones know that
        const s = p.skill, w = worth.map((v) => (Math.random() < s ? [2.6, 3, 2.9, 2.1][v - 1] : 1 + v)); let q = Math.random() * w.reduce((a, b) => a + b), i = 0; while (i < 3 && (q -= w[i]) > 0) i++; await wait(rnd(600, night ? 3000 : 3300)); emit('press', i);
        if (!night) return; await wait(Math.max(0, rnd(4300, 6600) - (ctx.t() - t0))); if (Math.random() > 0.25 + 0.7 * s) return;
        const others = crowd.map((n, k) => n - (k === i ? 1 : 0)); let best = i, bv = -9; for (let k = 0; k < 4; k++) { const all = others.map((n, j) => n + (j === k ? 1 : 0)), top = Math.max(...all), v = worth[k] * (all[k] < top ? 1 : all.some((n, j) => j !== k && n === top && worth[j] > worth[k]) ? 0.7 : 0.15); if (v > bv) { bv = v; best = k; } } if (best !== i) emit('press', best);
      } });
    const bar = ctx.tv.timer(ms / ctx.k, ctx.clock);
    try { while (ctx.t() - t0 < ms + 300 && (night || !(m.live.length && m.live.every((p) => pick.has(p)) && ctx.t() - settled > 900))) await ctx.wait(80); } finally { bar.stop(); open = false; h.close(); }
    return [0, 1, 2, 3].map((i) => m.ps.filter((p) => !p.gone && pick.get(p) === i));
  },
  /** everyone is out on the planks: one press each, seen at once, by name. Changes load */
  async mischief(ctx, m, set, on, load, goes) {
    const did = new Set(), home = new Map(); on.forEach((a, i) => a.forEach((p) => home.set(p, i))); let open = true; const t0 = ctx.t();
    m.ui.head('Shake a bridge!', 'or steady your own with the buzzer'); set.mischief(load);
    const h = ctx.open({ w: 'pad', p: (p) => ({ multi: true, dome: home.has(p) ? { label: 'Steady!' } : false, bars: NAMES.map((n, i) => ({ text: home.get(p) === i ? 'Your own!' : `Shake ${n}` })), note: 'One press only' }),
      input: (p, k, d, at) => {
        if (!open || k !== 'press' || did.has(p) || at > MISCHIEF) return; const mine = home.get(p);
        if (d === 'dome') { if (mine === undefined) return; load[mine] = Math.max(0, load[mine] - 1); set.brace(p, mine, load); ctx.sfx('clang', { vol: 0.5 }); m.ui.text(p, 'Steady!'); m.ui.head(`${p.name} holds tight!`, `One lighter on ${NAMES[mine]}`); }
        else if (d >= 0 && d < 4) { load[d]++; set.shake(p, d, load); ctx.sfx('boing', { player: p.look }); m.ui.text(p, 'Shake!'); const hit = on[d].filter((q) => q !== p); m.ui.head(`${p.name} shakes ${mine === d ? 'their own bridge!' : hit.length === 1 ? `${hit[0].name}!` : NAMES[d] + '!'}`, `One heavier on ${NAMES[d]}`); for (const q of hit) ctx.fx(q, 'bad'); }
        else return; did.add(p); m.ui.state(p, 'on'); h.set(p, { dome: false, bars: [null, null, null, null], note: 'Hold on tight!' });
      },
      bot: async (p, emit, wait) => {
        const s = p.skill, mine = home.get(p); await wait(rnd(500, 1500) + (Math.random() < s ? rnd(700, 1900) : 0)); if (Math.random() > s + 0.15) { emit('press', Math.floor(Math.random() * 4)); return; }
        const bad = goes(load); if (bad >= 0 && bad !== mine) { emit('press', bad); return; }
        let best = 'dome'; if (goes(load.map((n, i) => (i === mine ? n - 1 : n))) === mine) for (let i = 0; i < 4; i++) if (i !== mine && goes(load.map((n, j) => (j === i ? n + 1 : n))) === i) best = i; emit('press', best);
      } });
    const bar = ctx.tv.timer(MISCHIEF / ctx.k, ctx.clock); try { while (ctx.t() - t0 < MISCHIEF + 250 && !m.live.every((p) => did.has(p))) await ctx.wait(80); await ctx.wait(600); } finally { bar.stop(); open = false; h.close(); }
  },
  /** creak … SNAP. Those on it have a moment to hit the buzzer */
  async snap(ctx, m, set, on, bad, load, worth, x) {
    const out = bad < 0 ? [] : on[bad], safe = [].concat(...on.filter((a, i) => i !== bad)), grabbed = new Set(), early = new Map(), wait = rnd(1000, 2000); let gone = Infinity;
    m.ui.clear(); m.ui.head('Which one…?', 'Falling? Hit the buzzer!'); set.creak(load); ctx.sfx('drumroll');
    const t0 = ctx.t(), h = ctx.open({ w: 'pad', to: m.live, p: { multi: true, dome: { label: 'Grab!' }, bars: [null, null, null, null], note: 'If you fall, GRAB!' },
      input: (p, k, d, at) => { if (k !== 'press' || d !== 'dome' || grabbed.has(p)) return; if (at < gone) { early.set(p, at); return; } if (!out.includes(p) || at > gone + GRAB || (early.has(p) && at - early.get(p) < 700)) return; grabbed.add(p); set.grab(p); m.ui.text(p, 'Got it!'); ctx.sfx('pop', { player: p.look }); ctx.fx(p, 'good'); },
      bot: async (p, emit, w) => { await w(wait + (Math.random() < 0.2 + 0.7 * p.skill ? rnd(260, 640) : rnd(900, 1000))); emit('press', 'dome'); } });
    try {
      await ctx.wait(wait); if (bad < 0) return; gone = ctx.t() - t0; set.snap(bad, on); ctx.sfx('crash');
      m.ui.head('SNAP!', out.length ? 'Grab the rope!' : 'Nobody was on it. Phew!'); for (const p of out) { m.ui.state(p, 'hot'); m.ui.text(p, 'Grab!'); ctx.fx(p, 'turn'); }
      await ctx.wait(out.length ? GRAB + 250 : 700);
    } finally { h.close(); }
    const wet = out.filter((p) => !grabbed.has(p)); set.drop(wet, [...grabbed], bad); if (wet.length) ctx.sfx('slide');
    for (const p of wet) { m.ui.state(p, 'out'); m.ui.text(p, early.has(p) ? 'Too early!' : 'Splash!'); ctx.fx(p, 'bad'); } if (wet.length) ctx.look('Bertha says thank you', wet);
    if (out.length) m.ui.head(wet.length === 1 ? `${wet[0].name} is lunch!` : wet.length ? `${wet.length === m.ps.length ? 'All of you' : wet.length} for lunch!` : 'What a grab!', grabbed.size ? `${[...grabbed].map((p) => p.name).join(' and ')} hung on` : any(['Bertha was peckish', 'Bertha says thank you', 'Straight down the hatch']));
    for (const p of grabbed) { m.add(p, 1); m.ui.state(p, 'good'); m.ui.text(p, '+1'); ctx.view('look', { good: true, text: 'What a grab!' }, p); }
    if (wet.length) { await ctx.wait(450); ctx.sfx('splat'); await ctx.wait(900); ctx.sfx('honk', { pitch: 0.6 }); await ctx.wait(1050); } else if (out.length) await ctx.wait(900);
    if (!safe.length) return; set.feast(on, bad, worth); m.ui.head(safe.length === 1 ? `${safe[0].name} gets the fruit!` : 'Safe and fed!', ''); ctx.sfx('right');
    on.forEach((a, i) => { if (i !== bad) for (const p of a) { const v = worth[i] * x; m.add(p, v); m.ui.state(p, 'good'); m.ui.text(p, `+${v}`); ctx.fx(p, 'good'); ctx.view('look', { good: true, text: v > 1 ? `${v} fruits!` : '1 fruit!' }, p); } }); await ctx.wait(1700);
  },
};
