// Typewriter sound from real recordings (Wikimedia Commons, see CREDITS.md).
// Every key on a real machine has its own typebar, so every character keeps its own
// recorded strike (with a sibling for variety); pitch, level and timing still vary per strike.

import { hash } from './rand.js?v=final-r6';

const BASE = new URL('./audio/', import.meta.url);

export class TypewriterSound {
  constructor({ volume = 0.9, room = 0.14 } = {}) {
    this.volume = volume;
    this.roomAmount = room;
    this.ctx = null;
    this.ready = false;
    this.muted = false;
    this._loading = null;
    this.played = 0; // debug: how many clips started
    window.__tw = this;
  }

  /** Call from a user gesture (click / key). Safe to call repeatedly. */
  async unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC({ latencyHint: 'interactive' });
      this._buildGraph();
    }
    if (this.ctx.state !== 'running') await this.ctx.resume();
    if (!this._loading) this._loading = this._load();
    await this._loading;
    return this;
  }

  get running() { return !!this.ctx && this.ctx.state === 'running' && this.ready && !this.muted; }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.02);
  }

  _buildGraph() {
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = 0.002; comp.release.value = 0.12;
    this.master.connect(comp).connect(ctx.destination);
    // dry bus
    this.dry = ctx.createGain(); this.dry.connect(this.master);
    // small wooden room: synthesized impulse response
    this.wet = ctx.createGain(); this.wet.gain.value = this.roomAmount;
    const conv = ctx.createConvolver(); conv.buffer = this._roomIR(0.32);
    this.wet.connect(conv).connect(this.master);
    // desk: a little low body under every strike (the machine stands on a table)
    this.deskBus = ctx.createGain(); this.deskBus.gain.value = 0.5;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
    this.deskBus.connect(lp).connect(this.master);
  }

  _roomIR(seconds) {
    const ctx = this.ctx, sr = ctx.sampleRate, n = Math.floor(seconds * sr);
    const buf = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      // a few early reflections, then a dense, fast decaying tail
      const early = [0.0063, 0.0091, 0.0137, 0.0172, 0.0219, 0.0261];
      for (const t of early) { const i = Math.floor((t + c * 0.0007) * sr); d[i] += (Math.random() * 0.5 + 0.4) * (Math.random() < 0.5 ? -1 : 1); }
      let lp = 0;
      for (let i = Math.floor(0.012 * sr); i < n; i++) {
        const t = i / sr;
        const env = Math.exp(-t / 0.07);
        lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; // darker tail (wood, curtains)
        d[i] += lp * env * 0.6;
      }
    }
    return buf;
  }

  async _load() {
    const [meta, data] = await Promise.all([
      fetch(new URL('sprite.json', BASE)).then(r => r.json()),
      fetch(new URL('sprite.wav', BASE)).then(r => r.arrayBuffer()),
    ]);
    this.buffer = await this.ctx.decodeAudioData(data);
    this.clips = {};
    for (const c of meta.clips) (this.clips[c.kind] ||= []).push(c);
    this.ready = true;
  }

  _play(clip, { when = 0, gain = 1, rate = 1, pan = 0, room = 1, desk = 0, offset = 0, dur } = {}) {
    if (!this.running) return;
    const ctx = this.ctx;
    const t = Math.max(ctx.currentTime, when || ctx.currentTime);
    const src = ctx.createBufferSource();
    src.buffer = this.buffer;
    src.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = gain;
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = Math.max(-1, Math.min(1, pan)); src.connect(g).connect(p); } else src.connect(g);
    const out = p || g;
    out.connect(this.dry);
    if (room) { const r = ctx.createGain(); r.gain.value = room; out.connect(r).connect(this.wet); }
    if (desk) { const d = ctx.createGain(); d.gain.value = desk; out.connect(d).connect(this.deskBus); }
    src.start(t, clip.start + offset, (dur ?? clip.dur) - offset);
    this.played++;
    return { src, t };
  }

  /** A typebar hitting the platen. `force` 0.5..1.3; `pan` -1..1 (carriage side). */
  strike(ch, { force = 1, pan = 0, when } = {}) {
    if (!this.running) return;
    const keys = this.clips.key;
    const h = hash(ch.toLowerCase().charCodeAt(0) * 7.31 + 3);
    // two recorded strikes per character: the same typebar sounds alike, but not identical
    const pick = keys[Math.floor(h * keys.length + (Math.random() < 0.3 ? 1 : 0)) % keys.length];
    const rate = (0.965 + hash(ch.charCodeAt(0) * 1.7) * 0.07) * (1 + (Math.random() - 0.5) * 0.012);
    const f = Math.max(0.35, force);
    this._play(pick, { when, gain: 0.55 + 0.5 * f * f, rate, pan, desk: 0.6 * f });
  }

  /** Space bar: only the escapement moves, a duller, softer knock. */
  space({ pan = 0, when } = {}) {
    if (!this.running) return;
    const s = this.clips.soft;
    this._play(s[Math.floor(Math.random() * s.length)], { when, gain: 0.85, rate: 0.9 + Math.random() * 0.06, pan, desk: 0.8 });
  }

  /** Shift: the whole type basket (or carriage) lifts, a low clunk. */
  shift({ down = true, when } = {}) {
    if (!this.running) return;
    const s = this.clips.soft;
    this._play(s[(down ? 3 : 11) % s.length], { when, gain: down ? 0.75 : 0.5, rate: down ? 0.72 : 0.8, desk: 1.2 });
  }

  /** Backspace: the carriage moves one step back. */
  backspace({ when } = {}) {
    if (!this.running) return;
    const s = this.clips.soft;
    this._play(s[7 % s.length], { when, gain: 0.7, rate: 1.05, desk: 0.6 });
  }

  /** Margin bell (recorded, CC0). */
  bell({ when, pan = 0.55 } = {}) {
    if (!this.running) return;
    this._play(this.clips.ding[0], { when, gain: 0.55, rate: 1 + (Math.random() - 0.5) * 0.01, pan, room: 1.6 });
  }

  /** Carriage return: line space ratchet + carriage slide + stop. Returns the clip length in ms. */
  carriageReturn({ when, distance = 1 } = {}) {
    const clip = this.clips?.return?.[0];
    if (!clip) return 720;
    if (!this.running) return clip.dur * 1000;
    // a short line slides a shorter way: skip into the slide
    const skip = Math.max(0, (1 - distance) * 0.42);
    this._play(clip, { when, gain: 0.95, offset: skip, pan: 0.3, desk: 0.9 });
    return (clip.dur - skip) * 1000;
  }

  /** Platen knob turning / paper being wound in. */
  paper({ when } = {}) {
    if (!this.running) return;
    this._play(this.clips.tail[0], { when, gain: 0.9, room: 1.2 });
  }
}
