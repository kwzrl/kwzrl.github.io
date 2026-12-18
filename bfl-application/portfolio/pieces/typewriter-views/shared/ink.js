// Ink from a fabric ribbon, pressed into paper by a metal slug.
//
// What makes a real typescript look real, and what this file models:
// - every typebar is bent a little differently: each letter sits a bit high/low/rotated, the same way every time
// - the slug hits at a slight angle: one side of each letter prints heavier, also the same way every time
// - the force of the finger changes the darkness (pinky letters are lighter)
// - the ribbon is woven fabric: fine cross-hatch texture, and it runs dry in patches
// - paper fibres make the edges ragged and bleed a little ink around the stroke
// - ink is squeezed to the edges of the slug, so outlines print darker than the middle
// - small counters (e, a, o) clog with old ink; some slugs have a chip missing
// - overstrikes (bold by double strike, corrections) accumulate ink

import { hash, rng, gauss, noise2, fbm, clamp, smooth } from './rand.js?v=final-r6';

const COUNTERS = new Set('aeobdgpqABDOPQR04689&@%');

export class Ink {
  /**
   * @param {object} o
   * @param {string} o.font   font family (a clean typewriter face; the wear is added here)
   * @param {number} o.size   type size in CSS px
   * @param {number} o.seed   machine identity (same seed = same machine flaws)
   * @param {number} o.wear   0 new machine .. 1 old tired machine
   * @param {number} o.ribbon 0 dry .. 1 fresh ribbon
   * @param {number[]} o.color ink rgb
   */
  constructor({ font = 'Courier Prime', size = 24, seed = 7, wear = 0.5, ribbon = 0.8, color = [26, 23, 25], weight = 400, look = {} } = {}) {
    this.font = font; this.size = size; this.seed = seed; this.wear = wear; this.ribbon = ribbon; this.color = color; this.weight = weight;
    // look: spread = ink spread (px), thresh = slug edge (lower = fatter), rough = ragged edges, weave/grain = ribbon texture
    Object.assign(this, { spread: 0.85, thresh: 0.4, rough: 0.6, weave: 0.28, grain: 0.32 }, look);
    this._traits = new Map();
    this.strikes = 0;
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${weight} ${size}px "${font}"`;
    this.pitch = c.measureText('M').width; // monospaced advance in CSS px
    this._cv = document.createElement('canvas');
    this._cx = this._cv.getContext('2d', { willReadFrequently: true });
    this._out = document.createElement('canvas');
    this._ox = this._out.getContext('2d');
  }

  traits(ch) {
    let t = this._traits.get(ch);
    if (t) return t;
    const r = rng(ch.charCodeAt(0) * 9973 + this.seed * 7919);
    const w = this.wear;
    t = {
      dx: gauss(r) * 0.018 * (0.5 + w),
      dy: gauss(r) * 0.026 * (0.4 + w) + (r() < 0.12 * w ? (r() - 0.5) * 0.07 : 0), // a few letters clearly "jump"
      rot: gauss(r) * 0.75 * (0.4 + w) * Math.PI / 180,
      tiltA: r() * Math.PI * 2,
      tiltK: 0.12 + r() * 0.38 * (0.5 + w),
      clog: COUNTERS.has(ch) && r() < 0.35 * (0.3 + w) ? 0.35 + r() * 0.55 : 0,
      chip: r() < 0.16 * w ? { x: r(), y: r(), r: 0.05 + r() * 0.07 } : null,
      strength: 1,
    };
    this._traits.set(ch, t);
    return t;
  }

  /**
   * Print one character.
   * @param {CanvasRenderingContext2D} ctx target (identity transform), device pixels
   * @param {string} ch
   * @param {number} x left of the cell, CSS px
   * @param {number} y baseline, CSS px
   * @param {object} o
   * @param {number} o.scale device px per CSS px of the target
   * @param {number} o.force finger force 0.5..1.3
   * @param {number} o.lift ink density multiplier (e.g. second strike of a bold)
   */
  stamp(ctx, ch, x, y, { scale = 1, force = 1, lift = 1, jitter = 1 } = {}) {
    if (ch === ' ' || ch === '\n') return;
    this.strikes++;
    const s = scale, size = this.size, em = size * s;
    const t = this.traits(ch);
    const r = rng((this.strikes * 7 + ch.charCodeAt(0)) * 131 + this.seed);
    const W = Math.ceil(em * 1.25), H = Math.ceil(em * 1.6);
    const ox = Math.round(em * 0.32), oy = Math.round(em * 1.12); // cell origin inside the scratch canvas
    const cv = this._cv, cx = this._cx;
    if (cv.width < W || cv.height < H) { cv.width = W; cv.height = H; this._out.width = W; this._out.height = H; }
    cx.setTransform(1, 0, 0, 1, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    const jx = gauss(r) * 0.006 * jitter, jy = gauss(r) * 0.008 * jitter;
    const cxp = ox + this.pitch * s * 0.5, cyp = oy - em * 0.32;
    cx.translate(cxp, cyp);
    cx.rotate(t.rot + gauss(r) * 0.0025 * jitter);
    cx.translate(-cxp, -cyp);
    cx.font = `${this.weight} ${em}px "${this.font}"`;
    cx.fillStyle = '#000';
    cx.textBaseline = 'alphabetic';
    cx.fillText(ch, ox + (t.dx + jx) * em, oy + (t.dy + jy) * em);
    const img = cx.getImageData(0, 0, W, H);
    const n = W * H;
    const A = new Float32Array(n);
    for (let i = 0; i < n; i++) A[i] = img.data[i * 4 + 3] / 255;

    // clogged counters: a wide blur, thresholded, fills the small holes
    let base = A;
    if (t.clog) {
      const big = blur(A, W, H, Math.max(1, Math.round(em * 0.055)));
      base = new Float32Array(n);
      for (let i = 0; i < n; i++) base[i] = Math.max(A[i], smooth(0.42, 0.62, big[i]) * t.clog);
    }
    const soft = blur(base, W, H, Math.max(1, Math.round(this.spread * s)));
    const bleed = blur(A, W, H, Math.max(1, Math.round(1.6 * s)));

    // per-strike constants
    const f = clamp(force, 0.4, 1.4);
    const ribbon = this.ribbon * (0.92 + r() * 0.1);
    const weaveK = (Math.PI * 2) / Math.max(2.2, size * 0.052 * s);
    const weaveOff = r() * 100;
    const starveSeed = Math.floor(r() * 1e6);
    const ca = Math.cos(t.tiltA), sa = Math.sin(t.tiltA);
    const gx = Math.round(x * s), gy = Math.round(y * s);
    const fibre = 1.5 * s; // edge roughness scale follows the paper, not the glyph
    const chip = t.chip;
    const out = this._ox.createImageData(W, H);
    const od = out.data;
    const [cr, cg, cb] = this.color;
    for (let py = 0; py < H; py++) {
      const v = (py - (oy - em * 0.7)) / (em * 0.75);
      for (let px = 0; px < W; px++) {
        const i = py * W + px;
        const b = soft[i];
        const bl = bleed[i];
        if (b < 0.01 && bl < 0.02) continue;
        const u = (px - ox) / (this.pitch * s);
        const X = gx + px - ox, Y = gy + py - oy; // absolute paper coords
        const p = f * (1 + t.tiltK * ((u - 0.5) * ca + (v - 0.5) * sa) * 2);
        const th = this.thresh - 0.24 * (p - 1);
        const nEdge = noise2(X / fibre, Y / fibre, 11) * 0.6 + noise2(X / (fibre * 0.45), Y / (fibre * 0.45), 23 + starveSeed % 7) * 0.4;
        let a = smooth(th - 0.16, th + 0.16, b + (nEdge - 0.5) * this.rough);
        // ink squeezed to the outline of the slug
        const edge = a * (1 - a) * 4;
        // woven ribbon
        const wu = (px + py) * weaveK + weaveOff, wv = (px - py) * weaveK;
        const weave = 1 - this.weave + this.weave * (0.5 + 0.5 * Math.sin(wu) * Math.sin(wv));
        // ink sits on the fibres as fine grain
        const grain = 1 - this.grain + this.grain * noise2(X / (0.7 * s), Y / (0.7 * s), 41 + (starveSeed & 3));
        // dry patches of the ribbon
        const starve = smooth(0.5, 0.85, fbm(px / (em * 0.22), py / (em * 0.22), starveSeed, 2)) * (1 - ribbon) * 1.3;
        const dens = (0.62 + 0.38 * Math.min(p, 1.35)) * ribbon * weave * grain * (1 - starve) * lift;
        let alpha = clamp(a * dens + edge * 0.22 * dens);
        if (chip) {
          const dxp = u - chip.x, dyp = v - chip.y;
          alpha *= smooth(chip.r * 0.6, chip.r, Math.sqrt(dxp * dxp + dyp * dyp));
        }
        // ink wicking into the paper fibres around the stroke
        const wick = bl * 0.12 * (0.5 + noise2(X / (2.5 * s), Y / (2.5 * s), 5)) * dens;
        alpha = 1 - (1 - alpha) * (1 - wick);
        if (alpha < 0.004) continue;
        const k = i * 4;
        od[k] = cr; od[k + 1] = cg; od[k + 2] = cb; od[k + 3] = Math.round(alpha * 255);
      }
    }
    this._ox.putImageData(out, 0, 0);
    ctx.drawImage(this._out, 0, 0, W, H, gx - ox, gy - oy, W, H);
  }
}

/** Separable box blur, two passes (close to gaussian). */
export function blur(src, W, H, r) {
  let a = src, b = new Float32Array(src.length);
  for (let pass = 0; pass < 2; pass++) {
    // horizontal
    for (let y = 0; y < H; y++) {
      let acc = 0; const row = y * W;
      for (let x = -r; x <= r; x++) acc += a[row + clampI(x, W)];
      for (let x = 0; x < W; x++) {
        b[row + x] = acc / (2 * r + 1);
        acc += a[row + clampI(x + r + 1, W)] - a[row + clampI(x - r, W)];
      }
    }
    // vertical
    const c = new Float32Array(src.length);
    for (let x = 0; x < W; x++) {
      let acc = 0;
      for (let y = -r; y <= r; y++) acc += b[clampI(y, H) * W + x];
      for (let y = 0; y < H; y++) {
        c[y * W + x] = acc / (2 * r + 1);
        acc += b[clampI(y + r + 1, H) * W + x] - b[clampI(y - r, H) * W + x];
      }
    }
    a = c;
  }
  return a;
}
const clampI = (v, n) => (v < 0 ? 0 : v >= n ? n - 1 : v);

export async function loadFonts() {
  const base = new URL('./fonts/', import.meta.url);
  const faces = [
    ['Courier Prime', 'courier-prime-latin-400-normal.woff2', 400],
    ['Courier Prime', 'courier-prime-latin-700-normal.woff2', 700],
    ['Cutive Mono', 'cutive-mono-latin-400-normal.woff2', 400],
    ['Special Elite', 'special-elite-latin-400-normal.woff2', 400],
  ];
  await Promise.all(faces.map(async ([fam, file, weight]) => {
    const f = new FontFace(fam, `url(${new URL(file, base)})`, { weight: String(weight) });
    await f.load(); document.fonts.add(f);
  }));
}
