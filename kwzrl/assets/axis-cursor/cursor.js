// Axis Cursor — Originkit, adapted to the site's native web components.
class AxisCursor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = `
      <style>
        :host { display: block; position: absolute; inset: 0; overflow: hidden; cursor: none; }
        .part { position: absolute; pointer-events: none; opacity: 0; transition: opacity .2s ease-in-out; }
        :host([data-visible]) .part { opacity: 1; }
        :host([data-visible]) :is(.vertical, .horizontal) { opacity: .5; }
        :host([data-visible]) .dot { opacity: .9; }
        .vertical { left: var(--x, 0px); top: 0; height: 100%; width: .5px; transform: translateX(-50%); background: var(--axis-line, white); }
        .horizontal { top: var(--y, 0px); left: 0; width: 100%; height: .5px; transform: translateY(-50%); background: var(--axis-line, white); }
        /* The dot is the reading — the one place on the crosshair that says here,
           now. It was a fixed green with no relation to anything else on the
           page; the lines stay neutral because they are the grid, not the
           position. */
        .dot { left: var(--x, 0px); top: var(--y, 0px); width: 5px; height: 5px; border-radius: 100%; background: var(--accent); transform: translate(-50%, -50%); }
        .label { left: var(--label-x, 0px); top: var(--label-y, 0px); font: 400 11px/1.5 Inter, sans-serif; font-variant-numeric: tabular-nums; letter-spacing: 0; text-align: left; color: var(--wr-ink-soft, #56555a); background: var(--wr-pill, #f0f0f2); padding: 4px 9px; border-radius: 999px; white-space: nowrap; }
        @media (prefers-reduced-motion: reduce) { .part { transition: none; } }
      </style>
      <div class="part vertical" aria-hidden="true"></div>
      <div class="part horizontal" aria-hidden="true"></div>
      <div class="part dot" aria-hidden="true"></div>
      <div class="part label" aria-hidden="true"></div>
    `;
    this.label = this.shadowRoot.querySelector('.label');
    this.move = (event) => {
      this.lastPointer = { clientX: event.clientX, clientY: event.clientY };
      if (!this.getClientRects().length) { this.hide(); return; }
      const rect = this.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      this.style.setProperty('--x', `${x}px`);
      this.style.setProperty('--y', `${y}px`);
      this.label.textContent = `X: ${Math.round(x)}  Y: ${Math.round(y)}`;
      // Keep the coordinates readable at the panel's right and bottom edges.
      this.style.setProperty('--label-x', `${Math.max(0, Math.min(x + 12, rect.width - this.label.offsetWidth - 4))}px`);
      this.style.setProperty('--label-y', `${Math.max(0, Math.min(y + 12, rect.height - this.label.offsetHeight - 4))}px`);
      this.toggleAttribute('data-visible', x >= 0 && y >= 0 && x <= rect.width && y <= rect.height);
    };
    this.hide = () => this.removeAttribute('data-visible');
    this.endTouch = (event) => { if (event.pointerType !== 'mouse') this.hide(); };
  }

  connectedCallback() {
    this.events = new AbortController();
    const target = this.hasAttribute('track-container') ? this.closest('[data-cursor-showcase]') : this;
    const options = { signal: this.events.signal, passive: true };
    target.addEventListener('pointerenter', this.move, options);
    target.addEventListener('pointermove', this.move, options);
    target.addEventListener('pointerleave', this.hide, options);
    target.addEventListener('pointercancel', this.hide, options);
    target.addEventListener('pointerup', this.endTouch, options);
    window.addEventListener('blur', this.hide, options);
    window.addEventListener('scroll', () => {
      if (this.lastPointer) this.move(this.lastPointer);
    }, { ...options, capture: true });
  }

  disconnectedCallback() {
    this.events.abort();
    this.hide();
  }
}

customElements.define('axis-cursor', AxisCursor);
