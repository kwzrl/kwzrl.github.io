// Scenes 5-8: Wiese, Tulpen (Typo), Botanische Tafel, Kirschblüte.

// ---------- small meadow flowers ----------
function floret(g, len, wid) {
  g.beginPath(); g.moveTo(0, -wid * .12); g.lineTo(len * .6, -wid * .4);
  for (let k = 0; k <= 8; k++) g.lineTo(k % 2 ? len * .86 : len, -wid / 2 + k * wid / 8);
  g.lineTo(len * .6, wid * .4); g.lineTo(0, wid * .12); g.closePath();
  g.fillStyle = lg(g, 0, 0, len, 0, [[0, '#24379a'], [.5, '#3a62d6'], [1, '#7099ff']]); g.fill();
  g.strokeStyle = 'rgba(20,30,110,.8)'; g.lineWidth = Math.max(1, wid * .08); g.stroke();
}
function cornflower(g, x, y, s, r) {
  g.save(); g.translate(x, y);
  g.beginPath(); g.ellipse(0, 2.6 * s, 2.2 * s, 2.8 * s, 0, 0, TAU); g.fillStyle = rg(g, 0, 2 * s, 3 * s, [[0, '#86a462'], [1, '#3d5e2c']]); g.fill();
  g.strokeStyle = '#2a3f1e'; g.lineWidth = .25 * s;
  for (let k = 0; k < 6; k++) { g.beginPath(); g.arc((k % 3 - 1) * 1.2 * s, (1.6 + Math.floor(k / 3) * 1.5) * s, .7 * s, 0, Math.PI); g.stroke(); }
  const n = 11;
  for (let i = 0; i < n; i++) { const a = -Math.PI - .15 + i / (n - 1) * (Math.PI + .3) + (r() - .5) * .15; g.save(); g.rotate(a); floret(g, 7.5 * s * (.85 + r() * .3), 2.6 * s); g.restore(); }
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * .85 + i / 8 * Math.PI * .7; g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(3.2 * s, -.4 * s); g.lineTo(3.2 * s, .4 * s); g.closePath(); g.fillStyle = '#4a2a8a'; g.fill();
    circle(g, 3.4 * s, 0, .45 * s, '#2a1450'); g.restore();
  }
  g.restore();
}
function margerite(g, x, y, s, r, tilt = .75) {
  g.save(); g.translate(x, y); g.scale(1, tilt);
  for (let i = 0; i < 24; i++) {
    g.save(); g.rotate(i / 24 * TAU + (r() - .5) * .08);
    petal(g, (7 + r()) * s, 1.25 * s, { shape: 'strap', notch: .04, stops: [[0, '#dcdce6'], [1, '#ffffff']], rim: '#8e95aa', rw: .22 * s }); g.restore();
  }
  circle(g, 0, 0, 2.5 * s, rg(g, 0, 0, 2.5 * s, [[0, '#ffd84a'], [.6, '#f0a800'], [1, '#b87200']], 0, -.7 * s, -.7 * s));
  for (let i = 0; i < 30; i++) { const a = i * 2.4, rr = .42 * s * Math.sqrt(i); circle(g, Math.cos(a) * rr, Math.sin(a) * rr, .16 * s, '#a86a00'); }
  g.restore();
}
function buttercup(g, x, y, s, r) {
  g.save(); g.translate(x, y); g.scale(1, .8);
  for (let i = 0; i < 5; i++) {
    g.save(); g.rotate(i / 5 * TAU - Math.PI / 2 + (r() - .5) * .2);
    petal(g, 3.8 * s, 2.5 * s, { shape: 'round', stops: [[0, '#d99a00'], [.4, '#ffcc00'], [1, '#ffe24a']], rim: 'rgba(160,110,0,.8)', rw: .2 * s });
    g.beginPath(); g.ellipse(2.4 * s, -.5 * s, .9 * s, .45 * s, 0, 0, TAU); g.fillStyle = 'rgba(255,255,230,.6)'; g.fill();
    g.restore();
  }
  circle(g, 0, 0, 1.1 * s, '#a08a10');
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; circle(g, Math.cos(a) * 1.2 * s, Math.sin(a) * 1.2 * s, .25 * s, '#e8b800'); }
  g.restore();
}
function clover(g, x, y, s, r) {
  g.save(); g.translate(x, y);
  const fl = []; for (let i = 0; i < 46; i++) fl.push([-Math.PI / 2 + (r() - .5) * 3.0, r() * 2.4 * s]);
  fl.sort((a, b) => Math.sin(a[0]) * a[1] - Math.sin(b[0]) * b[1]);
  for (const [a, d] of fl) {
    g.save(); g.translate(Math.cos(a) * d * .6, Math.sin(a) * d * .6 + 1.5 * s); g.rotate(a);
    petal(g, 3 * s, .6 * s, { stops: [[0, '#f2e8f0'], [.4, '#d57aae'], [1, '#9a2a68']], rim: 'rgba(110,20,70,.6)', rw: .12 * s }); g.restore();
  }
  g.restore();
}
function trefoil(g, x, y, s) {
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k - 1) * 2.1;
    g.save(); g.translate(x, y); g.rotate(a);
    petal(g, 3.6 * s, 1.9 * s, { shape: 'round', stops: [[0, '#2f6a2a'], [1, '#4f8f3a']], rim: '#1f4a1a', rw: .15 * s });
    g.beginPath(); g.moveTo(1.4 * s, -1 * s); g.lineTo(2.2 * s, 0); g.lineTo(1.4 * s, 1 * s); g.strokeStyle = 'rgba(220,240,200,.8)'; g.lineWidth = .3 * s; g.stroke();
    g.restore();
  }
}
function butterfly(g, x, y, s, rot, pal) {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (const sd of [-1, 1]) {
    g.save(); g.scale(sd * (sd < 0 ? .82 : 1), 1);
    g.beginPath(); g.moveTo(0, .5 * s); g.bezierCurveTo(7 * s, 0, 9 * s, 4 * s, 7 * s, 7.5 * s); g.bezierCurveTo(4 * s, 8.5 * s, 1 * s, 5 * s, 0, 1.5 * s);
    g.fillStyle = lg(g, 0, 0, 8 * s, 6 * s, [[0, pal[2]], [.3, pal[1]], [.85, pal[0]], [1, '#2a1a10']]); g.fill(); g.strokeStyle = '#2a1a10'; g.lineWidth = .45 * s; g.stroke();
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(4 * s, -6 * s, 10 * s, -8.5 * s, 12.5 * s, -6.5 * s); g.bezierCurveTo(11.5 * s, -2 * s, 8 * s, .3 * s, 0, .6 * s);
    g.fillStyle = lg(g, 0, 0, 12 * s, -7 * s, [[0, pal[2]], [.35, pal[1]], [.8, pal[0]], [1, '#2a1a10']]); g.fill(); g.stroke();
    for (const [px, py] of [[10.6, -6.1], [11.3, -4.6], [9.6, -6.8]]) circle(g, px * s, py * s, .45 * s, '#fff8e8');
    g.restore();
  }
  g.beginPath(); g.ellipse(0, 1 * s, .6 * s, 3.4 * s, 0, 0, TAU); g.fillStyle = '#2a1e18'; g.fill();
  g.strokeStyle = '#2a1e18'; g.lineWidth = .22 * s;
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -2 * s); g.quadraticCurveTo(sd * 1.5 * s, -5 * s, sd * 2.6 * s, -6.2 * s); g.stroke(); circle(g, sd * 2.6 * s, -6.2 * s, .35 * s, '#2a1e18'); }
  g.restore();
}
function bee(g, x, y, s, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 1.6 * s, -1.6 * s, 2.2 * s, 1.1 * s, sd * .6, 0, TAU); g.fillStyle = 'rgba(190,210,235,.75)'; g.fill(); g.strokeStyle = '#7a8aa6'; g.lineWidth = .2 * s; g.stroke(); }
  g.save(); g.beginPath(); g.ellipse(0, 0, 3.2 * s, 2 * s, 0, 0, TAU); g.fillStyle = '#f2b31b'; g.fill(); g.clip();
  g.fillStyle = '#2a1e10'; for (const bx of [-1.6, .2, 2]) g.fillRect(bx * s, -3 * s, .8 * s, 6 * s); g.restore();
  circle(g, -3.4 * s, 0, 1.2 * s, '#2a1e10');
  g.restore();
}

