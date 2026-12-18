/* The live Components use shadow DOM, which a page stylesheet cannot reach.
   Adopt the same mobile sheet there; keep the desktop DOM and CSS untouched. */
(() => {
  'use strict';
  const narrow = matchMedia('(max-width: 1100px)');
  const url = new URL('mobile.css', document.currentScript.src);
  const watched = new WeakSet();
  const originalSources = new WeakMap();
  const previews = () => document.querySelectorAll('iframe[data-mobile-src]').forEach(frame => {
    if (!originalSources.has(frame)) originalSources.set(frame, frame.dataset.src);
    const source = narrow.matches ? frame.dataset.mobileSrc : originalSources.get(frame);
    if (frame.dataset.src === source) return;
    frame.dataset.src = source;
    if (frame.hasAttribute('src')) frame.src = source;
  });
  let sheetPromise;
  const sheet = () => sheetPromise ||= fetch(url).then(response => {
    if (!response.ok) throw new Error('Mobile stylesheet unavailable');
    return response.text();
  }).then(css => { const value = new CSSStyleSheet(); value.replaceSync(css); return value; });
  const install = async () => {
    if (!narrow.matches) return;
    const hosts = [...document.querySelectorAll('.live > *')].filter(el => el.localName.includes('-'));
    if (!hosts.length) return;
    try {
      const mobile = await sheet();
      await Promise.all(hosts.map(async host => {
        await customElements.whenDefined(host.localName);
        const root = host.shadowRoot;
        if (!root) return;
        const adopt = () => {
          if (!root.adoptedStyleSheets.includes(mobile)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, mobile];
        };
        adopt();
        // Lazy components can adopt their own sheets after an asynchronous
        // first render. Reapply ours after that render, with no polling loop.
        if (!watched.has(root)) {
          watched.add(root);
          new MutationObserver(adopt).observe(root, {childList:true});
        }
      }));
    } catch { /* The components keep their authored styles if loading fails. */ }
  };
  const refresh = () => { previews(); install(); };
  narrow.addEventListener('change', refresh);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh, {once:true});
  else refresh();
})();
