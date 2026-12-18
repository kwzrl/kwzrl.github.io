const screenEl = document.querySelector('#screen')
const story = document.querySelector('#story')
const lens = document.querySelector('#lens')
const caption = document.querySelector('#caption')
const title = document.querySelector('h1')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const mix = (a, b, t) => a + (b - a) * t
const ramp = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)))
function ease(t, a, b, carry = 0) {
  const x = ramp(t, a, b)
  return mix(x * x * x * (10 + x * (6 * x - 15)), x, carry)
}

// [target x, y, z, width at target, yaw, pitch, roll, field of view, optional print]
// Paired values at the ends of adjacent moves preserve a print across a cut.
const spring = [0, 0, .012, 1.31, -3, 5, -2, 29, 0]
const arc = [0, 0, .012, 2.92, -15, 28, -6, 32, 0]
const springSide = [.055, -.015, -.056, 2.03, 4, 15, 3, 29, 0]
const spirits = [-.007, 0, .01, 1.034, -35.52, 0, 0, 30, 37]
const shot14 = [0, 0, .012, 1.28, 0, 3, 0, 30, 54]
const stack = [.34, .12, .58, 2.94, 24, 21, -6, 32]
const board = [.01, -.026, 1.15, 1.59, -14, 14, -6, 27]
const painted = [.012, .12, 1.15, 1.13, 7, 11, 3, 29]
const gathered = [0, .12, .6, 2.15, 13, 16, -4, 27]
const lineup = [-.1, -.31, -.8, 7.53, 12, 6, 9, 21]
const home = [-.164, .12, .83, 1.45, -35.52, 0, 0, 26]
const full = id => [0, 0, .012, 1.034, 0, 0, 0, 30, id]
const wide = [180, 50, 37]
const frameId = n => n === 0 ? 54 : 69 + n

