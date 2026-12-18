const cards = [
  {
    title: 'One image, every campaign colour.',
    text: 'We recolour it for every market and season, without a new shoot.',
    compare: ['farbe-vorher', 'farbe-nachher-v4']
  },
  {
    title: 'Seven paint finishes from one photo.',
    text: 'Choose a colour to see how it catches the light on the Countryman.',
    paint: ['#9ea9a6', '#b91d2b', '#24518b', '#d49b12', '#131415', '#145544', '#eeefed'],
    variants: [
      ['Original', 'g-cm-original'], ['Red', 'g-cm-rot'], ['Blue', 'g-cm-blau-v2'],
      ['Yellow', 'g-cm-gelb'], ['Black', 'g-cm-schwarz'], ['Green', 'g-cm-gruen-v2'], ['White', 'g-cm-weiss-v2']
    ]
  },
  {
    title: 'From Cooper to Countryman.',
    text: 'We change the model and keep the original setting, camera angle and light.',
    compare: ['modell-cooper', 'modell-countryman']
  },
  {
    title: 'Every trim in the same shot.',
    text: 'Swap the wheels, try a contrast roof or add the John Cooper Works package.',
    variants: [['Original', 'ausstattung-original'], ['Wheels', 'ausst-felgen'], ['Contrast roof', 'ausst-dach'], ['JCW package', 'ausst-jcw']]
  },
  {
    title: 'One photograph, four formats.',
    text: 'We extend the scene so the whole car fits a feed post, Story or Reel.',
    variants: [['Original · 3:2', 'format-original'], ['Feed · 4:5', 'format-4x5', 4/5], ['Post · 1:1', 'format-1x1', 1], ['Story & Reel · 9:16', 'format-9x16', 9/16]]
  },
  {
    title: 'A drive from a single still.',
    text: 'The original photograph becomes the opening frame of a moving shot.',
    drive: true
  },
  {
    title: 'One drive, two models.',
    text: 'We replace the car in motion while keeping the route and camera movement.',
    compare: ['fahrt-mk2', 'fahrt-mini'], film: true
  },
  {
    title: 'A new finish in every frame.',
    text: 'We change the paint to mint green throughout the drive.',
    compare: ['film-jcw', 'film-jcw-mint'], film: true
  },
  {
    title: 'From Oxford to three more cities.',
    text: 'We take the same MINI to Lisbon, Tokyo and New York without shipping the car.',
    variants: [['Oxford · Original', 'ort-oxford'], ['Lisbon', 'ort-lissabon'], ['Tokyo', 'ort-tokio-v3'], ['New York', 'ort-newyork']]
  },
  {
    title: 'One shoot, any weather.',
    text: 'We turn daylight into night, rain or snow.',
    variants: [['Day · Original', 'wetter-original'], ['Night', 'wetter-nacht'], ['Rain', 'wetter-regen'], ['Snow', 'wetter-schnee']]
  },
  {
    title: 'One campaign for three markets.',
    text: 'Each market gets its own city, paint finish and format.',
    variants: [['UK · Oxford · 16:9', 'markt-uk', 16/9], ['USA · New York · 4:5', 'markt-usa', 4/5], ['Japan · Tokyo · 1:1', 'markt-japan', 1]]
  },
  {
    title: 'And so much more.',
    text: 'See the models, colours and locations come together in motion.',
    wall: true
  }
]

const embed = new URLSearchParams(location.search).has('embed')
document.documentElement.classList.toggle('embed', embed)
const track = document.querySelector('.sc-track')
const caption = document.querySelector('.sc-cap')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let active = 0
let visible = false
let cycle

function element(parent, tag, className = '', text = '') {
  const el = document.createElement(tag)
  el.className = className
  el.textContent = text
  parent.append(el)
  return el
}

function media(parent, file, video, alt) {
  const el = element(parent, video ? 'video' : 'img')
  if (video) {
    el.muted = el.defaultMuted = el.loop = el.playsInline = true
    el.preload = 'none'
    el.poster = 'media/' + file + '.jpg'
    el.setAttribute('aria-label', alt)
    el.src = 'media/' + file + '.mp4'
  } else {
    el.alt = alt
    el.draggable = false
    el.loading = 'lazy'
    el.src = 'media/' + file + '.webp'
  }
}

