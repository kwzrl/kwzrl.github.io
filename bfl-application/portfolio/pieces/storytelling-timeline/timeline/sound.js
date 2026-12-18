// Sound for the page, made here with Web Audio, no files: wind over the savanna and crickets at night; a warm, low hum
// as the river appears; the crickets again, softly, at the end. Silent until someone turns it on.
// ambience(button) -> set(night, river, end), each 0..1, called every frame.
function ambience(btn) {
  let ctx = null, bus, wind, crickets, hum, on = false
  const want = { night: -1, river: -1, end: -1 }   // nothing set yet

  function start() {
    ctx = new AudioContext()
    bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination)
    const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = noise.getChannelData(0)
    for (let i = 0, b = 0; i < d.length; i++) { b = 0.985 * b + 0.015 * (Math.random() * 2 - 1); d[i] = b * 6 }   // brown-ish noise

    // wind: noise through a band that slowly wanders, and gusts
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true
    const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 420; band.Q.value = 0.7
    const sway = ctx.createOscillator(); sway.frequency.value = 0.07; const swayAmt = ctx.createGain(); swayAmt.gain.value = 220; sway.connect(swayAmt).connect(band.frequency)
    const gust = ctx.createOscillator(); gust.frequency.value = 0.11; const gustAmt = ctx.createGain(); gustAmt.gain.value = 0.35
    wind = ctx.createGain(); wind.gain.value = 0; const windLevel = ctx.createGain(); windLevel.gain.value = 0.6
    gust.connect(gustAmt).connect(windLevel.gain)
    src.connect(band).connect(windLevel).connect(wind).connect(bus)
    src.start(); sway.start(); gust.start()

    // crickets: short bursts of a high tone, a few voices out of step
    crickets = ctx.createGain(); crickets.gain.value = 0; crickets.connect(bus)
    for (const [f, rate, pan] of [[4300, 2.6, -0.6], [4650, 3.1, 0.5], [3950, 2.2, 0.1]]) {
      const o = ctx.createOscillator(); o.frequency.value = f
      const env = ctx.createGain(); env.gain.value = 0
      const p = ctx.createStereoPanner(); p.pan.value = pan
      o.connect(env).connect(p).connect(crickets); o.start()
      const chirp = () => {
        if (!on || ctx.state !== 'running') return setTimeout(chirp, 1000)   // muted or hidden: only look in now and then
        const t = ctx.currentTime
        for (let k = 0; k < 3; k++) { env.gain.setTargetAtTime(0.05, t + k * 0.05, 0.004); env.gain.setTargetAtTime(0, t + k * 0.05 + 0.025, 0.006) }
        setTimeout(chirp, (1000 / rate) * (0.8 + Math.random() * 0.5))
      }
      setTimeout(chirp, Math.random() * 600)
    }

    // the river: a low, open chord that breathes
    hum = ctx.createGain(); hum.gain.value = 0
    const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 900
    hum.connect(warm).connect(bus)
    for (const [f, g] of [[73.4, 0.3], [110, 0.22], [146.8, 0.14], [220.4, 0.06], [277.2, 0.035]]) {
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = (Math.random() - 0.5) * 8
      const lv = ctx.createGain(); lv.gain.value = g
      const br = ctx.createOscillator(); br.frequency.value = 0.05 + Math.random() * 0.08; const brAmt = ctx.createGain(); brAmt.gain.value = g * 0.4
      br.connect(brAmt).connect(lv.gain); o.connect(lv).connect(hum); o.start(); br.start()
    }
  }

  function toggle() {
    on = !on
    if (on && !ctx) start()
    if (on) ctx.resume()
    bus.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.4)
    if (!on) setTimeout(() => !on && ctx.suspend(), 2000)              // silent: stop the work, not only the volume
    want.night = -1; btn.setAttribute('aria-pressed', on)
  }
  if (!window.AudioContext || !AudioContext.prototype.createStereoPanner) btn.hidden = true
  btn.addEventListener('click', toggle)
  document.addEventListener('visibilitychange', () => { if (ctx && on) document.hidden ? ctx.suspend() : ctx.resume() })

  return function set(night, river, end) {
    if (!ctx || !on) return
    const t = ctx.currentTime, n = Math.max(night, end * 0.6)
    if (Math.abs(night - want.night) + Math.abs(river - want.river) + Math.abs(end - want.end) < 0.004) return
    want.night = night; want.river = river; want.end = end
    wind.gain.setTargetAtTime(0.55 * night, t, 0.3)
    crickets.gain.setTargetAtTime(n, t, 0.3)
    hum.gain.setTargetAtTime(0.5 * river, t, 0.6)
  }
}
