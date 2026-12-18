// Drawing kit: petals, leaves, tapered stems, helpers.
const TAU = Math.PI * 2;
function RNG(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function lg(g, x0, y0, x1, y1, st) { const q = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of st) q.addColorStop(o, c); return q; }
function rg(g, x, y, r, st, r0 = 0, fx = x, fy = y) { const q = g.createRadialGradient(fx, fy, r0, x, y, r); for (const [o, c] of st) q.addColorStop(o, c); return q; }
function bez(P, t) { const u = 1 - t; return [u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0], u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1]]; }
function bezN(P, t) { const a = bez(P, Math.max(0, t - 1e-3)), b = bez(P, Math.min(1, t + 1e-3)); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }
function circle(g, x, y, r, fill) { g.beginPath(); g.arc(x, y, Math.max(.01, r), 0, TAU); g.fillStyle = fill; g.fill(); }

// tapered stem along a cubic bezier, with highlight line and optional hairs
function stem(g, P, w0, w1, col, hl, o = {}) {
  const N = 90, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = bez(P, t), n = bezN(P, t), w = (w0 + (w1 - w0) * t) / 2;
    L.push([p[0] + n[0] * w, p[1] + n[1] * w]); R.push([p[0] - n[0] * w, p[1] - n[1] * w]);
  }
  g.beginPath(); g.moveTo(...L[0]); L.forEach(p => g.lineTo(...p));
  for (let i = R.length - 1; i >= 0; i--) g.lineTo(...R[i]);
  g.closePath(); g.fillStyle = col; g.fill();
  if (hl) {
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = bez(P, t), n = bezN(P, t), w = (w0 + (w1 - w0) * t) / 2 * .42;
      i ? g.lineTo(p[0] + n[0] * w, p[1] + n[1] * w) : g.moveTo(p[0] + n[0] * w, p[1] + n[1] * w);
    }
    g.strokeStyle = hl; g.lineWidth = (w0 + w1) / 2 * .22; g.lineCap = 'round'; g.stroke();
  }
  if (o.hairs) {
    const r = RNG(o.seed || 3);
    g.strokeStyle = o.hairCol || hl; g.lineWidth = o.hairW || 1;
    for (let i = 0; i < o.hairs; i++) {
      const t = r(), p = bez(P, t), n = bezN(P, t), s = r() < .5 ? 1 : -1, w = (w0 + (w1 - w0) * t) / 2;
      g.beginPath(); g.moveTo(p[0] + n[0] * w * s, p[1] + n[1] * w * s);
      g.lineTo(p[0] + n[0] * (w + o.hairLen) * s, p[1] + n[1] * (w + o.hairLen) * s - o.hairLen * .7); g.stroke();
    }
  }
}

function petalPath(g, shape, len, wid, notch = 0) {
  g.beginPath();
  if (shape === 'pointed') {
    g.moveTo(0, 0); g.bezierCurveTo(len*.25, -wid*1.05, len*.72, -wid*.85, len, 0); g.bezierCurveTo(len*.72, wid*.85, len*.25, wid*1.05, 0, 0);
  } else if (shape === 'round') {
    g.moveTo(0, 0); g.bezierCurveTo(len*.05, -wid*.9, len*1.05, -wid*1.25, len, 0); g.bezierCurveTo(len*1.05, wid*1.25, len*.05, wid*.9, 0, 0);
  } else if (shape === 'heart') {
    g.moveTo(0, 0); g.bezierCurveTo(len*.25, -wid*.55, len*.75, -wid*1.15, len*.96, -wid*.42);
    g.quadraticCurveTo(len*1.01, -wid*.08, len*(1 - notch), 0);
    g.quadraticCurveTo(len*1.01, wid*.08, len*.96, wid*.42); g.bezierCurveTo(len*.75, wid*1.15, len*.25, wid*.55, 0, 0);
  } else if (shape === 'strap') {
    g.moveTo(0, -wid*.35); g.bezierCurveTo(len*.3, -wid, len*.8, -wid, len*.97, -wid*.7);
    g.quadraticCurveTo(len*1.02, -wid*.2, len*(1 - notch), 0); g.quadraticCurveTo(len*1.02, wid*.2, len*.97, wid*.7);
    g.bezierCurveTo(len*.8, wid, len*.3, wid, 0, wid*.35);
  }
  g.closePath();
}
function petal(g, len, wid, o) {
  const sh = o.shape || 'pointed';
  petalPath(g, sh, len, wid, o.notch || 0);
  g.fillStyle = lg(g, 0, 0, len, 0, o.stops); g.fill();
  if (o.shade || o.vein) {
    g.save(); petalPath(g, sh, len, wid, o.notch || 0); g.clip();
    if (o.shade) { g.fillStyle = o.shade; g.fillRect(0, wid * .15, len * 1.1, wid * 1.3); }
    if (o.vein) {
      g.strokeStyle = o.vein; g.lineWidth = o.vw || Math.max(.8, wid * .06); const nv = o.nv || 3;
      for (let k = -nv; k <= nv; k++) { g.beginPath(); g.moveTo(len * .04, 0); g.quadraticCurveTo(len * .5, k / nv * wid * .55, len * .93, k / nv * wid * .75); g.stroke(); }
    }
    g.restore();
  }
  if (o.rim) { petalPath(g, sh, len, wid, o.notch || 0); g.strokeStyle = o.rim; g.lineWidth = o.rw || 1; g.stroke(); }
}

