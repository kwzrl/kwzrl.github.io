// Avo 08 / Low tide. Each switch plays one voice and a mechanical transient.
// AudioWorklet-safe. No AudioContext, imports, timers or I/O in the synth.
export const defaults = Object.freeze({
  notes: Object.freeze([38, 41, 45, 48, 50, 34, 43, 33]),
  enabled: Object.freeze([true, false, true, true, false, true, false, true]),
  wheel: .135, decay: .68, space: .40
})

function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x }
function sweep(a, b, t) {
  const x = clamp((t - a) / (b - a))
  return x * x * (3 - 2 * x)
}

export function wheelAt(frame) {
  return .135 + .355 * sweep(36, 71, frame)
    + .415 * sweep(144, 197, frame) - .635 * sweep(252, 314, frame)
}

export function controlsAt(frame) {
  return { ...defaults, wheel: wheelAt(frame) }
}

const filmDefaults = { film: true }
const tau = 2 * Math.PI
const speed = [.94, .64, .75, .88, .70, .97, .86, .73]
const lengths = [.95, .7, .52, .87, .82, 1, .6, .81]
const dark = [1, .25, .22, .45, .35, .91, .21, .53]

// Correct the sharp corners of a sampled saw over one sample on either side.
function saw(p, dp) {
  if (p < dp) return p * 2 - 1 + (1 - p / dp) ** 2
  if (p > 1 - dp) return p * 2 - 1 - (1 - (1 - p) / dp) ** 2
  return p * 2 - 1
}

class Voice {
  constructor(rate) {
    this.rate = rate
    this.on = false
  }
  strike(i, note) {
    const rate = this.rate
    this.on = true
    this.age = 0
    this.dp = 440 * 2 ** ((Math.max(24, Math.min(72, note)) - 69) / 12) / rate
    this.velocity = speed[i]
    this.length = lengths[i]
    this.mass = dark[i]
    this.phase = this.mate = this.partial = this.body = 0
    this.env = this.snap = this.bounce = this.air = 1
    this.gate = 1
    this.low = this.band = this.wood = this.rattle = 0
    this.clickPitch = (1890 - this.mass * 957 + i * 36) / rate
    this.detune = (i % 2 ? .0034 : -.0039)
    this.pan = (i - 3.5) * .047
    this.chest = this.spring = this.hit = 0
    this.halo = 1
    this.hue = i % 2 ? 1 : -1
    this.edge = 0
    this.felt = 0
  }
  tick(s, noise) {
    const age = this.age++ / this.rate
    if (age >= 1.49) {
      this.on = false
      this.harmonic = this.noise = 0
      return 0
    }
    const w = s.wheel
    const mass = this.mass
    this.snap *= s.quick
    this.bounce *= s.bounce
    this.air *= s.air
    this.gate *= 1 - s.loss / this.length
    this.env *= 1 - s.loss * 2.08
    this.halo *= 1 - s.loss * .48

    // A soft keybed impact and the double tick of the return spring.
    this.wood += (noise - this.wood) * s.damper
    this.rattle += (this.wood - this.rattle) * s.dull
    this.body += this.clickPitch * (1 + .26 * this.snap)
    const metal = (noise - this.wood) * (.20 + w * .18) * this.snap
    const key = (.72 * (this.wood - this.rattle) + .14 * Math.sin(tau * this.body)) * this.bounce
    const brush = (.19 + .52 * w) * (1 - mass) * this.air * (noise - this.wood)
    this.chest += this.dp * (.86 + this.snap * 4 + this.air * .27)
    this.hit += this.dp * (8.08 + this.bounce * 5)
    const drum = .62 * Math.sin(tau * this.chest) * mass ** 4 * this.air
    const click = Math.sin(tau * this.hit) * this.bounce * (1 - mass) * .31
    // Metal shell resonating at the key strike, with a second
    // mechanical tick on the key return.
    this.edge += this.dp * 6.011
    const rim = (1 - mass) * .32 * Math.sin(tau * this.edge + 1.8 * this.bounce * Math.sin(tau * this.edge * 2.67)) * this.air
    if (age >= .1875 && age - 1 / this.rate < .1875) this.felt = 1
    this.felt *= s.air
    const flick = this.felt * Math.min(1, Math.max(0, age - .1875) * 1600) *
      (.63 * (noise - this.wood) + .17 * Math.sin(tau * this.edge * 2))
    const touch = (key + metal + brush + click + rim) * (1 - .36 * mass) + drum + flick * (.098 + w * .27)

    // The first milliseconds bend down to pitch. The second oscillator
    // starts in phase then slowly splits away from the first.
    const dt = this.dp * (1 + (.035 + mass * mass * .21) * this.bounce)
    const dt2 = dt * (1 + this.detune)
    this.phase += dt
    this.mate += dt2
    this.partial += dt * 2.003
    if (this.phase >= 1) this.phase--
    if (this.mate >= 1) this.mate--
    if (this.partial >= 1) this.partial--
    const p = this.phase
    const core = Math.sin(tau * p)
    const pulse = saw(this.mate, dt2) - saw((this.mate + .42) % 1, dt2)
    const reed = -.69 * saw(p, dt) - .37 * pulse - .32 * saw(this.partial, dt * 2.003)

    // A key-tracking low pass. The wheel shifts the cutoff by nearly five octaves.
    // The struck envelope briefly reveals much higher partials.
    const cutoff = this.dp * s.timbre * (1.35 + (2.65 - mass) * this.env + this.bounce * 2)
    const g = s.table[Math.min(4095, Math.floor(16384 * cutoff))]
    const k = 1.02 - .54 * w
    const bp = (this.band + g * (reed - this.low)) / (1 + g * (g + k))
    const lp = this.low + g * bp
    this.band = 2 * bp - this.band
    this.low = 2 * lp - this.low
    const tone = .45 * lp + .54 * core + .14 * Math.sin(tau * this.partial)
    const pluck = Math.sin(tau * p * 3 + .6 * this.env * Math.sin(tau * p * 7))
    const lead = (tone + .13 * this.env * pluck) * Math.min(1, age * 360)
    const release = clamp((1.49 - age) * 21)
    this.noise = touch * this.velocity
    this.spring += this.dp * (4.009 + this.hue * .008)
    this.harmonic = this.halo * release * (.36 + .64 * w) * Math.min(1, age * 20) *
      (.22 * Math.sin(tau * this.spring) + .143 * Math.sin(tau * this.spring * 1.5))
    return this.velocity * this.gate * release * lead
  }
}

