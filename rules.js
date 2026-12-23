// Правила «восьмёрки» и соперник.
import { R, W, H, POCKETS, copy, settle, strike } from './physics.js';

export const kind = (n) => (n === 0 ? 'cue' : n === 8 ? 'eight' : n < 8 ? 'solid' : 'stripe');
const other = (k) => (k === 'solid' ? 'stripe' : 'solid');

export function match() {
  return { turn: 0, group: [null, null], broken: false, hand: true, winner: null, why: '' };
}
export const left = (list, group) => list.filter((b) => !b.in && kind(b.n) === group).length;
/** Какие шары игроку можно бить первыми. */
export const legal = (m, list, who = m.turn) => { const g = m.group[who]; return !g ? ['solid', 'stripe'] : left(list, g) ? [g] : ['eight']; };

/** Разбирает удар. shot — итог settle(), before — шары до удара. Меняет m и возвращает рассказ. */
export function judge(m, before, list, shot) {
  const me = m.turn, foe = 1 - me, can = legal(m, before), out = { foul: '', again: false, news: '' };
  const cue = shot.potted.includes(0), eight = shot.potted.includes(8), mine = m.group[me];
  if (cue) out.foul = 'Биток упал в лузу';
  else if (shot.first === null) out.foul = 'Биток никого не задел';
  else if (!can.includes(kind(shot.first)) && (m.broken || kind(shot.first) !== 'eight')) out.foul = kind(shot.first) === 'eight' ? 'Восьмёрку трогать рано' : 'Первым задет чужой шар';
  if (eight) {
    if (!m.broken) { // восьмёрка с разбоя возвращается на стол
      const b = list.find((x) => x.n === 8); b.in = false; spot(b, list, W / 2, H * 0.72); out.news = 'Восьмёрка вернулась на стол';
    } else {
      const win = can[0] === 'eight' && !out.foul;
      m.winner = win ? me : foe;
      m.why = win ? 'Восьмёрка в лузе' : out.foul ? `${out.foul} вместе с восьмёркой` : 'Восьмёрка упала раньше времени';
      return out;
    }
  }
  const good = shot.potted.filter((n) => n && n !== 8);
  if (!m.group[0] && m.broken && !out.foul && good.length) {
    const g = kind(good[0]);
    m.group[me] = g; m.group[foe] = other(g);
    out.group = g;
  }
  const own = m.group[me];
  out.again = !out.foul && (own ? good.some((n) => kind(n) === own) : good.length > 0);
  if (mine && !out.foul && good.length && !out.again) out.news = 'Забит шар соперника';
  m.broken = true;
  m.hand = !!out.foul;
  if (!out.again) m.turn = foe;
  return out;
}

export const fits = (list, x, y, skip) => x > R && x < W - R && y > R && y < H - R && !list.some((b) => b !== skip && !b.in && Math.hypot(b.x - x, b.y - y) < 2 * R + 0.05);
/** Ставит шар на свободное место рядом с нужной точкой. */
export function spot(b, list, x, y) {
  for (let r = 0; r < 90; r += 1) for (let a = 0; a < 12; a++) { const u = x + Math.cos(a * 0.5236) * r, v = y + Math.sin(a * 0.5236) * r; if (fits(list, u, v, b)) { Object.assign(b, { x: u, y: v, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0 }); return; } }
}

export const LEVELS = [
  { name: 'Новичок', note: 'часто мажет', slip: 0.034, tries: 3, power: 0.18 },
  { name: 'Игрок', note: 'забивает простые', slip: 0.011, tries: 10, power: 0.08 },
  { name: 'Профи', note: 'думает о следующем ударе', slip: 0.0022, tries: 26, power: 0.02 },
];
const clearWay = (list, x, y, u, v, skip) => { const dx = u - x, dy = v - y, l = Math.hypot(dx, dy) || 1; return !list.some((b) => { if (b.in || skip.includes(b)) return false; const k = ((b.x - x) * dx + (b.y - y) * dy) / l; return k > 0 && k < l && Math.abs((b.x - x) * dy - (b.y - y) * dx) / l < 2 * R; }); };

