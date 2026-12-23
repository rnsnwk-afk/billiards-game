// Шары рисуются по точкам: у каждого есть свет, блик, полоса и номер, который крутится вместе с шаром.
const COLORS = [null, [255, 205, 30], [35, 90, 225], [235, 45, 50], [120, 50, 170], [255, 120, 25], [20, 150, 90], [150, 25, 45], [28, 28, 38]];
const digits = {};
function digit(n) { // номер заранее рисуется на маленьком холсте
  if (digits[n]) return digits[n];
  const c = document.createElement('canvas'); c.width = c.height = 48;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `800 ${n > 9 ? 27 : 33}px Unbounded, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 24, 26);
  const d = g.getImageData(0, 0, 48, 48).data;
  return (digits[n] = Uint8Array.from({ length: 2304 }, (_, i) => d[i * 4 + 3]));
}
export const forget = () => { for (const k in digits) delete digits[k]; };

export function painter(px) {
  const size = Math.max(8, Math.ceil(px * 2) + 2), cache = new Map(), mid = size / 2, pre = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5 - mid) / px, v = (y + 0.5 - mid) / px, q = u * u + v * v, edge = Math.min(1, Math.max(0, (1 - Math.sqrt(q)) * px + 0.5));
    if (!edge) continue;
    const w = Math.sqrt(Math.max(0, 1 - q)), light = Math.max(0, u * -0.42 + v * -0.55 + w * 0.72), shine = Math.max(0, u * -0.3 + v * -0.42 + w * 0.86) ** 60, rim = (1 - w) ** 3 * 0.35;
    pre.push([(y * size + x) * 4, u, v, w, 0.36 + light * 0.72, shine * 235 + rim * 90, edge * 255]);
  }
  /** Картинка шара с поворотом m (матрица 3×3). Пересчитывается, только когда шар повернулся. */
  return function get(b) {
    let e = cache.get(b.n);
    if (!e) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); e = { c, g, data: g.createImageData(size, size), m: null }; cache.set(b.n, e); }
    if (e.m === b.m) return e.c;
    e.m = b.m;
    const { m, n } = b, d = e.data.data, col = COLORS[n > 8 ? n - 8 : n], num = n ? digit(n) : null, stripe = n > 8;
    for (const [i, u, v, w, k, s, a] of pre) {
      // точка на поверхности в осях самого шара
      const x = m[0] * u + m[3] * v + m[6] * w, y = m[1] * u + m[4] * v + m[7] * w, z = m[2] * u + m[5] * v + m[8] * w;
      let r = 252, g = 248, h = 236;
      if (!n) { if (x * x + y * y < 0.022 || y * y + z * z < 0.022 || x * x + z * z < 0.022) { r = 225; g = 50; h = 60; } } else {
        const spot = x * x + y * y < 0.2;
        if (!spot && (!stripe || Math.abs(y) < 0.56)) [r, g, h] = col;
        if (spot) { const q = num[((y * 48 + 24) | 0) * 48 + (((z < 0 ? -x : x) * 48 + 24) | 0)] / 255; r = g = h = 252 - q * 225; }
      }
      d[i] = r * k + s; d[i + 1] = g * k + s; d[i + 2] = h * k + s; d[i + 3] = a;
    }
    e.g.putImageData(e.data, 0, 0);
    return e.c;
  };
}
