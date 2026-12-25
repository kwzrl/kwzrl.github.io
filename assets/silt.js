(() => {
  const film = document.querySelector('.silt-film')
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
  sound.hidden = false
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
  const counter = document.querySelector('.silt-counter')
  const fps = 24
  let current
  function showShot() {
    const frame = Math.floor(film.currentTime * fps + 0.0001) + 1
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
  film.addEventListener('timeupdate', showShot)
  film.addEventListener('seeked', showShot)
  strip.hidden = counter.hidden = false
  showShot()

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
