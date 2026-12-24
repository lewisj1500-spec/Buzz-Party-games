// How a show starts: the house goes up, the show's name, and then Vic, who is slightly behind his own programme (clean) or would rather be anywhere else (dirty).
//   await opening(tv, c, () => players, host)
// The words are chosen by the host system (content/openings.js): any number of beats, each with a `stage` name. This file has a picture for every name and takes all its times from the words: from the recording, or from how long the words take to read (moments()). Any phone ends it at once (ctx.anyskip).
// A room that has seen an opening in the last three hours gets the short one: no titles, the first beat and the last.
//
// Clean and dirty are opposites. Clean (tv/opening-clean.js): he runs in and out of the picture, never stands still, a cut on every sentence, two cameras that try to keep up. Dirty (below): one camera, a beat too long, and nothing moves unless it has to.
// What happens in each, and how long before he speaks (seconds; clean: on the beats of the title music, 112 to the minute):
//   clean  burst 1.6        light and camera wait for him on the left, he comes running from the right; then he runs at us and stops much too near. Card: SLOWER
//          wrongcamera 1.1  he runs up to a lamp and welcomes it; "that one's not on"; the camera jumps at him; he runs to the right one. Card: THAT IS A LAMP
//          curtain 1.1      the wall opens too early: his back, doing his tie; "We're on!", and he has the whole stage to run. Card: NOT YET
//          stillme 0.8      four words, four places, and the camera always at the one before. Card: OTHER SIDE
//          flicker 0.1      camera up to the lamps, one of them is on fire, camera down again: he is somewhere else, and it's fine
//          cards 0.1        his cards slip, the camera goes down after them and comes back up late
//          hello 0.1        his own name on the big screen; every half sentence from somewhere else
//          jacket 0.1       from the shoes up, for the whole jacket
//          how 0.1          what is on tonight, on the big screen; he runs from one end of it to the other; a monkey comes up right in front of the lens
//          monkeynoise 0.4  chatter behind him; whenever he looks, nobody is there
//          hush 0.7         the applause stops when he says so, and he minds
//          launch 0.1       phones up, drinks down, nearer and nearer, and on "Kerfuffle" everybody, the lights, the name (blast)
//   dirty  notready 3.2     the grandest titles in the world, and then a man who has not noticed. The band stops, one person claps too long, nobody moves. A still camera
//          chatting 1.2     he is talking to somebody out of the picture; the card WE ARE LIVE
//          faraway 0.5      on "you lot" a cut to everybody, who look back; and back to him
//          cardboard 0.4    the same with the audience
//          glass 0.5        the glass goes behind his back when he sees us
//          cards, autocue 0.6  he reads; the words he should say stand on the big screen, with the stage directions
//          curtain 0.6      the camera goes over to the curtain and stays there too long
//          remember 0.4     a pause for them to remember him; they don't
//          smile 0.4        he has been told to smile
//          voucher 0.6      nothing at all, very slowly closer
//          how 0.5          the same pictures as in the clean one, and he doesn't look at them
//          launch 0.5       nothing; "Woo."; nothing; and then the whole of it goes off around him (blast)
//   both   row              everybody by name, one after the other, while he talks: a second each at least, the same picture for all
import * as T from '../scene/vendor/three.js';
import { el, token, squeeze } from './kit.js';
import { SHOW } from '../shared/brand.js';
import { store } from '../shared/util.js';
import { evening } from '../host/evening.js';
import { drift, directed, poster, meet, alone, fresh } from '../scene/travel.js';
import { glide } from '../scene/world.js';
import { operator, PLACE, MIDDLE } from '../scene/operator.js';
import { CLEAN, laugh, topics, somebody } from './opening-clean.js';
import { bigScreen } from '../scene/bigscreen.js';
import { sfx, music, word, card, act, line3, crew } from './show.js';

const BEAT = 60000 / 112 /* the title music (audio 'titles'), its big entry is on beat 4 */, NAME = 3.8, HOST = { clean: 7, dirty: 9 }, LATELY = 3 * 3600e3, HELLO = ['wave', 'cheer', 'wave', 'cheer', 'wave'];
/** The one card of an opening: when he has said his piece (or after sentence n, from 0), he sees something back there, the camera swings round to Sandra with a card, and back to what he makes of it. Not every opening has one */
const CARD = { burst: ['SLOWER', 'sandra'], chatting: ['WE ARE LIVE', 'sandra', 0], smile: ['SMILE', 'sandra'], welcome: ['SMILE', 'sandra'], notready: ['SMILE', 'sandra'], autocue: ['JUST READ IT', 'sandra'] };

