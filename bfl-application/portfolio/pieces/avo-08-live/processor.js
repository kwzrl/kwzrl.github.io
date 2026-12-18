import { Avo08, defaults, wheelAt } from './avo08.js';

// Keep the original four-voice performance and its delay lines independent
// of the keyboard. Playing over the pattern never steals a sequenced note.
class Instrument extends AudioWorkletProcessor {
  constructor() {
    super();
    this.song = new Avo08(sampleRate);
    this.keys = new Avo08(sampleRate, 8);
    this.keys.next = Infinity; // Only the player's fingers trigger these voices.
    this.dials = { decay: defaults.decay, space: defaults.space, wheel: null };
    this.manual = { ...this.dials };
    this.left = new Float32Array(128);
    this.right = new Float32Array(128);
    this.running = false;
    this.fade = this.until = 0;
    this.low = this.energy = this.reportAt = 0;
    this.cutoff = 1 - Math.exp(-2 * Math.PI * 155 / sampleRate);
    this.port.onmessage = ({ data }) => {
      if (data.type === 'dials') this.dials = data.values;
      if (data.type === 'note') {
        this.keys.voices[data.key].strike(data.key, defaults.notes[data.key]);
        this.until = currentFrame + sampleRate * 5;
      }
      if (data.type === 'transport') {
        this.running = data.play;
        if (this.running) {
          this.song.reset();
          this.fade = 1;
          this.port.postMessage({ start: currentTime, take: data.take });
        }
      }
    };
  }

  process(inputs, [[left, right]]) {
    const live = currentFrame < this.until;
    if (!live && !this.fade && this.energy < 1e-7) return true;

    const { wheel, decay, space } = this.dials;
    if (live) {
      this.manual.wheel = wheel ?? (this.running
        ? wheelAt(this.song.position / sampleRate % 15 * 24)
        : defaults.wheel);
      this.manual.decay = decay;
      this.manual.space = space;
      if (left.length !== this.left.length) {
        this.left = new Float32Array(left.length);
        this.right = new Float32Array(left.length);
      }
      this.keys.render(this.left, this.right, this.manual);
    }
    if (this.fade) this.song.render(left, right, this.dials);

    // Low-pass the actual stereo mix. The grille responds to bass energy
    // including the room tail, independent of the transport or visual clock.
    for (let i = 0; i < left.length; i++) {
      if (!this.running) this.fade = Math.max(0, this.fade - 1 / (0.03 * sampleRate));
      const l = left[i] * this.fade + (live ? this.left[i] : 0);
      const r = right[i] * this.fade + (live ? this.right[i] : 0);
      const peak = Math.max(1, Math.abs(l), Math.abs(r));
      left[i] = l / peak;
      right[i] = r / peak;
      this.low += ((left[i] + right[i]) * 0.5 - this.low) * this.cutoff;
      this.energy += (this.low * this.low - this.energy) * 0.0016;
    }
    if (currentFrame >= this.reportAt) {
      this.port.postMessage({ bass: Math.sqrt(this.energy) });
      this.reportAt = currentFrame + sampleRate / 75;
    }
    return true;
  }
}

registerProcessor('avo-08', Instrument);
