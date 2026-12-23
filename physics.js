// Физика бильярда. Стол 100×200, шар катится и скользит по сукну, у него есть вращение.
export const W = 100, H = 200, R = 2.9, STEP = 1 / 800;
const G = 772, SLIDE = 0.2 * G, ROLL = 0.0125 * G, SPIN = 9;
export const POCKETS = [[-1.6, -1.6, 5.4], [W + 1.6, -1.6, 5.4], [-3.2, H / 2, 4.9], [W + 3.2, H / 2, 4.9], [-1.6, H + 1.6, 5.4], [W + 1.6, H + 1.6, 5.4]];
// борта с раструбами у луз
export const RAILS = [];
{
  const C = 7, M = 5.4, add = (...p) => { for (let i = 1; i < p.length; i++) RAILS.push([p[i - 1], p[i]]); };
  add([C - 5, -5], [C, 0], [W - C, 0], [W - C + 5, -5]);
  add([C - 5, H + 5], [C, H], [W - C, H], [W - C + 5, H + 5]);
  for (const s of [0, 1]) { const x = (v) => (s ? W - v : v); add([x(-5), C - 5], [x(0), C], [x(0), H / 2 - M], [x(-4), H / 2 - M + 1.6]); add([x(-4), H / 2 + M - 1.6], [x(0), H / 2 + M], [x(0), H - C], [x(-5), H - C + 5]); }
}
export const ball = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, in: false, m: [1, 0, 0, 0, 1, 0, 0, 0, 1] });

/** Начальная расстановка: пирамида внизу стола, восьмёрка в середине. */
export function rack(random = Math.random) {
  const order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15], loose = order.filter((n) => n !== 8);
  for (let i = loose.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [loose[i], loose[j]] = [loose[j], loose[i]]; }
  // углы пирамиды — разные масти
  const kind = (n) => n > 8, a = 10, b = 13; // места в списке без восьмёрки
  if (kind(loose[a - 1]) === kind(loose[b])) { const k = loose.findIndex((n, i) => i !== a - 1 && i !== b && kind(n) !== kind(loose[b])); [loose[a - 1], loose[k]] = [loose[k], loose[a - 1]]; }
  loose.splice(4, 0, 8);
  const list = [ball(0, W / 2, H * 0.25)];
  let i = 0;
  for (let row = 0; row < 5; row++) for (let k = 0; k <= row; k++) list.push(ball(loose[i++], W / 2 + (k - row / 2) * (R * 2 + 0.06), H * 0.72 + row * (R * 1.735 + 0.05)));
  return list;
}

export const moving = (list) => list.some((b) => !b.in && (b.vx || b.vy || Math.abs(b.wz) > 0.6));
export const copy = (list) => list.map((b) => ({ ...b, m: b.m }));

/** Удар кием: угол, скорость, точка удара по шару (вправо и вверх, от -1 до 1). */
export function strike(b, angle, speed, side = 0, top = 0) {
  const cx = Math.cos(angle), cy = Math.sin(angle), w = (speed / R) * 1.15;
  b.vx = cx * speed; b.vy = cy * speed;
  b.wx = -cy * w * top; b.wy = cx * w * top; // накат и оттяжка
  b.wz = side * w * 0.7;
}
function turn(b, dt) {
  const { m } = b, x = b.wx * dt, y = b.wy * dt, z = b.wz * dt, a = Math.hypot(x, y, z);
  if (a < 1e-5) return;
  const u = x / a, v = y / a, w = z / a, s = Math.sin(a), c = Math.cos(a), d = 1 - c;
  const r = [c + u * u * d, u * v * d - w * s, u * w * d + v * s, v * u * d + w * s, c + v * v * d, v * w * d - u * s, w * u * d - v * s, w * v * d + u * s, c + w * w * d], o = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j];
  b.m = o;
}

