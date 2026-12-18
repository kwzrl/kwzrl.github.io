// Pass the inline SVG root or the root of a same-origin SVG document.
function rewind(el, play) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.pauseAnimations();
  el.setCurrentTime(still ? el.querySelector('set').getStartTime() : 0);
  if (play && !still) el.unpauseAnimations();
}

export function play(el) {
  rewind(el, true);
}

export function reset(el) {
  rewind(el, false);
}
