const screenEl = document.querySelector('#screen')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const base = new URL('/avogram-site/', location.origin)
const local = path => new URL(path.replace(/^\//, ''), base).href
const all = (root, selector) => [...root.querySelectorAll(selector)]
const mix = (a, b, t) => a + (b - a) * t
function ease(t, from = 0, to = 1) {
  const x = Math.max(0, Math.min(1, (t - from) / (to - from)))
  return x * x * (3 - 2 * x)
}

// Keys are relative to the named detail, in its untransformed page coordinates.
// [horizontal, vertical, magnification, pitch, yaw, roll, focus height in percent]
const shots = [
  ['Production', 2.8, '.vc-hero, .ve-hero-film', 'h1',
    [-228,-26,2.02,41,-10,-6,44], [-158,0,1.71,30,-6,-4,52]],
  ['Hero', 1.9, '.vc-hero, .ve-hero-film', '.ve-hero-film',
    [190,4,1.54,34,11,5,45], [-96,12,1.73,29,8,3,53]],
  ['Recolour', 2.7, '.sc-slide:nth-child(1) .el-v', '.el-cmp',
    [-84,-8,3.8,49,-13,-9,45], [82,8,3.16,38,-7,-6,54]],
  ['Paint', 2.9, '.sc-slide:nth-child(2) .el-v', '.el-o',
    [-28,-20,4.35,47,10,6,56], [20,-86,2.78,29,4,3,63]],
  ['Storyboard', 2.4, '.v6-row.flip', '.v6-board',
    [-93,-65,2.27,38,-14,-7,44], [45,10,1.76,31,-7,-4,50]],
  ['Models', 2.5, '.ve-models', '.a-b header',
    [-17,-40,2.66,49,10,8,48], [-89,32,3.55,35,6,5,42]],
  ['Switch', 1.7, '.sh-l', '.sh-sw',
    [-37,0,5.25,36,-9,-5,48], [5,0,5.94,28,-6,-3,51]],
  ['Studio', 2.8, '.creator', '.ctext strong',
    [-9,-9,3.62,40,11,6,49], [21,40,2.87,34,5,3,42]],
  ['Canvas', 2.3, '.creator', '.cwin',
    [-108,9,1.84,33,-12,-6,51], [34,15,2.2,25,-4,-3,47]],
  ['Prompt', 3.3, '.cwin-view', '.composer',
    [-35,-24,4.42,32,-7,-4,51], [-8,-11,5.05,25,-4,-1,50]],
  ['Take one', 2.6, '.cwin-view', '.cwin-view',
    [-91,27,3.62,35,12,5,52], [-124,11,2.56,27,6,3,47]],
  ['Waitlist', 2, '.creator', '.bigcta',
    [26,-20,5.22,47,-10,-8,53], [7,0,5.93,34,-8,-5,50]],
  ['Title', 2.2, '.vc-hero h1'],
  ['Avo', 1.8, '.sh-logo']
].map(([name, duration, selector, target, from, to]) => ({ name, duration, selector, target, from, to }))

const optics = document.createElement('div')
optics.className = 'optics'
optics.innerHTML = '<div class="falloff"></div>'
screenEl.append(optics)

function fit() {
  screenEl.style.setProperty('--fit', Math.min(innerWidth / 1440, innerHeight / 900))
}
fit()
addEventListener('resize', fit)

async function read(path) {
  const response = await fetch(local(path))
  if (!response.ok) throw new Error('Missing local page ' + path)
  const html = await response.text()
  const template = document.createElement('template')
  template.innerHTML = html
  document.documentElement.className = html.match(/<html[^>]*class="([^"]+)"/)?.[1] || ''
  return template.content
}

function prepare(shot) {
  const root = shot.root
  const get = selector => root.querySelector(selector)
  if (shot.name === 'Production') {
    const heading = get('h1')
    const walker = root.ownerDocument.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walker.nextNode()) nodes.push(walker.currentNode)
    for (const node of nodes) {
      node.replaceWith(...node.textContent.split(/(\s+)/).map(word => {
        if (!word.trim()) return word
        const part = root.ownerDocument.createElement('i')
        part.textContent = word
        return part
      }))
    }
    shot.words = all(heading, 'i')
  }
  if (shot.name === 'Title') get('h1').textContent = 'Production, without the shoot day.'
  if (shot.name === 'Prompt') {
    // The exported app is a recording. Place a live text layer over its input.
    get('.cwin-view').insertAdjacentHTML('beforeend', `<div class="composer"><span></span><i class="typing-caret"></i>
      <div class="tools">Agent　 ·　 Auto</div>
      <svg viewBox="0 0 16 16" fill="none" stroke="#18181a" stroke-width="1.25"><path d="M8 12V4M4.6 7.4 8 4l3.4 3.4"/></svg></div>`)
    shot.prompt = get('.composer span')
    shot.cursor = get('.typing-caret')
    shot.send = get('.composer svg')
  }
  if (shot.name === 'Switch') {
    shot.links = all(root, '.sh-sw a')
    shot.pill = get('.sh-pill')
    get('.sh-sw').classList.add('ready')
  }
  if (shot.name === 'Storyboard') {
    const board = get('.v6-board').parentElement
    all(root, '.pk-layer').forEach(layer => {
      if (layer !== board) layer.remove()
    })
    board.classList.add('on')
    board.removeAttribute('aria-hidden')
  }
  if (shot.name === 'Production' || shot.name === 'Hero') {
    all(root, 'video:not(.on)').forEach(video => video.remove())
  }
  shot.photos = all(root, '.el-l')
  shot.dots = all(root, '.dot')
  shot.slider = get('.el-cmp')
  shot.waitlist = get('.bigcta')
  shot.model = get('.a-b img')
  shot.videos = all(root, 'video')
  for (const node of all(root, 'img,video')) {
    for (const attr of ['src', 'poster']) {
      if (node.hasAttribute(attr)) node.setAttribute(attr, local(node.getAttribute(attr)))
    }
    node.removeAttribute('loading')
    if (node.tagName === 'VIDEO') {
      node.removeAttribute('autoplay')
      node.muted = node.loop = node.playsInline = true
      node.preload = 'none'
      shot.start = {'Hero': 1.86, 'Canvas': 2.4, 'Take one': 9.4}[shot.name] || 0
      if (shot.start) node.src += '#t=' + shot.start
    }
  }
}

