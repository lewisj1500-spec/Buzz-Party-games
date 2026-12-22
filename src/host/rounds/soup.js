// One pot. Promise a number out loud, add another in secret. Then the chillies are counted. Stage 2: jump out in time. Stage 3: name the hottest cook.
import { Mini, rnd } from './_mini.js';
import { stageBanner } from '../../tv/kit.js';
import { shuffle, pick } from '../../shared/util.js';
import { stew } from '../../scene/games/soup.js';
import { names } from '../../scene/games/_craft.js';

const POTS = [1, 2, 3, 3], PROMISE = 3800, ADD = 4300, ACCUSE = 5000, RULE = { 1: 'Promise, then cook', 2: 'Slam to jump out', 3: 'Name the hottest cook' }, HOT = ['No chillies', '1 chilli', '2 chillies', '3 chillies'], HOTBARS = HOT.map((text) => ({ text })), DARK = [null, null, null, null];
export default {
  id: 'soup', name: 'Expedition Stew', kind: 'mini', tag: 'nerve', min: 2, secs: 90, how: ['Add chillies in secret. Each one is a point.', 'Too many between you ruins the stew!'],
  practice: { dome: { label: 'Jump out!' }, bars: HOTBARS },
  async play(ctx) {
    const m = new Mini(ctx), set = stew(ctx, m), lies = new Map(m.ps.map((p) => [p, 0])); let stage = 0;
    try {
      for (let r = 0; r < POTS.length && m.live.length; r++) {
        const was = stage; stage = POTS[r]; const x = stage === 3 ? 2 : 1, N = m.live.length, mood = stage === 1 ? 0 : Math.random() < 0.5 ? 1 : -1, limit = Math.max(2, Math.round(1.5 * N) + mood);
        m.ui.clear(); if (stage !== was) { m.ui.head(RULE[stage], ''); ctx.look(RULE[stage]); set.stage(stage); await stageBanner(ctx, stage, RULE[stage], { ms: 1800 }); }
        set.fresh(limit, mood); ctx.sfx('bubble'); const about = mood > 0 ? 'The pot is hungry!' : mood < 0 ? 'The pot is grumpy!' : `It can take ${limit}`;
        // 1. a promise, for everybody to hear
        m.ui.head('How many will you add?', `${about}${mood ? ` It takes ${limit}.` : ''} Promise!`); const said = new Map(), put = new Map(), sum = (q) => [...q.values()].reduce((a, b) => a + b, 0);
        await ctx.ask({ w: 'pad', to: m.live, ms: PROMISE, p: { note: 'Promise. Everyone will see it!', bars: HOTBARS }, ok: (p, d) => d >= 0 && d < 4, onAnswer: (p, a) => { said.set(p, a.d); set.promise(p, a.d); m.ui.state(p, 'on'); m.ui.text(p, `Promises ${a.d}`); ctx.sfx('chat', { player: p.look }); },
          bot: () => ({ after: rnd(500, 2600), d: pick([0, 1, 1, 1, 2, 2]) }) });
        // 2. the truth, in secret
        for (const p of m.ps) { m.ui.state(p, ''); m.ui.text(p, said.has(p) ? `Promises ${said.get(p)}` : ''); } m.ui.head('Now add them in secret', `${sum(said)} promised. The pot takes ${limit}`); await ctx.wait(500);
        const got = await ctx.ask({ w: 'pad', to: m.live, ms: ADD, p: (p) => ({ note: said.has(p) ? `You promised ${said.get(p)}…` : 'Keep it secret', bars: HOTBARS }), ok: (p, d) => d >= 0 && d < 4, onAnswer: (p) => { m.ui.state(p, 'on'); ctx.sfx('swoosh', { pitch: rnd(0.9, 1.2) }); set.toss(p); },
          bot: (p) => { const s = p.skill, room = limit - sum(said) + (said.get(p) || 0) - m.ps.filter((q) => q !== p && lies.get(q) > 0).length * 0.6; let d = pick([0, 1, 2, 2, 3, 3]); if (Math.random() < s) d = room >= 3 ? pick([2, 3, 3]) : room >= 2 ? 2 : room >= 1 ? 1 : pick([0, 0, 1]); return { after: rnd(600, 3600), d }; } });
        const cooks = m.ps.filter((p) => !p.gone && (got.has(p) || m.here(p))); for (const p of cooks) { put.set(p, got.has(p) ? got.get(p).d : 1); if (!got.has(p)) set.toss(p); } if (!cooks.length) break;
        const total = sum(put), top = Math.max(...put.values()), hottest = cooks.filter((p) => top > 0 && put.get(p) === top); await ctx.wait(700);
        // 3. who do you suspect?
        const blames = stage === 3 && cooks.length > 1 ? await this.accuse(ctx, m, set, cooks, hottest, put, said) : new Map();
        // 4. counting, one by one
        const out = await this.count(ctx, m, set, { cooks, put, total, limit, stage, said }), over = total > limit, inn = cooks.filter((p) => !out.has(p)), half = (p) => Math.floor(put.get(p) / 2) * x; m.ui.clear();
        for (const p of cooks) if (put.get(p) > (said.has(p) ? said.get(p) : 9)) lies.set(p, lies.get(p) + 1);
        const give = (p, d, t) => { const v = m.add(p, d); m.ui.state(p, d > 0 ? 'good' : d < 0 ? 'hot' : ''); m.ui.text(p, t || (d > 0 ? `+${d}` : d < 0 ? `${v}` : 'None')); ctx.fx(p, d > 0 ? 'good' : d < 0 ? 'bad' : 'tick'); };
        for (const p of out) give(p, half(p), half(p) ? `Out! +${half(p)}` : 'Out!');
        if (!over) {
          set.yum(inn); ctx.sfx('gong'); ctx.sfx('cheer', { delay: 0.3 }); m.ui.head('Delicious!', total === limit ? 'Exactly on the limit!' : `${limit - total} to spare`);
          for (const p of inn) { const d = put.get(p) * x; give(p, d); ctx.view('look', { good: d > 0 || undefined, text: d ? `+${d}` : 'You played it safe' }, p); } ctx.look('You jumped out', [...out]); await ctx.wait(2100);
        } else {
          const most = Math.max(0, ...inn.map((p) => put.get(p))), hot = inn.filter((p) => most > 0 && put.get(p) === most); set.boom(inn); ctx.sfx('crash'); m.ui.head('RUINED!', 'Who was it?'); await ctx.wait(1500);
          const liar = hot.length === 1 && said.has(hot[0]) && put.get(hot[0]) > said.get(hot[0]); set.blame(hot, inn); if (hot.length) { ctx.sfx('gong'); ctx.sfx('sizzle', { delay: 0.5 }); }
          m.ui.head(!hot.length ? 'Everybody jumped!' : hot.length === cooks.length ? 'You’re all to blame!' : `It was ${names(hot)}!`, !hot.length ? 'Nobody left to blame' : liar ? `Promised ${said.get(hot[0])}, added ${put.get(hot[0])}!` : `Added ${most}. Minus ${3 * x}`);
          for (const p of inn) { const bad = hot.includes(p), d = bad ? -3 * x : put.get(p) ? x : 3 * x; give(p, d); ctx.view('look', { good: !bad, text: bad ? 'Hot bottom! Points lost' : put.get(p) ? `+${d} for the shock` : `Innocent! +${d}` }, p); } ctx.look('You jumped out just in time', [...out]); await ctx.wait(2700);
        }
        if (blames.size) await this.verdict(ctx, m, set, blames, hottest, cooks, put);
      }
      set.rest(); m.ui.clear(); await m.finish('Pots down!', '');
    } finally { set.done(); }
  },
  /** bars are your rivals, in seat order; the buzzer trusts everybody. The pot sniffs at two of them first */
  async accuse(ctx, m, set, cooks, hottest, put, said) {
    m.ui.clear(); let two = null; if (cooks.length > 2 && hottest.length) { const a = pick(hottest); two = shuffle([a, pick(cooks.filter((p) => p !== a))]); }
    m.ui.head(two ? `Sniff… ${two[0].name} or ${two[1].name}?` : 'Who is the hottest cook?', two ? 'One of them is a hottest cook' : 'Accuse them, or trust them'); set.sniff(two); ctx.sfx('sizzle', { vol: 0.5 }); await ctx.wait(two ? 1700 : 700);
    const rivals = (p) => cooks.filter((q) => q !== p), did = new Map();
    const got = await ctx.ask({ w: 'pad', to: cooks.filter((p) => m.here(p)), ms: ACCUSE, p: (p) => ({ dome: { label: 'I trust you' }, note: 'Who added the most?', bars: [0, 1, 2, 3].map((i) => (rivals(p)[i] ? { text: rivals(p)[i].name } : null)) }), ok: (p, d) => d === 'dome' || !!rivals(p)[d],
      onAnswer: (p, a) => { m.ui.state(p, 'on'); m.ui.text(p, a.d === 'dome' ? 'Trusts you' : 'I know!'); if (a.d !== 'dome') set.point(p); ctx.sfx('lock', { player: p.look }); },
      bot: (p) => { const rs = rivals(p), s = p.skill; let d = Math.floor(Math.random() * rs.length); if (Math.random() < s && two) { const sus = two.filter((q) => q !== p), q = sus.length === 1 ? (put.get(p) >= 2 ? null : sus[0]) : sus.sort((a, b) => (said.get(b) || 0) - (said.get(a) || 0))[0]; if (!q) return { after: rnd(1500, 3800), d: 'dome' }; d = rs.indexOf(q); } else if (Math.random() < 0.3) d = 'dome'; return { after: rnd(1000, 3800), d }; } });
    for (const [p, a] of got) if (a.d !== 'dome') did.set(p, rivals(p)[a.d]); set.sniff(null); m.ui.clear(); return did;
  },
  /** the count. From stage 2 the buzzer jumps out; returns who did */
  async count(ctx, m, set, { cooks, put, total, limit, stage, said }) {
    const out = new Set(), jump = stage > 1; let open = true, seen = 0; for (const p of cooks) m.ui.text(p, ''); ctx.look('Here comes the count…'); m.ui.head(jump ? 'Jump out in time!' : 'Tasting time…', jump ? 'The buzzer keeps half your points' : ''); set.taste(jump);
    const h = !jump ? null : ctx.open({ w: 'pad', to: cooks, p: { multi: true, dome: { label: 'Jump out!' }, bars: DARK, note: 'Stay in, or jump?' },
      input: (p, k, d) => { if (!open || k !== 'press' || d !== 'dome' || out.has(p)) return; out.add(p); set.jump(p); m.ui.state(p, 'out'); m.ui.text(p, 'Jumped!'); ctx.sfx('slide', { player: p.look, vol: 0.6 }); ctx.fx(p, 'tick'); h.set(p, { dome: false, bars: DARK, note: 'You’re out. Half is yours' }); },
      bot: async (p, emit, wait) => { const s = p.skill, mine = put.get(p), fear = limit + (Math.random() < s ? 0 : pick([-2, -1, 1])), guess = m.ps.reduce((a, q) => a + (q === p ? mine : (said.get(q) || 0) + 0.45), 0); for (;;) { await wait(120); if (seen < fear) continue; await wait(rnd(200, 750)); if (Math.random() < 0.25 + 0.75 * s ? guess > limit - 0.2 && mine > 1 : Math.random() < 0.5) emit('press', 'dome'); return; } } });
    try {
      await ctx.wait(jump ? 1500 : 1000);
      for (let i = 1; i <= total && i <= limit + 1; i++) { if (i === limit + 1) open = false; seen = i; set.chilli(i, limit); ctx.sfx('pop', { pitch: 0.8 + Math.min(1, i / limit) * 0.7 }); if (i === limit && total >= limit) m.ui.head('One more and it blows!', ''); await ctx.wait(i > limit ? 250 : i === limit ? 1500 : i === limit - 1 ? 750 : 430); }
      if (total < limit) await ctx.wait(1100); // the same silence, whether or not more is coming
    } finally { open = false; if (h) h.close(); }
    return out;
  },
  async verdict(ctx, m, set, blames, hottest, cooks, put) {
    const take = cooks.length > 2 ? 2 : 1, right = [], wrong = []; m.ui.clear(); for (const [p, q] of blames) (hottest.includes(q) ? right : wrong).push([p, q]);
    set.verdict(right, wrong); ctx.sfx(right.length ? 'reveal' : 'honk'); for (const p of cooks) m.ui.text(p, put.get(p) ? `Added ${put.get(p)}` : 'Added none');
    const say = (l) => names([...new Set(l.map((z) => z[0]))]), tale = [right.length ? `${say(right)} knew it!` : '', wrong.length ? `${say(wrong)} got it wrong` : ''].filter(Boolean); m.ui.head(tale[0], tale[1] || (right.length ? `Takes ${take} from ${right[0][1].name}` : 'Minus 1, with apologies'));
    for (const [p, q] of right) { const got = -m.add(q, -take); m.add(p, Math.max(1, got)); m.ui.state(p, 'good'); m.ui.state(q, 'hot'); ctx.fx(p, 'good'); ctx.fx(q, 'bad'); ctx.view('look', { good: true, text: `You caught ${q.name}!` }, p); }
    for (const [p, q] of wrong) { m.add(p, -1); m.add(q, 1); m.ui.state(p, 'hot'); ctx.fx(p, 'bad'); ctx.view('look', { good: false, text: `Sorry, ${q.name}!` }, p); } await ctx.wait(2300);
  },
};