function leafPts(len, wid, o) {
  const N = o.teeth ? o.teeth * 6 : 60, up = [], dn = [], mid = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    let w = wid * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, o.k || .75))), o.p || .9);
    if (o.teeth && t > .04 && t < .97) { const ph = (t * o.teeth) % 1; w *= o.teethDir ? 1 - (o.serr || .1) * (1 - ph) : 1 - (o.serr || .1) * ph; }
    const b = (o.curl || 0) * wid * Math.sin(Math.PI * t);
    up.push([len * t, b - w]); dn.push([len * t, b + w]); mid.push([len * t, b]);
  }
  return { up, dn, mid, N };
}
function leaf(g, x, y, len, wid, ang, o) {
  const { up, dn, mid, N } = leafPts(len, wid, o);
  g.save(); g.translate(x, y); g.rotate(ang); if (o.flip) g.scale(1, -1);
  const path = () => { g.beginPath(); g.moveTo(0, 0); for (const p of up) g.lineTo(p[0], p[1]); for (let i = dn.length - 1; i >= 0; i--) g.lineTo(dn[i][0], dn[i][1]); g.closePath(); };
  path(); g.fillStyle = o.c; g.fill();
  g.save(); path(); g.clip();
  g.beginPath(); g.moveTo(0, 0); for (const p of up) g.lineTo(...p); for (let i = mid.length - 1; i >= 0; i--) g.lineTo(...mid[i]); g.closePath();
  g.fillStyle = o.l; g.fill();
  const vw = o.vw || Math.max(1, wid * .06); g.strokeStyle = o.v; g.lineCap = 'round';
  g.lineWidth = vw; g.beginPath(); mid.forEach((p, i) => i ? g.lineTo(p[0] * .97, p[1]) : g.moveTo(...p)); g.stroke();
  g.lineWidth = vw * .55; const nv = o.veins ?? 7;
  for (let k = 1; k <= nv; k++) {
    const t = k / (nv + 1) * .92, m = mid[Math.round(t * N)];
    for (const side of [up, dn]) {
      const e = side[Math.min(N, Math.round((t + .14) * N))];
      g.beginPath(); g.moveTo(m[0], m[1]);
      g.quadraticCurveTo(m[0] + (e[0] - m[0]) * .3, (m[1] + e[1]) / 2, e[0] - (e[0] - m[0]) * .1, m[1] + (e[1] - m[1]) * .85); g.stroke();
    }
  }
  g.restore();
  if (o.edge) { path(); g.strokeStyle = o.edge; g.lineWidth = o.ew || 1; g.stroke(); }
  g.restore();
}

function thorn(g, x, y, ang, s, col = '#8a4a2e') {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(-1.2*s, 0); g.quadraticCurveTo(-.2*s, -.9*s, 1.1*s, -2.8*s); g.quadraticCurveTo(.3*s, -.6*s, 1.2*s, 0); g.closePath();
  g.fillStyle = lg(g, 0, 0, 0, -2.8*s, [[0, '#4f7434'], [.45, col], [1, '#3a160a']]); g.fill();
  g.restore();
}
function blade(g, x, base, h, bend, w, col) {
  stem(g, [[x, base], [x + bend * .15, base - h * .4], [x + bend * .6, base - h * .8], [x + bend, base - h]], w, w * .08, col, null);
}
