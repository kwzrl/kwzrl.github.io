// ASCII engine: paints a colored scene on a canvas and fits the real glyph
// shapes of every printable ASCII char into each cell (shape matching, not just
// brightness). Each char takes the ink-weighted color of its cell.

const GW = 9, GH = 15, SS = 4;                 // cell = 9x15 subpixels (Menlo advance ~0.602)
const FONT = 'Menlo, "DejaVu Sans Mono", "Courier New", monospace';
const CHARSETS = {
  all: (() => { let s = ''; for (let c = 33; c < 127; c++) s += String.fromCharCode(c); return s; })(),
  art: `.,:;'"\`^~-_=+*!|/\\()[]{}<>#%@&?$oO0xX8vVwW`,
};
const WEIGHT = 'bold';

function blurCell(a) {
  const o = new Float32Array(a.length);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    let s = 0, n = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const X = x + dx, Y = y + dy;
      if (X < 0 || Y < 0 || X >= GW || Y >= GH) continue;
      s += a[Y * GW + X]; n++;
    }
    o[y * GW + x] = s / n;
  }
  return o;
}

const _glyphs = {};
function glyphs(set = 'art') {
  if (_glyphs[set]) return _glyphs[set];
  const CHARSET = CHARSETS[set] || set;
  const c = document.createElement('canvas'); c.width = GW * SS; c.height = GH * SS;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `${WEIGHT} ${GH * SS}px ${FONT}`;
  const m = g.measureText('M');
  const asc = m.fontBoundingBoxAscent ?? GH * SS * .8, desc = m.fontBoundingBoxDescent ?? GH * SS * .2;
  const base = (GH * SS - (asc + desc)) / 2 + asc, sx = GW * SS / m.width;
  const list = [];
  for (const ch of CHARSET) {
    g.clearRect(0, 0, c.width, c.height);
    g.save(); g.scale(sx, 1); g.fillStyle = '#000'; g.fillText(ch, 0, base); g.restore();
    const d = g.getImageData(0, 0, c.width, c.height).data, a = new Float32Array(GW * GH);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let s = 0;
      for (let yy = 0; yy < SS; yy++) for (let xx = 0; xx < SS; xx++) s += d[((y * SS + yy) * c.width + x * SS + xx) * 4 + 3];
      a[y * GW + x] = s / (SS * SS * 255);
    }
    const b = blurCell(a); let mean = 0; for (const v of b) mean += v;
    list.push({ ch, a: b, mean: mean / b.length });
  }
  return (_glyphs[set] = { list, maxMean: Math.max(...list.map(o => o.mean)) });
}

function render(scene, cols, opts = {}) {
  const rows = Math.round(cols * 0.602 * (opts.ratio || 1.4));
  const W = cols * GW, H = rows * GH;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  const labels = [];
  const api = { GW, GH, W, H, label: (x, y, text, o = {}) => labels.push({ x, y, text, o }) };
  scene(g, W, H, api);

  const d = g.getImageData(0, 0, W, H).data;
  const base = opts.base ?? .2, gamma = opts.gamma ?? 1.35, edge = opts.edge ?? .9;
  const ink0 = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const a = d[i * 4 + 3] / 255; if (!a) continue;
    const L = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
    ink0[i] = a * (base + (1 - base) * Math.pow(1 - L, gamma));
  }
  const ink = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const e = Math.hypot(ink0[i + 1] - ink0[i - 1], ink0[i + W] - ink0[i - W]);
    ink[i] = Math.min(1, ink0[i] + edge * Math.min(1, e * 1.5));
  }

  const { list, maxMean } = glyphs(opts.charset), gain = maxMean * (opts.gain ?? 1.05);
  const T = new Float32Array(GW * GH), grid = [];
  const word = opts.typo, thr = opts.typoThr ?? .1; let wn = 0;
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let k = 0; k < cols; k++) {
      let sum = 0, cr = 0, cg = 0, cb = 0, cw = 0;
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const i = (r * GH + y) * W + k * GW + x, v = ink[i];
        T[y * GW + x] = v; sum += v;
        const a = d[i * 4 + 3];
        if (a) { const w = v * a; cr += d[i * 4] * w; cg += d[i * 4 + 1] * w; cb += d[i * 4 + 2] * w; cw += w; }
      }
      const mean = sum / (GW * GH), col = cw ? [cr / cw, cg / cw, cb / cw] : [0, 0, 0];
      if (word) {
        if (mean < thr) { row.push({ ch: ' ' }); continue; }
        const ch = word[wn++ % word.length];
        row.push({ ch: mean > (opts.upperThr ?? .38) ? ch.toUpperCase() : ch, col }); continue;
      }
      if (mean < .012) { row.push({ ch: ' ' }); continue; }
      const B = blurCell(T);
      let bestE = 0; for (let j = 0; j < B.length; j++) { B[j] *= gain; bestE += B[j] * B[j]; }
      let best = ' ';
      for (const gl of list) {
        const a = gl.a; let e = 0;
        for (let j = 0; j < a.length; j++) { const q = B[j] - a[j]; e += q * q; if (e >= bestE) break; }
        if (e < bestE) { bestE = e; best = gl.ch; }
      }
      row.push({ ch: best, col });
    }
    grid.push(row);
  }
  for (const L of labels) {
    const row = Math.round(L.y / GH), len = L.text.length;
    let col = Math.round(L.x / GW);
    if (L.o.align === 'right') col -= len; else if (L.o.align === 'center') col -= Math.round(len / 2);
    if (row < 0 || row >= rows) continue;
    for (let j = -1; j <= len; j++) {
      const k = col + j; if (k < 0 || k >= cols) continue;
      grid[row][k] = (j < 0 || j === len) ? { ch: ' ' } : { ch: L.text[j], col: L.o.rgb || [70, 70, 70], fixed: true };
    }
  }
  return { grid, cols, rows, canvas: c };
}

// keep characters readable on white: cap lightness, lift saturation a bit
function toHex(c, lmax, sat) {
  let [r, g, b] = c.map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0, l = (mx + mn) / 2;
  if (mx !== mn) {
    const dd = mx - mn; s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn);
    h = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h /= 6;
  }
  l = Math.min(l, lmax); s = Math.min(1, s * sat);
  const f = (p, q, t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  if (s === 0) r = g = b = l; else {
    const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
    r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3);
  }
  const Q = v => Math.min(255, Math.round(v * 255 / 6) * 6).toString(16).padStart(2, '0');
  return '#' + Q(r) + Q(g) + Q(b);
}

function toHTML({ grid }, opts = {}) {
  const lmax = opts.lmax ?? .6, sat = opts.sat ?? 1.08, ink = opts.ink;
  const esc = ch => ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '&' ? '&amp;' : ch;
  return grid.map(row => {
    let out = '', cur = null, buf = '';
    let end = row.length; while (end > 0 && row[end - 1].ch === ' ') end--;
    for (let k = 0; k < end; k++) {
      const cell = row[k];
      const hex = cell.ch === ' ' ? cur : (cell.fixed ? '#3a3a3a' : ink || toHex(cell.col, lmax, sat));
      if (hex !== cur) { if (buf) out += cur ? `<span style="color:${cur}">${buf}</span>` : buf; buf = ''; cur = hex; }
      buf += esc(cell.ch);
    }
    if (buf) out += cur ? `<span style="color:${cur}">${buf}</span>` : buf;
    return out;
  }).join('\n');
}