/** Один шаг. look=false отключает поворот рисунка: для расчётов соперника он не нужен. */
export function step(list, say = () => {}, look = true) {
  const dt = STEP;
  for (const b of list) {
    if (b.in) continue;
    if (b.vx || b.vy || b.wz || b.wx || b.wy) {
      // скольжение нижней точки по сукну
      const sx = b.vx - b.wy * R, sy = b.vy + b.wx * R, s = Math.hypot(sx, sy);
      if (s > 1.2) {
        const f = Math.min(SLIDE * dt, s / 3.5), nx = sx / s, ny = sy / s, k = (2.5 * f) / R;
        b.vx -= nx * f; b.vy -= ny * f; b.wy += nx * k; b.wx -= ny * k;
      } else {
        const v = Math.hypot(b.vx, b.vy);
        if (v < 0.5) { b.vx = b.vy = b.wx = b.wy = 0; } else { const q = Math.max(0, 1 - (ROLL * dt) / v); b.vx *= q; b.vy *= q; b.wy = b.vx / R; b.wx = -b.vy / R; }
      }
      b.wz = Math.abs(b.wz) < SPIN * dt ? 0 : b.wz - Math.sign(b.wz) * SPIN * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (look) turn(b, dt);
    }
  }
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.in) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      if (b.in) continue;
      const dx = b.x - a.x, dy = b.y - a.y, q = dx * dx + dy * dy;
      if (q >= 4 * R * R) continue;
      const d = Math.sqrt(q) || 0.001, nx = dx / d, ny = dy / d, p = (2 * R - d) / 2;
      a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
      const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (v <= 0) continue;
      const f = v * 0.97;
      a.vx -= f * nx; a.vy -= f * ny; b.vx += f * nx; b.vy += f * ny;
      say('hit', { a, b, v });
    }
    if (!a.vx && !a.vy) continue;
    if (a.x < R + 1 || a.x > W - R - 1 || a.y < R + 1 || a.y > H - R - 1) {
      for (const [x, y, r] of POCKETS) if (Math.hypot(a.x - x, a.y - y) < r - 0.5) { a.in = true; a.vx = a.vy = a.wx = a.wy = a.wz = 0; say('pot', { a, x, y }); break; }
      if (a.in) continue;
      for (const [p, s] of RAILS) {
        const dx = s[0] - p[0], dy = s[1] - p[1], k = Math.max(0, Math.min(1, ((a.x - p[0]) * dx + (a.y - p[1]) * dy) / (dx * dx + dy * dy))), qx = a.x - p[0] - dx * k, qy = a.y - p[1] - dy * k, d = Math.hypot(qx, qy) || 0.001;
        if (d >= R) continue;
        const nx = qx / d, ny = qy / d, v = a.vx * nx + a.vy * ny;
        a.x += nx * (R - d); a.y += ny * (R - d);
        if (v >= 0) continue;
        a.vx -= 1.78 * v * nx; a.vy -= 1.78 * v * ny;
        const tx = -ny, ty = nx, along = a.vx * tx + a.vy * ty, bite = Math.max(-1, Math.min(1, (-a.wz * R - along) / 60)) * Math.min(-v * 0.16, 22);
        a.vx += tx * bite; a.vy += ty * bite; a.wz *= 0.7; a.wx *= 0.55; a.wy *= 0.55;
        say('rail', { a, v: -v });
      }
    }
  }
}

/** Доигрывает удар до остановки и рассказывает, что случилось. */
export function settle(list, limit = 14) {
  const out = { first: null, potted: [], rails: 0 };
  const say = (type, e) => { if (type === 'hit' && out.first === null && (e.a.n === 0 || e.b.n === 0)) out.first = e.a.n || e.b.n; if (type === 'pot') out.potted.push(e.a.n); if (type === 'rail') out.rails++; };
  for (let i = 0; i < limit / STEP; i++) { step(list, say, false); if ((i & 31) === 0 && !moving(list)) break; }
  return out;
}

/** Куда прикатится биток: место касания и направление шара, в который он попадёт. */
export function sight(list, angle) {
  const c = list[0], dx = Math.cos(angle), dy = Math.sin(angle);
  let far = Infinity, target = null;
  for (const b of list) {
    if (b.in || b === c) continue;
    const x = b.x - c.x, y = b.y - c.y, along = x * dx + y * dy, off = Math.abs(x * dy - y * dx);
    if (along > 0 && off < 2 * R) { const d = along - Math.sqrt(4 * R * R - off * off); if (d < far) { far = Math.max(0, d); target = b; } }
  }
  if (!target) far = Math.min(...[dx > 0 ? (W - R - c.x) / dx : dx < 0 ? (R - c.x) / dx : Infinity, dy > 0 ? (H - R - c.y) / dy : dy < 0 ? (R - c.y) / dy : Infinity]);
  const x = c.x + dx * far, y = c.y + dy * far;
  if (!target) return { x, y, target };
  const nx = (target.x - x) / (2 * R), ny = (target.y - y) / (2 * R), full = dx * nx + dy * ny, tx = dx - nx * full, ty = dy - ny * full;
  return { x, y, target, nx, ny, full, tx, ty };
}