async function load() {
  const [home, studio] = await Promise.all([read('index.html'), read('studio/index.html')])
  const styles = new Set([home, studio].flatMap(page =>
    all(page, 'link[rel=stylesheet]').map(el => el.getAttribute('href'))))
  await Promise.all([...styles].map(path => new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = local(path)
    link.onload = resolve
    link.onerror = reject
    document.head.insertBefore(link, document.querySelector('link[href="camera.css"]'))
  })))
  for (const shot of shots) {
    const isStudio = ['Studio', 'Canvas', 'Prompt', 'Take one', 'Waitlist'].includes(shot.name)
    const page = isStudio ? studio : home
    const root = shot.root = page.querySelector(isStudio ? '.cpage' : '.proto').cloneNode(false)
    root.removeAttribute('id')
    root.classList.add('take')
    if (!shot.target) root.classList.add('end')
    root.append(...all(page, shot.selector).map(node => node.cloneNode(true)))
    prepare(shot)
    screenEl.append(root)
  }
  measure()
  await document.fonts.ready
  measure()
}

// Record the focal points before projection. All travel is then transform-only.
function measure() {
  for (const shot of shots) {
    const root = shot.root
    root.style.contentVisibility = 'visible'
    if (shot.target) {
      const box = root.querySelector(shot.target).getBoundingClientRect()
      const origin = root.getBoundingClientRect()
      const factor = origin.width / 1200
      shot.x = (box.left + box.width / 2 - origin.left) / factor
      shot.y = (box.top + box.height / 2 - origin.top) / factor
    }
    if (shot.links) shot.sizes = shot.links.map(a => [a.offsetLeft, a.offsetWidth])
    root.style.contentVisibility = ''
  }
}

