(() => {
  const film = document.querySelector('.silt-film')
  document.querySelector('.silt-meta').insertAdjacentHTML('beforeend', `
    <button class="silt-sound" type="button" aria-controls="intercut" aria-label="Sound" aria-pressed="true">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4">
        <path d="M2 6h2.5L8 3v10l-3.5-3H2z"/><path class="waves" d="M10.5 5.5a4 4 0 0 1 0 5M12.5 3.5a7 7 0 0 1 0 9"/><path class="silent" d="m11 6 4 4m0-4-4 4"/>
      </svg>
      <span>Sound on</span>
    </button>`)
  const sound = document.querySelector('.silt-sound')
  const source = film.querySelector('source')
  source.addEventListener('error', () => {
    film.after(film.querySelector('a'))
    sound.hidden = true
  }, { once: true })
  const audible = () => !film.muted && film.volume > 0
  function syncSound() {
    sound.setAttribute('aria-pressed', String(audible()))
    sound.querySelector('span').textContent = audible() ? 'Sound on' : 'Sound off'
  }
  sound.addEventListener('click', () => {
    film.muted = audible()
    if (!film.muted && !film.volume) film.volume = 1
    syncSound()
  })
  film.addEventListener('volumechange', syncSound)
  syncSound()
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting && !document.fullscreenElement && !document.pictureInPictureElement) film.pause()
  }).observe(film)

  const strip = document.querySelector('.silt-shots')
  if (!strip) return

  for (const pair of document.querySelectorAll('.silt-pair')) {
    const slider = pair.querySelector('input')
    const reveal = () => pair.style.setProperty('--split', slider.value + '%')
    reveal()
    pair.classList.add('ready')
    slider.hidden = false
    slider.addEventListener('input', reveal)
  }

  const shots = [...strip.querySelectorAll('button')]
  strip.style.setProperty('--shots', shots.length)
  shots.forEach((button, i) => button.style.setProperty('--position', 100 * i / (shots.length - 1) + '%'))
  const counter = document.querySelector('.silt-counter')
  const fps = 24
  let current
  function showShot(time) {
    const frame = Math.floor(time * fps + 0.0001) + 1
    const shot = shots.filter(button => Number(button.dataset.frame) <= frame).pop()
    if (!shot || shot === current) return
    current?.removeAttribute('aria-current')
    current = shot
    shot.setAttribute('aria-current', 'true')
    counter.querySelector('output').textContent = shot.textContent
  }
  let pendingTime = 0
  const seek = () => { film.currentTime = pendingTime }
  for (const shot of shots) {
    shot.addEventListener('click', () => {
      pendingTime = (Number(shot.dataset.frame) - 1) / fps
      if (film.readyState) seek()
      else film.addEventListener('loadedmetadata', seek, { once: true })
      if (film.getBoundingClientRect().top < 0) film.scrollIntoView({ block: 'center' })
      film.play().catch(() => {}) // The native controls remain available.
    })
  }
  const syncTime = () => showShot(film.currentTime)
  // The bank shot only lasts ten frames. Follow the picture when the browser supports it.
  if ('requestVideoFrameCallback' in film) {
    function onFrame(now, frame) {
      showShot(frame.mediaTime)
      film.requestVideoFrameCallback(onFrame)
    }
    film.requestVideoFrameCallback(onFrame)
  } else film.addEventListener('timeupdate', syncTime)
  film.addEventListener('seeked', syncTime)
  strip.hidden = counter.hidden = false
  syncTime()

  const links = [...document.querySelectorAll('.silt-story nav a')]
  const sections = links.map(a => document.querySelector(a.hash))
  function markSection() {
    const active = sections.filter(el => el.getBoundingClientRect().top <= innerHeight * 0.32).pop() || sections[0]
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll', markSection, { passive: true })
  markSection()
})()