// 'at' measures screen heights along the original story. The white sweep
// and the focal plane move independently from the camera.
function move(at, from, to, amount, ground, focus = wide) {
  // Return the reflection to its starting point across matched cuts.
  const light = mix(-7, 10, Math.sin(Math.PI * amount) ** 2)
  return {at, from, to, amount, ground, focus, light, credits: at >= 42}
}
function words(text, top, t, enter, leave, size = 46) {
  const up = ease(t, enter, enter + .46)
  return {text, top: top + 1.5 * (1 - up), size, opacity: up * (1 - ease(t, leave - .32, leave))}
}
const take = (name, duration, still, compose) => ({name, duration, still, compose})
const shots = [
  take('The wheel', 3.25, 1.87, t => {
    // At 4.76 the hero is rolled 13.18° on the wheel. Start square
    // to the picture and arc out to discover the bevel and its neighbours.
    const p = ease(t, 0, 3.25, .48)
    const bend = Math.sin(p * Math.PI)
    const start = [0, 0, .012, 1.054, 0, 0, 13.18, 35, 0]
    const orbit = ([x, y, z, width, yaw, pitch, roll, fov, id]) =>
      [x, y, z, width, yaw - 25 * bend, pitch + 12 * bend, roll - 8 * bend, fov, id]
    return move(mix(4.76, 5.3, p), orbit(start), orbit(arc), p, [-.35],
      [114, mix(44, 49, p), 37 - 22 * bend])
  }),
  take('Every film', 5.15, 2.55, t => {
    const high = [0, .1, 0, 7.61, -9, 34, -6, 29]
    const v = t < 2.72
      ? move(.18, arc, high, ease(t, 0, 2.72), [-.35])
      : move(.18, high, spring, ease(t, 3.21, 5.15), [-.35])
    v.words = words('Every film you love<br>was built by hand.', 51, t, 1.69, 3.77, 51)
    return v
  }),
  take('Spring', 3.7, 1.47, t => {
    const portrait = [0, -.118, 0, 2.07, 0, 1, 0, 29, 0]
    const v = t < 1.76
      ? move(8.4, spring, portrait, ease(t, 0, 1.34), [-.47])
      : move(mix(8.4, 10.1, ramp(t, 1.88, 3.67)), portrait, springSide,
        ease(t, 1.76, 3.7), [mix(-.47, -.78, ease(t, 1.76, 3.5))])
    v.words = words('One film.<small>Spring · Blender Studio, 2019</small>', 82, t, .74, 2.38, 49)
    return v
  }),
  take('Six sequences', 4.05, 2.78, t => {
    const p = ease(t, .05, 2.86, .12)
    const v = move(mix(10.55, 12.42, ramp(t, .1, 2.48)), springSide,
      [0, -.18, 0, 5.77, -13, 22, -4, 28], p, [-.78], [103, 50, 36])
    v.words = words('Six sequences.', 78, t, 1.72, 4.05)
    return v
  }),
  take('Spirits', 2.95, .38, t => {
    const p = ease(t, 0, 2.95, .16)
    return move(mix(15.79, 16.65, ramp(t, .18, 2.65)),
      [.35, .09, -.05, 2.06, -23, 8, -8, 34, 37], spirits, p, [-1.57, 34],
      [111, mix(39, 49, p), mix(14, 36, p)])
  }),
  take('Thirty shots', 4.12, 3, t => {
    const v = move(23, full(37),
      [.015, -.18, .4, 5.87, 5, 18, 1.7, 28], ease(t, 0, 2.52, .11), [.15], [168, 53, 33])
    v.words = words('Thirty shots in this sequence.', 88, t, 2.18, 4.12, 43)
    return v
  }),
  take('Shot fourteen', 3.05, .6, t => {
    const p = ease(t, .12, 3, .11)
    return move(23, [-1.7, -.785, .41, 1.63, 23, 38, 9, 37], shot14,
      p, [.15], [150, 49, mix(13, 39, p)])
  }),
  take('One shot', 1.95, 1.65, t => move(mix(25.4, 26.8, ramp(t, .16, 1.84)),
    shot14, stack, ease(t, 0, 1.95, .15), [-.45], [155, 48, 29])),
  take('Silver', 2.2, 1.3, t => {
    const p = ease(t, 0, 2.2, .54)
    const v = move(26.8, [.39, .393, 1.28, .51, 22, 23, -15, 30],
      [.625, .342, 1.038, .75, 43, 12, -9, 28], p, [-.45], [101, mix(30, 69, p), 10])
    v.light = mix(-7, 10, p)
    return v
  }),
  take('Twenty-four frames', 4.05, 3, t => {
    const p = ease(t, .12, 3.25, .08)
    const v = move(mix(26.83, 29.36, ramp(t, 0, 2.63)), stack,
      [0, -.104, .6, 5.21, -4, 12, -1.5, 28], p, [mix(-.45, .36, ease(t, 1.5, 2.52))])
    v.words = words('24 frames make one second.', 87, t, 2, 4.05, 43)
    return v
  }),
  take('First frame', 2.25, .7, t => {
    const p = ease(t, 0, 2.25, .2)
    return move(30, [-1.31, .586, .605, 2.03, -26, 45, -9, 38], full(54), p,
      [.36], [207, 54, mix(12, 43, p)])
  }),
  take('One second', 1.36, .65, t => {
    // At this distance just one print fills the gate. Advance by one
    // print every 1/24 s, ending on the reverse side's matching drawing.
    const n = Math.min(23, Math.floor(24 * ramp(t, .18, 1.18)))
    const key = full(frameId(n))
    return move(30, key, key, 0, [.36])
  }),
  take('Storyboard', 3.45, 2.56, t => {
    const v = move(36, full(92), board, ease(t, .15, 2.62, .08), [.77], [146, 52, 29])
    v.words = words('Before the shot, a drawing.', 83, t, 1.66, 3.45)
    return v
  }),
  take('Final frame', 3.55, 2.83, t => move(mix(36.65, 38.34, ramp(t, .12, 2.96)),
    board, painted, ease(t, .1, 3.55, .18), [.77], [163, 50, 29])),
  take('Blank paper', 3.1, 1.91, t => {
    const v = move(mix(39.58, 41.9, ramp(t, .1, 3.09)), painted,
      [-.01, -.026, 1.15, 1.59, 10, 14, 5, 27], ease(t, 0, 1.85), [.77])
    v.words = words('Before the drawing, an idea.', 83, t, 1.11, 2.86)
    return v
  }),
  take('The team', 3.04, 2.24, t => {
    const v = move(mix(42.61, 44.92, ramp(t, .08, 2.95)),
      [-.075, .12, .99, 2.46, 3, 33, -8, 33], lineup,
      ease(t, 0, 1.98, .16), [-1.79, 37], [89, 46, 31])
    v.words = words('Twelve crafts.', 86, t, 1.51, 3.04)
    return v
  }),
  ...[[2, 'Concept art', 2.05], [6, 'Animation', 2.47], [8, 'Music', 1.81]].map(([i, name, seconds], j) =>
    take(name, seconds, seconds / 2, t => {
      const id = frameId(i)
      const sign = j === 1 ? -1 : 1
      const v = move(43.9 + i * 4.8 / 11,
        [-.086, .022, 0, 1.31, -35 + 20 * sign, 22, -7 * sign, 31, id],
        [-.006, -.01, 0, 1.49, -35 + 7 * sign, 9, -3 * sign, 28, id],
        ease(t, 0, seconds, .39), [-1.79, 37], [170, 53, 24])
      v.credit = id
      return v
    })),
  take('Together', 3.36, 1.9, t => {
    const p = ease(t, .26, 3.29, .11)
    const flat = ease(t, 1.86, 3)
    return move(mix(48.69, 50.33, ramp(t, .24, 2.91)),
      lineup, gathered, p,
      [mix(-1.79, -.35, flat), 37 * (1 - flat)], [108, 50, 34])
  }),
  take('One film', 2.75, 2.28, t => move(50.33, gathered, home, ease(t, 0, 2.45), [-.35])),
  take('Title', 4.34, 2.6, t => ({
    title: ease(t, .38, .95) * (1 - ease(t, 3.9, 4.34)),
    finish: ease(t, 1.04, 1.98),
    print: 1 - ease(t, 0, .45)
  }))
]

