import { items, plus } from './icons.js';
// The Models ModuleShowcase dock, isolated from the page and its content demo.
class AvoDock extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({mode: 'open'});
    root.innerHTML = `
      <link rel="stylesheet" href="${new URL('./dock.css?v=glass', import.meta.url).href}">
      <div class="stage">
        <div class="rail"><div class="controls">
          <div class="dock glass" role="toolbar" aria-label="Avo studio tools">
            <div class="selection" aria-hidden="true"></div>
            ${items.map((item, i) => `${i === 4 ? '<div class="divider" aria-hidden="true"></div>' : ''}<button class="tool" type="button" aria-label="${item.name}" aria-pressed="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${item.svg}</button>`).join('')}
          </div>
          <button class="create glass" type="button" aria-label="Create" aria-pressed="false">${plus}</button>
        </div></div>
      </div>`;
    const $ = selector => root.querySelector(selector);
    const buttons = [...root.querySelectorAll('.tool')];
    const stage = $('.stage');
    const rail = $('.rail');
    const selection = $('.selection');
    let active = 0;
    const measure = () => {
      const button = buttons[active];
      selection.style.width = `${button.offsetWidth}px`;
      selection.style.height = `${button.offsetHeight}px`;
      selection.style.transform = `translate(${button.offsetLeft}px, ${button.offsetTop}px)`;
    };
    const select = index => {
      active = index;
      buttons.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(i === index));
        button.tabIndex = i === index ? 0 : -1;
      });
      const button = buttons[index];
      const b = button.getBoundingClientRect();
      const r = rail.getBoundingClientRect();
      if (b.left < r.left + 16) rail.scrollLeft -= r.left + 16 - b.left;
      else if (b.right > r.right - 16) rail.scrollLeft += b.right - r.right + 16;
      measure();
    };
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => select(index));
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        else if (event.key === 'ArrowLeft') next = (index + buttons.length - 1) % buttons.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else return;
        event.preventDefault();
        buttons[next].focus({preventScroll:true});
        select(next);
      });
    });
    const create = $('.create');
    create.addEventListener('click', () => {
      const pressed = create.getAttribute('aria-pressed') !== 'true';
      create.setAttribute('aria-pressed', String(pressed));
      create.setAttribute('aria-label', pressed ? 'Cancel' : 'Create');
    });
    this.resize = new ResizeObserver(measure);
    this.resize.observe(stage);
    this.resize.observe($('.dock'));
    measure();
  }
  disconnectedCallback() { this.resize?.disconnect(); }
}
customElements.define('avo-dock', AvoDock);
