import { nav, icons } from './data.js';
import { toggleNavSound, isNavSoundOn, subscribeNavSound } from './sound.js';

// A standalone portfolio port of StudioSidebar, using its INTERNAL_NAV snapshot.
// Section/page presses demonstrate navigation locally; no gated routes are fetched.
const asset = name => new URL(name, import.meta.url).href;
const marks = { studio: 'Camera', models: 'Bolt', tools: 'Tools', resources: 'Presentation', research: 'Filter', company: 'Briefcase' };
const mark = name => `<span class="mark">${icons[name].join('')}</span>`;
class AvoSidebar extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <link rel="stylesheet" href="${asset('sidebar.css')}">
      <aside class="sidebar" aria-label="Avo sidebar: interactive preview">
        <header class="header">
          <button class="logo" aria-label="Avo, reset preview">Avo</button>
          <div class="header-actions">
            <button class="sound" aria-label="Turn sound on" aria-pressed="false">${'<i></i>'.repeat(9)}</button>
          </div>
        </header>
        <nav aria-label="Avo studio sections">
          <div class="hover" aria-hidden="true"></div><div class="stripe" aria-hidden="true"></div>
          ${nav.map(section => `<div class="group" data-group="${section.key}">
            <button class="row section" data-key="${section.key}" aria-expanded="false" aria-controls="pages-${section.key}">${mark(marks[section.key])}${section.label}</button>
            <div class="children" id="pages-${section.key}" inert><div class="children-inner"><div class="children-rows">
              ${(section.children ?? []).map(child => `<button class="row child" data-key="${section.key}/${child.key}">${child.label}</button>`).join('')}
            </div></div></div>
          </div>`).join('')}
        </nav>
        <button class="row profile" disabled>${mark('User')}Profile</button>
        <span class="sr-only" role="status" aria-live="polite"></span>
      </aside>
      <div class="content-preview" aria-hidden="true" inert>
        <div class="content-preview-inner"></div>
      </div>`;
    const $ = selector => root.querySelector(selector);
    const rows = [...root.querySelectorAll('nav .row')];
    const groups = [...root.querySelectorAll('.group')];
    const navigation = $('nav');
    const hover = $('.hover');
    const stripe = $('.stripe');
    let selected = 'studio';
    let hovered = null;
    let animationFrame = 0;
    let followUntil = 0;
    const box = el => {
      const r = el.getBoundingClientRect();
      const n = navigation.getBoundingClientRect();
      return { top: r.top - n.top + navigation.scrollTop, left: r.left - n.left, width: r.width, height: r.height };
    };
    const measure = () => {
      if (hovered && !hovered.closest('[inert]')) {
        const b = box(hovered);
        Object.assign(hover.style, { top: `${b.top}px`, left: `${b.left}px`, width: `${b.width}px`, height: `${b.height}px`, opacity: '1' });
      } else hover.style.opacity = '0';
      const active = rows.find(row => row.dataset.key === selected);
      if (active) {
        const b = box(active.classList.contains('child') ? active : active.querySelector('.mark'));
        Object.assign(stripe.style, { top: `${b.top + b.height * .22}px`, left: `${b.left}px`, height: `${b.height * .56}px`, opacity: active.classList.contains('child') ? '1' : '0' });
      } else stripe.style.opacity = '0';
    };
    const follow = () => {
      measure();
      if (performance.now() < followUntil) animationFrame = requestAnimationFrame(follow);
    };
    // Stable page-specific sketches: editorial pages read as paragraphs,
    // catalogues as repeated rows. Short bars remain visible in the crop.
    const content = $('.content-preview-inner');
    const sketches = {
      studio: [2, 3, 2], models: [2, 2, 2, 2], tools: [1, 3, 1, 3],
      resources: [4, 3], research: [1, 2, 2, 2], company: [3, 4], home: [2, 3],
    };
    let contentAnimation;
    const renderContent = key => {
      const section = key.split('/')[0] || 'home';
      const index = Math.max(0, rows.findIndex(row => row.dataset.key === key) + 1);
      const bar = (width, className = '') => {
        const el = document.createElement('div');
        el.className = `content-bar ${className}`;
        el.style.width = `${width}px`;
        return el;
      };
      const fragment = document.createDocumentFragment();
      fragment.append(bar(48 + index % 5 * 12, 'content-bar--short'));
      fragment.append(bar(120 + index % 7 * 29, 'content-bar--heading'));
      if (index % 3 !== 0) fragment.append(bar(92 + index % 4 * 24, 'content-bar--heading-end'));
      sketches[section].forEach((count, groupIndex) => {
        const group = document.createElement('div');
        group.className = 'content-lines';
        group.style.marginTop = `${28 + (index + groupIndex) % 4 * 8}px`;
        group.style.gap = `${10 + index % 3 * 3}px`;
        const length = count + (index + groupIndex) % 2;
        for (let line = 0; line < length; line++) {
          const last = line === length - 1;
          group.append(bar(last ? 68 + (index * 17 + groupIndex * 23) % 100 : 280 + (index * 31 + line * 47) % 220));
        }
        fragment.append(group);
      });
      contentAnimation?.cancel();
      content.replaceChildren(fragment);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        contentAnimation = content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
      }
    };
    const select = key => {
      selected = key;
      renderContent(key);
      groups.forEach(group => {
        const open = group.dataset.group === key.split('/')[0];
        group.classList.toggle('open', open);
        group.querySelector('.section').setAttribute('aria-expanded', String(open));
        group.querySelector('.children').inert = !open;
      });
      rows.forEach(row => {
        if (row.dataset.key === key) row.setAttribute('aria-current', 'page');
        else row.removeAttribute('aria-current');
      });
      const active = rows.find(row => row.dataset.key === key);
      $('[role=status]').textContent = active ? `${active.textContent.trim()} selected` : 'Avo home';
      cancelAnimationFrame(animationFrame);
      followUntil = performance.now() + 330;
      follow();
    };
    rows.forEach(row => {
      row.addEventListener('click', () => select(row.dataset.key));
      row.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hovered = row; measure(); } });
      row.addEventListener('focus', () => { hovered = row; measure(); });
    });
    navigation.addEventListener('pointerleave', () => { hovered = null; measure(); });
    navigation.addEventListener('focusout', event => { if (!navigation.contains(event.relatedTarget)) { hovered = null; measure(); } });
    $('.logo').addEventListener('click', () => select(''));
    // The switch itself is gone: the page carries one in its header and it
    // reaches in here, so a second moon in the sidebar's own header was the
    // same question asked twice. What stays is the mode, still one method, so
    // a sidebar inside a dark page starts dark rather than white.
    this.setTheme = dark => this.classList.toggle('dark', dark);
    this.setTheme(document.documentElement.dataset.theme === 'dark');
    const soundButton = $('.sound');
    const syncSound = on => {
      soundButton.setAttribute('aria-pressed', String(on));
      soundButton.setAttribute('aria-label', `Turn sound ${on ? 'off' : 'on'}`);
    };
    soundButton.addEventListener('click', toggleNavSound);
    this.unsubscribeSound = subscribeNavSound(syncSound);
    syncSound(isNavSoundOn());
    this.observer = new ResizeObserver(measure);
    this.observer.observe(navigation);
    document.fonts.ready.then(measure);
    select('studio');
    this.cancelAnimation = () => { cancelAnimationFrame(animationFrame); contentAnimation?.cancel(); };
  }
  disconnectedCallback() {
    this.observer?.disconnect();
    this.unsubscribeSound?.();
    this.cancelAnimation?.();
    if (isNavSoundOn()) toggleNavSound();
  }
}
customElements.define('avo-sidebar', AvoSidebar);
