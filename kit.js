// Общие мелочи интерфейса: поиск элементов, хранение, уведомления, файлы, значки.
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
export const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const plural = (n, one, few, many) => {
  const a = Math.abs(n) % 100, b = a % 10;
  return `${n} ${a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many}`;
};
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const PATHS = {
  plus: 'M12 5v14M5 12h14', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.500 4.500L19 7.500', search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', download: 'M12 4v11M7 10.500l5 5 5-5M5 20h14', upload: 'M12 15.500V4.500M7 9l5-5 5 5M5 20h14', copy: 'M9 9h10v11H9zM5 15V4h10',
  play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', skip: 'M6 5l9 7-9 7zM18 5v14', lock: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3', unlock: 'M6 11h12v9H6zM8.500 11V7.500a3.500 3.500 0 0 1 6.800-1.200',
  shuffle: 'M4 7h3.500l8 10H20M4 17h3.500l2.500-3M13.500 9.500l2-2.500H20M17.500 4.500L20 7l-2.500 2.500M17.500 14.500L20 17l-2.500 2.500', pin: 'M9 4h6l-1 6 3.500 3.500h-11L10 10zM12 13.500V20', more: 'M5 12h.01M12 12h.01M19 12h.01',
  left: 'M14.500 5l-7 7 7 7', right: 'M9.500 5l7 7-7 7', up: 'M5 14.500l7-7 7 7', down: 'M5 9.500l7 7 7-7', undo: 'M8.500 5L4 9.500 8.500 14M4.500 9.500H14a5.500 5.500 0 0 1 0 11h-4', edit: 'M5 19l1-4L16.500 4.500l3 3L9 18z',
  calendar: 'M4 6h16v14H4zM4 10.500h16M8 3.500V7M16 3.500V7', home: 'M4 11l8-7 8 7M6.500 9.500V20h11V9.500', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5', eye: 'M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z', reset: 'M5 12a7 7 0 1 0 2.200-5M5 4v4.500h4.500', image: 'M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15 9h.01', redo: 'M15.500 5L20 9.500 15.500 14M19.500 9.500H10a5.500 5.500 0 0 0 0 11h4',
  stop: 'M6.500 6.500h11v11h-11z',
  brush: 'M20 4c-5 1-9 5-11 8l3 3c3-2 7-6 8-11zM9 12c-3 0-4.200 2-4.200 4 0 1.500-.8 2.500-1.800 3 4 1.500 8.300 0 9-4',
  eraser: 'M8.500 19.500l-5-5L13 5l7 7-7.500 7.500zM8 9.500l7 7M11 19.500h9',
  bucket: 'M11 3l8.500 8.500L12 19l-8.500-8.500zM8 6L5 3M4 11h15M20.500 15.500s-1.700 2.200-1.700 3.400a1.700 1.700 0 0 0 3.400 0c0-1.200-1.700-3.400-1.700-3.400z',
  pipette: 'M12 7l5 5M14.500 9.500L7 17l-3 3 1-4 7.500-7.500M14 7l2.300-2.300a2.100 2.100 0 0 1 3 3L17 10',
  line: 'M5 19L19 5',
  rect: 'M5 5h14v14H5z',
  circle: 'M12 4.500a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15z',
  move: 'M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 9.700h4M4 14.300h4M16 9.700h4M16 14.300h4',
  grid: 'M4 4h16v16H4zM4 9.300h16M4 14.700h16M9.300 4v16M14.700 4v16',
  palette: 'M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2.200-.6-1.500.4-2.800 2-2.800h2.200a3 3 0 0 0 2.800-3.300A8.700 8.700 0 0 0 12 3.500zM8 10h.01M12 7.500h.01M16 10h.01M8 14.500h.01',
  sliders: 'M4 8h9M17 8h3M4 16h3M11 16h9M15 5.500v5M9 13.500v5',
  video: 'M3.500 6.500h11v11h-11zM14.500 10.500l6-3.500v10l-6-3.500',
  mic: 'M12 3.500a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3zM5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21',
  music: 'M9 17.500V5.500l10-2v12M9 17.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  shrink: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  leaf: 'M5 19.500C5 9.500 11 4.500 20 4.500 20 14 15 19 8 18M5 19.500c2-5 5-8 9-9.500',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400',
  moon: 'M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z',
  snow: 'M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500',
  planet: 'M12 5.800a6.200 6.200 0 1 0 0 12.400 6.200 6.200 0 0 0 0-12.400zM6.200 9.600c-2.800 2.100-4.400 4.300-3.700 5.600 1.100 1.900 6.200 1 11.400-2s8.500-7 7.400-8.900c-.7-1.300-3.400-1.300-6.700-.2',
  wave: 'M3 9c3-4 6-4 9 0s6 4 9 0M3 16c3-4 6-4 9 0s6 4 9 0',
  drop: 'M12 3.500s6.500 7 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10.500 12 3.500 12 3.500z',
  spark: 'M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z',
  star: 'M12 3.500l2.600 5.600 6 .7-4.500 4.100 1.300 6-5.400-3.100-5.400 3.100 1.300-6L3.400 9.800l6-.7z',
  heart: 'M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 6.900 4.500 4.500 0 0 1 20.500 9C20.500 15 12 20 12 20z',
  mirror: 'M12 3v18M9 7L4 17h5zM15 7l5 10h-5z',
  spin: 'M20 12a8 8 0 1 1-2.500-5.800M20 3.500V8h-4.500',
  link: 'M10 14a4 4 0 0 0 5.700 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
  phone: 'M7.500 3h9v18h-9zM11 18h2',
  screen: 'M3.500 5h17v11h-17zM9 20h6M12 16v4',
  flower: 'M12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM12 9.500C9 6 10 3 12 3s3 3 0 6.500M14.400 11.300c1.500-4.300 4.700-4.300 5.300-2.400s-1.600 4-5.300 3.200M13.500 14c4.500 0 6 2.600 4.800 4.200s-4.200.6-4.800-4.200M10.500 14c-.6 4.800-3.600 5.800-4.800 4.200S6 14 10.500 14M9.600 12.100c-3.700.8-5.900-1.300-5.300-3.200s3.800-1.900 5.300 2.400',
  tree: 'M12 21v-7M12 3.500c-3 0-4.500 2-4.300 4C5.500 8 4.500 9.500 4.800 11.300 5.100 13 6.500 14 8.500 14h7c2 0 3.400-1 3.700-2.700.3-1.800-.7-3.300-2.900-3.800.2-2-1.300-4-4.300-4z',
  volume: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11',
  mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  repeat: 'M4 11V9.500A3.500 3.500 0 0 1 7.500 6H19M16 3l3 3-3 3M20 13v1.500a3.500 3.500 0 0 1-3.500 3.500H5M8 21l-3-3 3-3',
  camera: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  layers: 'M12 4l8.500 4.500L12 13 3.500 8.500zM3.500 12.500L12 17l8.500-4.500M3.500 16.500L12 21l8.500-4.500',
  share: 'M12 15V4M8 8l4-4 4 4M5 12v8h14v-8',
  dice: 'M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01',
  plusone: 'M9 9h10v10H9zM5 15V5h10M14 11.500v5M11.500 14h5',
  minus: 'M5 12h14',
  menu: 'M4 7h16M4 12h16M4 17h16',
};
export const icon = (name, size = 22) => `<svg class="ico" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="${name === 'more' ? 3 : 2.200}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;
export const icons = (root = document) => $$('[data-icon]', root).forEach((el) => { el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)); el.removeAttribute('data-icon'); });

let timer;
export function toast(text, action) {
  let el = $('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  const host = $('dialog[open]') || document.body;
  if (el.parentNode !== host) host.append(el);
  el.replaceChildren(text);
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.onclick = () => { el.classList.remove('on'); action.run(); };
    el.append(b);
  }
  requestAnimationFrame(() => el.classList.add('on'));
  clearTimeout(timer);
  timer = setTimeout(() => el.classList.remove('on'), action ? 7000 : 3200);
}

export async function give(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}
export async function copy(text, done = 'Скопировано') {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.cssText = 'position:fixed;opacity:0';
    ($('dialog[open]') || document.body).append(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    if (!ok) return toast('Браузер не дал скопировать');
  }
  toast(done);
}
export const pickFile = (accept, multiple = false) => new Promise((done) => {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = accept;
  i.multiple = multiple;
  i.onchange = () => done([...i.files]);
  i.click();
});
// закрытие окна по клику мимо него и по кнопкам с data-close
document.addEventListener('click', (e) => {
  if (e.target.matches?.('dialog[open]')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
  if (e.target.closest?.('[data-close]')) e.target.closest('dialog').close();
});
