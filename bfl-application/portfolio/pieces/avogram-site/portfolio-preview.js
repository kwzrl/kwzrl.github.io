/* Native video playback for the portfolio's static, non-interactive tours. */
(() => {
  const videos = [...document.querySelectorAll('video[data-preview-autoplay]')];
  const near = new Set();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => videos.forEach(video => {
    if (near.has(video) && !reduced.matches && !document.hidden && getComputedStyle(video).visibility !== 'hidden') {
      video.muted = true;
      video.play().catch(() => {});
    } else video.pause();
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? near.add(entry.target) : near.delete(entry.target));
    sync();
  }, {rootMargin:'100px 0px'});
  videos.forEach(video => observer.observe(video));
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  addEventListener('load', () => requestAnimationFrame(sync), {once:true});
  addEventListener('pagehide', () => videos.forEach(video => video.pause()));
})();
