import { $, $$, icon, load, store, plural } from './kit.js';
import { W, H, R, STEP, POCKETS, rack, strike, step, moving, copy, sight } from './physics.js';
import { match, judge, thinker, legal, kind, fits, spot, LEVELS } from './rules.js';
import { painter, forget } from './balls.js';
import { surface, loop, sparks, sprite, screen, clear, covered, keys, away, buzz, clamp } from './play.js';
import { hud } from './hud.js';
import { tone, noise, chord } from './sound.js';

const canvas = $('canvas'), s = surface(canvas), fx = sparks(120), EDGE = 10.5;
const CLOTHS = [['#12a06a', '#0a7f55', '#7a3b1e'], ['#2b6fe0', '#1c51b4', '#5a2a4a'], ['#c8324f', '#a01d3b', '#33203f'], ['#6a48d7', '#4d2fb0', '#26315f']];
const set = { level: 1, two: false, cloth: 0, won: 0, ...load('billiards', {}) };
const keep = () => store('billiards', set);
let list = rack(), m = match(), mode = 'menu', angle = Math.PI / 2, power = 0, side = 0, top = 0, brain = null, shot = null, before = null, view, table, paint, dropping = [], pull = 0, cue = null, news = '', stuck = 0;
const human = () => set.two || m.turn === 0;

// ---- вид: на телефоне стол стоит, на компьютере лежит ----
function layout() {
  const wide = s.w > s.h, box = wide ? { x: 104, y: 74, w: s.w - 208, h: s.h - 92 } : { x: 60, y: 146, w: s.w - 66, h: s.h - 146 - 14 };
  const tw = (wide ? H : W) + EDGE * 2, th = (wide ? W : H) + EDGE * 2, k = Math.min(box.w / tw, box.h / th);
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  view = { wide, k, cx, cy, tw: tw * k, th: th * k };
  document.body.classList.toggle('wide', wide);
  const p = $('.power').style, q = $('.spin').style;
  const l = cx - (tw * k) / 2, t = cy - (th * k) / 2;
  p.left = `${wide ? Math.max(10, l - 74) : Math.max(4, l - 54)}px`; p.top = `${t + (wide ? 0 : 74)}px`; p.height = `${Math.min(wide ? th * k : 400, th * k - (wide ? 0 : 80))}px`;
  q.left = wide ? `${Math.min(s.w - 66, l + tw * k + 14)}px` : p.left; q.top = `${t}px`;
  paint = painter(R * k * s.k);
  table = sprite(tw, th, wood, k * s.k);
  document.documentElement.style.setProperty('--room', CLOTHS[set.cloth][1]);
}
const place = (x, y) => (view.wide ? [view.cx + (y - H / 2) * view.k, view.cy + (x - W / 2) * view.k] : [view.cx + (x - W / 2) * view.k, view.cy + (H / 2 - y) * view.k]);
const back = (px, py) => (view.wide ? [W / 2 + (py - view.cy) / view.k, H / 2 + (px - view.cx) / view.k] : [W / 2 + (px - view.cx) / view.k, H / 2 - (py - view.cy) / view.k]);