export class Avo08 {
  constructor(sampleRate = 48000, voiceCount = 4) {
    this.sampleRate = sampleRate
    this.voices = Array.from({ length: voiceCount }, () => new Voice(sampleRate))
    this.table = Float32Array.from({ length: 4096 }, (_, i) => Math.tan(Math.PI * i / 16384))
    this.quick = Math.exp(-1 / (.0037 * sampleRate))
    this.bounce = Math.exp(-1 / (.012 * sampleRate))
    this.air = Math.exp(-1 / (.048 * sampleRate))
    this.damper = 1 - Math.exp(-tau * 4100 / sampleRate)
    this.dull = 1 - Math.exp(-tau * 430 / sampleRate)
    this.smooth = 1 - Math.exp(-1 / (.006 * sampleRate))
    this.highPass = 1 - Math.exp(-tau * 25 / sampleRate)
    this.echoL = new Float32Array(Math.round(.5625 * sampleRate))
    this.echoR = new Float32Array(Math.round(.375 * sampleRate))
    this.roomL = new Float32Array(Math.round(.0337 * sampleRate))
    this.roomR = new Float32Array(Math.round(.0471 * sampleRate))
    this.reset()
  }
  reset() {
    this.position = this.next = this.step = 0
    this.seed = 198008
    this.wheel = defaults.wheel
    this.decay = defaults.decay
    this.space = defaults.space
    this.dc = this.airL = this.airR = this.bass = 0
    for (const voice of this.voices) voice.on = false
    this.echoL.fill(0)
    this.echoR.fill(0)
    this.roomL.fill(0)
    this.roomR.fill(0)
  }
  render(left, right, controls = filmDefaults) {
    const { enabled = defaults.enabled, notes = defaults.notes, wheel,
      space = defaults.space, decay = defaults.decay, film = false } = controls
    const rate = this.sampleRate
    const { echoL, echoR, roomL, roomR } = this
    const auto = wheel == null
    for (let i = 0; i < left.length; i++) {
      const n = this.position++
      if (film && n >= 15 * rate) {
        left[i] = right[i] = 0
        continue
      }
      if (n >= this.next) {
        const k = this.step % 8
        const slot = this.step % enabled.length
        if (enabled[slot]) this.voices[k % 4].strike(k, notes[slot])
        this.next = Math.round(++this.step * rate * 3 / 8)
      }
      const target = auto ? wheelAt(n % (15 * rate) * 24 / rate) : clamp(wheel)
      this.wheel = auto || !n ? target : this.wheel + this.smooth * (target - this.wheel)
      this.space += (clamp(space) - this.space) * (n ? this.smooth : 1)
      this.decay += (clamp(decay) - this.decay) * (n ? this.smooth : 1)
      this.timbre = .61 * 2 ** (this.wheel * 4.5)
      this.loss = 1 / (rate * (.055 + .53 * this.decay ** 2))

      let a = this.seed
      a ^= a << 13
      a ^= a >>> 17
      a ^= a << 5
      this.seed = a
      const noise = a / 2147483648
      let dry = 0, hits = 0, width = 0, shimmer = 0
      for (let v = 0; v < this.voices.length; v++) {
        const voice = this.voices[v]
        if (voice.on) {
          const note = voice.tick(this, noise)
          dry += note
          hits += voice.noise
          shimmer += voice.harmonic
          width += (voice.noise + .18 * note) * voice.pan
        }
      }
      this.dc += (dry - this.dc) * this.highPass
      const signal = Math.tanh(1.09 * (dry - this.dc + hits) + .47 * shimmer)
      // Remove low bass before the stereo returns. A dotted echo alternates
      // between the ears and the two short lines diffuse the key noise.
      this.bass += (signal - this.bass) * .024
      const send = signal - this.bass + 1.45 * shimmer
      const dl = n % echoL.length, dr = n % echoR.length
      const rl = n % roomL.length, rr = n % roomR.length
      this.airL += .28 * (echoL[dl] - this.airL)
      this.airR += .28 * (echoR[dr] - this.airR)
      const l = roomL[rl], r = roomR[rr]
      echoL[dl] = send + .38 * this.airR
      echoR[dr] = .42 * send + .55 * this.airL
      roomL[rl] = send + .42 * l - .48 * r
      roomR[rr] = send + .48 * l + .42 * r
      const fade = film ? 1 - sweep(14.865, 15, n / rate) : 1
      const amp = .645 * fade
      left[i] = amp * Math.tanh(signal - width + this.space * (.83 * this.airL + .41 * l))
      right[i] = amp * Math.tanh(signal + width + this.space * (.83 * this.airR + .41 * r))
    }
  }
}

