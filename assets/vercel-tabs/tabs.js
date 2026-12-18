// Standalone port of Downloads/vercel-tabs/index.tsx for the static portfolio.
// Five. The sixth was one more than the panel holds, so the strip ran a
// scrollbar under itself for the sake of a label nobody could see — and a
// horizontal bar inside a study of a tab marker is a second thing to look at
// in a picture about one. The strip still scrolls where it has to; what went
// is the reason it had to.
const labels = ['Script', 'Storyboard', 'Scenes', 'Timeline', 'Audio'];
class VercelTabs extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <link rel="stylesheet" href="${new URL('./tabs.css', import.meta.url).href}">
      <div class="stage">
        <div class="scroll">
          <div class="navigation" role="tablist" aria-label="Project navigation preview">
            <div class="hover" aria-hidden="true"></div>
            <div class="indicator" aria-hidden="true"></div>
            ${labels.map((label, i) => `<button type="button" class="tab" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${label}</button>`).join('')}
          </div>
        </div>
      </div>`;
    const stage = root.querySelector('.stage');
    const tabs = [...root.querySelectorAll('.tab')];
    const navigation = root.querySelector('.navigation');
    const hover = root.querySelector('.hover');
    const indicator = root.querySelector('.indicator');
    let active = 0;
    let hovered = null;
    const place = (marker, tab) => {
      marker.style.left = `${tab.offsetLeft}px`;
      marker.style.width = `${tab.offsetWidth}px`;
    };
    const measure = () => {
      place(indicator, tabs[active]);
      hover.style.opacity = hovered === null ? '0' : '1';
      if (hovered !== null) place(hover, tabs[hovered]);
    };
    const select = index => {
      active = index;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
      });
      measure();
      // Scroll this strip only; selecting a tab must not move the portfolio.
      const scroll = root.querySelector('.scroll');
      const tab = tabs[index];
      const left = tab.offsetLeft + navigation.offsetLeft;
      if (left < scroll.scrollLeft) scroll.scrollLeft = left;
      else if (left + tab.offsetWidth > scroll.scrollLeft + scroll.clientWidth) scroll.scrollLeft = left + tab.offsetWidth - scroll.clientWidth;
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') { hovered = index; measure(); }
      });
      tab.addEventListener('focus', () => { hovered = index; measure(); });
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus({ preventScroll: true });
        select(next);
      });
    });
    navigation.addEventListener('pointerleave', () => { hovered = null; measure(); });
    navigation.addEventListener('focusout', event => {
      if (!navigation.contains(event.relatedTarget)) { hovered = null; measure(); }
    });
    // The page has one switch, in its header, and it reaches in here. A moon
    // of its own inside the panel asked the same question a second time and
    // read as a setting for the tabs rather than for the page.
    this.setTheme = dark => stage.classList.toggle('dark', dark);
    this.setTheme(document.documentElement.dataset.theme === 'dark');
    this.resize = new ResizeObserver(measure);
    this.resize.observe(navigation);
    document.fonts.ready.then(measure);
    measure();
  }
  disconnectedCallback() { this.resize?.disconnect(); }
}
customElements.define('vercel-tabs', VercelTabs);