function wood(c, w, h) {
  const [cloth, , frame] = CLOTHS[set.cloth], E = EDGE;
  c.fillStyle = '#0003'; c.beginPath(); c.roundRect(0.6, 1.6, w - 1, h - 1.6, 8); c.fill();
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, frame); g.addColorStop(0.5, `color-mix(in srgb, ${frame} 80%, #ffb27a)`); g.addColorStop(1, frame);
  c.fillStyle = g; c.beginPath(); c.roundRect(0, 0, w, h - 1, 8); c.fill();
  c.strokeStyle = '#ffffff30'; c.lineWidth = 0.5; c.beginPath(); c.roundRect(0.6, 0.6, w - 1.2, h - 2.2, 7.5); c.stroke();
  c.save(); c.translate(E, E);
  const iw = w - 2 * E, ih = h - 2 * E, toView = (x, y) => (view.wide ? [y, x] : [x, H - y]);
  // борта под сукном
  c.fillStyle = CLOTHS[set.cloth][1]; c.beginPath(); c.roundRect(-4.2, -4.2, iw + 8.4, ih + 8.4, 3); c.fill();
  const felt = c.createRadialGradient(iw / 2, ih / 2, 10, iw / 2, ih / 2, Math.max(iw, ih) * 0.62); felt.addColorStop(0, `color-mix(in srgb, ${cloth} 86%, #fff)`); felt.addColorStop(1, cloth);
  c.fillStyle = felt; c.fillRect(0, 0, iw, ih);
  c.strokeStyle = '#0002'; c.lineWidth = 1.2; c.strokeRect(0.6, 0.6, iw - 1.2, ih - 1.2);
  c.strokeStyle = '#ffffff3c'; c.lineWidth = 0.45; const a = toView(0, H * 0.25), b = toView(W, H * 0.25); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  c.fillStyle = '#ffffff70'; for (const y of [0.25, 0.72]) { c.beginPath(); c.arc(...toView(W / 2, H * y), 0.8, 0, 7); c.fill(); }
  // метки на бортах
  c.fillStyle = '#ffe9c4';
  for (let i = 1; i < 8; i++) if (i !== 4) for (const x of [-7.4, W + 7.4]) { const [u, v] = toView(x, (H * i) / 8); c.save(); c.translate(u, v); c.rotate(0.785); c.fillRect(-0.8, -0.8, 1.6, 1.6); c.restore(); }
  for (let i = 1; i < 4; i++) for (const y of [-7.4, H + 7.4]) { const [u, v] = toView((W * i) / 4, y); c.save(); c.translate(u, v); c.rotate(0.785); c.fillRect(-0.8, -0.8, 1.6, 1.6); c.restore(); }
  for (const [x, y, r] of POCKETS) { const [u, v] = toView(x, y); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(u, v, r + 1.3, 0, 7); c.fill(); const d = c.createRadialGradient(u, v + 1, r * 0.3, u, v, r); d.addColorStop(0, '#05060a'); d.addColorStop(1, '#1b1d28'); c.fillStyle = d; c.beginPath(); c.arc(u, v, r, 0, 7); c.fill(); }
  c.restore();
}

