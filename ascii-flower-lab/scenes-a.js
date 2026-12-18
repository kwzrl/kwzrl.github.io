// Scenes 1-4. Units: u = W/100, sheet height H is about 138u.

// ---------- Sonnenblume ----------
function sSunflower(g, W, H) {
  const u = W / 100, cx = 50 * u, cy = 40 * u, r = RNG(7);
  stem(g, [[cx, cy], [cx + 5*u, 72*u], [cx - 6*u, 104*u], [cx - 2*u, H]], 4.4*u, 5.8*u, '#3d7a2a', '#8cc062',
       { hairs: 160, hairLen: .9*u, hairCol: '#6c9e48', hairW: .12*u, seed: 2 });
  const leafO = { c: '#2c6620', l: '#4f9134', v: '#a3d677', teeth: 15, serr: .09, teethDir: 1, k: .5, p: .8, veins: 6, edge: '#1d4a14', ew: .25*u };
  for (const L of [{ x: cx + 3.5*u, y: 80*u, a: -.5, len: 33*u, w: 13*u }, { x: cx - 4.5*u, y: 99*u, a: Math.PI + .45, len: 31*u, w: 12.5*u, flip: true }, { x: cx + 2*u, y: 116*u, a: -.15, len: 22*u, w: 8.5*u }]) {
    const px = L.x + Math.cos(L.a) * 6*u, py = L.y + Math.sin(L.a) * 6*u;
    g.strokeStyle = '#3d7a2a'; g.lineWidth = 1.5*u; g.lineCap = 'round';
    g.beginPath(); g.moveTo(L.x, L.y); g.lineTo(px, py); g.stroke();
    leaf(g, px, py, L.len, L.w, L.a + (L.flip ? -.1 : .1), { ...leafO, curl: L.flip ? -.18 : .18, flip: L.flip });
  }
  g.save(); g.translate(cx, cy); g.scale(1, .95);
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * TAU + (r() - .5) * .06;
    g.save(); g.rotate(a); g.translate(12*u, 0); g.rotate((r() - .5) * .1);
    petal(g, (25 + r() * 6) * u, 4.4*u, { stops: [[0, '#7a3200'], [.35, '#c96d00'], [1, '#eea000']], vein: 'rgba(110,45,0,.35)', nv: 3, rim: 'rgba(80,30,0,.55)', rw: .22*u });
    g.restore();
  }
  for (let i = 0; i < 34; i++) {
    const a = (i + .5) / 34 * TAU + (r() - .5) * .08;
    g.save(); g.rotate(a); g.translate(13*u, 0); g.rotate((r() - .5) * .14);
    petal(g, (21 + r() * 6) * u, 4.9*u, { stops: [[0, '#b85c00'], [.22, '#f4a300'], [.65, '#ffcc29'], [1, '#ffe370']], vein: 'rgba(175,95,0,.45)', nv: 3,
      shade: 'rgba(190,100,0,.18)', rim: 'rgba(150,75,0,.5)', rw: .22*u });
    g.restore();
  }
  circle(g, 0, 0, 16.2*u, rg(g, 0, 0, 16.2*u, [[0, '#2f1806'], [.85, '#3b1d07'], [1, 'rgba(40,18,4,0)']]));
  for (let i = 1; i < 1600; i++) {
    const rr = .39*u * Math.sqrt(i); if (rr > 14.6*u) break;
    const a = i * 2.399963, x = Math.cos(a) * rr, y = Math.sin(a) * rr, s = .2*u + rr * .016;
    const col = rr > 12.6*u ? '#e9a91f' : rr > 10.8*u ? '#b0661a' : rr > 3.2*u ? (i % 3 ? '#5a3210' : '#6e4215') : '#55621f';
    circle(g, x, y, s, col);
    circle(g, x - s * .3, y - s * .3, s * .38, 'rgba(255,220,160,.35)');
  }
  g.restore();
}