// ---------- Wiese ----------
function sMeadow(g, W, H) {
  const u = W / 100, r = RNG(77);
  const greens = ['#5e8f3a', '#79a64a', '#4c7a30', '#94bb62', '#6a9a3e'];
  for (let i = 0; i < 260; i++) { const x = r() * 104 * u - 2 * u; blade(g, x, H + u, (10 + r() * 36) * u, (r() - .5) * 18 * u, (.5 + r() * .7) * u, greens[i % 5]); }
  const F = [
    ['cf', 40, 36, 1.1], ['cf', 84, 44, .9], ['cf', 11, 70, .85], ['cf', 62, 80, .85],
    ['pp', 22, 50, .78], ['pp', 70, 63, .6], ['pp', 46, 93, .5],
    ['mg', 60, 28, 1.05], ['mg', 30, 66, .9], ['mg', 88, 80, .8], ['mg', 8, 42, .7],
    ['bc', 50, 58, .85], ['bc', 76, 98, .75], ['bc', 17, 99, .7], ['bc', 93, 60, .65], ['bc', 34, 84, .65],
    ['cl', 66, 108, .95], ['cl', 26, 114, .85], ['cl', 86, 113, .85], ['cl', 48, 118, .75],
  ].sort((a, b) => a[2] - b[2]);
  for (const [k, x, y, sc] of F) {
    const X = x * u, Y = y * u, bx = X + (r() - .5) * 8 * u;
    stem(g, [[bx, H + u], [bx + (X - bx) * .3, Y + (H - Y) * .6], [X, Y + (H - Y) * .3], [X, Y + 2 * u]], .9 * u * sc + .2 * u, .6 * u * sc, k === 'pp' ? '#5a8a3a' : '#4f7f33', '#8fbe6a',
         k === 'pp' ? { hairs: 40, hairLen: .6 * u, hairCol: '#7da55a', hairW: .08 * u, seed: x } : {});
    if (k !== 'cl' && r() < .8) leaf(g, bx + (X - bx) * .4, Y + (H - Y) * .55, 9 * u * sc, 1.4 * u * sc, -Math.PI / 2 + (r() < .5 ? -.7 : .7), { c: '#3f6e2a', l: '#5f9640', v: '#a9d283', k: .6, veins: 0 });
    if (k === 'cl') trefoil(g, X + 3 * u, Y + 8 * u, .9 * u * sc);
  }
  for (let i = 0; i < 90; i++) { const x = r() * 104 * u - 2 * u; blade(g, x, H + u, (6 + r() * 16) * u, (r() - .5) * 12 * u, (.5 + r() * .6) * u, greens[(i + 2) % 5]); }
  for (const [k, x, y, sc] of F) {
    const X = x * u, Y = y * u, s = sc * u;
    if (k === 'cf') cornflower(g, X, Y, s, r);
    else if (k === 'pp') poppy(g, X, Y, .62 * s, r, { tilt: .62, rot: (r() - .5) * .4 });
    else if (k === 'mg') margerite(g, X, Y, s, r, .55 + r() * .3);
    else if (k === 'bc') buttercup(g, X, Y, s, r);
    else clover(g, X, Y, s, r);
  }
  butterfly(g, 78 * u, 18 * u, 1.05 * u, .35, ['#e4572e', '#f39c2b', '#7a2a10']);
  butterfly(g, 22 * u, 22 * u, .75 * u, -.45, ['#d9c21a', '#f2e14a', '#a88a10']);
  bee(g, 56 * u, 48 * u, .65 * u, -.25);
  g.setLineDash([.6 * u, 1.2 * u]); g.strokeStyle = 'rgba(120,120,120,.55)'; g.lineWidth = .15 * u;
  g.beginPath(); g.moveTo(52 * u, 47 * u); g.bezierCurveTo(44 * u, 40 * u, 46 * u, 30 * u, 54 * u, 34 * u); g.stroke(); g.setLineDash([]);
}

