// The typist and the carriage. Knows nothing about drawing or sound: it emits events in real time.
//
// Mechanics modelled after a manual machine:
// - press -> typebar flight (~40 ms) -> impact -> escapement lets the carriage step one pitch
// - the margin bell rings a few characters before the right margin; the typist then finishes the word
// - carriage return: the lever first turns the platen one line (ratchet), then the carriage slides back
// - centring: the typist spaces in to the start column; long ways are done with the tab key (carriage glides)
// - underline and bold are done like on paper: backspace and strike again (underscores / same letters)
// - at the right margin the carriage locks: further keys strike on the same spot (overstrike)

import { rng } from './rand.js?v=final-r6';
import { interval, strength } from './rhythm.js?v=final-r6';

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Parse inline markup: **bold**, __underline__. Returns [{ch, b, u}] */
export function parseInline(s) {
  const out = []; let b = false, u = false;
  for (let i = 0; i < s.length; i++) {
    if (s.startsWith('**', i)) { b = !b; i++; continue; }
    if (s.startsWith('__', i)) { u = !u; i++; continue; }
    out.push({ ch: s[i], b, u });
  }
  return out;
}

export class Typist {
  /**
   * @param {object} o
   * @param {number} o.cols   writing width in characters (left margin = col 0)
   * @param {number} o.bellBefore characters before the margin at which the bell rings
   * @param {number} o.wpm    words per minute
   * @param {object} o.on     event handlers (all optional):
   *   press(ch, s)       finger hits the key; impact follows after s.flight ms
   *   impact(ch, s)      slug hits the paper at s.col/s.line with s.force; s.over = overstrike
   *   advance(s)         carriage stepped (s.col is the new position)
   *   space(s)           space bar
   *   backspace(s)
   *   shift(down)
   *   bell(s)
   *   tab(s)             carriage glides to s.col; returns ms
   *   ret(s)             carriage return from s.from; return value = duration in ms
   *   done()
   */
  constructor({ cols = 60, bellBefore = 7, wpm = 64, seed = 1, on = {} } = {}) {
    this.cols = cols; this.bellBefore = bellBefore; this.on = on;
    this.base = 60000 / (wpm * 5) * 0.8;
    this.r = rng(seed);
    this.col = 0; this.line = 0;
    this.prev = '';
    this.speed = 1;
    this.instant = false;
    this.flight = 38;
    this._bellRung = false;
    this._shift = false;
    this._stop = false;
    this.busy = false;
  }

  _s(extra) { return { col: this.col, line: this.line, instant: this.instant, ...extra }; }
  pause(value){this.paused=value;if(!value&&this._resume){this._resume();this._resume=null;}}
  async _wait(ms){if(this.instant||ms<=0)return;let left=ms/this.speed;while(left>0&&!this._stop){if(this.paused){await new Promise(r=>this._resume=r);continue}const step=Math.min(32,left);await sleep(step);if(!this.paused)left-=step;}}
  _emit(name, ...a) { const f = this.on[name]; return f ? f(...a) : undefined; }

  /** Type a full script: [{text, align, gap, indent}] */
  async play(blocks, { startDelay = 400 } = {}) {
    this.busy = true;
    await this._wait(startDelay);
    for (const blk of blocks) {
      if (this._stop) break;
      if (blk.pause) { await this._wait(blk.pause); continue; }
      const gap = blk.gap ?? 0;
      if (this.col > 0 || gap > 0) await this.ret(Math.max(1, gap + (this.col > 0 ? 1 : 0)));
      const width = this.cols - (blk.indent || 0);
      const lines = wrap(parseInline(blk.text), width);
      for (let li = 0; li < lines.length; li++) {
        if (this._stop) break;
        if (li > 0) await this.ret(1);
        const ln = lines[li];
        let start = blk.indent || 0;
        if (blk.align === 'center') start = Math.max(0, Math.floor((this.cols - ln.length) / 2));
        if (blk.align === 'right') start = Math.max(0, this.cols - ln.length);
        if (start > 0) await this.moveTo(start);
        await this.typeRun(ln);
      }
      if (blk.after) await this._wait(blk.after);
    }
    if (this._shift) await this._setShift(false);
    this.busy = false;
    this._emit('done');
  }

  /** Space in (short) or tab (long) to a column. */
  async moveTo(col) {
    const d = col - this.col;
    if (d <= 0) return;
    if (d <= 6) {
      for (let i = 0; i < d; i++) { await this._wait(70 + this.r() * 40); this._space(); }
    } else {
      await this._wait(180 + this.r() * 120);
      const from = this.col; this.col = col;
      const ms = this._emit('tab', this._s({ from })) ?? 260;
      this.prev = ' ';
      await this._wait(ms);
      this._checkBell(from);
    }
  }