/** When each sentence of a line starts, in ms from the first word. voice: the recording (host/voice.js), whose pauses decide; without one the letters do */
export function moments(text, ms, voice) {
  const s = (text.match(/[^.!?]+[.!?]+["'”’)]*\s*|[^.!?]+$/g) || [text]).filter((x) => x.trim()), size = s.map((x) => x.trim().length + 7), all = size.reduce((a, b) => a + b, 0); let sum = 0; const at = size.map((n) => { const t = sum / all * ms; sum += n; return t; }), lips = voice && voice.lips && voice.lips.open;
  if (lips && lips.length) { const step = 1000 / (voice.lips.rate || 100), gaps = []; let from = -1; for (let i = 0; i <= lips.length; i++) { const quiet = i < lips.length && lips[i] < 0.07; if (quiet && from < 0) from = i; if (!quiet && from >= 0) { if ((i - from) * step >= 170 && from > 2) gaps.push([i * step, (i - from) * step]); from = -1; } } let last = 0; for (let k = 1; k < at.length; k++) { let best = null, cost = 1100; for (const [t, long] of gaps) { const q = Math.abs(t - at[k]) - Math.min(500, long) * 0.5; if (t > last + 120 && q < cost) { cost = q; best = t; } } if (best !== null) at[k] = best; else at[k] = Math.max(at[k], last + 200); last = at[k]; } }
  at[0] = 0; return Object.assign(at, { text: s.map((x) => x.trim()), end: ms, of: (re) => { const i = s.findIndex((x) => re.test(x)); return i < 0 ? null : at[i]; } });
}
const recently = () => { const was = store.get('opened', 0), now = Date.now(); store.set('opened', now); return now - was < LATELY && now >= was; };
/** the show's name, or whatever else belongs in gold, on the big screen, until the next picture that has something else to say there */
const gold = (w, c, name = SHOW.name, under) => { const s = bigScreen(w); if (!s) return null; s.title(name, under); s.full(); if (!s._live) { s._live = true; const off = c.raf((dt) => { s.update(dt); if (!s.root.visible) { off(); s._live = false; } }); c.signal.addEventListener('abort', () => { s._live = false; }); } return s; };
/** names at one height for everybody, whatever their length: the longest in its narrowest cut decides it, the others may be as wide as they like. → a style for each */
function nameSize(ps) { const W = 690, most = 190, cut = 0.8, px = Math.floor(ps.reduce((m, p) => Math.min(m, most * squeeze(p.name, W, most) / cut), most)); return (p) => { const k = squeeze(p.name, W, px); return { fontSize: px + 'px', fontStretch: Math.max(76, k < 1 ? Math.round(100 - (1 - k) * 120) : Math.min(118, Math.round(100 + 18 * Math.min(1, (W / px - p.name.length * 0.62) / 1.2)))) + '%' }; }; }

export async function opening(tv, c, players, host) {
  const w = tv.world, short = recently(), version = evening.dirty ? 'dirty' : 'clean'; tv.seen('opening'); tv.where('open'); tv.pods.hidden = true; tv.clearMarks(); if (c.audio.preload) c.audio.preload(['titles', 'quiet', 'roundintro']); if (host.prepare) host.prepare({ short }); await w.busy; c.check();
  const ps = players().filter((p) => !p.gone), t0 = c.t(), till = (beat) => c.wait(Math.max(0, t0 + beat * BEAT - c.t())), big = w.on && w.name === 'studio' ? bigScreen(w) : null, live = big && directed(w) && w.set.host;
  if (c.audio.place) c.audio.place('studio'); c.anyskip = true; /* whoever has had enough */ c.view('look', { text: 'Welcome to the show', skip: 'all' });
  if (!live) { await flat(tv, c, ps, host, short, till); return; }
  const x = stageHand(tv, c, ps, version, short), play = version === 'dirty' ? DIRTY : CLEAN; let done = Promise.resolve();
  try { if (x.dirty) drink(x).catch(quietly);
    x.beat7 = t0 + HOST.clean * BEAT; if (!short) await titles(x, till); else { x.beat7 = c.t(); music(c, ['sting', 'titles'], { then: 'quiet' }); }
    const beats = host.prepare({ short }); await host.monologue(c, { short,
      each: (b, p, n, ms) => { if (x.on.each) x.on.each(x, p, n, ms); },
      before: async (b, i, beats) => { await done; if (x.back) { x.back(); x.back = null; } c.check(); const p = play[b.stage] || CLEAN[b.stage] || DIRTY[b.stage] || play.any; x.from0 = c.t(); x.first = !i; x.last = i === beats.length - 1; x.on = p; x.until = 0; x.beat = b; if (p.cards && x.sips > c.t()) { await c.wait(x.sips - c.t()); c.check(); } /* first he puts the glass down: nothing turns into cards at his mouth */ if (x.dirty) { if (p.before !== DIRTY.notready.before || short) x.H.root.visible = true; x.hand(!p.cards); /* his cards and his glass want the same hand: one goes and the other comes on the cut */ } if (p.before) await p.before(x, b, i); },
      began: (b, i, ms, voice) => { const m = moments(b.line.text || String(b.line), ms, voice), p = x.on, from = c.t(); x.when = (t, f) => c.wait(Math.max(0, from + t - c.t())).then(f).catch(quietly); if (p.words) p.words(x, m, voice); const s = !x.signed && !(b.stage === 'notready' && beats.some((q) => q.stage === 'welcome')) && (b.card ? [b.card, 'sandra'] : CARD[b.stage]); if (s && host.crew) { x.signed = true; told(x, host, s, m, ms); }
        if (x.last) blast(x, m); done = c.wait(ms).then(() => c.wait(Math.max(0, from + x.until - c.t()))).then(() => x.row /* a slow TV: the last name goes before he comes back */).then(() => p.after && p.after(x)); done.catch(() => {}); x.from = from; } });
    await done; if (x.fired) await c.wait(Math.max(0, x.fired - c.t()));
  } finally { x.tidy(); }
}
/** the card s = [words, who, after which sentence] of this beat */
function told(x, host, [sign, by, n], m, ms) {
  const { c, set } = x, crew = host.crew, id = 'open:' + sign, here = () => crew.large(true); /* are they in the building yet? */
  if (n !== undefined && n + 2 < m.length) { /* in the middle of what he is saying: her card is what makes him say the next word */
    const on = Math.max(200, m[n + 1] - 1500), back = m[n + 2] - 60; if (back - on < 1700) return; let up = false; /* only with time to spare does the camera turn round to her: otherwise it cuts */ const cut = back - on < 3700;
    x.when(on, () => { up = here() && set.crew({ on: true, sign, by, own: true, cut, place: 'open', ms: back - on, next: back - on + 350, first: true, last: false, exchange: id }) === true; }); const off = () => { if (up) { up = false; set.crew({ on: false, own: true, place: 'open' }); } }; x.when(back + 500, off); x.bin(off); return; }
  const at = Math.max(0, ms - 250), X = { id, beats: [{ sign, by }] }, secs = crew.secs(X, true); if (n !== undefined) return;
  x.when(at, () => { if (!here()) return; const smile = sign === 'SMILE'; x.hold(at + secs + (smile ? 1500 : 200)); if (!x.dirty) set.pin({ at: PLACE, step: true }); if (smile) x.when(at + secs - 450, () => x.react('trysmile')); return crew.play(X, c, { own: true, place: 'open' }); });
}
const quietly = (e) => { if (e && e.name !== 'AbortError' && !/abort/i.test(e.message || '')) console.error('opening', e); };

// ---------- the hands behind the scenes ----------
function stageHand(tv, c, ps, version, short) {
  const w = tv.world, set = w.set, H = set.host, big = bigScreen(w), cam = operator(w), mid = operator(w, MIDDLE), junk = [], head = new T.Vector3(), J = () => H.body.joints, knows = (n) => !!((H.body.clips && H.body.clips[n]) || (H.body.moves && H.body.moves[n]));
  const x = { tv, c, w, set, ps, H, big, cam, mid, short, dirty: version === 'dirty', until: 0, when: null, signed: false, fired: 0, from0: 0, beat7: 0, there: 0,
    /** in the first beat: until beat n of the title music (7: the titles are over). Without titles as if they had just ended */ till: (n) => c.wait(Math.max(0, x.beat7 + (n - 7) * BEAT - c.t())),
    /** he stands at [x, z] now and faces that camera. Only on a cut, or while he is out of the picture */ stand(p, eye = mid) { set.pin({ at: p, to: eye.place }); H.root.visible = true; },
    /** he runs from one place to another and faces that camera when he gets there. Begin with a cut. → how many ms it takes him */
    dash(from, to, eye = mid, o = {}) { const v = o.to || eye.place, yaw = Math.atan2(v[0] - to[0], v[2] - to[1]), dx = from[0] - to[0], dz = from[1] - to[1], q = [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)]; H.root.visible = true; set.pin({ at: to, to: v, step: o.step }); x.react(['dash', 'burst'], { from: q }); return (Math.max(0.05, Math.hypot(...q) / 2.3 - 0.4) + 0.8) * 1000; /* cast/jog.js T */ },
    /** how he talks in the clean version: large gestures on the words (cast/hype.js), from .. to in ms after the first word, hits: [[ms, pose]] */
    hype(from, to, hits, now) { const go = () => x.react('hype', { secs: Math.max(0.6, (to - from) / 1000), hits: hits.map(([t, n]) => [Math.max(0, t - from) / 1000, n]) }); if (now || from <= 0 || !x.when) go(); else x.when(from, go); }, everybody(ms, wait) { x.row = everybody(x, ms, wait).catch(quietly); },
    /** the next beat waits until so many ms after this one's first word */ hold(ms) { x.until = Math.max(x.until, ms); },
    /** until so many ms after the beat before this one ended: a slow picture in between doesn't add up */ to: (ms) => c.wait(Math.max(0, x.from0 + ms - c.t())),
    /** the first of these moves he knows (cast/plays.js). A move may be missing: then he goes on as he is */ react(names, o) { const n = [].concat(names).find(knows); let r = null; if (n) try { r = H.react(n, o); } catch (e) { console.error('move', n, e); } return r && r.then ? r : Promise.resolve(); }, knows,
    head: () => J().head.getWorldPosition(head), chest: () => J().chest.getWorldPosition(head),
    /** his picture: k = how much closer than the usual one; beside him the big screen */ near: (k = 1) => (k === 1 ? cam.home() : cam.on([PLACE[0], 1.98, PLACE[1]], 0.245 + 0.13 * (1 - k), 0.36 + 0.03 * (1 - k), 32 * k)),
    /** his glass is in it, or it is free */ hand(on) { if (x.glass) H.body.glass(on ? x.glass : null, 'L', { r: 0.05, h: 0.122, at: 0.036 }); },
    title: (name, under) => gold(w, c, name, under), prop(o) { set.root.add(o.root); const off = c.raf((dt) => o.update(dt)); junk.push(() => { off(); set.root.remove(o.root); o.dispose(); }); return o; }, bin(f) { junk.push(f); }, crowd: true,
    /** so many ms from now, words or not */ when0: (ms, f) => c.wait(ms).then(f).catch(quietly), /** all lamps on, everybody where they belong, no words on the walls */ tidy() { for (const f of junk.splice(0)) try { f(); } catch (e) { console.error(e); } if (set.pin) set.pin(null); H.root.visible = true; for (const a of w.actors.values()) a.root.visible = true; if (set.gate) set.gate(0); set.cue('lights'); big.part(0); tv.stage.replaceChildren(); w.line(); } };
  c.signal.addEventListener('abort', () => c.audio.duck && c.audio.duck(false)); return x;
}
const PIC = (x) => x.cam.shot(x.near());

// ---------- the titles ----------
/** a dark house, the camera comes down from the lamps while they go up; with the big entry of the band the name stands over everybody's heads */
async function titles(x, till) {
  const { tv, c, w, ps } = x, host = HOST[x.dirty ? 'dirty' : 'clean']; music(c, ['titles', 'sting'], { then: 'quiet' }); tv.stage.replaceChildren(); x.big.blank(); w.cue('blackout', { now: true }); w.shot(poster(1), 0); x.H.root.visible = false; /* he is not where he should be */
  if (x.dirty) { /* one long look, as if it were worth it */ const from = poster(1), to = poster(), near = { ...to, pos: [to.pos[0], to.pos[1], to.pos[2] - 0.5] }, over = host * BEAT + 200; w.fly(line3(from, near), over, (k) => glide(k, 0.12, 0.82)); /* one crane down, slower and slower: when the name comes there is hardly any of it left */ }
  else { /* a cut on every beat until the big one */ const p = poster(), go = (n, a, b, long) => till(n).then(() => drift(w, a, b, long * BEAT + 200)).catch(quietly); w.shot(poster(1), 0); w.fly(line3(poster(1), poster(0.55)), 2 * BEAT + 100, (k) => k); go(2, { pos: [-4.9, 1.05, 2.3], look: [-0.6, 1.75, -0.4], fov: 31 }, { pos: [-4.4, 1.1, 2.5], look: [-0.2, 1.75, -0.4], fov: 31 }, 1); go(3, { pos: [4.9, 1.05, 2.3], look: [0.6, 1.75, -0.4], fov: 31 }, { pos: [4.4, 1.1, 2.5], look: [0.2, 1.75, -0.4], fov: 31 }, 1); go(4, { ...p, pos: [0, p.pos[1], p.pos[2] + 0.5] }, { ...p, pos: [0, p.pos[1], p.pos[2] - 0.5] }, 3); }
  await till(1.2); w.cue('lights', { ms: 1500 }); c.sfx('applause', { dur: 4, vol: 0.8 }); w.cue('applause'); await till(NAME); x.title(); await till(4); w.cue('cheer'); for (const p of ps) act(tv, p, 'cheer', 'happy'); await till(host); for (const p of ps) act(tv, p, 'idle', 'happy');
}
/** without a picture of the studio: the name as a board, everybody's plate while he talks about them, his words underneath */
async function flat(tv, c, ps, host, short, till) {
  const w = tv.world, name = () => { c.screen(el('div.titles', el('div.marquee', word(), el('p', SHOW.presents || `with ${SHOW.host}`)))); tv.where('open'); }; music(c, ['titles', 'sting'], { then: 'quiet' }); name(); c.sfx('applause', { dur: 4 }); if (!short) await till(6);
  let done = Promise.resolve(), on = false; await host.monologue(c, { short, before: async (b) => { await done; if (on) { on = false; name(); if (w.on) w.shot('wide', 0); } }, each: (b, p, n, ms) => { on = true; c.screen(el('div.fill', card(p, 'Playing tonight'))); tv.where('open'); if (w.on) tv.close(p, 0); act(tv, p, 'wave', 'happy'); c.fx(p, 'turn'); }, began: (b, i, ms) => { if (b.stage !== 'row') return; const each = Math.max(1200, ms / Math.max(1, ps.length)); done = (async () => { for (const p of ps) { if (p.gone) continue; c.screen(el('div.fill', card(p, 'Playing tonight'))); tv.where('open'); if (w.on) tv.close(p, 0); act(tv, p, 'wave', 'happy'); c.fx(p, 'turn'); await c.wait(each); } name(); if (w.on) w.shot('wide', 0); })(); done.catch(() => {}); } });
  await done; c.sfx('cheer'); await c.wait(900); tv.stage.replaceChildren();
}

// ---------- everybody by name ----------
/** one of them, close, with their name. move: [what they do, their face] */
function hello(x, p, ms, size, [clip, mood]) { const { tv, c, w } = x; meet(w, p, ms + 300); w.cue('spot', { player: p, ms: 9000, dim: 0.75 }); c.screen(el('div.fill.hello', { style: { '--c': p.color } }, token(p), el('b', { style: size(p) }, p.name))); tv.where('open'); const a = w.actor(p); if (a) a.play(clip, { restart: true, fade: 0, skip: 0.12 }).face(mood); c.fx(p, 'turn'); c.sfx('join', { player: p.look, vol: 0.5 }); }
/** what they make of "hello", "sit up", "stop that", "what's funny?" and "is that a drink? Good." */ const ROLL = [['wave', 'happy'], ['idle', 'shock'], ['think', 'shock'], ['cheer', 'happy'], ['wave', 'happy']];
/** everything as it was, after them */ const goodbye = (x) => () => { alone(x.w); x.w.cue('lights'); x.tv.stage.replaceChildren(); x.H.root.visible = true; for (const p of x.ps) act(x.tv, p, 'idle', 'happy'); };
/** while he says how many they are: a turn of the camera off him, then one after the other, the same picture and the same time for all */
async function everybody(x, ms, wait) {
  const { c, w, ps, big } = x, each = Math.max(1200, (ms - wait) / Math.max(1, ps.length)), size = nameSize(ps); x.hold(wait + each * ps.length + 60);
  let back = goodbye(x);
  try { await c.wait(wait); big.blank(); w.set.pin(null);
    const row = ps.slice(), there = (p) => { const a = w.actor(p); return !!a && !a.body.ghost; }; /* nobody is introduced to an empty desk: whoever isn't there yet comes last, or not at all */
    for (let i = 0; i < row.length; i++) { const p = row[i]; if (p.gone) continue; if (!there(p)) { if (i < ps.length) row.push(p); continue; } hello(x, p, each, size, [HELLO[i % HELLO.length], 'happy']); await c.wait(each); }
    x.back = back; back = null; /* the last of them stays until the next picture: put back now, their neighbours would flash up beside them */
  } finally { if (back) back(); }
}
/** On the last word of the last beat: everybody, the lamps, the name, the band. In the dirty version only after a silence that is too long */
function blast(x, m) {
  const { tv, c, w, ps } = x, i = m.text.reduce((k, s, n) => (/Kerfuffle/i.test(s) ? n : k), m.length - 1), end = i + 1 < m.length ? m[i + 1] : m.end, at = x.dirty ? m.end + 650 : Math.max(m[i] + 200, end - (x.short ? 700 : 820)), go = () => {
    x.H.root.visible = true; if (w.set.pin) w.set.pin(null); w.set.gate(0); x.big.part(0); x.title(); w.cue('lights'); const a = poster(), b = { ...a, pos: [a.pos[0], a.pos[1] - 0.15, a.pos[2] - 1.1] }; tv.stage.replaceChildren(); drift(w, { ...a, pos: [0, a.pos[1], a.pos[2] + 0.5] }, b, 3000); w.bump(0.05);
    w.cue('cheer'); c.sfx('cheer', { vol: 0.8 }); c.sfx('applausebig', { vol: 0.9 }); sfx(c, ['rollhit', 'cymbal']); music(c, ['sting'], { then: 'quiet' }); for (const p of ps) { act(tv, p, 'cheer', 'happy'); c.fx(p, 'good'); } if (x.dirty) x.react(['sip', 'slump']); };
  x.hold(at + (x.dirty ? 2300 : 2000)); if (!x.dirty) x.when(Math.max(0, at - 900), () => { c.sfx('drumroll', { dur: 0.9, vol: 0.6 }); }); x.when(at, go);
}

// ---------- the pictures: before(x) is over when he may speak, words(x, m) knows when each sentence comes ----------
/** what is on tonight, behind him; he doesn't look */
const how = { before: async (x) => { somebody(x); x.big.blank(); await still(x, 1, 500); }, words(x, m) { topics(x, m); laugh(x, m.end + 100); } };

/** he is unhappy in a picture that does not move */
const still = (x, k = 1, ms = 600) => { if (x.set.pin) x.set.pin({ at: PLACE, step: true }); if (k < 0.95) x.big.blank(); /* no half names beside his head */ frame(x, k); return x.c.wait(ms); };
/** his picture, k = how large, after whatever stands there now. A cut has to be a step: at least half as large again, or half as small. A picture that would be nearly the one before it is no cut: the camera only moves over to it */
const frame = (x, k) => { const v = x.near(k), f = v.fov / x.w.cam.fov; if (x.cam.there() && x.H.root.visible && f > 0.69 && f < 1.45) x.cam.turn(v, 900, 'soft'); else x.cam.cut(v); };
/** a cut away to something, and back to him */
const away = (x, view, from, to) => { x.when(from, () => { x.big.blank(); view(); }); x.when(to, () => { x.big.blank(); x.cam.cut(x.near()); }); };
/** the words he should be saying, on the big screen where everybody can read them */
function prompt(x, text, struck) {
  const s = x.big; s.show({ high: true }); const g = s.c.getContext('2d'), W = s.c.width, H = s.c.height, rows = []; g.fillStyle = '#04070d'; g.fillRect(0, 0, W, H); g.font = '700 92px Archivo'; if ('fontStretch' in g) g.fontStretch = 'normal'; let l = ''; for (const q of text.toUpperCase().split(' ')) { if (l && g.measureText(l + ' ' + q).width > W * 0.8) { rows.push(l); l = q; } else l = l ? l + ' ' + q : q; } rows.push(l); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const Y = H * (rows.length > 3 ? 0.36 : 0.45); /* low enough for his close-up, which cuts the top of the screen off */ rows.slice(0, 6).forEach((r, i) => { const stage = /^\(|\)$/.test(r); g.fillStyle = stage ? '#e0b060' : '#f4f6fa'; g.fillText(r, W * 0.12, Y + i * 112); }); g.fillStyle = '#e0483c'; g.beginPath(); g.moveTo(W * 0.045, Y - 74); g.lineTo(W * 0.085, Y - 36); g.lineTo(W * 0.045, Y + 2); g.fill(); if (struck) { g.strokeStyle = '#e0483c'; g.lineWidth = 12; g.lineCap = 'round'; rows.slice(0, 6).forEach((r, i) => { if (/^\(|\)$/.test(r)) return; const y = Y + i * 112 - 32; g.beginPath(); g.moveTo(W * 0.11, y + 7); g.lineTo(W * 0.13 + g.measureText(r).width, y - 7); g.stroke(); }); } s.tx.needsUpdate = true; s.full();
}
/** something happens as a sentence begins: does([[/words in it/ or its number, ms later, what]]). In the long beats at least every three or four seconds, however small */
const does = (x, m, l) => { for (const [k, late, f] of l) { const t = typeof k === 'number' ? m[k] : m.of(k); if (t !== undefined && t !== null) x.when(t + late, f); } };
/** a little nearer, so slowly that you notice too late */ const nearer = (x, k, ms = 2600, keep) => { if (!keep) x.big.blank(); return x.cam.turn(x.near(k), ms, 'soft'); };
/** somebody of the crew in this picture: nobody else moves them (scene/chaos/crew.js does so only while they hold a card). → the actor, or null as long as the two are not there */
export function helper(set, c, name) { const a = set[name]; if (!a) return null; if (!a._live) { a._live = true; const off = c.raf((dt, t) => { if (a.root.visible) a.update(dt, t / 1000); }), end = () => { if (!a._live) return; off(); a._live = false; a.root.visible = a.body.sign.out = false; a.root.rotation.set(0, 0, 0); }; c.signal.addEventListener('abort', end); a._home = end; } return a; }
/** what he has in his hand all evening, as far as this part of it goes */
async function drink(x) { const { H, w } = x; if (!H.body.glass || H.body.glass(null, 'L') === undefined) return; const [K, D] = await Promise.all([import('../scene/chaos/kit.js'), import('../scene/chaos/vessels.js')]); x.c.check(); const b = new K.Bench(); D.tumbler(b); const g = b.build(); g.scale.setScalar(1.28); await w.ahead.warm(g, 'studio'); x.c.check(); x.glass = g; x.hand(!(x.on && x.on.cards)); x.bin(() => H.body.glass(null, 'L')); }
/** Late, and not by himself: an empty mark in the light, and then Sandra pushes him on from behind like a wardrobe while he finishes his drink. She lets go, smiles because we can see her, and is gone. He hasn't noticed any of it */
async function pushed(x) {
  const { c, set, H, cam } = x, S = helper(set, c, 'sandra'), P = cam.place, fx = PLACE[0] - P[0], fz = PLACE[1] - P[2], n = Math.hypot(fx, fz), R = [-fz / n, fx / n], FAR = 2.3, MS = 2000, spot = (q) => [PLACE[0] + R[0] * q, PLACE[1] + R[1] * q], ry = Math.atan2(R[0], R[1]);
  cam.cut(cam.on([PLACE[0], 1.92, PLACE[1]], 0.33, 0.36, 40)); if (!S) { H.root.visible = true; set.pin({ at: PLACE, step: true }); x.react('unaware', { stay: 3 }); await c.wait(3600); return; }
  H.root.visible = false; await c.wait(1200); H.root.visible = true; H.play('walk', { fade: 0 }); x.react('sip', { lens: true }); S.body.sign.out = true; /* without her clipboard */ S.root.visible = true; S.play('push', { y: 1.2, z: 0.42, fade: 0, restart: true }); c.sfx('step', { vol: 0.4 });
  const t0 = c.t(); let k = 0; const place = () => { k = Math.min(1, (c.t() - t0) / MS); const q = -FAR * (1 - k) * (1 - 0.12 * k), a = spot(q), b = spot(q - 0.6), y = H.root.position.y; set.pin({ at: a, to: [a[0] + R[0] * 3, 1.5, a[1] + R[1] * 3], step: true, turn: k > 0.05 }); H.root.rotation.x = -0.13 + 0.025 * Math.sin((c.t() - t0) / 105); S.root.position.set(b[0], y, b[1]); S.root.rotation.y = ry; };
  place(); const off = c.raf(place); H.root.rotation.order = 'YXZ'; x.bin(() => { H.root.rotation.x = 0; H.root.rotation.order = 'XYZ'; }); while (k < 1) await c.wait(30); off();
  // ---- there: he tips forward a little and stands
  const s0 = c.t(), sway = c.raf(() => { const t = (c.t() - s0) / 1000; H.root.rotation.x = t > 1 ? 0 : -0.13 * Math.exp(-7 * t) * Math.cos(9 * t); }); set.pin({ at: PLACE, step: true, turn: true }); H.play('idle'); x.react('unaware', { stay: 2.6 }); S.play('idle'); S.go(S.root.position.clone(), 480, { ry: ry - 0.55 }); await c.wait(420); S.react('tightsmile'); await c.wait(920); S.go(S.root.position.clone(), 560, { ry: ry - Math.PI }); /* round on her feet, and then off */ await c.wait(480); sway(); H.root.rotation.x = 0;
  S.play('walk'); const z = spot(-FAR - 1); S.go(new T.Vector3(z[0], S.root.position.y, z[1]), 1700, { ry: ry - Math.PI, ease: 'walk' }).then(() => S._home && S._home(), () => {}); await c.wait(600);
}
const DIRTY = {
  any: { before: (x) => still(x, 1, 500) },
  notready: { async before(x) { const { c, w } = x; x.title(); x.H.play('idle'); w.cue('lights'); if (x.short) { await still(x, 1, 0); x.react('unaware', { stay: 3.4 }); await c.wait(1300); return; } x.when0(700, () => c.music(null, { rest: 9000 })); x.when0(1500, () => c.sfx('clapper')); await pushed(x); }, words(x, m) { x.when(200, () => music(x.c, ['quiet'])); { const on = m.of(/we.re on\.|^Fine|I have to\./i); x.when(on === null ? 900 : on - 60, () => x.cam.cut(x.near(0.78))); } does(x, m, [[/we.re on\.|^Fine|I have to\./i, -100, () => x.react('slump')], [/^(Good evening|Welcome)/i, -150, () => x.react('trysmile', { stay: 0.8 })], [/Fanfare/i, 0, () => { x.title(SHOW.host); x.cam.turn(x.cam.on([PLACE[0], 1.98, PLACE[1]], 0.21, 0.37, 37), 2400, 'soft'); /* room for his name, and a little less of him */ }]]); const last = m[m.length - 1]; if (m.end - last > 4200) x.when(last + 2300, () => { x.react('sip', { lens: true }); nearer(x, 0.72); }); } },
  chatting: { async before(x) { const { c } = x; x.title(); x.set.pin({ at: PLACE, step: true, to: [PLACE[0] - 3, 1.6, PLACE[1] + 0.4] }); frame(x, 1); x.react('chat', { stay: 5 }); c.music(null, { rest: 9000 }); await c.wait(1200); }, words(x, m) { const t = m.of(/live/i) || m[1] || m.end * 0.6; x.when(t - 200, () => x.set.pin({ at: PLACE, step: true, turn: true })); x.when(t + 400, () => music(x.c, ['quiet'])); laugh(x, m.end + 150); } },
  faraway: { before: (x) => { x.big.blank(); return still(x, 0.8, 500); }, words(x, m) { x.react('slump'); const a = m.of(/you lot|sofa/i), b = m.of(/socks/i); if (a !== null) away(x, () => { const v = crew(x.w); x.w.shot({ pos: v.pos, look: v.look, fov: v.fov }, 0); for (const p of x.ps) act(x.tv, p, 'idle', 'idle'); }, a + 120, b === null ? m.end + 200 : b); } },
  cardboard: { before: (x) => still(x, 0.85, 400), words(x, m) { const a = m.of(/cardboard/i), b = m.of(/checked/i); if (a !== null) away(x, () => x.w.shot(HOUSE, 0), a - 100, b === null ? m.end : b); } },
  glass: { before: (x) => { x.react(['hideglass', 'sip']); return still(x, 1, 500); }, words(x, m) { if (m.end > 5500) does(x, m, [[/hot tubs|yacht/i, 0, () => nearer(x, 0.8, 1900)]]); x.when(m.end - 300, () => { x.react('sip'); x.sips = x.c.t() + 2450; }); x.hold(m.end + 700); } },
  cards: { cards: true, before: (x) => { x.react('readcard', { stay: 2, toss: /wrote|printed/i.test(x.beat.line.text) }); return still(x, 0.9, 600); }, words(x, m) { does(x, m, [[/wrote|printed/i, 100, () => { x.cam.cut(x.near(0.62)); }], [/^Welcome/i, 0, () => x.react('trysmile', { stay: 0.8 })]]); laugh(x, m.end + 200); } },
  autocue: { cards: true, async before(x) { const t = x.beat.line.text, q = /[“"]([^”"]+)[”"]/.exec(t); await still(x, 1, 0); prompt(x, (x.asked = (q ? q[1] : t) + ' (SMILE)')); x.react('readcard', { stay: 2 }); await x.c.wait(600); }, words(x, m) { does(x, m, [[/Cross that out/i, 250, () => { prompt(x, x.asked, true); x.c.sfx('tock', { vol: 0.5 }); }], [/^Good evening/i, -200, () => { x.react('slump'); nearer(x, 0.82, 2600, true); }], [/^Legendary/i, 900, () => { prompt(x, '(PAUSE FOR APPLAUSE)'); x.c.sfx('clapper', { vol: 0.6 }); }], [/^A woman/i, -150, () => { x.react('slump'); nearer(x, 0.78, 3200, true); }], [/not doing/i, -100, () => { x.react('slump'); x.cam.cut(x.near(0.52)); }]]); laugh(x, m.end + 200); } },
  curtain: { before: (x) => { x.big.blank(); return still(x, 1, 600); }, words(x, m) { const t = m.of(/curtain/i) || m[1] || 900; x.when(t - 300, () => x.cam.turn(x.cam.on([-4.6, 3, -8], 0.5, 0.45, 26), 1500, 'soft')); x.when(m.end + 200, () => x.cam.turn(x.near(), 1300, 'soft')); x.hold(m.end + 1500); } },
  remember: { before: (x) => { x.title(SHOW.host, 'From television'); return still(x, 1, 400); }, words(x, m) { const a = m.of(/^No\?/i); if (a !== null) away(x, () => { const v = crew(x.w); x.w.shot({ pos: v.pos, look: v.look, fov: v.fov }, 0); for (const p of x.ps) act(x.tv, p, 'think', 'idle'); }, a - 1100, a - 60); } },
  smile: { before: (x) => still(x, 0.8, 400), words(x, m) { x.when(m.end + 300, () => x.react('trysmile')); } },
  voucher: { before: (x) => { x.big.blank(); if (x.set.pin) x.set.pin({ at: PLACE, step: true }); frame(x, 1); x.when0(80, () => nearer(x, 0.72, 8800)); /* he stays where he is in it: a creep would push him out at the side when he slumps */ return x.c.wait(600); }, words(x, m) { does(x, m, [[/care which/i, 700, () => x.react(['yawn', 'slump'], {})], [/actually/i, -300, () => x.react('sip', { lens: true })], [/voucher/i, 0, () => x.react('slump')]]); laugh(x, m.end); x.hold(m.end + 700); } },
  welcome: { before: (x) => still(x, 1, 350), words(x, m) { x.react('trysmile', { stay: 1.2 }); does(x, m, [[/Fanfare/i, 0, () => { x.title(SHOW.host); x.cam.turn(x.cam.on([PLACE[0], 1.98, PLACE[1]], 0.21, 0.37, 37), 2400, 'soft'); }]]); } },
  /** a word to everybody in turn: whoever he speaks to is the picture */ roll: { before: (x) => { x.big.blank(); x.w.set.pin(null); x.hello = nameSize(x.ps); return x.c.wait(150); }, each(x, p, n, ms) { if (!x.back) x.back = goodbye(x); hello(x, p, ms, x.hello, ROLL[n] || ROLL[0]); } },
  row: { before: (x) => still(x, 1, 350), words(x, m) { x.row = everybody(x, m.end, 900).catch(quietly); } },
  how,
  launch: { before: (x) => { x.title(); return still(x, 1, 500); }, words(x, m) { const t = m.of(/^Woo/i); if (t !== null) x.when(t, () => x.react('woo')); does(x, m, [[/lie down/i, 300, () => x.react(['lean', 'slump'])], [/^There/i, -100, () => x.react('slump')], [/Not you, Gary/i, -900, () => x.c.sfx('clapper', { vol: 0.8 })], [/Not you, Gary/i, 0, () => { x.big.blank(); x.cam.turn(x.near(0.72), 300, 'crash'); }], [/Saturday/i, 0, () => x.react('trysmile', { stay: 0.9 })]]); for (const p of x.ps) x.c.fx(p, 'turn'); } },
};
/** the audience, from the stage */
const HOUSE = { pos: [0.6, 1.7, 2.2], look: [5.2, 2.0, 9.5], fov: 34 };