// ---------- Tulpen ----------
function tulip(g, x, y, s, c, ang) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(-4 * s, 0); g.bezierCurveTo(-5.2 * s, -6 * s, -2.2 * s, -11 * s, 0, -12.5 * s); g.bezierCurveTo(2.2 * s, -11 * s, 5.2 * s, -6 * s, 4 * s, 0); g.closePath();
  g.fillStyle = lg(g, 0, -12 * s, 0, 2 * s, [[0, c[0]], [1, c[2]]]); g.fill();
  for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(sd * .3 * s, 2.2 * s); g.bezierCurveTo(sd * 6.3 * s, 1 * s, sd * 6.6 * s, -7.5 * s, sd * 3 * s, -11.8 * s); g.bezierCurveTo(sd * .8 * s, -8 * s, -sd * 1 * s, -3.5 * s, sd * .3 * s, 2.2 * s);
    g.fillStyle = lg(g, sd * 5 * s, -10 * s, 0, 2 * s, [[0, c[0]], [.45, c[1]], [1, c[2]]]); g.fill();
    g.strokeStyle = c[2]; g.lineWidth = .35 * s; g.stroke();
    g.beginPath(); g.moveTo(sd * 2.8 * s, -10.5 * s); g.quadraticCurveTo(sd * 4.6 * s, -5 * s, sd * 2.4 * s, -.5 * s); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = .5 * s; g.stroke();
  }
  g.restore();
}
function sTulips(g, W, H) {
  const u = W / 100, r = RNG(12), bx = 50 * u, by = 112 * u;
  const C = { red: ['#ff6a5e', '#e0202a', '#7a0010'], pink: ['#ffb8d4', '#f0609a', '#9a1a52'], yel: ['#ffe680', '#ffc800', '#c08400'],
              ora: ['#ffb36b', '#ff7a1a', '#a84400'], pur: ['#c9a0ff', '#8a4fd6', '#3f1580'] };
  const T = [[50, 24, 'red', 0], [31, 34, 'yel', -.3], [69, 32, 'pink', .28], [40, 50, 'pur', -.15], [61, 49, 'ora', .15], [19, 55, 'pink', -.5], [81, 54, 'red', .5]];
  for (const [x, y, , a] of T) {
    const X = x * u, Y = y * u;
    stem(g, [[X, Y + 2 * u], [X + (bx - X) * .1, Y + 30 * u], [bx + (X - bx) * .15, by - 8 * u], [bx + (X - bx) * .05, H]], 1.3 * u, 1.6 * u, '#3d7a3a', '#86b87a');
  }
  const lf = { c: '#3f7a52', l: '#5f9a6e', v: '#a5d0ae', k: .5, p: .85, veins: 0, edge: '#2a5a3a', ew: .15 * u };
  leaf(g, bx - 2 * u, by - 4 * u, 44 * u, 4.5 * u, -2.05, { ...lf, curl: .3 });
  leaf(g, bx + 2 * u, by - 4 * u, 42 * u, 4.5 * u, -1.1, { ...lf, curl: -.3, flip: true });
  leaf(g, bx - 1 * u, by + 2 * u, 34 * u, 4 * u, -2.6, { ...lf, curl: .4 });
  leaf(g, bx + 1 * u, by + 2 * u, 34 * u, 4 * u, -.55, { ...lf, curl: -.4, flip: true });
  for (const [x, y, k, a] of T) tulip(g, x * u, y * u, 1.18 * u, C[k], a);
  g.beginPath(); g.moveTo(bx - 7 * u, by - 3 * u); g.lineTo(bx + 7 * u, by - 3 * u); g.lineTo(bx + 6.5 * u, by + 3 * u); g.lineTo(bx - 6.5 * u, by + 3 * u); g.closePath();
  g.fillStyle = lg(g, 0, by - 3 * u, 0, by + 3 * u, [[0, '#ff4f8b'], [1, '#b0124a']]); g.fill();
  for (const sd of [-1, 1]) {
    g.beginPath(); g.ellipse(bx + sd * 7 * u, by - 2 * u, 6 * u, 3 * u, sd * .35, 0, TAU); g.lineWidth = 2 * u; g.strokeStyle = '#d81b60'; g.stroke();
    stem(g, [[bx, by], [bx + sd * 4 * u, by + 6 * u], [bx + sd * 6 * u, by + 10 * u], [bx + sd * 9 * u, by + 15 * u]], 2.2 * u, 1.2 * u, '#d81b60', '#ff7aa8');
  }
}

