// Loaded only inside the same-origin copy of the page, before its module.
(() => {
  // The story's direct scroll mode skips the opening and the scroll spring.
  // The parent handles the viewer's own motion preference.
  const media = window.matchMedia.bind(window)
  window.matchMedia = query => media(query === '(prefers-reduced-motion: reduce)' ? 'all' : query)

  let renderer, camera, scene, plates, key, strip, wall
  let view, faces
  const rad = Math.PI / 180
  const events = window.__THREE_DEVTOOLS__ ??= new EventTarget()
  events.addEventListener('observe', observe)

  // Three publishes the scene before the page compiles its materials. Use the
  // actual prints, poses and lens, so a change of angle reveals the sides.
  function observe({detail}) {
    if (detail.isWebGPURenderer) renderer = detail
    if (!detail.isScene) return
    const original = detail.onBeforeRender
    detail.onBeforeRender = function (engine, world, lens, target) {
      original.call(this, engine, world, lens, target)
      if (!lens.isPerspectiveCamera || lens.fov !== 35) return
      scene = world
      camera = lens
      plates = scene.children.filter(item => item.isMesh && Array.isArray(item.material))
      lightStudio()
      this.onBeforeRender = (engine, world, lens) => {
        if (lens === camera && view) expose()
      }
      events.removeEventListener('observe', observe)
    }
  }

  function lightStudio() {
    key = scene.children.find(item => item.isDirectionalLight && item.castShadow)
    wall = scene.children.find(item => item.isMesh && item.receiveShadow)
    const fill = scene.children.find(item => item.isHemisphereLight)
    fill.intensity = .32
    scene.environmentIntensity = .84
    key.position.set(-2.2, 4, 12)
    key.target.position.set(0, 0, 0)
    key.intensity = 2.45
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.radius = 14
    key.shadow.blurSamples = 12
    key.shadow.normalBias = .006
    Object.assign(key.shadow.camera, {left: -4, right: 4, top: 3.5, bottom: -3.5})
    key.shadow.camera.updateProjectionMatrix()
    strip = key.clone()
    strip.castShadow = false
    strip.target = key.target
    strip.color.setHex(0xe4f1ff)
    strip.position.set(8, 3, 1)
    strip.intensity = 3.4
    scene.add(strip)
    wall.material.color.setHex(0x101725)
    wall.material.opacity = .24

    for (const plate of plates) {
      const [face, back, edge] = plate.material
      // An illuminated print under a reflective coat. Compress the white
      // point so the unprinted paper still separates from the backdrop.
      const image = face.colorNode
      face.emissiveNode = image.pow(1.09).mul(1.84).div(image.mul(1.35).add(1))
      // The unprinted stock picks up a broader reflection than the ink.
      face.colorNode = image.mul(.065).add(image.pow(7).mul(.43))
      face.roughness = .33
      face.metalness = 1
      edge.color.setHex(0xa6acb4)
      edge.roughness = .17
      edge.metalness = .91
      if (back.emissiveNode) {
        back.colorNode = back.colorNode.pow(2.4)
        back.emissiveNode = back.colorNode.mul(.14)
      }
    }
    faces = plates.map(card => card.material[0])
  }

  // Give each credit a different picture from Spring. During the return
  // to a single stack, the original opening image is on the first print.
  const credits = [0, 62, 'sketch', 36, 46, 37, 64, 40, 67, 50, 38, 39]
  function dressPrints(show) {
    credits.forEach((art, i) => {
      const id = i === 0 ? 54 : 69 + i
      const card = plates[id]
      card.material[0] = !show ? faces[id] : art === 'sketch' ? card.material[1] : faces[art]
    })
  }

  // Coordinates can be specified in studio units or relative to a print.
  // Matching a crop relative to the print makes two different poses cut
  // together exactly even if the second print is much smaller.
  function resolveKey([x, y, z, width, yaw, pitch, roll, fov = 32, id]) {
    if (id !== undefined) {
      const card = plates[id]
      const s = card.scale.x
      x = card.position.x + s * x
      y = card.position.y + s * y
      z = card.position.z + s * z
      width *= s
    }
    return [x, y, z, width, yaw, pitch, roll, fov]
  }

  function expose() {
    const {from, to, amount, ground, light} = view
    // Isolate the last frame for the drawing, the turn and the blank.
    // The story supplies a whole deck here. Its next update restores every
    // pose, including when a parent jumps directly to a different shot.
    if (view.at >= 35.4 && view.at < 42) {
      plates[54].visible = false
      for (let i = 70; i < 92; i++) plates[i].visible = false
      const last = plates[92]
      last.position.set(0, .12, 1.15)
      last.updateMatrixWorld()
    }
    const a = resolveKey(from)
    const b = resolveKey(to)
    // Uniform changes of magnification feel even over a long dolly.
    const width = a[3] * Math.pow(b[3] / a[3], amount)
    const travel = Math.abs(b[3] - a[3]) < .001 ? amount : (width - a[3]) / (b[3] - a[3])
    const [x, y, z, , yaw, pitch, roll, fov] = a.map((n, i) =>
      n + (b[i] - n) * (i < 3 ? travel : amount))
    const distance = width / (2 * camera.aspect * Math.tan(fov * rad / 2))
    camera.fov = fov
    camera.near = .012
    camera.rotation.set(-pitch * rad, yaw * rad, roll * rad, 'YXZ')
    camera.position.set(0, 0, distance).applyQuaternion(camera.quaternion)
    camera.position.x += x
    camera.position.y += y
    camera.position.z += z
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    // The white sweep sits just behind the current arrangement of prints.
    wall.position.z = ground[0]
    wall.rotation.y = (ground[1] || 0) * rad
    wall.updateMatrixWorld()
    // Keep the key slightly above and left of the lens throughout an
    // orbit. The offset casts a short shadow even on the deep stacks.
    key.position.set(-.112, .175, 1).applyQuaternion(camera.quaternion).multiplyScalar(15)
    key.updateMatrixWorld()
    strip.position.set(light, 4, -1.5)
    strip.updateMatrixWorld()
    scene.environmentRotation.y = light * .16
  }

  // Project the existing craft credit onto the face of its lifted print.
  function setType(id) {
    const pill = document.querySelector('.pill')
    if (id === 75) {
      const names = pill.querySelector('.pill-phase')
      if (names.textContent.includes(', ')) names.textContent = names.textContent.replaceAll(', ', '\n')
    }
    const projection = camera.projectionMatrix.clone()
      .multiply(camera.matrixWorldInverse).multiply(plates[id].matrixWorld)
    const transform = new DOMMatrix().translate(720, 450).scale(720, -450)
      .multiply(new DOMMatrix(projection.elements))
      .translate(-.6, .3375, .012).scale(.001, -.001)
    pill.style.transform = transform.toString()
  }

  window.filmReady = new Promise((resolve, reject) => {
    function prepare() {
      if (document.body?.dataset.error) return reject(new Error(document.body.dataset.error))
      const root = document.documentElement
      if (!root.classList.contains('ready') || !camera) return requestAnimationFrame(prepare)
      window.matchMedia = media
      const draw = renderer.getAnimationLoop()
      renderer.setAnimationLoop(null)
      const chapter = document.querySelector('[data-chapter="film"]')
      const run = chapter.offsetHeight - innerHeight
      let previous, creditsOn = false
      resolve(next => {
        view = next
        const y = Math.round(next.at * run / 56.4)
        if (previous !== y) window.scrollTo(0, y)
        previous = y
        if (creditsOn !== !!next.credits) {
          creditsOn = !!next.credits
          dressPrints(creditsOn)
        }
        draw(performance.now())
        root.classList.toggle('craft', next.credit !== undefined)
        root.classList.toggle('sketch', next.credit === 71)
        if (next.credit !== undefined) setType(next.credit)
      })
    }
    requestAnimationFrame(prepare)
  })
})()