// ---- партия ----
const NAMES = () => (set.two ? ['Игрок 1', 'Игрок 2'] : ['Вы', LEVELS[set.level].name]);
function panel() {
  NAMES().forEach((n, i) => {
    const el = $$('.pl')[i], g = m.group[i], can = g && !list.some((b) => !b.in && kind(b.n) === g);
    el.classList.toggle('act', mode === 'play' && m.turn === i);
    $('b', el).textContent = n;
    const row = !g ? '' : (g === 'solid' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15]).map((x) => `<i style="--c:var(--b${x > 8 ? x - 8 : x})" class="${g}${list.find((b) => b.n === x).in ? ' off' : ''}"></i>`).join('') + (can ? '<i style="--c:#22222c"></i>' : '');
    const box = $('.set', el); if (box.innerHTML !== row) box.innerHTML = row || '';
  });
  $('.say').textContent = news;
  $('.power').classList.toggle('off', !ready());
  $('.spin').classList.toggle('off', !ready());
}
const ready = () => mode === 'play' && human() && !shot && !cue && !covered();
function turnText() {
  const g = m.group[m.turn], me = set.two ? `${NAMES()[m.turn]}: ` : '', what = !m.broken ? 'разбейте пирамиду' : m.hand ? 'поставьте биток и бейте' : !g ? 'бейте любой шар, кроме восьмёрки' : legal(m, list)[0] === 'eight' ? 'осталась восьмёрка' : g === 'solid' ? 'ваши шары сплошные' : 'ваши шары полосатые';
  return human() ? me ? me + what : what[0].toUpperCase() + what.slice(1) : `${NAMES()[1]} целится`;
}
function begin() {
  list = rack(); m = match(); shot = brain = cue = null; dropping = []; power = pull = 0; side = top = 0; angle = Math.PI / 2; mode = 'play'; news = '';
  if (!set.two && begin.n++ % 2) m.turn = 1;
  spinDot(); clear(); next(); document.body.dataset.live = 1;
  chord([330, 440, 554], 0.08, 0.25, { type: 'triangle' });
}
begin.n = 0;
function next() {
  news = turnText();
  if (!human()) { brain = { t: thinker(m, list, set.level), wait: 0.7 }; m.hand && list[0].in && (list[0].in = false); } else if (m.hand && m.broken) { list[0].in = false; spot(list[0], list, W / 2, H * 0.25); }
  // прицел сразу смотрит на ближайший нужный шар
  if (human() && m.broken) { const can = legal(m, list), c = list[0], b = list.filter((x) => !x.in && can.includes(kind(x.n))).sort((p, q) => Math.hypot(p.x - c.x, p.y - c.y) - Math.hypot(q.x - c.x, q.y - c.y))[0]; if (b) angle = Math.atan2(b.y - c.y, b.x - c.x); }
  panel();
}
function hitCue(speed) {
  before = copy(list);
  cue = { t: 0, speed, from: pull };
}
function fire() {
  strike(list[0], angle, cue.speed, side, top);
  noise(0.04, 3500, 1200, { loud: 0.2 + cue.speed / 900 }); tone(420, 260, 0.05, { type: 'triangle', loud: 0.3 });
  shot = { first: null, potted: [], rails: 0, time: 0 }; cue = null; side = top = 0; spinDot(); stuck = 0; buzz(15);
}
function done() {
  const r = judge(m, before, list, shot), was = shot;
  shot = null;
  if (m.winner !== null) return finish();
  const word = r.foul ? `${r.foul}: ${human() ? 'ставьте биток куда угодно' : 'биток у соперника'}` : r.group && (set.two || m.turn === 0 && r.again || m.turn === 1 && !r.again) ? '' : r.news;
  if (r.foul) { chord([330, 247], 0.14, 0.3, { type: 'triangle' }); buzz(40); }
  if (list[0].in) { list[0].in = false; spot(list[0], list, W / 2, H * 0.25); }
  next();
  if (r.group && human()) news = `Ваши шары ${m.group[m.turn] === 'solid' ? 'сплошные' : 'полосатые'}`;
  if (word) news = word;
  else if (r.again && human() && was.potted.length > 1) news = `${plural(was.potted.length, 'шар', 'шара', 'шаров')} одним ударом!`;
  panel();
}
function finish() {
  mode = 'end';
  const win = set.two || m.winner === 0;
  if (win && !set.two) { set.won++; keep(); }
  chord(win ? [523, 659, 784, 1047] : [392, 330, 262], 0.12, 0.5, { type: 'triangle' });
  if (win) for (let i = 0; i < 5; i++) fx.burst(s.w * (0.2 + Math.random() * 0.6), s.h * 0.35, 18, ['#ffd23f', '#ff5a7a', '#fff', '#4ad7ff'], { shape: 'chip', speed: 420, g: 700, size: 10, life: 1.6 });
  panel();
  setTimeout(() => screen('end', { title: set.two ? `${NAMES()[m.winner]} победил` : win ? 'Победа!' : 'Поражение', text: `${m.why}.`, actions: [{ label: 'Ещё партию', main: true, run: begin }, { label: 'В меню', run: menu }] }), 900);
}