function compare(stage, card) {
  const frame = element(stage, 'div', 'frame current compare')
  if (card.film) frame.style.setProperty('--ratio', 16/9)
  media(frame, card.compare[0], card.film, 'Before')
  media(frame, card.compare[1], card.film, 'After')
  const before = element(frame, 'span', 'tag', 'Before')
  const after = element(frame, 'span', 'tag after', 'After')
  const handle = element(frame, 'div', 'divider')
  handle.innerHTML = '<i><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 4 1 8l4 4m6-8 4 4-4 4"/></svg></i>'
  frame.tabIndex = 0
  frame.setAttribute('role', 'slider')
  frame.setAttribute('aria-label', card.title + ' Before and after')
  const set = value => {
    const cut = Math.max(0, Math.min(100, Math.round(value)))
    frame.style.setProperty('--cut', cut + '%')
    frame.setAttribute('aria-valuenow', cut)
    before.hidden = cut < 22
    after.hidden = cut > 78
  }
  set(50)
  function move(event) {
    const rect = frame.getBoundingClientRect()
    set(100 * (event.clientX - rect.left) / rect.width)
  }
  frame.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    // In a full-frame comparison the area beside the divider is the swipe target.
    if (embed && !event.target.closest('.divider')) return
    event.preventDefault()
    frame.setPointerCapture(event.pointerId)
    move(event)
  }
  frame.onpointermove = event => {
    if (frame.hasPointerCapture(event.pointerId)) move(event)
  }
  frame.onkeydown = event => {
    const current = Number(frame.getAttribute('aria-valuenow'))
    const values = {ArrowLeft: current - 5, ArrowRight: current + 5, Home: 0, End: 100}
    if (!Object.hasOwn(values, event.key)) return
    event.preventDefault()
    event.stopPropagation()
    set(values[event.key])
  }
}

function variants(card, stage) {
  card.visual.classList.add('variants')
  const options = element(card.visual, 'div', 'options')
  options.setAttribute('role', 'group')
  options.setAttribute('aria-label', card.title)
  card.variants.forEach(([label, file, ratio = 1.5], i) => {
    const frame = element(stage, 'div', 'frame')
    if (ratio <= 1) frame.classList.add('portrait')
    frame.style.setProperty('--ratio', ratio)
    media(frame, file, false, card.title + ' ' + label)
    if (!card.paint || !i) element(frame, 'span', 'tag', label)
    const button = element(options, 'button', card.paint ? 'dot' : 'segment')
    button.setAttribute('aria-label', label)
    button.title = label
    const mark = element(button, 'i')
    if (card.paint) mark.style.setProperty('--paint', card.paint[i])
    button.onclick = () => {
      clearInterval(cycle)
      select(i)
    }
  })
  function select(index) {
    card.index = index
    Array.from(stage.children).forEach((frame, i) => {
      frame.classList.toggle('current', i === index)
      frame.setAttribute('aria-hidden', i !== index)
      options.children[i].setAttribute('aria-pressed', i === index)
    })
  }
  card.advance = () => select((card.index + 1) % card.variants.length)
  select(0)
}

function render(card, i) {
  card.slide = element(track, 'section', 'sc-slide')
  card.slide.setAttribute('aria-label', (i + 1) + ' of ' + cards.length + ' · ' + card.title)
  card.visual = element(card.slide, 'div', 'visual')
  const stage = element(card.visual, 'div', 'stage')
  if (card.compare) compare(stage, card)
  if (card.variants) variants(card, stage)
  if (card.drive) {
    stage.classList.add('drive')
    for (const [file, video, label] of [['i2v-start', false, 'Original'], ['i2v-seedance', true, 'Film']]) {
      const frame = element(stage, 'div', 'frame current')
      media(frame, file, video, label)
      element(frame, 'span', 'tag', label)
    }
  }
  if (card.wall) {
    stage.remove()
    card.visual.classList.add('wall')
    media(card.visual, 'wall', true, 'MINI campaign video wall')
    element(card.visual, 'strong', '', 'And so much more.')
  }
  card.videos = [...card.visual.querySelectorAll('video')]
  if (!card.videos.length) return
  card.play = element(card.visual, 'button', 'play')
  card.play.onclick = () => {
    card.paused = !card.videos[0].paused
    playback()
  }
  const [lead, second] = card.videos
  if (second) lead.ontimeupdate = () => {
    if (lead.paused || second.seeking || !second.readyState) return
    const gap = second.currentTime - lead.currentTime
    if (Math.abs(gap) > .2) second.currentTime = lead.currentTime
    second.playbackRate = Math.abs(gap) < .035 ? 1 : gap > 0 ? .96 : 1.04
  }
}