/** Возможные удары: каждый свой шар в каждую лузу. Чем меньше cost, тем проще. */
export function options(list, can) {
  const cue = list[0], out = [];
  for (const b of list) {
    if (b.in || !can.includes(kind(b.n))) continue;
    for (const [px, py] of POCKETS) {
      const gx = Math.max(1.4, Math.min(W - 1.4, px)), gy = Math.max(1.4, Math.min(H - 1.4, py)), far = Math.hypot(gx - b.x, gy - b.y) || 1, nx = (gx - b.x) / far, ny = (gy - b.y) / far;
      const x = b.x - nx * 2 * R, y = b.y - ny * 2 * R, dx = x - cue.x, dy = y - cue.y, d = Math.hypot(dx, dy) || 1, cut = (dx * nx + dy * ny) / d;
      if (cut < 0.2 || !clearWay(list, b.x, b.y, gx, gy, [b, cue]) || !clearWay(list, cue.x, cue.y, x, y, [b, cue])) continue;
      if (px < 0 || px > W) { const mid = Math.abs(py - H / 2) < 1; if (mid && Math.abs(nx) < 0.55) continue; }
      out.push({ angle: Math.atan2(dy, dx), speed: Math.min(520, 120 + (d + far / cut) * 1.25), cost: (d + far) / 100 + (1 - cut) * 4.5, b });
    }
  }
  return out.sort((a, b) => a.cost - b.cost);
}

/** Соперник думает по шагам, чтобы экран не замирал: next() считает один удар, done — ответ. */
export function thinker(m, list, level, random = Math.random) {
  const { slip, tries, power } = LEVELS[level], can = legal(m, list), who = m.turn, wide = () => (random() + random() + random() - 1.5) / 1.5;
  let start = copy(list);
  if (m.hand && m.broken) { // биток можно поставить куда угодно: ищем место с самым простым ударом
    let top = null;
    for (let i = 0; i < 40 + level * 60; i++) { const x = R + 1 + random() * (W - 2 * R - 2), y = R + 1 + random() * (H - 2 * R - 2); if (!fits(start, x, y, start[0])) continue; start[0].x = x; start[0].y = y; const o = options(start, can)[0], c = o ? o.cost : 50; if (!top || c < top.c) top = { x, y, c }; }
    if (top) { start[0].x = top.x; start[0].y = top.y; }
  }
  const place = { x: start[0].x, y: start[0].y }, plans = [];
  if (!m.broken) plans.push({ angle: Math.PI / 2 + wide() * 0.012, speed: 600, cost: 0 });
  else {
    for (const o of options(start, can).slice(0, Math.ceil(tries / 2))) for (const k of level > 1 ? [1, 1.45, 0.8] : [1]) plans.push({ ...o, speed: Math.min(600, o.speed * k), top: level > 1 && k === 1.45 ? -0.4 : 0 });
    // запасные удары: просто попасть в свой шар, в том числе от борта
    for (const b of start) if (!b.in && can.includes(kind(b.n))) for (const [x, y] of [[b.x, b.y], [-b.x, b.y], [2 * W - b.x, b.y], [b.x, -b.y], [b.x, 2 * H - b.y]]) plans.push({ angle: Math.atan2(y - start[0].y, x - start[0].x), speed: 170 + random() * 160, cost: 20 });
    plans.length = Math.min(plans.length, tries + 5);
  }
  let i = 0, best = null;
  const t = { done: null, next() {
    if (i >= plans.length || (best && best.value > 900 && i > tries / 2)) {
      const p = best?.plan || { angle: random() * 6.28, speed: 200 };
      t.done = { ...place, angle: p.angle + (m.broken ? wide() * slip : 0), speed: Math.max(60, p.speed * (1 + wide() * power)), side: 0, top: p.top || 0 };
      return;
    }
    const plan = plans[i++], sim = copy(start), rule = { ...m, group: [...m.group] };
    strike(sim[0], plan.angle, plan.speed, 0, plan.top || 0);
    const shot = settle(sim, 9), r = judge(rule, start, sim, shot);
    let value = rule.winner === who ? 1e5 : rule.winner !== null ? -1e5 : r.foul ? -1000 : r.again ? 1000 : 0;
    value -= plan.cost * 8;
    if (level > 1 && rule.winner === null && !sim[0].in) { const next = options(sim, legal(rule, sim))[0]; value += (r.again ? 1 : -1) * (next ? 200 - next.cost * 40 : 0); }
    if (!best || value > best.value) best = { plan, value };
  } };
  return t;
}