  /** Type a run of {ch,b,u} including the backspace-and-overstrike for bold/underline segments. */
  async typeRun(run) {
    let i = 0;
    while (i < run.length) {
      // a styled segment: type it, then go back and strike it again
      if (run[i].b || run[i].u) {
        let j = i; while (j < run.length && (run[j].b || run[j].u)) j++;
        const seg = run.slice(i, j);
        await this._typeChars(seg.map(c => c.ch).join(''));
        await this._wait(220 + this.r() * 200);
        for (let k = 0; k < seg.length; k++) { await this._wait(85 + this.r() * 35); this.backspace(); }
        await this._wait(160 + this.r() * 120);
        const again = seg.map(c => (c.u ? '_' : c.ch)).join('');
        // bold: the second strike sits a hair off (the typebar never lands exactly twice)
        await this._typeChars(again, { over: true, bold: seg[0].b && !seg[0].u });
        i = j; continue;
      }
      let j = i; while (j < run.length && !run[j].b && !run[j].u) j++;
      await this._typeChars(run.slice(i, j).map(c => c.ch).join(''));
      i = j;
    }
  }

  async _typeChars(str, { over = false, bold = false } = {}) {
    const words = str.split(/(\s)/);
    for (const w of words) {
      for (let k = 0; k < w.length; k++) {
        if (this._stop) return;
        const ch = w[k];
        const ms = over ? 95 + this.r() * 50 : interval(this.prev, ch, w, k, this.r, this.base);
        await this._wait(ms - (/[A-Z]/.test(ch) && !this._shift ? 90 : 0));
        if (/[A-Z]/.test(ch) && !this._shift) { await this._setShift(true); await this._wait(90); }
        if (!/[A-Z]/.test(ch) && this._shift && ch !== ' ') await this._setShift(false);
        await this.key(ch, { over, bold });
      }
    }
  }

  async _setShift(down) { this._shift = down; this._emit('shift', down, this._s()); }

  _space() {
    const from = this.col;
    if (this.col < this.cols + 4) this.col++;
    this.prev = ' ';
    this._emit('space', this._s());
    this._checkBell(from);
  }

  _checkBell(from) {
    const at = this.cols - this.bellBefore;
    if (!this._bellRung && from < at && this.col >= at) { this._bellRung = true; this._emit('bell', this._s()); }
  }

  /** One key: press, flight, impact, escapement. Used by the script and by a live keyboard. */
  async key(ch, { over = false, bold = false } = {}) {
    if (ch === ' ') { this._space(); return; }
    if (ch === '\n') { await this.ret(1); return; }
    const force = strength(ch) * (0.9 + this.r() * 0.2) * (over ? 0.95 : 1);
    const locked = this.col >= this.cols + 4; // margin stop: carriage won't move further
    const col = locked ? this.cols + 3 : this.col;
    const s = this._s({ col, force, over, bold, locked, flight: this.flight });
    this._emit('press', ch, s);
    await this._wait(this.flight);if(this._stop)return;
    this._emit('impact', ch, s);
    const from = this.col;
    if (!locked) this.col++;
    this.prev = ch;
    this._emit('advance', this._s({ from }));
    this._checkBell(from);
  }

  backspace() {
    if (this.col <= 0) return;
    this.col--;
    this._emit('backspace', this._s());
  }

  async ret(lines = 1) {
    const from = this.col;
    if (this._shift) await this._setShift(false);
    await this._wait(this.col > 0 ? 140 + this.r() * 160 : 60);
    this.col = 0; this.line += lines;
    this._bellRung = false;
    this.prev = '';
    const ms = this._emit('ret', this._s({ from, lines })) ?? 600;
    await this._wait(ms + 120 + this.r() * 200);
  }

  stop() { this._stop = true; this.pause(false); }

  /**
   * Live keyboard input, one key after the other: a fast typist's keys overlap by a few ms,
   * the machine still strikes them in order (only a true jam would pile them up).
   * ch: a character, '\n' (return) or '\b' (backspace).
   */
  live(ch) {
    this._stop = false;
    this._q = (this._q || Promise.resolve()).then(async () => {
      if (ch === '\b') return this.backspace();
      if (ch === '\n') return this.ret(1);
      if (/[A-Z]/.test(ch) && !this._shift) await this._setShift(true);
      else if (!/[A-Z]/.test(ch) && ch !== ' ' && this._shift) await this._setShift(false);
      await this.key(ch);
      await this._wait(18);
    });
    return this._q;
  }
  idle() { return this._q || Promise.resolve(); }
}

/** Greedy word wrap of [{ch,b,u}] to width; returns array of runs. */
export function wrap(chars, width) {
  const lines = []; let line = []; let word = [];
  const flush = () => {
    if (!word.length) return;
    const trimmed = line.length ? line.length + word.length : word.length;
    if (trimmed > width && line.length) {
      while (line.length && line[line.length - 1].ch === ' ') line.pop();
      lines.push(line); line = [];
    }
    line.push(...word); word = [];
  };
  for (const c of chars) {
    if (c.ch === ' ') { flush(); if (line.length) line.push(c); } else word.push(c);
  }
  flush();
  while (line.length && line[line.length - 1].ch === ' ') line.pop();
  if (line.length) lines.push(line);
  return lines;
}
