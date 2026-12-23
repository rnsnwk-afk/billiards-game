import test from 'node:test';
import assert from 'node:assert/strict';
import { rack, ball, strike, step, settle, moving, sight, copy, R, W, H } from '../physics.js';
import { match, judge, thinker, kind, options, left } from '../rules.js';

const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const energy = (l) => l.reduce((s, b) => s + (b.in ? 0 : b.vx ** 2 + b.vy ** 2 + 0.4 * R * R * (b.wx ** 2 + b.wy ** 2 + b.wz ** 2)), 0);

test('в пирамиде пятнадцать шаров, восьмёрка в середине, углы разные', () => {
  for (let s = 1; s < 30; s++) { const l = rack(dice(s)); assert.equal(new Set(l.map((b) => b.n)).size, 16); assert.equal(l[5].n, 8); assert.notEqual(kind(l[11].n), kind(l[15].n)); for (let i = 1; i < 16; i++) for (let j = i + 1; j < 16; j++) assert.ok(Math.hypot(l[i].x - l[j].x, l[i].y - l[j].y) >= 2 * R); }
});
test('разбой: шары остаются на столе или в лузах, энергия не растёт', () => {
  for (const a of [0, 0.02, -0.05]) { const l = rack(dice(4)); strike(l[0], Math.PI / 2 + a, 600); let e = energy(l); for (let i = 0; i < 14000 && moving(l); i++) { step(l, undefined, false); const n = energy(l); assert.ok(n <= e * 1.01 + 1, `энергия ${e} → ${n}`); e = n; } assert.ok(!moving(l)); for (const b of l) assert.ok(b.in || (b.x > 0 && b.x < W && b.y > 0 && b.y < H), `${b.n}: ${b.x} ${b.y}`); assert.ok(l.slice(1).some((b, i) => Math.hypot(b.x - rack(dice(4))[i + 1].x, b.y - rack(dice(4))[i + 1].y) > 20)); }
});
test('прямой удар забивает, прицел показывает верно', () => {
  const l = [ball(0, 50, 100), ball(3, 25, 50)], a = Math.atan2(50 - 100, 25 - 50), s = sight(l, a);
  assert.equal(s.target.n, 3); assert.ok(s.full > 0.99);
  strike(l[0], a, 260); const r = settle(l); assert.equal(r.first, 3); assert.ok(r.potted.includes(3), JSON.stringify(r));
});
test('оттяжка возвращает биток, накат ведёт вперёд', () => {
  const end = (top) => { const l = [ball(0, 50, 60), ball(3, 50, 90)]; strike(l[0], Math.PI / 2, 260, 0, top); const y = []; for (let i = 0; i < 900; i++) step(l); y.push(l[0].y); return y[0]; };
  assert.ok(end(-0.8) < 70, `оттяжка ${end(-0.8)}`); assert.ok(end(0.8) > 95, `накат ${end(0.8)}`);
});
test('правила: масть, штраф, победа и поражение', () => {
  const list = rack(), m = match(); m.broken = true; m.hand = false;
  let r = judge(m, list, list, { first: 3, potted: [3], rails: 1 }); assert.equal(r.group, 'solid'); assert.ok(r.again); assert.deepEqual(m.group, ['solid', 'stripe']); assert.equal(m.turn, 0);
  r = judge(m, list, list, { first: 11, potted: [], rails: 1 }); assert.ok(r.foul); assert.equal(m.turn, 1); assert.ok(m.hand);
  r = judge(m, list, list, { first: 11, potted: [0], rails: 1 }); assert.match(r.foul, /Биток/); assert.equal(m.turn, 0);
  const early = structuredClone(m); judge(early, list, list, { first: 2, potted: [8], rails: 0 }); assert.equal(early.winner, 1);
  const last = list.filter((b) => kind(b.n) !== 'solid'), win = structuredClone(m); judge(win, last, last, { first: 8, potted: [8], rails: 0 }); assert.equal(win.winner, 0);
  const slip = structuredClone(m); judge(slip, last, last, { first: 8, potted: [8, 0], rails: 0 }); assert.equal(slip.winner, 1);
});
test('профи доигрывает партию до конца и обыгрывает новичка', () => {
  let won = 0;
  for (let s = 1; s < 4; s++) {
    const r = dice(s * 991), l = rack(r), m = match(); let n = 0;
    while (m.winner === null && n++ < 150) { const t = thinker(m, l, m.turn ? 0 : 2, r); while (!t.done) t.next(); const d = t.done; l[0].in = false; l[0].x = d.x; l[0].y = d.y; const was = copy(l); strike(l[0], d.angle, d.speed, d.side, d.top); const shot = settle(l); judge(m, was, l, shot); if (l[0].in) l[0].in = false; }
    assert.notEqual(m.winner, null, 'партия закончилась'); won += m.winner === 0;
  }
  assert.ok(won >= 2, `профи взял ${won} из 3`);
});
test('варианты ударов ведут только свои шары', () => { const l = [ball(0, 50, 100), ball(3, 25, 50), ball(12, 75, 50)]; assert.ok(options(l, ['stripe']).every((o) => o.b.n === 12)); assert.equal(left(l, 'solid'), 1); });