// ---------- Botanische Tafel: Hundsrose ----------
function wildrose(g, x, y, s, r) {
  g.save(); g.translate(x, y);
  for (let k = 0; k < 5; k++) { g.save(); g.rotate(-Math.PI / 2 + (k + .5) * TAU / 5); petal(g, 17 * s, 1.6 * s, { stops: [[0, '#4f7d33'], [1, '#2e5a24']] }); g.restore(); }
  for (let k = 0; k < 5; k++) {
    g.save(); g.rotate(-Math.PI / 2 + k * TAU / 5 + (r() - .5) * .1);
    petal(g, 15 * s, 9.5 * s, { shape: 'heart', notch: .1, stops: [[0, '#fff2c0'], [.2, '#ffe4ec'], [.55, '#ffb3ca'], [1, '#f2789e']], vein: 'rgba(215,90,130,.35)', nv: 5, rim: 'rgba(190,60,100,.75)', rw: .3 * s });
    g.restore();
  }
  for (let i = 0; i < 110; i++) {
    const a = r() * TAU, l1 = (4 + r() * 3) * s;
    g.beginPath(); g.moveTo(Math.cos(a) * 2 * s, Math.sin(a) * 2 * s); g.lineTo(Math.cos(a) * l1, Math.sin(a) * l1); g.strokeStyle = '#e6b730'; g.lineWidth = .18 * s; g.stroke();
    circle(g, Math.cos(a) * l1, Math.sin(a) * l1, .5 * s, '#c98a08');
  }
  circle(g, 0, 0, 2.3 * s, rg(g, 0, 0, 2.3 * s, [[0, '#e3e07a'], [1, '#9aa04a']]));
  for (let i = 0; i < 12; i++) { const a = i * 2.4, rr = .5 * s * Math.sqrt(i); circle(g, Math.cos(a) * rr, Math.sin(a) * rr, .35 * s, '#d8a020'); }
  g.restore();
}
function hip(g, x, y, s, ang) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.strokeStyle = '#4f6a30'; g.lineWidth = .7 * s; g.beginPath(); g.moveTo(0, 6 * s); g.lineTo(0, 11 * s); g.stroke();
  g.beginPath(); g.ellipse(0, 0, 3.6 * s, 6 * s, 0, 0, TAU); g.fillStyle = rg(g, 0, 0, 6.5 * s, [[0, '#ff6a3a'], [.6, '#d8261a'], [1, '#8a1008']], 0, -1.2 * s, -2 * s); g.fill();
  g.beginPath(); g.ellipse(-1.3 * s, -2 * s, .9 * s, 1.8 * s, -.3, 0, TAU); g.fillStyle = 'rgba(255,220,200,.55)'; g.fill();
  g.strokeStyle = '#3a2a14'; g.lineWidth = .35 * s;
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .45; g.beginPath(); g.moveTo(0, -5.8 * s); g.quadraticCurveTo(Math.cos(a) * 2 * s, -6.5 * s + Math.sin(a) * 2 * s, Math.cos(a) * 3.5 * s, -6 * s + Math.sin(a) * 3.2 * s); g.stroke(); }
  g.restore();
}
function sPlate(g, W, H, api) {
  const u = W / 100, r = RNG(64), cx = 50 * u, cy = 36 * u, GW = api.GW;
  const st = [[cx, cy + 4 * u], [cx + 3 * u, 62 * u], [cx - 5 * u, 86 * u], [cx - 1 * u, 104 * u]];
  stem(g, st, 1.5 * u, 2 * u, '#3f6a2e', '#86ae66');
  const thorns = [[.3, 1], [.48, -1], [.66, 1], [.82, -1]];
  for (const [t, sd] of thorns) { const p = bez(st, t), n = bezN(st, t); thorn(g, p[0] + n[0] * u * sd, p[1] + n[1] * u * sd, Math.atan2(n[1] * sd, n[0] * sd) + Math.PI / 2 + .6 * sd, 1 * u, '#a0402a'); }
  roseLeaf(g, cx + 2 * u, 60 * u, -.4, 1.05 * u);
  roseLeaf(g, cx - 3 * u, 82 * u, Math.PI + .35, 1 * u);
  wildrose(g, cx, cy, 1.45 * u, r);
  hip(g, 80 * u, 112 * u, 1.25 * u, .15);
  g.save(); g.translate(16 * u, 104 * u); g.rotate(-Math.PI / 2 - .1);
  petal(g, 15 * u * .85, 9.5 * u * .85, { shape: 'heart', notch: .1, stops: [[0, '#fff2c0'], [.2, '#ffe4ec'], [.55, '#ffb3ca'], [1, '#f2789e']], vein: 'rgba(215,90,130,.4)', nv: 5, rim: 'rgba(190,60,100,.75)', rw: .35 * u });
  g.restore();
  const lab = (text, lx, ly, px, py, side) => {
    const w = text.length * GW;
    const sx = side === 'L' ? lx + w + GW * 1.5 : lx - w - GW * 1.5;
    api.label(lx, ly, text, { align: side === 'L' ? 'left' : 'right' });
    g.strokeStyle = 'rgba(90,90,90,.9)'; g.lineWidth = .17 * u;
    g.beginPath(); g.moveTo(sx, ly + 1); g.lineTo(px, py); g.stroke(); circle(g, px, py, .45 * u, '#555');
  };
  lab('Blütenblatt', 3 * u, 16 * u, 34 * u, 24 * u, 'L');
  lab('Staubblätter', 97 * u, 14 * u, 55 * u, 31 * u, 'R');
  lab('Griffel', 97 * u, 30 * u, 51 * u, 36 * u, 'R');
  lab('Kelchblatt', 3 * u, 54 * u, 33 * u, 47 * u, 'L');
  lab('Laubblatt', 97 * u, 66 * u, 70 * u, 62 * u, 'R');
  lab('Stachel', 3 * u, 76 * u, 47 * u, 75 * u, 'L');
  api.label(80 * u, 98 * u, 'Hagebutte', { align: 'center' });
  api.label(16 * u, 122 * u, 'Blütenblatt, einzeln', { align: 'center' });
  api.label(3 * u, 2 * u, 'TAFEL I', { align: 'left', rgb: [30, 30, 30] });
  api.label(97 * u, 2 * u, 'ROSA CANINA L.', { align: 'right', rgb: [30, 30, 30] });
}