function playback() {
  clearInterval(cycle)
  const current = cards[active]
  const seen = visible && !document.hidden
  if (seen && current.advance && !motion.matches) cycle = setInterval(current.advance, 3200)
  for (const card of cards) {
    if (!card.play) continue
    const playing = card === current && seen && !(card.paused ?? motion.matches)
    card.play.setAttribute('aria-label', playing ? 'Pause video' : 'Play video')
    card.play.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' +
      (playing ? 'M3 2h3v12H3zm7 0h3v12h-3z' : 'M3 1l11 7-11 7z') + '"/></svg>'
    for (const video of card.videos) {
      if (!playing) video.pause()
      else video.play().catch(error => {
        if (error.name === 'AbortError' || current !== cards[active]) return
        card.paused = true
        playback()
      })
    }
  }
}

function show(index) {
  const count = cards.length
  active = (index + count) % count
  cards.forEach((card, i) => {
    const d = (i - active + count * 1.5) % count - count / 2
    card.slide.style.setProperty('--d', d)
    card.slide.classList.toggle('on', d === 0)
    card.slide.classList.toggle('jump', !embed && Math.abs(d) >= count / 2 - 1)
    card.slide.classList.toggle('before', active === 0 && d < 0)
    card.visual.inert = d !== 0
  })
  const card = cards[active]
  if (embed) {
    playback()
    parent.postMessage({showcase: {index: active, count, title: card.title, text: card.text}}, '*')
    return
  }
  const line = document.createElement('span')
  element(line, 'b', '', card.title)
  line.append(' ' + card.text)
  caption.replaceChildren(line)
  playback()
}

if (embed) {
  track.tabIndex = -1
  track.addEventListener('pointerdown', event => {
    if (!event.target.closest('button')) track.focus({preventScroll: true})
  }, true)
  window.addEventListener('message', event => {
    if (event.source !== parent) return
    const command = event.data?.showcase
    if (command === 'next') show(active + 1)
    else if (command === 'prev') show(active - 1)
    else if (Number.isInteger(command) && command >= 0 && command < cards.length) show(command)
  })
}

cards.forEach(render)
show(0)
document.querySelector('[name=showcase-previous]').onclick = () => show(active - 1)
document.querySelector('[name=showcase-next]').onclick = () => show(active + 1)
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    show(active + (event.key === 'ArrowLeft' ? -1 : 1))
  }
})

let drag
track.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest(embed ? '.divider,button' : '.compare,button')) return
  const slide = event.target.closest('.sc-slide')
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, slide }
  track.setPointerCapture(event.pointerId)
}
track.onpointermove = event => {
  if (embed || event.pointerId !== drag?.id || motion.matches) return
  const dx = event.clientX - drag.x
  if (Math.abs(dx) < 5) return
  track.classList.add('dragging')
  track.style.setProperty('--drag', dx + 'px')
}
function release(event) {
  if (event.pointerId !== drag?.id) return
  const {x, y, slide} = drag
  drag = null
  track.classList.remove('dragging')
  track.style.removeProperty('--drag')
  if (event.type !== 'pointerup') return
  const dx = event.clientX - x
  if (Math.abs(dx) > Math.max(40, Math.abs(event.clientY - y))) show(active + (dx < 0 ? 1 : -1))
  else if (slide && Math.abs(dx) < 6 && slide !== cards[active].slide) show(cards.findIndex(c => c.slide === slide))
}
track.onpointerup = track.onpointercancel = track.onlostpointercapture = release
new IntersectionObserver(([entry]) => {
  visible = entry.intersectionRatio >= .35
  playback()
}, {threshold: .35}).observe(track)
document.addEventListener('visibilitychange', playback)
motion.addEventListener('change', () => {
  cards.forEach(card => { card.paused = undefined })
  playback()
})
