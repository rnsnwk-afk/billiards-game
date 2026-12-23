// Каркас игры: холст под экран, ровный шаг расчёта, искры, экраны меню и паузы.
import { $, icon, load, store, calm } from './kit.js';

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2,
};
export const buzz = (ms) => { if (!calm) navigator.vibrate?.(ms); };

/** Холст точно под свой размер на экране. Возвращает кисть в обычных пикселях страницы. */
export function surface(canvas, limit = 2) {
  const ctx = canvas.getContext('2d'), s = { ctx, canvas, w: 0, h: 0, k: 1 };
  s.fit = () => {
    const k = Math.min(devicePixelRatio || 1, limit), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return false;
    if (s.w === w && s.h === h && s.k === k) return false;
    Object.assign(s, { w, h, k });
    canvas.width = Math.round(w * k);
    canvas.height = Math.round(h * k);
    return true;
  };
  s.begin = () => { const fresh = s.fit(); ctx.setTransform(s.k, 0, 0, s.k, 0, 0); return fresh; };
  s.fit();
  return s;
}

/** Готовит рисунок один раз, чтобы потом быстро его ставить. */
export function sprite(w, h, paint, k = 2) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * k);
  c.height = Math.ceil(h * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  paint(g, w, h);
  return Object.assign(c, { w, h });
}

/** Расчёт идёт одинаковыми шагами, поэтому игра одинаково быстрая на любом экране. */
export function loop({ update, draw, step = 1 / 120 }) {
  let last = 0, rest = 0, id = 0;
  const g = { on: false, time: 0, slow: 1 };
  const frame = (now) => {
    id = requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    g.time += dt;
    if (g.on) {
      rest += dt * g.slow;
      while (rest >= step && g.on) { update(step); rest -= step; }
    }
    draw(dt, g.time);
  };
  g.run = () => { if (!id) { last = performance.now(); id = requestAnimationFrame(frame); } return g; };
  return g;
}

/** Искры, осколки, дым. Живут в одном списке и рисуются разом. */
export function sparks(limit = 260) {
  const list = [];
  return {
    list,
    add(p) { if (list.length >= limit) list.shift(); list.push({ vx: 0, vy: 0, g: 0, drag: 1, size: 4, life: 0.6, age: 0, turn: 0, spin: 0, shape: 'dot', color: '#fff', ...p }); },
    burst(x, y, n, color, { speed = 200, size = 4, life = 0.6, g = 0, shape = 'dot', drag = 2, from = 0, arc = Math.PI * 2 } = {}) {
      const colors = [].concat(color);
      for (let i = 0; i < (calm ? n / 3 : n); i++) {
        const a = from + Math.random() * arc, v = speed * (0.35 + Math.random() * 0.65);
        this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g, drag, shape, size: size * (0.5 + Math.random()), life: life * (0.6 + Math.random() * 0.6), color: colors[(Math.random() * colors.length) | 0], turn: Math.random() * 6, spin: (Math.random() - 0.5) * 12 });
      }
    },
    step(dt) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.life) { list.splice(i, 1); continue; }
        const k = Math.exp(-p.drag * dt);
        p.vx *= k;
        p.vy = p.vy * k + p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
      }
    },
    draw(ctx) {
      for (const p of list) {
        const t = 1 - p.age / p.life, s = p.size * (p.shape === 'smoke' ? 1.8 - t : p.shape === 'ring' ? 1 + (1 - t) * 6 : 0.3 + t * 0.7);
        ctx.globalAlpha = Math.min(1, t * (p.shape === 'smoke' ? 0.6 : 1.8));
        ctx.fillStyle = p.color;
        if (p.shape === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.turn); ctx.fillRect(-s / 2, -s / 3, s, s * 0.66); ctx.restore(); continue; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, s, 0, 7);
        if (p.shape === 'ring') { ctx.strokeStyle = p.color; ctx.lineWidth = 3 * t; ctx.stroke(); } else ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
  };
}

/** Большой экран поверх игры: меню, пауза, итог. actions: [{label, main, run}] */
export function screen(name, { title, text = '', body = '', actions = [] }) {
  const el = $('.cover');
  el.className = `cover ${name}`;
  el.innerHTML = `<div class="box">${title ? `<h2>${title}</h2>` : ''}${text ? `<p>${text}</p>` : ''}${body}<div class="acts"></div></div>`;
  for (const a of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `btn${a.main ? ' main' : ''}`;
    b.innerHTML = `${a.icon ? icon(a.icon) : ''}<span>${a.label}</span>`;
    b.onclick = a.run;
    $('.acts', el).append(b);
  }
  el.hidden = false;
  requestAnimationFrame(() => el.classList.add('on'));
  $('.btn.main', el)?.focus({ preventScroll: true, focusVisible: false });
  return el;
}
export const clear = () => { const el = $('.cover'); el.classList.remove('on'); el.hidden = true; document.activeElement?.blur?.(); };
export const covered = () => !$('.cover').hidden;

/** Рекорды и открытые уровни. */
export function saves(key, start) {
  const data = { ...start, ...load(key, {}) };
  return { data, put(patch) { Object.assign(data, patch); store(key, data); } };
}

/** Клавиши по месту на клавиатуре, а не по букве: русская раскладка тоже работает. */
export function keys(map, { press = () => {}, release = () => {} } = {}) {
  const down = {};
  addEventListener('keydown', (e) => {
    const k = map[e.code];
    if (!k || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest?.('button,input,select,a') && /Enter|Space/.test(e.code))) return;
    e.preventDefault();
    if (!e.repeat) { down[k] = true; press(k); }
  });
  addEventListener('keyup', (e) => { const k = map[e.code]; if (k) { down[k] = false; release(k); } });
  addEventListener('blur', () => { for (const k in down) { if (down[k]) release(k); down[k] = false; } });
  return down;
}

/** Кнопка под палец: держится, пока палец на ней. */
export function hold(el, on, off = () => {}) {
  let id = null;
  const end = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove('down'); off(); };
  el.addEventListener('pointerdown', (e) => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch { /* палец уже убран */ } el.classList.add('down'); on(e); });
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
  el.addEventListener('contextmenu', (e) => e.preventDefault());
}

export const away = (run) => document.addEventListener('visibilitychange', () => { if (document.hidden) run(); });
