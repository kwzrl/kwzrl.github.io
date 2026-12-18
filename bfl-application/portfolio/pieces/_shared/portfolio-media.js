/* The generated pages keep their existing controls and scaling code. This owns
   only loading, ready posters and the lifetime of those media elements. */
(() => {
  if (window.portfolioMedia) return;
  const states = new Map(), queue = new Set();
  const capacity = 2;
  let flushTimer;
  const paneOf = el => el.closest('.pane') || el.closest('figure') || el.parentElement;
  const visible = el => {
    if (document.hidden || el.closest('[hidden]')) return false;
    const r = paneOf(el).getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  };
  const near = el => {
    if (el.closest('[hidden]')) return false;
    const r = paneOf(el).getBoundingClientRect();
    return r.bottom > -900 && r.top < innerHeight + 900;
  };
  const signal = (el, pause) => { if (el.tagName === 'IFRAME') el.contentWindow?.postMessage({ pause }, '*'); };
  function setReady(el, value) {
    el.dataset.portfolioReady = String(value);
    paneOf(el).dataset.portfolioReady = String(value);
    const state = states.get(el);
    if (state) state.ready = value;
  }
  function finish(el) {
    if (!el.getAttribute('src')) return;
    setReady(el, true);
  }
  function probe(el) {
    try {
      const w = el.contentWindow, d = el.contentDocument;
      if (!d?.body || d.title === 'Error response' || /Error code: 404/.test(d.body.textContent)) return false;
      if (el.dataset.readyProtocol === 'portfolio') return d.documentElement.dataset.portfolioReady === 'true';
      if (w.demo?.state) return !!w.demo.state().loaded;
      if (w.__film) return !!w.__film.ready;
      if (w.film?.state) return d.documentElement.dataset.ready === 'true';
      return d.readyState === 'complete' && d.fonts.status === 'loaded' && [...d.images].every(i => i.loading === 'lazy' || i.complete && i.naturalWidth);
    } catch { return el.dataset.readyProtocol !== 'portfolio'; }
  }
  function register(el) {
    if (states.has(el)) return states.get(el);
    const state = { ready: false, timer: null };
    states.set(el, state);
    if (el.tagName === 'VIDEO') {
      el.addEventListener('loadeddata', () => finish(el));
      el.addEventListener('emptied', () => setReady(el, false));
    } else {
      // The supplied mobile adapter can replace an already mounted source on
      // resize. Restore its poster before the new document starts painting.
      state.sourceObserver = new MutationObserver(() => {
        setReady(el, false);
        clearInterval(state.timer);
      });
      state.sourceObserver.observe(el, { attributes: true, attributeFilter: ['src'] });
      el.addEventListener('load', () => {
        if (!el.getAttribute('src')) return;
        el.contentWindow?.postMessage({ type: 'portfolio:hello' }, '*');
        clearInterval(state.timer);
        let attempts = 0;
        state.timer = setInterval(() => {
          if (!el.isConnected || !el.getAttribute('src') || ++attempts > 600) return clearInterval(state.timer);
          if (probe(el)) { finish(el); clearInterval(state.timer); }
        }, 100);
        signal(el, !visible(el));
      });
    }
    return state;
  }
  function mount(el) {
    register(el);
    if (el.dataset.poster && !el.poster && el.tagName === 'VIDEO') el.poster = el.dataset.poster;
    if (!el.getAttribute('src') && el.dataset.src) {
      setReady(el, false);
      el.src = el.dataset.src;
    }
    if (el.tagName === 'VIDEO') {
      if (el.readyState >= 2) finish(el);
      el.play().catch(() => {});
    } else signal(el, false);
  }
  function on(el) {
    register(el);
    if (!visible(el)) return;
    queue.add(el);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(flush, 150);
  }
  function off(el, release = false) {
    queue.delete(el);
    register(el);
    if (el.tagName === 'VIDEO') el.pause();
    else signal(el, true);
    if ((release || !near(el)) && el.dataset.src && el.getAttribute('src')) {
      clearInterval(states.get(el).timer);
      el.removeAttribute('src');
      if (el.tagName === 'VIDEO') el.load();
      setReady(el, false);
    }
  }
  function flush() {
    let active = [...states.keys()].filter(e => e.tagName === 'IFRAME' && e.getAttribute('src') && visible(e)).length;
    for (const el of [...queue]) {
      if (!visible(el)) { queue.delete(el); continue; }
      if (el.tagName === 'IFRAME' && !el.getAttribute('src') && active >= capacity) continue;
      queue.delete(el);
      if (el.tagName === 'IFRAME' && !el.getAttribute('src')) active++;
      mount(el);
    }
  }
  function update() {
    for (const el of states.keys()) visible(el) ? on(el) : off(el);
    flush();
  }
  function observe(panes, fit = () => {}) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const pane = entry.target;
        pane.querySelectorAll('video[data-src],iframe[data-src]').forEach(el => {
          register(el);
          if (entry.isIntersecting && visible(el)) on(el); else off(el);
        });
        if (entry.isIntersecting && !pane.hidden) fit(pane);
      }
      flush();
    }, { rootMargin: '0px', threshold: .01 });
    panes.forEach(p => {
      p.querySelectorAll('video[data-src],iframe[data-src]').forEach(register);
      io.observe(p);
    });
    return io;
  }
  addEventListener('message', event => {
    if (event.data?.type !== 'portfolio:ready') return;
    const el = [...states.keys()].find(f => f.tagName === 'IFRAME' && f.contentWindow === event.source);
    if (!el || !el.getAttribute('src') || event.origin !== new URL(el.src, location.href).origin) return;
    finish(el);
    clearInterval(states.get(el).timer);
    signal(el, !visible(el));
  });
  document.addEventListener('visibilitychange', update);
  let scrollTimer;
  addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(update, 100);
  }, { passive: true });
  window.portfolioMedia = { on, off, observe, update };
  // Return elapsed time spent paused so bars keep their original film clock.
  window.portfolioVisibleTick = (element, draw) => {
    let raf=0, intersecting=false, pausedAt=performance.now(), pausedMs=0;
    const tick=now=>{const stopped=pausedMs;pausedMs=0;draw(now,stopped);raf=requestAnimationFrame(tick)};
    const sync=()=>{
      const active=intersecting&&!document.hidden;
      if(active&&!raf){pausedMs+=performance.now()-pausedAt;raf=requestAnimationFrame(tick)}
      else if(!active&&raf){cancelAnimationFrame(raf);raf=0;pausedAt=performance.now()}
    };
    const observer=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting&&!element.closest('[hidden]');sync()});
    observer.observe(element);
    document.addEventListener('visibilitychange',sync);
    return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',sync);cancelAnimationFrame(raf)};
  };
})();