const promptText = 'A golden retriever running through a sunlit field. Slow motion, golden hour.'
function act(s, t) {
  if (s.words) s.words.forEach((word, i) => {
    const reveal = ease(t * (s.words.length + 7) - i, 0, 3.7)
    word.style.opacity = .055 + .945 * reveal
    word.style.transform = 'translateY(' + 6 * (1 - reveal) + 'px)'
  })
  if (s.slider) {
    const x = 26 + 51 * ease(t, .11, .88)
    s.slider.style.setProperty('--cut', x + '%')
    s.slider.setAttribute('aria-valuenow', Math.round(x))
  }
  if (s.dots.length) {
    const position = t * 4.65
    const selected = Math.min(4, Math.floor(position))
    const swatch = [0, 1, 2, 3, 5][selected]
    s.photos.forEach((photo, i) => {
      photo.style.opacity = i === swatch ? 1 : 0
      photo.setAttribute('aria-hidden', i !== swatch)
      s.dots[i].setAttribute('aria-pressed', i === swatch)
      s.dots[i].style.transform = i === swatch ? 'scale(' + (1 + .26 * (1 - ease(position % 1, 0, .35))) + ')' : ''
    })
  }
  if (s.model) s.model.style.transform = 'scale(' + (1 + .11 * ease(t, .15, .95)) + ')'
  if (s.pill) {
    const x = ease(t, .32, .64)
    const [left, width] = s.sizes[0].map((n, i) => mix(n, s.sizes[1][i], x))
    s.pill.style.width = width + 'px'
    s.pill.style.transform = 'translateX(' + left + 'px)'
    s.links.forEach((link, i) => link.style.color = (i === Number(x > .5)) ? '#08090a' : '#979aa2')
  }
  if (s.prompt) {
    const n = Math.round(promptText.length * ease(t, .02, .86))
    if (n !== s.typed) {
      s.typed = n
      s.prompt.textContent = promptText.slice(0, n)
    }
    s.cursor.style.opacity = t > .9 ? 0 : 1
    s.send.style.transform = 'scale(' + (1 - .2 * Math.sin(Math.PI * ease(t, .86, .98))) + ')'
  }
  if (s.waitlist) {
    const press = Math.sin(Math.PI * ease(t, .57, .81))
    s.waitlist.style.transform = 'scale(' + (1 - .06 * press) + ')'
    s.waitlist.style.boxShadow = '0 0 24px rgba(205,220,255,' + (.18 * (ease(t,.18,.5) - ease(t,.78,1))) + ')'
  }
}

function compose(shot, progress) {
  if (!shot.target) return
  const still = reduced.matches
  const t = still ? (shot.slider ? .5 : .92) : progress
  act(shot, t)
  const p = still ? .51 : .52 * t + .48 * ease(t)
  const [dx, dy, scale, pitch, yaw, roll, focus] = shot.from.map((n, i) => mix(n, shot.to[i], p))
  shot.root.style.transform = `translate(720px,450px) perspective(1610px) rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg) scale(${scale}) translate(${-shot.x-dx}px,${-shot.y-dy}px)`
  optics.style.setProperty('--focus', focus + '%')
  optics.style.setProperty('--axis', (180 + roll - yaw * .45) + 'deg')
}

let index = 0, elapsed = 0, last = 0, raf = 0
let loaded = false, inView = false
const running = () => loaded && inView && !document.hidden

function playback(shot) {
  for (const video of shot.videos) {
    if (running() && !reduced.matches && !['Prompt','Waitlist','Production'].includes(shot.name)) {
      video.play().catch(() => {}) // Keep the poster on devices that block muted autoplay.
    } else video.pause()
  }
}

function cut(next) {
  const previous = shots[index]
  previous.videos.forEach(video => video.pause())
  previous.root.classList.remove('live')
  index = next
  elapsed = 0
  last = performance.now()
  const shot = shots[index]
  for (const video of shot.videos) {
    if (video.readyState) video.currentTime = shot.start
  }
  shot.root.classList.add('live')
  optics.hidden = !shot.target
  compose(shot, 0)
  playback(shot)
  parent.postMessage({shots: {index, count: shots.length, name: shot.name}}, '*')
}

function tick(now) {
  elapsed += Math.max(0, now - last) / 1000
  last = now
  if (elapsed >= shots[index].duration) cut((index + 1) % shots.length)
  else if (!reduced.matches) compose(shots[index], elapsed / shots[index].duration)
  raf = requestAnimationFrame(tick)
}

function sync() {
  if (!loaded) return
  cancelAnimationFrame(raf)
  last = performance.now()
  const shot = shots[index]
  compose(shot, elapsed / shot.duration)
  playback(shot)
  if (running()) raf = requestAnimationFrame(tick)
}

addEventListener('message', event => {
  const next = event.data?.shots
  if (event.source !== parent || !Number.isInteger(next) || !shots[next]) return
  if (loaded) cut(next)
  else index = next
})
document.addEventListener('visibilitychange', sync)
reduced.addEventListener('change', sync)
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting
  sync()
}).observe(screenEl)

load().then(() => {
  loaded = true
  cut(index)
  sync()
})