// ---- движение ----
const run = loop({
  step: STEP,
  update(dt) {
    if (cue) { cue.t += dt; if (cue.t > 0.13) fire(); return; }
    if (shot || mode === 'menu') {
      let loud = 0;
      step(list, (type, e) => {
        if (type === 'hit') { if (shot && shot.first === null && (!e.a.n || !e.b.n)) shot.first = e.a.n || e.b.n; if (e.v > 8 && loud++ < 3) { noise(0.03, 4200, 2200, { loud: Math.min(0.5, e.v / 500), type: 'bandpass', q: 1.4 }); tone(1900 + Math.random() * 300, 1500, 0.035, { loud: Math.min(0.22, e.v / 1200) }); } }
        if (type === 'rail') { if (shot) shot.rails++; if (e.v > 20) tone(130, 80, 0.09, { type: 'triangle', loud: Math.min(0.3, e.v / 700) }); }
        if (type === 'pot') { shot?.potted.push(e.a.n); dropping.push({ b: { ...e.a }, x: e.x, y: e.y, t: 0 }); noise(0.25, 700, 180, { loud: 0.5 }); tone(200, 90, 0.2, { type: 'triangle', loud: 0.35 }); if (e.a.n) { const [x, y] = place(e.x, e.y); fx.burst(x, y, 14, ['#ffd98a', '#fff'], { speed: 170, size: 4 }); } buzz(20); panel(); }
      });
      if (shot) { shot.time += dt; if (!moving(list)) stuck++; else stuck = 0; if (stuck > 30 || shot.time > 25) { list.forEach((b) => { b.vx = b.vy = b.wx = b.wy = b.wz = 0; }); done(); } } else if (!moving(list)) { show.t -= dt; if (show.t < 0) show(); }
      return;
    }
    if (brain && !covered()) {
      brain.wait -= dt;
      if (!brain.t.done) { if (++brain.n % 8 === 0 || !brain.n) brain.t.next(); brain.n = (brain.n || 0) + 1; return; }
      const d = brain.t.done, c = list[0];
      if (m.hand && m.broken) { c.x += (d.x - c.x) * 0.012; c.y += (d.y - c.y) * 0.012; if (Math.hypot(d.x - c.x, d.y - c.y) < 0.05) { c.x = d.x; c.y = d.y; } }
      const gap = Math.atan2(Math.sin(d.angle - angle), Math.cos(d.angle - angle));
      angle += gap * 0.006;
      if (Math.abs(gap) < 0.004 && brain.wait < 0) { pull = Math.min(d.speed / 620, pull + dt * 1.1); if (pull >= d.speed / 620 - 0.001) { angle = d.angle; c.x = d.x; c.y = d.y; side = d.side; top = d.top; brain = null; hitCue(d.speed); pull = 0; } }
    }
  },
  draw(dt) {
    if (s.begin() || !table) { layout(); s.begin(); }
    const c = s.ctx, { k } = view;
    c.fillStyle = CLOTHS[set.cloth][1]; c.fillRect(0, 0, s.w, s.h);
    c.fillStyle = '#ffffff10'; for (let i = -1; i < s.w / 90 + 1; i++) for (let j = 0; j < s.h / 90 + 1; j++) { c.save(); c.translate(i * 90 + (j % 2) * 45, j * 78); c.rotate(0.785); c.fillRect(-9, -9, 18, 18); c.restore(); }
    c.drawImage(table, view.cx - view.tw / 2, view.cy - view.th / 2, view.tw, view.th);
    if (mode === 'play' && !shot && (human() || brain)) aim(c, k);
    c.fillStyle = '#0005';
    for (const b of list) if (!b.in) { const [x, y] = place(b.x, b.y); c.beginPath(); c.ellipse(x + R * k * 0.35, y + R * k * 0.45, R * k * 1.02, R * k * 0.95, 0, 0, 7); c.fill(); }
    const put = (b, x, y, q = 1) => { const img = paint(view.wide ? { n: b.n, m: spun(b) } : { n: b.n, m: flipped(b) }), z = (img.width / s.k) * q; c.drawImage(img, x - z / 2, y - z / 2, z, z); };
    for (const b of list) if (!b.in) put(b, ...place(b.x, b.y));
    for (const d of dropping) { d.t += dt; const q = Math.min(1, d.t / 0.28), [x, y] = place(d.b.x + (d.x - d.b.x) * q, d.b.y + (d.y - d.b.y) * q); c.globalAlpha = 1 - q * 0.7; put(d.b, x, y, 1 - q * 0.45); c.globalAlpha = 1; }
    dropping = dropping.filter((d) => d.t < 0.28);
    if (ready() && m.hand && m.broken) { const [x, y] = place(list[0].x, list[0].y); c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.arc(x, y, R * k + 9 + Math.sin(performance.now() / 200) * 2, 0, 7); c.stroke(); c.setLineDash([]); }
    fx.step(dt); fx.draw(c);
    $('.power i').style.height = `${pull * 100}%`;
  },
}).run();
// рисунок шара считается в осях стола, а на экране стол перевёрнут или повёрнут
const cached = new WeakMap();
const via = (b, f) => { let e = cached.get(b.m); if (!e) { e = f(b.m); cached.set(b.m, e); } return e; };
const flipped = (b) => via(b, (q) => [q[0], -q[1], q[2], -q[3], q[4], -q[5], q[6], -q[7], q[8]]);
const spun = (b) => via(b, (q) => [q[3], -q[4], q[5], q[0], -q[1], q[2], q[6], -q[7], q[8]]);