// ---------- Kirschblüte ----------
function blossom(g, x, y, s, rot, r, open = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, .75 + r() * .25);
  for (let k = 0; k < 5; k++) {
    g.save(); g.rotate(k * TAU / 5 + (r() - .5) * .15);
    petal(g, 6 * s * open, 4.2 * s, { shape: 'heart', notch: .16, stops: [[0, '#d63b70'], [.25, '#ff98b8'], [.7, '#ffcfdd'], [1, '#ffe6ee']], vein: 'rgba(225,90,135,.35)', nv: 3, rim: 'rgba(205,70,115,.75)', rw: .22 * s });
    g.restore();
  }
  circle(g, 0, 0, 1.2 * s, '#b0124e');
  for (let i = 0; i < 22; i++) {
    const a = r() * TAU, l = (2.2 + r() * 1.4) * s;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.strokeStyle = '#d0507e'; g.lineWidth = .13 * s; g.stroke();
    circle(g, Math.cos(a) * l, Math.sin(a) * l, .32 * s, '#f2b950');
  }
  g.restore();
}
function cbud(g, x, y, s, ang) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.strokeStyle = '#6a4a30'; g.lineWidth = .3 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 4 * s); g.stroke();
  g.beginPath(); g.ellipse(0, -1 * s, 1.5 * s, 2.3 * s, 0, 0, TAU); g.fillStyle = rg(g, 0, -1 * s, 2.5 * s, [[0, '#ff9fbf'], [1, '#d0306a']], 0, -.5 * s, -2 * s); g.fill();
  g.beginPath(); g.ellipse(0, .9 * s, 1.3 * s, .9 * s, 0, 0, TAU); g.fillStyle = '#7a2a2a'; g.fill();
  g.restore();
}
function sCherry(g, W, H) {
  const u = W / 100, r = RNG(9);
  const main = [[-6 * u, 124 * u], [30 * u, 104 * u], [58 * u, 74 * u], [106 * u, 30 * u]];
  const twigs = [
    [[22 * u, 109 * u], [16 * u, 88 * u], [22 * u, 68 * u], [14 * u, 50 * u]],
    [[47 * u, 85 * u], [42 * u, 64 * u], [50 * u, 44 * u], [44 * u, 22 * u]],
    [[70 * u, 63 * u], [80 * u, 66 * u], [86 * u, 76 * u], [92 * u, 88 * u]],
    [[82 * u, 48 * u], [80 * u, 34 * u], [86 * u, 22 * u], [80 * u, 10 * u]],
    [[32 * u, 101 * u], [44 * u, 108 * u], [56 * u, 108 * u], [66 * u, 116 * u]],
  ];
  const bark = '#4a2e22', barkHl = '#8a6450';
  for (const t of twigs) stem(g, t, 2.6 * u, .5 * u, bark, barkHl);
  stem(g, main, 7.5 * u, 2.2 * u, bark, barkHl);
  g.strokeStyle = 'rgba(200,170,150,.8)'; g.lineWidth = .3 * u;
  for (let i = 0; i < 46; i++) { const t = .04 + i / 46 * .9, p = bez(main, t), n = bezN(main, t), w = (7.5 - 5.3 * t) * u * .35, o = (r() - .5) * w * 1.4;
    g.beginPath(); g.moveTo(p[0] + n[0] * (o - w * .3), p[1] + n[1] * (o - w * .3)); g.lineTo(p[0] + n[0] * (o + w * .3), p[1] + n[1] * (o + w * .3)); g.stroke(); }
  const spots = [];
  for (const t of twigs) for (const k of [.55, .78, 1]) spots.push(bez(t, k));
  for (const k of [.48, .62, .8, .93]) spots.push(bez(main, k));
  for (const [x, y] of spots) {
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = (r() * 6 + 2) * u, bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d * .8;
      g.strokeStyle = '#7a4a3a'; g.lineWidth = .25 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.stroke();
      if (r() < .25) cbud(g, bx, by, .9 * u, a + Math.PI / 2); else blossom(g, bx, by, (.85 + r() * .4) * u, r() * TAU, r);
    }
    if (r() < .6) leaf(g, x, y, 6 * u, 2 * u, r() * TAU, { c: '#7a6a2a', l: '#9a8a3a', v: '#c8b870', k: .6, veins: 3, teeth: 8, serr: .1, teethDir: 1 });
  }
  for (let i = 0; i < 12; i++) {
    const x = (40 + r() * 58) * u, y = (82 + r() * 50) * u;
    g.save(); g.translate(x, y); g.rotate(r() * TAU); g.scale(1, .5 + r() * .5);
    petal(g, 4.6 * u, 3.2 * u, { shape: 'heart', notch: .16, stops: [[0, '#f27aa0'], [1, '#ffd6e2']], rim: 'rgba(205,70,115,.75)', rw: .2 * u }); g.restore();
  }
}

window.V_B = [
  { de: 'Sommerwiese', la: 'Centaurea, Papaver, Leucanthemum, Ranunculus, Trifolium', fn: sMeadow, cols: 150, note: 'Kornblume, Mohn, Margerite, Hahnenfuß, Klee' },
  { de: 'Tulpen', la: 'Tulipa', fn: sTulips, cols: 118, o: { typo: 'blume', typoThr: .08, upperThr: .4 }, note: 'nur aus dem Wort „blume“' },
  { de: 'Tafel I', la: 'Rosa canina', fn: sPlate, cols: 140, o: { base: .28, gamma: 1.1 }, note: 'Hundsrose, botanische Tafel' },
  { de: 'Kirschblüte', la: 'Prunus serrulata', fn: sCherry, cols: 140, o: { base: .3, gamma: 1.1 } },
];
