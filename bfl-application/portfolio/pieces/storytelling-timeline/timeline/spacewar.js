// A small Spacewar! after the 1962 original: two ships, a star that pulls, a few missiles.
// Mouse or finger: press to turn there, fly and shoot. Keys: arrows and space. Escape ends the game.
globalThis.spacewar = (canvas, done) => {
  const g = canvas.getContext('2d'), W = 640, H = 400, keys = new Set(); let aim = null, shots = [], bits = [], score = [0, 0], run = true
  canvas.width = W; canvas.height = H; canvas.tabIndex = 0; canvas.focus({ preventScroll: true })
  const born = (i) => ({ i, x: i ? W - 110 : 110, y: i ? 90 : H - 90, vx: i ? -0.5 : 0.5, vy: 0, a: i ? Math.PI : 0, wait: 0, dead: 0 })
  const ships = [born(0), born(1)]
  const turnTo = (s, t, r) => { const d = Math.atan2(Math.sin(t - s.a), Math.cos(t - s.a)); s.a += Math.max(-r, Math.min(r, d)); return Math.abs(d) }
  const push = (s) => { s.vx += Math.cos(s.a) * 0.035; s.vy += Math.sin(s.a) * 0.035; s.fire = true }
  const shoot = (s) => { if (s.wait > 0) return; s.wait = s.i ? 75 : 22; shots.push({ i: s.i, x: s.x + Math.cos(s.a) * 12, y: s.y + Math.sin(s.a) * 12, vx: s.vx + Math.cos(s.a) * 3.2, vy: s.vy + Math.sin(s.a) * 3.2, t: 110 }) }
  const pull = (o, k) => { const dx = W / 2 - o.x, dy = H / 2 - o.y, d = Math.max(26, Math.hypot(dx, dy)); o.vx += dx / d ** 3 * k; o.vy += dy / d ** 3 * k; return d }
  const boom = (s) => { for (let k = 0; k < 26; k++) bits.push({ x: s.x, y: s.y, vx: s.vx + (Math.random() - 0.5) * 2.4, vy: s.vy + (Math.random() - 0.5) * 2.4, t: 50 }); s.dead = 80; score[1 - s.i]++ }
  const move = (o) => { o.x = (o.x + o.vx + W) % W; o.y = (o.y + o.vy + H) % H }
  const point = (e) => { const r = canvas.getBoundingClientRect(); aim = { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H } }
  canvas.onpointerdown = (e) => { canvas.focus({ preventScroll: true }); canvas.setPointerCapture(e.pointerId); point(e); e.preventDefault() }
  canvas.onpointermove = (e) => { if (aim) point(e) }
  canvas.onpointerup = canvas.onpointercancel = () => { aim = null }
  canvas.onkeydown = (e) => { if (e.key === 'Escape') { run = false; done(); return } if (e.key.startsWith('Arrow') || e.key === ' ') { keys.add(e.key); e.preventDefault() } }
  canvas.onkeyup = (e) => keys.delete(e.key)
  canvas.onblur = () => keys.clear()
  let last = 0
  const step = () => {
    const [me, foe] = ships
    if (!me.dead) {
      if (keys.has('ArrowLeft')) me.a -= 0.07
      if (keys.has('ArrowRight')) me.a += 0.07
      if (keys.has('ArrowUp')) push(me)
      if (keys.has(' ')) shoot(me)
      if (aim) { if (turnTo(me, Math.atan2(aim.y - me.y, aim.x - me.x), 0.1) < 0.25) { push(me); shoot(me) } }
    }
    if (!foe.dead) {
      const near = Math.hypot(foe.x - W / 2, foe.y - H / 2) < 85
      const off = turnTo(foe, near ? Math.atan2(foe.y - H / 2, foe.x - W / 2) : Math.atan2(me.y - foe.y, me.x - foe.x), 0.035)
      if (near || (off < 0.5 && Math.hypot(foe.vx, foe.vy) < 1.1)) push(foe)
      if (!near && off < 0.15 && !me.dead) shoot(foe)
    }
    for (const s of ships) { s.wait--; if (s.dead) { if (!--s.dead) Object.assign(s, born(s.i)); continue } const d = pull(s, 160); s.vx *= 0.998; s.vy *= 0.998; move(s); if (d <= 26 && Math.hypot(W / 2 - s.x, H / 2 - s.y) < 11) boom(s) }
    for (const b of shots) { b.t--; pull(b, 160); move(b); for (const s of ships) if (!s.dead && b.i !== s.i && Math.hypot(b.x - s.x, b.y - s.y) < 11) { boom(s); b.t = 0 } }
    for (const b of bits) { b.t--; move(b) }
    shots = shots.filter((b) => b.t > 0); bits = bits.filter((b) => b.t > 0)
  }
  const draw = (ms) => {
    if (!run) return
    if (ms - last > 15) { last = ms; step() }
    g.fillStyle = 'rgba(0,6,3,.28)'; g.fillRect(0, 0, W, H)
    g.strokeStyle = g.fillStyle = '#7dffb8'; g.lineWidth = 1.5; g.shadowColor = '#4dff9a'; g.shadowBlur = 8
    for (let k = 0; k < 4; k++) { const a = ms / 300 + k * 0.785; g.beginPath(); g.moveTo(W / 2 - Math.cos(a) * 8, H / 2 - Math.sin(a) * 8); g.lineTo(W / 2 + Math.cos(a) * 8, H / 2 + Math.sin(a) * 8); g.stroke() }
    for (const s of ships) {
      if (s.dead) { s.fire = false; continue }
      g.save(); g.translate(s.x, s.y); g.rotate(s.a); g.beginPath()
      if (s.i) { g.moveTo(13, 0); g.lineTo(-9, -3); g.lineTo(-9, 3) } else { g.moveTo(12, 0); g.lineTo(-9, -7); g.lineTo(-6, 0); g.lineTo(-9, 7) }
      g.closePath(); g.stroke()
      if (s.fire) { g.beginPath(); g.moveTo(-9, 0); g.lineTo(-14 - Math.random() * 8, 0); g.stroke() }
      g.restore(); s.fire = false
    }
    for (const b of [...shots, ...bits]) g.fillRect(b.x - 1, b.y - 1, 2.5, 2.5)
    g.shadowBlur = 0; g.font = '500 18px Inter,system-ui,sans-serif'; g.fillText(`You ${score[0]}`, 16, 28); g.textAlign = 'right'; g.fillText(`Computer ${score[1]}`, W - 16, 28); g.textAlign = 'left'
    requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}