function aim(c, k) {
  const b = list[0], g = sight(list, angle), [x, y] = place(b.x, b.y), [u, v] = place(g.x, g.y), mine = human();
  if (mine && !cue) {
    const good = !g.target || !m.broken || legal(m, list).includes(kind(g.target.n));
    c.lineCap = 'round'; c.strokeStyle = '#ffffffd0'; c.lineWidth = 2; c.setLineDash([2, 7]); c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke(); c.setLineDash([]);
    c.lineWidth = 2; c.strokeStyle = good ? '#fff' : '#ff4d5e'; c.beginPath(); c.arc(u, v, R * k, 0, 7); c.stroke();
    if (g.target && good) { const l = 26 * g.full + 5, [p, q] = place(g.target.x, g.target.y), [e, f] = place(g.target.x + g.nx * l, g.target.y + g.ny * l); c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(p, q); c.lineTo(e, f); c.stroke(); const [a, d] = place(g.x + g.tx * 16, g.y + g.ty * 16); c.strokeStyle = '#ffffff80'; c.lineWidth = 2; c.beginPath(); c.moveTo(u, v); c.lineTo(a, d); c.stroke(); } else if (!good) { c.lineWidth = 3; c.beginPath(); c.moveTo(u - 5, v - 5); c.lineTo(u + 5, v + 5); c.moveTo(u + 5, v - 5); c.lineTo(u - 5, v + 5); c.stroke(); }
  }
  // кий
  const back2 = cue ? cue.from * 26 * (1 - Math.min(1, cue.t / 0.13)) : pull * 26, dx = Math.cos(angle), dy = Math.sin(angle), near = R + 1 + back2;
  const P = (d) => place(b.x - dx * d, b.y - dy * d), draw = (a, z, w1, w2, color) => { const [ax, ay] = P(a), [zx, zy] = P(z), q = Math.atan2(zy - ay, zx - ax), nx = -Math.sin(q), ny = Math.cos(q); c.fillStyle = color; c.beginPath(); c.moveTo(ax + nx * w1, ay + ny * w1); c.lineTo(zx + nx * w2, zy + ny * w2); c.lineTo(zx - nx * w2, zy - ny * w2); c.lineTo(ax - nx * w1, ay - ny * w1); c.fill(); };
  c.save(); c.translate(5, 8); c.globalAlpha = 0.25; draw(near, near + 125, 0.6 * k, 1.3 * k, '#000'); c.restore(); c.globalAlpha = 1;
  draw(near, near + 1.6, 0.6 * k, 0.62 * k, '#3f8fe0'); draw(near + 1.6, near + 4, 0.62 * k, 0.65 * k, '#fff'); draw(near + 4, near + 74, 0.65 * k, 1 * k, '#f3c987'); draw(near + 74, near + 78, 1 * k, 1.02 * k, '#ffd23f'); draw(near + 78, near + 125, 1.02 * k, 1.35 * k, '#2b1430'); draw(near + 96, near + 99, 1.15 * k, 1.17 * k, '#ff5a7a');
}

