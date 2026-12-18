// Exact source windows, retimed once during encoding; the film clock and camera keys stay unchanged.
const previewStarts = [0, 3.5, 6.3, 9.5, 12.4, 14.5, 17.2, 19.7, 23.0, 26.6, 30.1, 33.7, 37.1, 39.6, 43.4, 46.6]
// Each key describes the center and width of a 16:10 crop in source fractions,
// then pitch, yaw, roll and the height of the sharp band in screen percent.
const shots = [
  // Name, source in, screen seconds, playback rate, opening key, closing key.
  ['Board', 41.8, 3.5, 1, [.39,.35,.59,39,-10,-6,49], [.47,.40,.48,30,-5,-3,52]],
  ['Stack', 51.8, 2.8, 1.5, [.47,.44,.47,33,12,6,47], [.37,.39,.56,45,6,3,50]],
  ['Clip boards', 133.6, 3.2, 1, [.18,.55,.426,28,-7,-4,52], [.251,.51,.53,36,-12,-7,47]],
  ['Selection', 144.1, 2.9, 1, [.34,.47,.54,46,9,5,50], [.245,.51,.43,35,5,3,48]],
  ['Timeline', 148.95, 2.1, 1, [.26,.715,.62,47,-13,-7,55], [.37,.735,.48,37,-7,-4,51]],
  ['MINI', 151.05, 2.7, 1, [.32,.397,.61,32,8,4,50], [.369,.41,.49,25,4,2,52]],
  ['Golden hour', 153.75, 2.5, 1, [.39,.43,.48,26,-8,-4,51], [.32,.412,.57,33,-4,-2,49]],
  ['Playhead', 158.3, 3.3, 1, [.20,.715,.43,47,10,7,55], [.286,.67,.53,34,6,4,54]],
  ['Prompt', 95.6, 3.6, 1.5, [.816,.815,.422,33,-6,-4,53], [.819,.784,.396,26,-3,-2,50]],
  ['Agent', 101.2, 3.5, 2, [.812,.63,.465,42,8,5,51], [.79,.725,.42,32,5,3,47]],
  ['New clip', 117.2, 3.6, 1.25, [.45,.548,.61,35,-11,-6,51], [.344,.535,.49,27,-4,-3,49]],
  ['First take', 209.4, 3.4, 1, [.543,.49,.415,42,10,6,48], [.452,.537,.537,31,5,3,52]],
  ['Preview', 212.8, 2.5, 1, [.404,.56,.52,39,-10,-6,52], [.35,.51,.625,30,-6,-3,49]],
  ['In motion', 215.3, 3.8, 1, [.343,.504,.615,32,7,4,49], [.359,.49,.505,25,3,2,50]],
  ['In the edit', 235.95, 3.2, 1, [.465,.728,.48,43,-9,-6,51], [.39,.48,.65,27,-4,-3,48]],
  ['One canvas', 239.4, 3.3, 1, [.45,.499,.52,29,6,3,50], [.364,.52,.71,47,12,6,47]],
  ['Avo Studio', null, 2.8],
  ['Avo', null, 1.9]
].map(([name, start, duration, rate, from, to], i) => ({name, start: start === null ? null : previewStarts[i], duration, rate: 1, from, to}))

const stage = document.querySelector('main')
const videos = [...stage.querySelectorAll('video')]
const lens = stage.querySelector('.lens')
const title = stage.querySelector('h1')
const logo = stage.querySelector('.wordmark')
const still = matchMedia('(prefers-reduced-motion: reduce)')
let visible = false, loaded = false, index = 0, current, elapsed = 0, last, frame
let pending = 0, generation = 0

function project(t) {
  const shot = shots[index]
  const p = t * (.45 + .55 * t * (3 - 2 * t))
  const [x,y,width,pitch,yaw,roll,focus] = shot.from.map((v,i) => v + (shot.to[i]-v)*p)
  current.style.transform = `translate(50%,50%) perspective(116cqw) rotateZ(${roll}deg)
    rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${1/width}) translate(${-100*x}%,${-100*y}%)`
  lens.style.setProperty('--axis', (180 + roll - yaw*.45) + 'deg')
  lens.style.setProperty('--focus', focus + '%')
}

// Cue the next edit on the idle decoder while the active one plays.
function cue(video, shot) {
  const time = shot.start + (still.matches ? shot.duration * shot.rate * .64 : 0)
  if (video.cueTime !== time) {
    video.cueTime = time
    video.currentTime = time
  }
  return !video.seeking && video.readyState >= 2
}

function cut(next) {
  const token = ++generation
  pending = next
  if (!loaded) return
  cancelAnimationFrame(frame)
  current?.pause()
  const shot = shots[next]
  const incoming = videos.find(v => v !== current)
  function enter() {
    if (token !== generation) return
    if (shot.from && !cue(incoming, shot)) {
      frame = requestAnimationFrame(enter)
      return
    }
    current?.classList.remove('on')
    current = shot.from ? incoming : null
    if (current) {
      current.cueTime = null
      current.classList.add('on')
      current.playbackRate = shot.rate
    }
    index = next
    pending = null
    elapsed = 0
    lens.hidden = !current
    title.hidden = shot.name !== 'Avo Studio'
    logo.hidden = shot.name !== 'Avo'
    sync()
    parent.postMessage({shots: {index, count: shots.length, name: shot.name}}, '*')
    const after = shots[(index + 1) % shots.length]
    if (after.from) cue(videos.find(v => v !== current), after)
  }
  enter()
}

function tick(now) {
  elapsed += Math.max(0, now - last) / 1000
  last = now
  const shot = shots[index]
  if (elapsed >= shot.duration) return cut((index + 1) % shots.length)
  if (current && !still.matches) project(elapsed / shot.duration)
  frame = requestAnimationFrame(tick)
}

function sync() {
  if (pending !== null) return
  cancelAnimationFrame(frame)
  const running = visible && !document.hidden
  if (current) {
    project(still.matches ? .64 : elapsed / shots[index].duration)
    if (running && !still.matches) current.play().catch(() => {})
    else current.pause()
  }
  last = performance.now()
  if (running) frame = requestAnimationFrame(tick)
}

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  sync()
}).observe(stage)
document.addEventListener('visibilitychange', sync)
still.addEventListener('change', () => cut(pending ?? index))
addEventListener('message', e => {
  const i = e.data?.shots
  if (e.source === parent && Number.isInteger(i) && shots[i]) cut(i)
})

async function load() {
  const src = 'media/studio-demo-preview.mp4'
  // Simple static preview servers may ignore range requests. Share the
  // downloaded bytes in that case so both decks can seek backwards.
  const response = await fetch(src, {method: 'HEAD'})
  const url = response.headers.get('Accept-Ranges') === 'bytes'
    ? src : URL.createObjectURL(new Blob([await (await fetch(src)).arrayBuffer()], {type: 'video/mp4'}))
  await Promise.all(videos.map(video => new Promise((resolve, reject) => {
    video.addEventListener('loadedmetadata', resolve, {once:true})
    video.addEventListener('error', reject, {once:true})
    video.src = url
  })))
  loaded = true
  cut(pending)
}
load()
