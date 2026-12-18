/* Scroll bulge for the existing .stills gallery. Plain WebGL 1; no dependencies.
   At rest the canvas is absent from painting and the original images own every
   pixel. A ready texture replaces an image only for the short scroll response. */
(() => {
  'use strict';
  const debug = document.currentScript?.hasAttribute('data-bulge-debug');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(any-pointer: fine)');
  const touch = matchMedia('(any-pointer: coarse) and (any-hover: none)');
  // Use the site's whole mobile range so rotating a touch-only phone or iPad
  // keeps the native gallery instead of starting WebGL halfway through a flick.
  const narrow = matchMedia('(max-width: 1100px)');
  let release = null;

  function eligible() {
    const lowPower = navigator.connection?.saveData ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
    return !reduced.matches && !(touch.matches && !fine.matches && (narrow.matches || lowPower));
  }

  function mount() {
    const gallery = document.querySelector('.stills');
    if (!gallery || document.querySelector('[data-images-bulge]')) return null;
    const canvas = document.createElement('canvas');
    let gl;
    try {
      gl = canvas.getContext('webgl', {
        alpha: true, antialias: true, depth: false, stencil: false,
        premultipliedAlpha: true, preserveDrawingBuffer: false,
        powerPreference: 'low-power'
      });
    } catch (_) { return null; }
    if (!gl) return null;

    const derivatives = !!gl.getExtension('OES_standard_derivatives');
    const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision ? 'highp' : 'mediump';
    const vertex = `
      precision highp float;
      attribute vec2 aPoint;
      uniform vec2 uViewport;
      uniform vec4 uRect;
      uniform vec4 uCrop;
      uniform float uDepth;
      varying ${precision} vec2 vUV;
      varying ${precision} vec2 vLocal;
      void main() {
        vec2 pixel = uRect.xy + aPoint * uRect.zw;
        float distanceFromAxis = abs(pixel.y - uViewport.y * .5) / (uViewport.y * .5);
        float reach = max(0., 1. - distanceFromAxis * .5);
        float profile = pow(sin(reach * 1.570796327), 1.5);
        float cameraDistance = uViewport.y * 1.207106781; // 45 degree vertical FOV
        float depth = uDepth * profile;
        vec2 clip = vec2(pixel.x / uViewport.x * 2. - 1., 1. - pixel.y / uViewport.y * 2.);
        gl_Position = vec4(clip, 0., 1. - depth / cameraDistance);
        vUV = uCrop.xy + aPoint * uCrop.zw;
        vLocal = aPoint;
      }`;
    const fragment = `${derivatives ? '#extension GL_OES_standard_derivatives : enable' : ''}
      precision ${precision} float;
      uniform sampler2D uImage;
      uniform vec2 uSize;
      uniform float uRadius;
      uniform float uShade;
      varying ${precision} vec2 vUV;
      varying ${precision} vec2 vLocal;
      void main() {
        if (min(vUV.x, vUV.y) < 0. || max(vUV.x, vUV.y) > 1.) discard;
        vec2 q = abs((vLocal - .5) * uSize) - (uSize * .5 - uRadius);
        float edge = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRadius;
        ${derivatives ? 'float coverage = 1. - smoothstep(-max(fwidth(edge) * .5, .25), max(fwidth(edge) * .5, .25), edge);' : 'float coverage = step(edge, 0.);'}
        vec4 photo = texture2D(uImage, vUV);
        float shade = 1. - uShade * pow(abs(vLocal.x - .5) * 2., 2.);
        gl_FragColor = vec4(photo.rgb * shade, photo.a) * coverage;
      }`;

    const shaders = [], program = gl.createProgram();
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source); gl.compileShader(shader); shaders.push(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    }
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
    if (!vs || !fs) {
      shaders.forEach(s => gl.deleteShader(s)); gl.deleteProgram(program); return null;
    }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    shaders.forEach(s => gl.deleteShader(s));
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }

    // One 32 × 16 lattice shared by every image; only uniforms change per draw.
    const points = [], indices = [], columns = 32, rows = 16;
    for (let y = 0; y <= rows; y++) for (let x = 0; x <= columns; x++) points.push(x / columns, y / rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const a = y * (columns + 1) + x, b = a + columns + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
    const vertices = gl.createBuffer(), elements = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.useProgram(program);
    const attribute = gl.getAttribLocation(program, 'aPoint');
    gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
    const uniforms = Object.fromEntries(['uViewport', 'uRect', 'uCrop', 'uDepth', 'uImage', 'uSize', 'uRadius', 'uShade']
      .map(name => [name, gl.getUniformLocation(program, name)]));
    gl.uniform1i(uniforms.uImage, 0); gl.activeTexture(gl.TEXTURE0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);

    canvas.dataset.imagesBulge = '';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;inset:0;z-index:1;pointer-events:none;display:none;background:transparent;contain:strict;';
    // The existing main (z-index 1) paints later, so its controls and the page's
    // grain remain above the photos. Only each ready image's opacity is changed.
    document.body.insertBefore(canvas, document.body.firstChild);

    const entries = new Map(), near = new Set(), hidden = new Set();
    const entrance = gallery.closest('.intro-col');
    const events = new AbortController();
    let alive = true, raf = 0, width = 0, height = 0, dpr = 0;
    let lastY = scrollY, lastTime = 0, velocity = 0, strength = 0;
    let draws = 0, uploads = 0, bytes = 0, frames = 0, cpuMs = 0;

    function reveal(entry) {
      if (!hidden.has(entry)) return;
      if (entry.opacity) entry.img.style.setProperty('opacity', entry.opacity, entry.priority);
      else entry.img.style.removeProperty('opacity');
      if (entry.emptyStyle && !entry.img.getAttribute('style')) entry.img.removeAttribute('style');
      hidden.delete(entry);
    }
    function conceal(entry) {
      if (hidden.has(entry)) return;
      entry.emptyStyle = !entry.img.hasAttribute('style');
      entry.opacity = entry.img.style.getPropertyValue('opacity');
      entry.priority = entry.img.style.getPropertyPriority('opacity');
      entry.img.style.setProperty('opacity', '0', 'important');
      hidden.add(entry);
    }
    function flat() {
      cancelAnimationFrame(raf); raf = 0;
      for (const entry of hidden) reveal(entry);
      canvas.style.display = 'none';
      velocity = strength = 0; lastY = scrollY; lastTime = 0; draws = 0; cpuMs = 0;
    }
    function wake() {
      if (alive && !document.hidden && !raf) raf = requestAnimationFrame(tick);
    }
    function resize() {
      const ratio = Math.min(2, devicePixelRatio || 1);
      if (width === innerWidth && height === innerHeight && dpr === ratio) return;
      width = innerWidth; height = innerHeight; dpr = ratio;
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.uViewport, width, height);
    }

    async function prepare(entry) {
      const img = entry.img, src = img.currentSrc || img.src;
      if (!alive || !near.has(entry) || entry.pending || !img.complete || !img.naturalWidth || entry.source === src || entry.failedSource === src) return;
      entry.pending = true;
      entry.failedSource = src;
      let bitmap = null, objectURL = '';
      try {
        // Decode an independent copy. Uploading the DOM <img> itself can promote
        // its shared decode to full resolution and subtly change its resting
        // resampling in Chrome. The gallery must keep its exact native pixels.
        const response = await fetch(src, { cache: 'force-cache', signal: events.signal });
        if (!response.ok) return;
        const blob = await response.blob();
        // All supplied stills are 720 × 1280. Bound future oversized additions,
        // without enlarging or re-uploading a texture on every scroll frame.
        const limit = Math.min(1536, gl.getParameter(gl.MAX_TEXTURE_SIZE));
        const factor = Math.min(1, limit / Math.max(img.naturalWidth, img.naturalHeight));
        const w = Math.round(img.naturalWidth * factor), h = Math.round(img.naturalHeight * factor);
        let pixels;
        if (window.createImageBitmap) {
          bitmap = await createImageBitmap(blob, { premultiplyAlpha: 'premultiply', resizeWidth: w, resizeHeight: h, resizeQuality: 'high' });
          pixels = bitmap;
        } else {
          const copy = new Image(); objectURL = URL.createObjectURL(blob); copy.src = objectURL; await copy.decode();
          if (factor < 1) {
            const small = document.createElement('canvas'); small.width = w; small.height = h;
            small.getContext('2d').drawImage(copy, 0, 0, w, h); pixels = small;
          } else pixels = copy;
        }
        if (!alive || src !== (img.currentSrc || img.src)) return;
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels); }
        catch (_) { gl.deleteTexture(texture); return; } // CORS or bad decode: native image stays visible.
        if (entry.texture) { gl.deleteTexture(entry.texture); bytes -= entry.bytes; }
        entry.texture = texture; entry.source = src; entry.bytes = w * h * 4;
        entry.failedSource = '';
        uploads++; bytes += entry.bytes;
        if (Math.abs(strength) > .001) wake();
      } catch (_) { /* A missing image or decode failure keeps the DOM fallback. */ }
      finally { bitmap?.close(); if (objectURL) URL.revokeObjectURL(objectURL); entry.pending = false; }
    }

    const observer = new IntersectionObserver(changes => {
      for (const change of changes) {
        const entry = entries.get(change.target);
        if (change.isIntersecting) { near.add(entry); prepare(entry); }
        else { near.delete(entry); reveal(entry); }
      }
      if (Math.abs(strength) > .001) wake();
    }, { rootMargin: '100% 0px' });
    for (const img of gallery.querySelectorAll('img')) {
      const entry = { img, source: '', texture: null, pending: false, bytes: 0 };
      entries.set(img, entry); observer.observe(img);
      img.addEventListener('load', () => { entry.failedSource = ''; prepare(entry); }, { signal: events.signal });
    }

    function position(value, free) {
      if (value === 'left' || value === 'top') return 0;
      if (value === 'right' || value === 'bottom') return free;
      if (value === 'center') return free * .5;
      return value?.endsWith('%') ? parseFloat(value) / 100 * free : parseFloat(value) || 0;
    }
    function crop(img, box, style) {
      const nw = img.naturalWidth, nh = img.naturalHeight, fit = style.objectFit;
      let scale = fit === 'contain' ? Math.min(box.width / nw, box.height / nh) :
        fit === 'none' ? 1 : fit === 'scale-down' ? Math.min(1, box.width / nw, box.height / nh) :
        Math.max(box.width / nw, box.height / nh);
      if (fit === 'fill') return [0, 0, 1, 1];
      const w = nw * scale, h = nh * scale, at = style.objectPosition.split(/\s+/);
      return [-position(at[0], box.width - w) / w, -position(at[1] || '50%', box.height - h) / h, box.width / w, box.height / h];
    }

    function draw() {
      resize(); draws = 0;
      // Preserve the page's own introductory opacity/blur animation as well.
      if (entrance?.getAnimations().some(a => a.playState === 'running')) {
        for (const entry of hidden) reveal(entry);
        canvas.style.display = 'none'; return;
      }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniforms.uDepth, strength * height * .32);
      gl.uniform1f(uniforms.uShade, Math.abs(strength) * .03);
      const painted = new Set();
      for (const entry of near) {
        const img = entry.img;
        if (!entry.texture || entry.source !== (img.currentSrc || img.src)) { prepare(entry); continue; }
        const box = img.getBoundingClientRect();
        // Projection can lift an image into view just outside its flat rect.
        if (box.bottom < -height * .4 || box.top > height * 1.4 || !box.width || !box.height) continue;
        const style = getComputedStyle(img);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        gl.uniform4f(uniforms.uRect, box.left, box.top, box.width, box.height);
        gl.uniform4fv(uniforms.uCrop, crop(img, box, style));
        gl.uniform2f(uniforms.uSize, box.width, box.height);
        gl.uniform1f(uniforms.uRadius, Math.min(parseFloat(style.borderTopLeftRadius) || 0, box.width / 2, box.height / 2));
        gl.bindTexture(gl.TEXTURE_2D, entry.texture);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        painted.add(entry); draws++;
      }
      for (const entry of hidden) if (!painted.has(entry)) reveal(entry);
      for (const entry of painted) conceal(entry);
      canvas.style.display = draws ? 'block' : 'none';
    }

    function tick(now) {
      raf = 0;
      if (!alive || document.hidden || document.querySelector('dialog[open]')) { flat(); return; }
      const begin = debug ? performance.now() : 0;
      const dt = lastTime ? Math.max(1, Math.min(50, now - lastTime)) : 1000 / 60;
      const y = scrollY, sample = (y - lastY) * 1000 / dt;
      lastY = y; lastTime = now;
      velocity += (sample - velocity) * (1 - Math.exp(-dt / 38));
      const speed = Math.max(0, Math.min(1, (Math.abs(velocity) - 2400) / 8500));
      const target = Math.sign(velocity) * speed * speed * (3 - 2 * speed);
      const time = Math.abs(target) > Math.abs(strength) ? 38 : 145;
      strength += (target - strength) * (1 - Math.exp(-dt / time));
      if (Math.abs(strength) < .001 && Math.abs(velocity) < 2400 && Math.abs(sample) < 2400) { flat(); return; }
      if (Math.abs(strength) < .001) {
        for (const entry of hidden) reveal(entry);
        canvas.style.display = 'none'; draws = 0;
        if (debug) cpuMs = performance.now() - begin;
        wake(); return;
      }
      draw(); frames++;
      if (debug) cpuMs = performance.now() - begin;
      wake();
    }

    addEventListener('scroll', wake, { passive: true, signal: events.signal });
    addEventListener('resize', () => { resize(); if (strength) wake(); }, { passive: true, signal: events.signal });
    document.addEventListener('visibilitychange', () => { if (document.hidden) flat(); }, { signal: events.signal });
    // A lightbox owns its own display. Stop before the original image listener
    // runs, without cancelling the click or changing its target or propagation.
    gallery.addEventListener('click', flat, { capture: true, signal: events.signal });
    canvas.addEventListener('webglcontextlost', () => { alive = false; flat(); }, { signal: events.signal });
    resize();
    if (debug) Object.defineProperty(canvas, 'bulgeState', { get: () => ({ strength, velocity, draws, uploads, textureBytes: bytes, frames, cpuMs, active: canvas.style.display === 'block', dpr }) });

    return () => {
      alive = false; flat(); events.abort(); observer.disconnect();
      for (const entry of entries.values()) if (entry.texture) gl.deleteTexture(entry.texture);
      gl.deleteBuffer(vertices); gl.deleteBuffer(elements); gl.deleteProgram(program);
      canvas.remove();
    };
  }

  function reconcile() {
    if (!eligible()) { release?.(); release = null; }
    else if (!release) release = mount();
  }
  for (const query of [reduced, fine, touch, narrow]) query.addEventListener('change', reconcile);
  addEventListener('pagehide', () => { release?.(); release = null; });
  addEventListener('pageshow', reconcile);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reconcile, { once: true });
  else reconcile();
})();