// ---------- Rose ----------
function roseLeaf(g, x, y, ang, s) {
  g.save(); g.translate(x, y); g.rotate(ang);
  const L = 22 * s;
  g.strokeStyle = '#3a6a2c'; g.lineWidth = .9 * s; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(L, 0); g.stroke();
  const lf = { c: '#29552a', l: '#4c8a3c', v: '#94c676', teeth: 11, serr: .16, teethDir: 1, k: .7, p: .8, veins: 5, edge: '#1a3d18', ew: .18 * s };
  for (const t of [.3, .64]) for (const sd of [-1, 1]) leaf(g, L * t, 0, 8.5 * s, 3.5 * s, sd * 1.0, { ...lf, flip: sd < 0 });
  leaf(g, L, 0, 10 * s, 4.2 * s, 0, lf);
  g.restore();
}
function roseBloom(g, cx, cy, s, r) {
  g.save(); g.translate(cx, cy);
  for (let k = 0; k < 5; k++) { g.save(); g.translate(0, 4 * s); g.rotate(Math.PI * (.12 + k * .19)); petal(g, 15 * s, 1.7 * s, { stops: [[0, '#2e5a24'], [1, '#5f9640']] }); g.restore(); }
  const ell = (ox, oy, rx, ry, rot, st, cxg, cyg, rad) => {
    g.beginPath(); g.ellipse(ox, oy, rx, ry, rot, 0, TAU);
    g.fillStyle = rg(g, cxg, cyg, rad, st); g.fill();
    g.strokeStyle = 'rgba(70,0,14,.9)'; g.lineWidth = .5 * s; g.stroke();
    g.beginPath(); g.ellipse(ox, oy, rx, ry, rot, -1.15, 1.15); g.strokeStyle = 'rgba(255,150,165,.95)'; g.lineWidth = .8 * s; g.stroke();
    g.beginPath(); g.ellipse(ox, oy, rx * .96, ry * .94, rot, Math.PI - 1, Math.PI + 1); g.strokeStyle = 'rgba(50,0,10,.7)'; g.lineWidth = .55 * s; g.stroke();
  };
  const outer = []; for (let k = 0; k < 7; k++) outer.push(k / 7 * TAU + .4 + (r() - .5) * .3);
  outer.sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of outer) {
    const ox = Math.cos(a) * 9 * s, oy = Math.sin(a) * 5.5 * s + 1.5 * s;
    ell(ox, oy, 11.5 * s, 7.8 * s, a, [[0, '#5e0012'], [.5, '#b3122e'], [.85, '#e5354f'], [1, '#ff7488']], ox * .3, oy * .3, 17 * s);
  }
  const mid = []; for (let k = 0; k < 5; k++) mid.push(k / 5 * TAU + 1.1);
  mid.sort((a, b) => Math.sin(a) - Math.sin(b));
  for (const a of mid) {
    const ox = Math.cos(a) * 5.5 * s, oy = Math.sin(a) * 3.2 * s - .5 * s;
    ell(ox, oy, 9.5 * s, 6 * s, a, [[0, '#4a000c'], [.5, '#c0162f'], [1, '#ff5a70']], ox * .2, oy * .2, 11 * s);
  }
  g.beginPath(); g.ellipse(0, -1.5 * s, 7.5 * s, 4.3 * s, 0, 0, TAU); g.fillStyle = rg(g, 0, -1.5 * s, 7.5 * s, [[0, '#2a0006'], [1, '#8a0a20']]); g.fill();
  for (let j = 0; j < 4; j++) {
    const rx = (6.5 - 1.4 * j) * s, ry = (3.8 - .8 * j) * s, rot = -.2 + .5 * j, a0 = Math.PI * (.15 + .35 * j), a1 = Math.PI * (1.35 + .35 * j);
    g.beginPath(); g.ellipse(.3 * s * j, -1.5 * s + .2 * s * j, rx, ry, rot, a0, a1); g.strokeStyle = '#ff6b80'; g.lineWidth = .75 * s; g.stroke();
    g.beginPath(); g.ellipse(.3 * s * j, -1.1 * s + .2 * s * j, rx * .9, ry * .85, rot, a0, a1); g.strokeStyle = 'rgba(40,0,8,.85)'; g.lineWidth = .5 * s; g.stroke();
  }
  g.beginPath(); g.ellipse(.5 * s, -1.8 * s, 2 * s, 1.3 * s, 0, 0, TAU); g.fillStyle = '#b01030'; g.fill();
  const wrap = (sc, dx, dy, rot) => {
    g.save(); g.translate(dx, dy); g.rotate(rot); g.scale(sc, sc);
    g.beginPath(); g.moveTo(-14 * s, -2 * s); g.bezierCurveTo(-14 * s, 11 * s, 14 * s, 11 * s, 14 * s, -2 * s); g.bezierCurveTo(9 * s, 7 * s, -9 * s, 7 * s, -14 * s, -2 * s);
    g.fillStyle = lg(g, 0, 2 * s, 0, 9 * s, [[0, '#ff6a7e'], [.4, '#d81e3c'], [1, '#7a0818']]); g.fill();
    g.beginPath(); g.moveTo(14 * s, -2 * s); g.bezierCurveTo(9 * s, 7 * s, -9 * s, 7 * s, -14 * s, -2 * s); g.strokeStyle = '#ffa0ad'; g.lineWidth = .8 * s; g.stroke();
    g.restore();
  };
  wrap(.7, -6 * s, 1 * s, -.45); wrap(.7, 6 * s, 1 * s, .45); wrap(.95, 0, 2 * s, 0);
  g.restore();
}
function roseBud(g, x, y, ang, s) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-4 * s, -2 * s, -3 * s, -8 * s, 0, -11 * s); g.bezierCurveTo(3 * s, -8 * s, 4 * s, -2 * s, 0, 0);
  g.fillStyle = lg(g, 0, 0, 0, -11 * s, [[0, '#6a0014'], [.6, '#d42040'], [1, '#ff6a80']]); g.fill();
  g.beginPath(); g.moveTo(-1.3 * s, -8 * s); g.quadraticCurveTo(1 * s, -6 * s, 1.6 * s, -9.5 * s); g.strokeStyle = '#ff9aa8'; g.lineWidth = .45 * s; g.stroke();
  for (const sd of [-1, 1]) {
    g.beginPath(); g.moveTo(-.5 * s * sd, .3 * s); g.quadraticCurveTo(5 * s * sd, -4 * s, 2.2 * s * sd, -9.5 * s); g.quadraticCurveTo(2.6 * s * sd, -4 * s, .6 * s * sd, .3 * s);
    g.fillStyle = '#3f7a2e'; g.fill();
  }
  g.beginPath(); g.ellipse(0, .8 * s, 1.7 * s, 1.5 * s, 0, 0, TAU); g.fillStyle = '#3a6a2a'; g.fill();
  g.restore();
}
function sRose(g, W, H) {
  const u = W / 100, r = RNG(21), cx = 48 * u, cy = 34 * u, s = 1.4 * u;
  const main = [[cx, cy + 8 * u], [cx + 4 * u, 70 * u], [cx - 6 * u, 102 * u], [cx + 1 * u, H]];
  const side = [[cx - 1 * u, 84 * u], [cx + 12 * u, 72 * u], [cx + 20 * u, 58 * u], [cx + 25 * u, 49 * u]];
  stem(g, side, 1.6 * u, 1.1 * u, '#2f5d2a', '#78a85a');
  stem(g, main, 2.5 * u, 3.3 * u, '#2f5d2a', '#7aab5c');
  for (const [t, sd] of [[.12, 1], [.26, -1], [.4, 1], [.55, -1], [.68, 1], [.84, -1]]) {
    const p = bez(main, t), n = bezN(main, t), w = (2.5 + .8 * t) * u / 2;
    thorn(g, p[0] + n[0] * w * sd, p[1] + n[1] * w * sd, Math.atan2(n[1] * sd, n[0] * sd) + Math.PI / 2 + .5 * sd, .9 * u);
  }
  for (const t of [.35, .7]) { const p = bez(side, t), n = bezN(side, t); thorn(g, p[0] + n[0] * .7 * u, p[1] + n[1] * .7 * u, Math.atan2(n[1], n[0]) + Math.PI / 2 + .5, .7 * u); }
  roseLeaf(g, cx + 1.5 * u, 66 * u, -.55, 1.15 * u);
  roseLeaf(g, cx - 2.5 * u, 92 * u, Math.PI + .5, 1.1 * u);
  roseLeaf(g, cx - 1 * u, 116 * u, -.35, .95 * u);
  roseBud(g, cx + 25 * u, 50 * u, .45, 1.05 * u);
  roseBloom(g, cx, cy, s, r);
}

