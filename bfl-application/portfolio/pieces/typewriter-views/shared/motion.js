// Carriage and platen motion with mechanical character:
// escapement steps snap with a small overshoot, the carriage return is a hand push that
// runs into the margin stop and rebounds, line feed is a ratchet click, impacts shake the frame.

export class Spring {
  constructor(k = 2400, zeta = 0.55, v0 = 0) { this.k = k; this.c = 2 * Math.sqrt(k) * zeta; this.x = v0; this.target = v0; this.v = 0; }
  step(dt) {
    // semi-implicit Euler, sub-stepped for stiffness
    const n = Math.ceil(dt / 0.004), h = dt / n;
    for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.target) - this.c * this.v; this.v += a * h; this.x += this.v * h; }
    return this.x;
  }
  snap(v) { this.x = this.target = v; this.v = 0; }
}

export class Carriage {
  /** @param {{pitch:number, lineH:number}} o */
  constructor({ pitch, lineH }) {
    this.pitch = pitch; this.lineH = lineH;
    this.x = new Spring(2600, 0.5);   // carriage position in px (col * pitch)
    this.y = new Spring(1500, 0.62);  // platen rotation in px (line * lineH)
    this.shake = new Spring(5200, 0.28);
    this.slide = null;
    this.last = performance.now();
  }
  step(col) { if (!this.slide) this.x.target = col * this.pitch; else this.slide.to = col * this.pitch; }
  /** a hand push back to col 0; `ms` slide duration (match the sound) */
  ret(toCol, lines, ms = 560) {
    const now = performance.now();
    this.slide = { t0: now + 70, ms, from: this.x.x, to: toCol * this.pitch };
    this.y.target += lines * this.lineH; // lever: line space first
  }
  glide(toCol, ms = 260) {
    this.slide = { t0: performance.now(), ms, from: this.x.x, to: toCol * this.pitch, tab: true };
  }
  feed(lines) { this.y.target += lines * this.lineH; }
  hit(force = 1) { this.shake.v += 70 * force; }
  setLine(line) { this.y.snap(line * this.lineH); }
  setCol(col) { this.x.snap(col * this.pitch); this.slide = null; }
  update(now = performance.now()) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (this.slide) {
      const s = this.slide;
      const t = (now - s.t0) / s.ms;
      if (t >= 1) {
        // hits the margin stop: rebound
        const vIn = (s.to - s.from) / (s.ms / 1000) * (s.tab ? 0.6 : 1.4);
        this.x.snap(s.to); this.x.v = -vIn * 0.06; this.x.target = s.to;
        this.slide = null; this.hit(s.tab ? 0.4 : 0.9);
      } else if (t > 0) {
        // push: quick acceleration, coasting, still fast at the stop
        const p = s.tab ? 1 - Math.pow(1 - t, 2.4) : 1 - Math.pow(1 - t, 1.55);
        this.x.snap(s.from + (s.to - s.from) * p);
      }
    }
    if (!this.slide) this.x.step(dt);
    this.y.step(dt);
    this.shake.step(dt);
    return { x: this.x.x, y: this.y.x, shake: this.shake.x };
  }
}
