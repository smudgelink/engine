// node --test engine/   The same 24 animals and the same pointer path will be used to check the app against the studio.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import { gzipSync } from 'node:zlib';
import './load.mjs';
const { PetFile: P, Pets, Drawn, Looks, Trace, gsap } = globalThis;
const COLORS = Object.keys(Looks.COLORS), MOODS = Object.keys(Looks.MOODS);
const plain = Looks.ANIMALS.map((a, i) => ({ kind: 'pet', v: 1, id: 'plain-----------------'.slice(0, 21) + i, body: { name: a, animal: a } }));
const dressed = Looks.ANIMALS.map((a, i) => ({ kind: 'pet', v: 1, id: 'dressed---------------'.slice(0, 21) + i, body: { name: 'Mop ' + i, animal: a, look: { coat: COLORS[i * 3], marks: COLORS[i + 5], mood: MOODS[i % 6], line_color: COLORS[i], wear: [{ item: Looks.WEAR[i % 7], color: COLORS[i * 2] }] }, tune: { size: 60 + i * 15, outline: i * 14, follow: i * 14, nerve: 100 - i * 14 } } }));
const drawn = Array.from({ length: 8 }, (_, i) => { const s = Drawn.samples[i % 3].map(q => ({ pts: q.pts.map(p => [p[0] + i, p[1] * (1 + i * .03), p[2]]) })); return { kind: 'pet', v: 1, id: 'drawn-----------------'.slice(0, 21) + i, body: { name: 'Own', animal: 'yours', gait: P.MOVES[i % 4], strokes: P.pack(s), look: i % 2 ? { coat: 'mint', wear: [{ item: 'hat' }] } : {} } }; });
export const samples = [...plain, ...dressed, ...drawn];