// ---------- Mohn ----------
function poppy(g, cx, cy, s, r, o = {}) {
  g.save(); g.translate(cx, cy); g.rotate(o.rot || 0); g.scale(1, o.tilt || .86);
  const R = 18 * s, a0 = (r() - .5) * .4;
  const angs = [a0 - Math.PI / 2, a0 + Math.PI, a0, a0 + Math.PI / 2];   // back, left, right, front
  angs.forEach((a, idx) => {
    const N = 60, spread = idx === 3 ? 1.12 : 1.02, seed = r() * 10;
    g.beginPath(); g.moveTo(0, 0);
    for (let i = 0; i <= N; i++) {
      const t = i / N * 2 - 1, ang = a + t * spread;
      const rr = R * (.9 + .1 * Math.cos(t * 1.4)) * (1 + .045 * Math.sin(i * 1.3 + seed) + .025 * Math.sin(i * 3.7 + seed * 2));
      g.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    g.closePath();
    g.fillStyle = rg(g, 0, 0, R * 1.05, [[0, '#140404'], [.17, '#240505'], [.24, '#9e0e08'], [.5, idx === 3 ? '#f0321a' : '#dc2614'], [.85, '#f44a2a'], [1, '#ff7c52']]); g.fill();
    g.strokeStyle = 'rgba(90,0,0,.9)'; g.lineWidth = .55 * s; g.stroke();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(140,8,4,.42)'; g.lineWidth = .28 * s;
    for (let j = 0; j < 16; j++) {
      const ang = a + (j / 15 - .5) * spread * 1.8, bend = (r() - .5) * .25;
      g.beginPath(); g.moveTo(Math.cos(ang) * R * .24, Math.sin(ang) * R * .24);
      g.quadraticCurveTo(Math.cos(ang + bend) * R * .6, Math.sin(ang + bend) * R * .6, Math.cos(ang + bend * .5) * R * .97, Math.sin(ang + bend * .5) * R * .97); g.stroke();
    }
    if (idx < 3) { g.fillStyle = 'rgba(60,0,0,.22)'; g.fillRect(-R, -R, 2 * R, 2 * R); }
    g.restore();
  });
  for (let i = 0; i < 80; i++) {
    const a = r() * TAU, l0 = 2.3 * s, l1 = (3.8 + r() * 2.6) * s;
    g.beginPath(); g.moveTo(Math.cos(a) * l0, Math.sin(a) * l0); g.lineTo(Math.cos(a) * l1, Math.sin(a) * l1); g.strokeStyle = '#2a1a2a'; g.lineWidth = .2 * s; g.stroke();
    circle(g, Math.cos(a) * l1, Math.sin(a) * l1, .45 * s, '#120a16');
  }
  circle(g, 0, 0, 2.7 * s, rg(g, 0, 0, 2.7 * s, [[0, '#c9d293'], [1, '#6c7a40']], 0, -.8 * s, -.8 * s));
  g.strokeStyle = '#3a2a44'; g.lineWidth = .35 * s;
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 2.5 * s, Math.sin(a) * 2.5 * s); g.stroke(); }
  circle(g, 0, 0, .6 * s, '#3a2a44');
  g.restore();
}
function poppyBud(g, x, y, ang, s) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.ellipse(0, 4 * s, 2.8 * s, 4.4 * s, 0, 0, TAU); g.fillStyle = rg(g, -1 * s, 3 * s, 5 * s, [[0, '#9cbf6a'], [1, '#4b7030']]); g.fill();
  g.beginPath(); g.moveTo(.2 * s, -.3 * s); g.quadraticCurveTo(1.2 * s, 4 * s, .3 * s, 8.3 * s); g.strokeStyle = '#d9301c'; g.lineWidth = .7 * s; g.stroke();
  g.strokeStyle = '#7fa35a'; g.lineWidth = .12 * s;
  for (let i = 0; i < 40; i++) { const t = i / 40 * TAU, ex = Math.cos(t) * 2.8 * s, ey = 4 * s + Math.sin(t) * 4.4 * s; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex * 1.25, ey + (ey - 4 * s) * .2); g.stroke(); }
  g.restore();
}
function sPoppy(g, W, H) {
  const u = W / 100, r = RNG(33);
  const hair = (seed) => ({ hairs: 110, hairLen: .8 * u, hairCol: '#7da55a', hairW: .1 * u, seed });
  stem(g, [[70 * u, H], [76 * u, 100 * u], [92 * u, 52 * u], [80 * u, 56 * u]], 1.3 * u, .9 * u, '#5a8a3a', '#9cc47a', hair(4));
  stem(g, [[34 * u, H], [30 * u, 120 * u], [20 * u, 100 * u], [24 * u, 80 * u]], 1.3 * u, 1 * u, '#5a8a3a', '#9cc47a', hair(5));
  stem(g, [[52 * u, H], [49 * u, 110 * u], [58 * u, 78 * u], [54 * u, 44 * u]], 1.6 * u, 1.2 * u, '#5a8a3a', '#9cc47a', hair(6));
  const lf = { c: '#4f7d33', l: '#6d9c4a', v: '#b2d690', teeth: 7, serr: .55, teethDir: 0, k: .7, p: .8, veins: 4, edge: '#33561f', ew: .15 * u };
  leaf(g, 52 * u, H - 2 * u, 30 * u, 5.5 * u, -2.5, lf);
  leaf(g, 53 * u, H - 1 * u, 26 * u, 5 * u, -.75, { ...lf, flip: true });
  leaf(g, 34 * u, H - 1 * u, 22 * u, 4.5 * u, -2.0, lf);
  leaf(g, 70 * u, H - 1 * u, 24 * u, 4.5 * u, -1.0, { ...lf, flip: true });
  leaf(g, 55 * u, 96 * u, 16 * u, 3.5 * u, -.6, lf);
  for (let i = 0; i < 70; i++) { const x = r() * 100 * u; blade(g, x, H + u, (8 + r() * 18) * u, (r() - .5) * 14 * u, (.6 + r() * .6) * u, ['#6f9a4a', '#88b15c', '#5a8a3a', '#a3c27a'][i % 4]); }
  poppyBud(g, 80 * u, 56 * u, .35, 1.25 * u);
  poppy(g, 24 * u, 78 * u, .82 * u, r, { tilt: .55, rot: -.32 });
  poppy(g, 54 * u, 40 * u, 1.5 * u, r, { tilt: .86 });
}