function fit() {
  screenEl.style.setProperty('--fit', Math.min(innerWidth / 1440, innerHeight / 900))
}
fit()
addEventListener('resize', fit)

async function load() {
  const page = new URL('../how-a-film-is-made/index.html', location.href)
  const response = await fetch(page)
  if (!response.ok) throw new Error(`Film page returned ${response.status}`)
  const html = await response.text()
  const head = `<head><base href="${page}">
    <link rel="stylesheet" href="${new URL('stage.css', location.href)}">
    <script src="${new URL('stage.js', location.href)}"></script>`
  const loaded = new Promise(resolve => story.addEventListener('load', resolve, {once: true}))
  story.srcdoc = html.replace('<head>', head)
  await loaded
  const film = await story.contentWindow.filmReady
  await new Promise(requestAnimationFrame)
  return film
}

let shoot, index = 0, elapsed = 0, last = 0, raf = 0, inView = false
const ending = title.querySelector('span')
const titleOffset = ending.offsetWidth / 2
let previous
const same = (a, b) => a.every((value, i) => value === b[i])
function compose(shot, t) {
  const v = shot.compose(reduced.matches ? shot.still : t)
  const text = v.words?.text || ''
  if (caption.innerHTML !== text) caption.innerHTML = text
  if (v.words) {
    caption.style.top = v.words.top + '%'
    caption.style.fontSize = v.words.size + 'px'
    caption.style.opacity = v.words.opacity
  }
  title.style.opacity = v.title || 0
  story.style.opacity = v.print ?? 1
  if (!v.from) {
    lens.hidden = true
    title.style.transform = `translate(${(1 - v.finish) * titleOffset}px, -50%)`
    ending.style.clipPath = `inset(0 ${(1 - v.finish) * 100}% 0 0)`
    if (v.print > 0 && !previous) {
      previous = move(50.33, home, home, 1, [-.35])
      shoot(previous)
    }
    return
  }
  const [axis, point, band] = v.focus
  lens.hidden = band >= 35
  lens.style.setProperty('--axis', axis + 'deg')
  lens.style.setProperty('--point', point + '%')
  lens.style.setProperty('--band', band + '%')
  if (previous && v.at === previous.at && v.amount === previous.amount &&
    same(v.from, previous.from) && same(v.to, previous.to) && same(v.ground, previous.ground)) return
  shoot(v)
  previous = v
}

function cut(next, offset = 0) {
  index = next
  elapsed = offset
  previous = null
  const shot = shots[index]
  compose(shot, elapsed)
  parent.postMessage({shots: {index, count: shots.length, name: shot.name}}, '*')
}
function tick(now) {
  elapsed += Math.max(0, now - last) / 1000
  last = now
  if (elapsed >= shots[index].duration) cut((index + 1) % shots.length, elapsed - shots[index].duration)
  else if (!reduced.matches) compose(shots[index], elapsed)
  raf = requestAnimationFrame(tick)
}
function sync() {
  if (!shoot) return
  cancelAnimationFrame(raf)
  last = performance.now()
  if (inView && !document.hidden) {
    compose(shots[index], elapsed)
    raf = requestAnimationFrame(tick)
  }
}
addEventListener('message', event => {
  const next = event.data?.shots
  if (event.source !== parent || !Number.isInteger(next) || !shots[next]) return
  if (shoot) {
    last = performance.now()
    cut(next)
  } else index = next
})
document.addEventListener('visibilitychange', sync)
reduced.addEventListener('change', sync)
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
  sync()
}).observe(screenEl)

load().then(film => {
  shoot = film
  cut(index)
  screenEl.classList.add('ready')
  sync()
}).catch(error => {
  console.error(error)
  screenEl.classList.add('ready')
  title.style.opacity = 1
  story.hidden = true
})