// ---- управление ----
let grab = null;
canvas.addEventListener('pointerdown', (e) => {
  if (!ready() || grab) return;
  const [x, y] = back(e.clientX, e.clientY), b = list[0], near = Math.hypot(x - b.x, y - b.y);
  canvas.setPointerCapture(e.pointerId);
  grab = { id: e.pointerId, x: e.clientX, y: e.clientY, ball: m.hand && m.broken && near < R * 4, moved: false, a: Math.atan2(y - b.y, x - b.x), start: angle };
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse' && !grab && ready()) { return; }
  if (grab?.id !== e.pointerId || !ready()) return;
  if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return;
  grab.moved = true;
  const [x, y] = back(e.clientX, e.clientY), b = list[0];
  if (grab.ball) { const u = clamp(x, R + 0.1, W - R - 0.1), v = clamp(y, R + 0.1, H - R - 0.1); if (fits(list, u, v, b)) { b.x = u; b.y = v; } return; }
  const a = Math.atan2(y - b.y, x - b.x); // чем дальше палец от битка, тем точнее прицел
  angle += Math.atan2(Math.sin(a - grab.a), Math.cos(a - grab.a));
  grab.a = a;
});
const release = (e) => { if (grab?.id !== e.pointerId) return; const g = grab; grab = null; if (!g.moved && ready() && !g.ball && e.type === 'pointerup') { const [x, y] = back(e.clientX, e.clientY); angle = Math.atan2(y - list[0].y, x - list[0].x); tone(700, 700, 0.03, { loud: 0.1 }); } };
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
// сила: потянуть вниз и отпустить
const bar = $('.power');
let force = null;
bar.addEventListener('pointerdown', (e) => { if (!ready()) return; e.preventDefault(); bar.setPointerCapture(e.pointerId); force = { id: e.pointerId, y: e.clientY }; });
bar.addEventListener('pointermove', (e) => { if (force?.id === e.pointerId) pull = clamp((e.clientY - force.y) / (bar.clientHeight * 0.8), 0, 1); });
const shoot = (e) => { if (force?.id !== e.pointerId) return; force = null; if (e.type === 'pointerup' && pull > 0.04 && ready()) hitCue(35 + pull ** 1.35 * 585); pull = 0; };
bar.addEventListener('pointerup', shoot);
bar.addEventListener('pointercancel', shoot);
// точка удара
const dial = $('.spin');
const spinDot = () => { $('.spin i').style.transform = `translate(${side * 15}px,${-top * 15}px)`; $('#spin i').style.transform = `translate(${side * 78}px,${-top * 78}px)`; };
dial.onclick = () => { if (ready()) $('#spin').showModal(); };
$('#spin .big').addEventListener('pointerdown', (e) => { e.currentTarget.setPointerCapture(e.pointerId); aimSpin(e); });
$('#spin .big').addEventListener('pointermove', (e) => { if (e.buttons) aimSpin(e); });
function aimSpin(e) { const r = $('#spin .big').getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 78, y = -(e.clientY - r.top - r.height / 2) / 78; const d = Math.hypot(x, y); if (d > 0.8) { x *= 0.8 / d; y *= 0.8 / d; } side = x; top = y; spinDot(); }
$('#centre').onclick = () => { side = top = 0; spinDot(); };
let charge = 0;
const held = keys({ ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'l', ArrowDown: 'r', Space: 's', Escape: 'p', ShiftLeft: 'fine', ShiftRight: 'fine' }, { press(k) { if (k === 'p') covered() ? $('.cover .main')?.click() : pause(); }, release(k) { if (k === 's' && ready() && pull > 0.04) hitCue(35 + pull ** 1.35 * 585); if (k === 's') pull = charge = 0; } });
setInterval(() => { if (!ready()) return; if (held.l || held.r) angle += (!!held.l !== view.wide ? 1 : -1) * (held.fine ? 0.0012 : 0.012); if (held.s) { charge += 0.016 * 0.9; pull = 0.5 - 0.5 * Math.cos(charge * 2.4); } }, 16);

// ---- экраны ----
function pause() { if (mode !== 'play' || covered()) return; run.on = false; const go = () => { clear(); run.on = true; }; screen('pause', { title: 'Пауза', actions: [{ label: 'Продолжить', main: true, icon: 'play', run: go }, { label: 'Начать заново', run: () => { run.on = true; begin(); } }, { label: 'В меню', run: () => { run.on = true; menu(); } }] }); }
/** На заставке шары катаются сами. */
function show() { list = rack(); list[0].x += Math.random() * 30 - 15; strike(list[0], Math.PI / 2 + (Math.random() - 0.5) * 0.08, 560); show.t = 2.5; }
function menu() {
  mode = 'menu'; shot = brain = cue = null; delete document.body.dataset.live; run.on = true; show();
  const el = screen('menu', { title: 'Сукно', body: `<div class="lv" role="group" aria-label="Соперник">${LEVELS.map((l, i) => `<button type="button" data-l="${i}"><b>${l.name}</b><small>${l.note}</small></button>`).join('')}<button type="button" data-l="two"><b>Вдвоём</b><small>на одном телефоне</small></button></div><div class="cl" role="group" aria-label="Цвет сукна">${CLOTHS.map(([c], i) => `<button type="button" data-c="${i}" style="--c:${c}" aria-label="${['Зелёное', 'Синее', 'Красное', 'Фиолетовое'][i]}"></button>`).join('')}</div>`, actions: [{ label: 'Играть', main: true, run: begin }] });
  const mark = () => { $$('[data-l]', el).forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === (set.two ? 'two' : String(set.level)))); $$('[data-c]', el).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.c === set.cloth)); };
  el.onclick = (e) => { const b = e.target.closest('[data-l],[data-c]'); if (!b) return; if (b.dataset.l) { set.two = b.dataset.l === 'two'; if (!set.two) set.level = +b.dataset.l; } else { set.cloth = +b.dataset.c; layout(); } tone(500, 620, 0.06, { type: 'triangle', loud: 0.2 }); keep(); mark(); };
  mark();
}
hud(pause);
away(pause);
$('.spin').insertAdjacentHTML('beforeend', '<i></i>');
$('#spin .x').innerHTML = icon('close');
document.fonts?.load('800 20px Unbounded').then(() => { forget(); table = null; }).catch(() => {});
run.on = true;
menu();