test('24 sample files: read, write, read again, same animal and fingerprint', () => {
  assert.equal(samples.length, 24);
  for (const s of samples) { const a = P.read(JSON.stringify(s)); assert.ok(a.file, a.error); const b = P.read(P.write(a.file)); assert.deepEqual(b.file, a.file); assert.equal(P.fingerprint(b.file.body), P.fingerprint(a.file.body)); assert.equal(b.file.id, s.id); }
});
test('fingerprint is plain SHA-256 and changes with the body only', () => {
  for (const t of ['', 'abc', 'é你'.repeat(40)]) assert.equal(P.sha256(t), createHash('sha256').update(t).digest('hex'));
  const f = P.read(plain[0]).file, h = P.fingerprint(f.body); f.marks.push({ from: 'x' }); assert.equal(P.fingerprint(f.body), h); f.body.name = 'New'; assert.notEqual(P.fingerprint(f.body), h);
});
test('damaged, oversized, hostile and newer files are refused with a reason', () => {
  const e = x => P.read(x).error; assert.equal(e('{'), 'broken'); assert.equal(e('"' + 'a'.repeat(P.MAX) + '"'), 'size'); assert.equal(e({ kind: 'pet', v: 3, body: {} }), 'newer'); assert.equal(e({ kind: 'pet', v: 1, body: { animal: '__proto__' } }), 'animal');
  for (const strokes of [undefined, [], [[1, 2]], [[1, 2, NaN]], [[1, 2, '3']], [[9e9, 1, 70]], Array(201).fill([1, 1, 70]), [Array(60003).fill(0).map((_, i) => (i === 2 ? 70 : 0))]]) assert.equal(e({ kind: 'pet', v: 1, body: { animal: 'yours', strokes } }), 'strokes');
  const f = P.read({ kind: 'pet', v: 1, url: 'http://x', body: { animal: 'cat', name: '<b>\u202eLong name that never ever ends here', tune: { size: 1e9, follow: 'x' }, look: { coat: 'red"onload' }, js: 1 }, proof: { wallet: '1' } }).file;
  assert.equal(f.url, undefined); assert.equal(f.body.js, undefined); assert.equal([...f.body.name].length, 24); assert.ok(!/[<>\u202e]/.test(f.body.name)); assert.equal(f.body.tune.size, 200); assert.equal(f.body.tune.follow, 35); assert.deepEqual(f.body.look, {}); assert.equal(f.proof, undefined);
});
test('a word from a newer version is kept in the file and left off the animal', () => { const f = P.read({ kind: 'pet', v: 1, body: { animal: 'dog', look: { mood: 'heroic', wear: [{ item: 'monocle' }] } } }).file; assert.equal(f.body.look.mood, 'heroic'); assert.equal(f.body.look.wear[0].item, 'monocle'); assert.equal(P.look(f.body), null); });
test('part colours: layout 2 only when used, old signatures still match, unknown parts kept but not drawn', () => {
  const old = P.read(dressed[1]).file, h = P.fingerprint(old.body); assert.equal(old.v, 1); assert.ok(!('parts' in old.body.look)); assert.equal(P.fingerprint(P.read(P.write(old)).file.body), h);
  const f = P.read({ kind: 'pet', v: 2, body: { animal: 'duck', look: { parts: { wings: 'red', horn: 'blue', tail: 'nocolour', 'Bad Key': 'red', head: 7 } } } }).file; assert.equal(f.v, 2); assert.deepEqual(f.body.look.parts, { horn: 'blue', tail: 'nocolour', wings: 'red' }); assert.deepEqual(P.look(f.body), { animal: 'duck', parts: { wings: 'red' } });
  const g = P.read(P.write(f)).file; assert.equal(P.fingerprint(g.body), P.fingerprint(f.body)); f.body.look.parts.wings = 'green'; assert.notEqual(P.fingerprint(f.body), P.fingerprint(g.body)); delete f.body.look.parts; assert.equal(P.read(f).file.v, 1);
  assert.deepEqual(P.read({ kind: 'pet', v: 1, body: { animal: 'cat', look: { parts: { tail: 'red' } } } }).file.v, 2);
});
test('the prototype layout still opens', () => {
  const a = P.read({ kind: 'pet', v: 0, pick: 'cat', look: { animal: 'cat', coat: 'white', wear: 'scarf', wear_color: 'red' } }).file; assert.deepEqual(P.look(a.body), { animal: 'cat', coat: 'white', wear: 'scarf', wear_color: 'red' });
  const b = P.read({ kind: 'pet', v: 0, pick: 'yours', drawing: { gait: 'walk', strokes: Drawn.samples[0] } }).file; assert.equal(Drawn.analyse(P.unpack(b.body.strokes)).legs.length, 4);
});
test('packing keeps the rig, and tapped legs, eyes and tail are used', () => {
  Drawn.samples.forEach(s => { const a = Drawn.count(Drawn.analyse(s)), b = Drawn.count(Drawn.analyse(P.unpack(P.pack(s)))); assert.deepEqual(a, b); });
  const r = Drawn.analyse(Drawn.samples[0], { legs: [[138, 225], [248, 225]], eyes: [[300, 107]], tail: [84, 128] }); assert.equal(r.legs.length, 2); assert.equal(Drawn.count(r).eyes, 1); assert.ok(r.tail);
  assert.equal(Drawn.analyse(Drawn.samples[0], { legs: [] }).legs.length, 0);
  assert.ok(gzipSync(JSON.stringify(P.pack(Drawn.samples[0]))).length < 1000);
});
test('a picture of a stick dog becomes strokes with legs', () => {
  const w = 220, h = 165, px = new Uint8ClampedArray(w * h * 4).fill(255), dab = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((y + j | 0) * w + (x + i | 0)) * 4; px[k] = px[k + 1] = px[k + 2] = 30; } };
  Drawn.samples[0].forEach(s => s.pts.forEach((p, i) => { const q = s.pts[Math.max(0, i - 1)]; for (let k = 0; k <= 12; k++) dab((q[0] + (p[0] - q[0]) * k / 12) * .55, (q[1] + (p[1] - q[1]) * k / 12) * .55); }));
  const s = Trace.trace(px, w, h); assert.ok(s && s.length); assert.ok(P.read({ kind: 'pet', v: 1, body: { animal: 'yours', strokes: P.pack(s) } }).file); assert.ok(Drawn.analyse(s).legs.length >= 3);
  assert.equal(Trace.trace(new Uint8ClampedArray(w * h * 4).fill(255), w, h), null);
});
// Pointer crosses 1100 px at 900 px/s; distance is measured over the second half, as in tools/rea-lag.cjs.
export function follow(kind, speed = 900, tune) {
  gsap.ticker.sleep(); const W = { W: 1440, H: 900, px: 200, py: 330, vx: 0, vy: 0, has: true, sv: 0, spot: '#fff', reduce: false }, p = new Pets.Pet(Kinds.KINDS[kind] ? 'made' : kind, W, 1); if (!p.made) p.dress(null, true, tune); p.place(140, 364); const gaps = [];
  if (Kinds.KINDS[kind]) p.dress({ animal: 'made', made: Kinds.made(kind) }, true, tune);
  if (kind === 'yours') { p.rig = Drawn.analyse(Drawn.samples[0]); p.gait = 'walk'; }
  let t = 0; const dt = 1 / 60; for (let i = 0; i < 400; i++) { t += dt; const go = t > .5 && W.px < 1300, was = W.px; if (go) W.px += speed * dt; W.vx += ((W.px - was) / dt - W.vx) * (1 - Math.exp(-22 * dt)); [p.tx, p.ty] = Pets.heel(p, W); p.lead = p.keen; p.update(dt); if (go && W.px > 750) gaps.push(Math.abs(W.px - p.x)); }
  return { gap: gaps.reduce((a, b) => a + b, 0) / gaps.length, end: Math.abs(W.px - p.x) };
}
const all = Object.keys(Kinds.KINDS);
test('every part-built animal survives a file, moves, reacts and draws', () => {
  const nop = () => {}, c = new Proxy({}, { get: (_, k) => (typeof k === 'string' ? nop : undefined), set: (_, k, v) => { if (typeof v === 'string') assert.ok(!/NaN|undefined/.test(v), String(v)); return true; } });
  const strict = new Proxy({}, { get: () => (...a) => a.forEach(v => { if (typeof v === 'number') assert.ok(Number.isFinite(v)); }), set: () => true });
  for (const k of all) { const f = P.read(P.write(P.blank('made', Kinds.made(k)))).file; assert.equal(f.body.made.kind, k); const W = { W: 900, H: 900, px: 500, py: 400, vx: 0, vy: 0, has: true, sv: 0, spot: '#fff', reduce: false }, p = new Pets.Pet('made', W, 1); p.dress(P.look(f.body)); p.place(300, 400); p.tx = 600; p.ty = 420;
    for (const act of [nop, () => p.click(500, 400), () => p.fidget(0), () => p.fidget(1), () => p.grab(), () => p.release(), () => p.shake(), () => p.sleep()]) { act(); gsap.globalTimeline.time(gsap.globalTimeline.time() + .2); for (let i = 0; i < 8; i++) p.update(1 / 60); p.draw(strict); p.draw(c); } if (p.tl) p.tl.kill(); }
});
test('asleep at five steps a second, as in the app, no animal flattens and rises', () => { const seen = [];
  for (const k of [...Pets.order, 'yours', ...all]) { const W = { W: 900, H: 900, px: 500, py: 300, vx: 0, vy: 0, has: true, sv: 0, spot: '#fff', reduce: false }, p = new Pets.Pet(Kinds.KINDS[k] ? 'made' : k, W, 1); if (p.made) p.dress({ animal: 'made', made: Kinds.made(k) }); else p.dress(null); if (k === 'yours') { p.rig = Drawn.analyse(Drawn.samples[0]); p.gait = 'walk'; }
    p.place(400, 400); p.asleep = true; p.q.sleep = p.q.loaf = 1; p.kick(3); let sq = 0, ear = 0; for (let i = 0; i < 100; i++) { p.tx = p.x; p.ty = p.y; p.update(.2); if (i > 20) { sq = Math.max(sq, Math.abs(p.sq)); ear = Math.max(ear, Math.abs(p.ear)); } } if (sq > .02 || !(ear < 1.5)) seen.push(k + ' ' + sq + ' ' + ear); }
  assert.deepEqual(seen, []); });
test('every species keeps up: under 100 px behind at 900 px/s', () => { const r = {}; for (const k of [...Pets.order, 'yours', ...all]) { const f = follow(k); r[k] = Math.round(f.gap); assert.ok(f.end < 130, k + ' settles'); } console.log('gap px', JSON.stringify(r), 'lazy cat', Math.round(follow('cat', 900, { follow: 100 }).gap)); for (const k in r) assert.ok(r[k] < 100, `${k} ${r[k]}`); });
