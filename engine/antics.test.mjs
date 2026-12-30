// Habits, reactions, toys and eyes, without a browser.
import test from 'node:test'; import assert from 'node:assert/strict'; import './load.mjs';
const { Antics, Toys, Pets, PetFile } = globalThis, all = [...Object.keys(Pets.SPECIES)];

test('every animal has habits, and every habit exists', () => {
  for (const k of all) { const l = Antics.of({ kind: k, k: Pets.SPECIES[k] }); assert.ok(l, k); }
  for (const [k, w] of Object.entries(Antics.WHO)) for (const h of [].concat(w.habits || w.all || (Array.isArray(w) ? w : []))) assert.ok(Antics.HABITS[h], `${k}: ${h}`);
});
test('a busy processor counts after six seconds and ends when it calms down', () => {
  const tell = Antics.senses(); for (let i = 0; i < 5; i++) assert.equal(tell({ cpu: .95 }, 1), null); assert.equal(tell({ cpu: .95 }, 1).k, 'busy'); let r = 1, n = 0; while (r && n++ < 20) r = tell({ cpu: .1 }, 1); assert.ok(n < 8, 'calms down');
});
test('the battery: plugging in is an event, being plugged in is not', () => {
  const tell = Antics.senses(); assert.equal(tell({ battery: .5, charging: true }, 1), null); assert.equal(tell({ battery: .5, charging: false }, 1), null); assert.equal(tell({ battery: .5, charging: true }, 1).k, 'charge'); for (let i = 0; i < 14; i++) tell({ battery: .5, charging: true }, 1); assert.equal(tell({ battery: .5, charging: true }, 1), null);
  assert.equal(Antics.senses()({ battery: .1, charging: false }, 1).k, 'low');
});
test('quiet time comes before everything else; unknown values are not guessed', () => {
  assert.equal(Antics.senses()({ focus: true, music: true, battery: .05, charging: false }, 1).k, 'focus'); assert.equal(Antics.senses()({ cpu: null, battery: null }, 1), null); assert.equal(Antics.senses()({ music: true, level: .3 }, 1).level, .3);
});
test('the four toys can be put out and taken away', () => {
  const W = { W: 800, H: 600, px: 300, py: 200, vx: 0, vy: 0, has: true }; for (const k of ['ball', 'firefly', 'thread', 'pot']) { Toys.set(k, W, 580); assert.equal(Toys.kind, k); assert.ok(k === 'ball' ? Toys.ball : Toys.soft(), k); } Toys.set('none', W, 580); assert.ok(!Toys.ball && !Toys.soft());
});
test('a file with an expression is layout 2 and keeps it; without one it stays layout 1', () => {
  const f = e => PetFile.read({ kind: 'pet', v: 1, body: { animal: 'cat', look: { coat: 'white', ...(e ? { eyes: e } : {}) } } }).file; assert.equal(f('squint').v, 2); assert.equal(f('squint').body.look.eyes, 'squint'); assert.equal(f().v, 1);
});