// ---------- Pusteblume ----------
function dandelionBloom(g, x, y, s, r) {
  g.save(); g.translate(x, y); g.scale(1, .82);
  for (let ring = 0; ring < 6; ring++) {
    const n = 44 - ring * 6, len = (9 - ring * 1.35) * s;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + ring * .29 + (r() - .5) * .05;
      g.save(); g.rotate(a); g.translate(.6 * s, 0);
      petal(g, len, .55 * s, { shape: 'strap', notch: .05, stops: ring < 2 ? [[0, '#e08e00'], [.5, '#ffc400'], [1, '#ffd93a']] : [[0, '#e07a00'], [1, '#ffb300']], rim: 'rgba(170,100,0,.5)', rw: .12 * s });
      g.restore();
    }
  }
  circle(g, 0, 0, 1.3 * s, '#d98000');
  g.restore();
}
function seedTuft(g, x, y, dirA, len, spread, n, alpha, lw) {
  const col = `rgba(118,132,150,${alpha})`;
  g.strokeStyle = col; g.lineWidth = lw;
  for (let f = 0; f < n; f++) {
    const a = dirA + (f / (n - 1) - .5) * spread;
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a) * len * .55, y + Math.sin(a) * len * .55, x + Math.cos(a + .08) * len, y + Math.sin(a + .08) * len); g.stroke();
  }
}
function sDandelion(g, W, H) {
  const u = W / 100, r = RNG(5), cx = 54 * u, cy = 38 * u, R = 23 * u;
  stem(g, [[cx, cy + 3 * u], [cx - 3 * u, 78 * u], [cx + 6 * u, 106 * u], [cx + 2 * u, H]], 1.5 * u, 2.2 * u, '#7e9f55', '#c4dba2');
  stem(g, [[22 * u, 92 * u], [20 * u, 108 * u], [30 * u, 124 * u], [cx - 3 * u, H]], 1.1 * u, 1.4 * u, '#7e9f55', '#c4dba2');
  const lf = { c: '#4a8a2c', l: '#6aa848', v: '#bfe39a', teeth: 6, serr: .6, teethDir: 0, k: .62, p: .85, veins: 0, edge: '#2f5e1a', ew: .15 * u };
  for (const [a, len, w, fl] of [[Math.PI + .25, 34, 6.5, false], [Math.PI + .75, 30, 6, true], [-.25, 34, 6.5, true], [-.8, 28, 5.5, false], [-1.4, 22, 4.5, true], [Math.PI + 1.3, 22, 4.5, false]])
    leaf(g, cx + 1 * u, H - .5 * u, len * u, w * u, a, { ...lf, flip: fl });
  // seed head (fibonacci sphere, one sector already blown away)
  const N = 300, pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + .5) / N, rad = Math.sqrt(1 - y * y), th = i * 2.399963;
    const x = Math.cos(th) * rad, z = Math.sin(th) * rad;
    if (x * .75 - y * .66 > .58 && z < .6) continue;
    pts.push([x, y, z]);
  }
  pts.sort((a, b) => a[2] - b[2]);
  for (const [x, y, z] of pts) {
    const f = (z + 1) / 2, tx = cx + x * R, ty = cy + y * R * .97;
    g.strokeStyle = `rgba(160,146,110,${.3 + .55 * f})`; g.lineWidth = .14 * u;
    g.beginPath(); g.moveTo(cx + x * 2.6 * u, cy + y * 2.6 * u); g.lineTo(tx, ty); g.stroke();
    const flat = Math.sqrt(x * x + y * y);
    seedTuft(g, tx, ty, Math.atan2(y, x), (3.2 + 1.6 * flat) * u, 1.6 + (1 - flat) * 4.6, 10, .35 + .5 * f, .1 * u);
  }
  circle(g, cx, cy, 3.1 * u, rg(g, cx, cy, 3.1 * u, [[0, '#c8a467'], [1, '#7a5a2c']]));
  for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = .45 * u * Math.sqrt(i); circle(g, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, .22 * u, '#5a3f1c'); }
  g.strokeStyle = '#6f9348'; g.lineWidth = .5 * u; g.lineCap = 'round';
  for (let k = 0; k < 9; k++) { const a = Math.PI * (.15 + k * .085); g.beginPath(); g.moveTo(cx, cy + 2.6 * u); g.quadraticCurveTo(cx + Math.cos(a) * 3 * u, cy + 4 * u, cx + Math.cos(a) * 4 * u, cy + 6.5 * u + Math.sin(a) * u); g.stroke(); }
  // flying seeds
  for (let i = 0; i < 9; i++) {
    const t = i / 8, x = cx + R * .75 + t * 24 * u + (r() - .5) * 8 * u, y = cy - R * .55 - t * 32 * u + (r() - .5) * 6 * u;
    const a = -Math.PI / 2 + .35 + (r() - .5) * .9, L = 4 * u;
    const bx = x - Math.cos(a) * L, by = y - Math.sin(a) * L;
    g.strokeStyle = 'rgba(150,135,100,.9)'; g.lineWidth = .12 * u; g.beginPath(); g.moveTo(bx, by); g.lineTo(x, y); g.stroke();
    g.beginPath(); g.ellipse(bx - Math.cos(a) * .7 * u, by - Math.sin(a) * .7 * u, .9 * u, .3 * u, a, 0, TAU); g.fillStyle = '#7a5a2c'; g.fill();
    seedTuft(g, x, y, a, 3.4 * u, 2.4, 11, .85, .1 * u);
  }
  dandelionBloom(g, 22 * u, 90 * u, 1.05 * u, r);
}
