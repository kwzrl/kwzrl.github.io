/* Film readiness is separate from iframe load: apps can initialize afterwards. */
(() => {
  if (window.__portfolioReadiness) return;
  const state = window.__portfolioReadiness = { ready: false };
  let timer;
  function ready() {
    if (window.demo?.state) return !!window.demo.state().loaded;
    if (window.__film) return !!window.__film.ready;
    if (window.film?.state) return document.documentElement.dataset.ready === 'true';
    try {
      if (typeof loaded !== 'undefined' && typeof shots !== 'undefined') {
        return !!loaded && (typeof current === 'undefined' || !current || current.readyState >= 2 && !current.seeking);
      }
    } catch {}
    const screen = document.querySelector('#screen');
    return !!screen?.classList.contains('ready');
  }
  function publish() {
    if (state.ready || !ready()) return;
    state.ready = true;
    clearInterval(timer);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.dataset.portfolioReady = 'true';
      document.querySelector('[data-portfolio-boot]')?.remove();
      parent.postMessage({ type: 'portfolio:ready', version: 1 }, location.origin);
    }));
  }
  addEventListener('message', event => {
    if (event.source !== parent || event.origin !== location.origin) return;
    if (event.data?.type === 'portfolio:hello') {
      if (state.ready) parent.postMessage({ type: 'portfolio:ready', version: 1 }, location.origin);
      else publish();
    }
    if (typeof event.data?.pause === 'boolean') {
      const pause = event.data.pause;
      if (window.demo) pause ? window.demo.pause() : window.demo.resume();
      else if (window.__film) pause ? window.__film.pause() : window.__film.play();
      else if (window.film?.freeze) window.film.freeze(pause);
    }
  });
  timer = setInterval(publish, 100);
  publish();
  addEventListener('pagehide', () => clearInterval(timer), { once: true });
})();
