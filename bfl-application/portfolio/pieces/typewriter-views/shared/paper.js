// Procedural paper: a tileable texture with mottling (uneven pulp), fibres, grain and specks.

import { rng, fbm, noise2, clamp } from './rand.js?v=final-r6';

/**
 * @returns {HTMLCanvasElement} tileable paper texture
 */
export function paperTile({ size = 768, seed = 3, tone = [236, 232, 222], mottle = 0.05, grain = 0.05, fibres = 1, specks = 1 } = {}) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const cx = cv.getContext('2d');
  const img = cx.createImageData(size, size);
  const d = img.data;
  const P1 = 6, P2 = 24; // periods in lattice cells -> tileable
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const m = fbm(u * P1, v * P1, seed, 3, P1) - 0.5;           // pulp clouds
      const f = fbm(u * P2, v * P2, seed + 9, 2, P2) - 0.5;       // finer felt
      const g = noise2(x * 0.9, y * 0.9, seed + 3, Math.round(size * 0.9)) - 0.5; // grain
      const l = 1 + m * mottle * 2 + f * mottle + g * grain;
      const i = (y * size + x) * 4;
      d[i] = clamp(tone[0] * l, 0, 255); d[i + 1] = clamp(tone[1] * l, 0, 255); d[i + 2] = clamp(tone[2] * (l * 0.98 + 0.02), 0, 255); d[i + 3] = 255;
    }
  }
  cx.putImageData(img, 0, 0);
  const r = rng(seed * 31 + 1);
  // fibres: short thin curves, both darker and lighter than the sheet, drawn wrapped
  const drawWrapped = (fn) => { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { cx.save(); cx.translate(ox, oy); fn(); cx.restore(); } };
  const nF = Math.round(size * size / 900 * fibres);
  for (let k = 0; k < nF; k++) {
    const x = r() * size, y = r() * size, len = 4 + r() * 22, a = r() * Math.PI * 2, bend = (r() - 0.5) * 1.2;
    const dark = r() < 0.6;
    const col = dark ? `rgba(90,80,60,${0.03 + r() * 0.06})` : `rgba(255,255,250,${0.05 + r() * 0.1})`;
    const w = 0.4 + r() * 0.7;
    drawWrapped(() => {
      cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath();
      cx.moveTo(x, y);
      cx.quadraticCurveTo(x + Math.cos(a + bend) * len * 0.5, y + Math.sin(a + bend) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len);
      cx.stroke();
    });
  }
  // specks of dust / pulp
  const nS = Math.round(size * size / 9000 * specks);
  for (let k = 0; k < nS; k++) {
    const x = r() * size, y = r() * size, rad = 0.3 + r() * r() * 1.4;
    const col = `rgba(${60 + r() * 40},${50 + r() * 30},${40 + r() * 20},${0.12 + r() * 0.3})`;
    drawWrapped(() => { cx.fillStyle = col; cx.beginPath(); cx.arc(x, y, rad, 0, Math.PI * 2); cx.fill(); });
  }
  return cv;
}

export function paperURL(opts) {
  return new Promise(res => paperTile(opts).toBlob(b => res(URL.createObjectURL(b)), 'image/png'));
}
