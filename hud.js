// Верхняя строка: звук и пауза. Работает одинаково во всех играх.
import { $, icon } from './kit.js';
import { isMuted, mute } from './sound.js';

export function hud(pause) {
  const s = $('#sound'), p = $('#pause');
  const show = () => { s.innerHTML = icon(isMuted() ? 'mute' : 'volume'); s.setAttribute('aria-label', isMuted() ? 'Включить звук' : 'Выключить звук'); };
  s.onclick = () => { mute(!isMuted()); show(); s.blur(); };
  show();
  if (p) { p.innerHTML = icon('pause'); p.setAttribute('aria-label', 'Пауза'); p.onclick = () => { p.blur(); pause(); }; }
}
