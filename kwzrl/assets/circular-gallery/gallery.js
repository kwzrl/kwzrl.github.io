/* ------------------------------------------------------------------
   CIRCULAR GALLERY — a ring of stills, turning as its panel goes past

   A port of a React component, with two things changed on the way over.

   The original owned the wheel: it called preventDefault and spent the
   scroll on its own rotation, so the page stood still while the ring
   turned. This page already has a wheel handler — the first flick out of
   the intro — and two handlers both claiming the same gesture is a fight
   neither wins. So the ring is driven by where its panel sits in the
   window instead. The page scrolls exactly as it did; the ring reads that
   scroll rather than eating it. Nothing here calls preventDefault.

   That change also retires the original's progress bookkeeping. It kept
   an entry fraction, a lap length and a wrap so an endless scroll could
   loop the ring forever; a panel you scroll past has an end, so progress
   is a plain 0-to-1 and the two phases are read off it directly.

   Everything else is the component as written: the same ring geometry,
   the same easing, the same half-turn under the cursor.

   Tuning is in the markup, not in here:

     count         cards around the ring          30
     radius        ring radius, before scaling    280
     card-width    card box                       50
     card-height                                  70
     card-radius                                  3
     zoom          close-up, as a multiple of
                   the fitted ring                3.2
     zoom-offset   nudge the close-up up or down  0
     enter         share of the travel spent
                   zooming in                     .45
     turns         laps turned over the rest      .4
     smoothing     0 tight, 10 floaty             10
     drive         "scroll" or "still"            scroll
   ------------------------------------------------------------------ */

/* The folder board's stills, reused rather than reshot: they are already
   on this page and already in the cache by the time anyone scrolls here,
   so a ring of thirty cards costs no new bytes. */
const SHOTS = [
    'arch-desert-lanterns',
    'bed-sunlit-curtains',
    'bokeh-amber-circles-dark',
    'canyon-waterfall-scale',
    'cavalry-hilltop-fort-dust',
    'neon-falls-underpass',
    'pool-terrace-peak-dusk',
    'riders-misty-ridge-tower',
    'river-bend-dusk',
    'sail-ship-orange-sun-haze',
    'snow-forest-fox-sunrise',
    'snow-peaks-cloud-roll',
    'sun-disk-ridge-climb',
    'train-carriage-warm-aisle',
    'wet-cobbles-lamp-crowd',
].map(name => new URL(`../avo-folder/${name}.webp`, import.meta.url).href);

const TAU = Math.PI * 2;

/* Three quarters round, so card zero stands at the top of the ring —
   which is the card the close-up brings to the middle of the frame. */
const FOCUS = TAU * 0.75;

const CARD_PERSPECTIVE = 1000;

/* The hover figures, as the component shipped them: how far the cursor
   reaches, how hard it pushes, how much the whole ring leans. */
const HOVER_LERP = 0.15;
const HOVER_REACH = 500;
const HOVER_PUSH = 50;
const HOVER_GROW = 0.3;
const HOVER_TILT = 15;
const HOVER_TWIST = 5;

const DEFAULTS = {
    count: 30,
    radius: 280,
    cardWidth: 50,
    cardHeight: 70,
    cardRadius: 3,
    zoom: 3.2,
    zoomOffset: 0,
    enter: 0.45,
    turns: 0.4,
    smoothing: 10,
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const smoothstep = t => t * t * (3 - 2 * t);

class CircularGallery extends HTMLElement {
    connectedCallback() {
        if (this.shadowRoot) return;

        const number = (name, fallback) => {
            const raw = parseFloat(this.getAttribute(name));
            return Number.isFinite(raw) ? raw : fallback;
        };

        const opts = {
            count: Math.max(1, Math.round(number('count', DEFAULTS.count))),
            radius: number('radius', DEFAULTS.radius),
            cardWidth: number('card-width', DEFAULTS.cardWidth),
            cardHeight: number('card-height', DEFAULTS.cardHeight),
            cardRadius: number('card-radius', DEFAULTS.cardRadius),
            zoom: clamp(number('zoom', DEFAULTS.zoom), 0.5, 20),
            zoomOffset: number('zoom-offset', DEFAULTS.zoomOffset),
            enter: clamp(number('enter', DEFAULTS.enter), 0.05, 0.95),
            turns: number('turns', DEFAULTS.turns),
        };

        /* The original's smoothing dial, unchanged: ten is a long, late
           settle, zero is the ring sitting exactly where the scroll put
           it. The lerp is corrected for frame time further down, so the
           same number means the same motion at 60 and at 120. */
        const smoothing = clamp(number('smoothing', DEFAULTS.smoothing), 0, 10);
        const ease = clamp(0.16 - smoothing * 0.012, 0.03, 0.16);

        const still = this.getAttribute('drive') === 'still';

        /* The box is stated inline and the stylesheet is linked, in that
           order, for one reason: a linked sheet inside a shadow root
           arrives a frame or two after the markup does, and thirty
           stills at their natural size in the meantime is a panel full
           of one enormous photograph. The inline rules are parsed with
           the markup, so the ring is boxed and clipped from the start,
           and the stage is held at nothing until the sheet that knows
           how to draw it has landed — gallery.css turns it back on, and
           wins because a link placed after a style is later in the
           cascade. */
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = `
      <style>
        :host { position:absolute; inset:0; display:block; border-radius:inherit; overflow:hidden }
        .stage { opacity:0 }
      </style>
      <link rel="stylesheet" href="${new URL('./gallery.css', import.meta.url).href}">
      <div class="stage" aria-hidden="true">
        <div class="ring">
          ${Array.from({ length: opts.count }, (_, i) => `
            <div class="card" style="margin-left:${-opts.cardWidth / 2}px;margin-top:${-opts.cardHeight / 2}px;width:${opts.cardWidth}px;height:${opts.cardHeight}px;border-radius:${opts.cardRadius}px">
              <img src="${SHOTS[i % SHOTS.length]}" alt="" width="720" height="1280" loading="lazy" decoding="async" draggable="false">
            </div>`).join('')}
        </div>
      </div>`;

        const stage = root.querySelector('.stage');
        const ring = root.querySelector('.ring');

        /* One object per card, carrying where it stands on the ring and
           the two numbers the cursor moves: where it is now and where it
           is headed. Held in a plain array rather than read back off the
           DOM, because a transform is cheap to write and expensive to
           ask about. */
        const cards = [...root.querySelectorAll('.card')].map((node, i) => ({
            node,
            angle: (i / opts.count) * TAU + FOCUS,
            rotation: 0, rotationTo: 0,
            x: 0, xTo: 0,
            y: 0, yTo: 0,
            scale: 1, scaleTo: 1,
        }));

        const lean = { x: 0, xTo: 0, y: 0, yTo: 0, z: 0, zTo: 0 };

        let progress = 0;
        let progressTo = 0;

        /* Fit: the ring is drawn at its written size and scaled down to
           whatever the panel gives it — never up. A ring scaled past its
           own size is a ring with soft stills in it. */
        const spread = 2 * opts.radius + Math.hypot(opts.cardWidth, opts.cardHeight);
        let fit = 1;
        let close = opts.zoom;
        let lift = 0;
        let reach = HOVER_REACH;
        let falloff = HOVER_REACH / 2;

        const measure = () => {
            const width = this.clientWidth;
            const height = this.clientHeight;
            fit = width > 0 && height > 0
                ? Math.max(0.01, Math.min(1, Math.min(width, height) / spread))
                : 1;
            close = opts.zoom * fit;

            /* What the close-up is: the ring pushed down by its own
               scaled radius, so the card at the top of it lands in the
               middle of the panel. */
            lift = opts.radius * close + opts.zoomOffset;

            reach = HOVER_REACH * fit;
            falloff = Math.max(1, reach / 2);
        };

        const paint = () => {
            const grown = smoothstep(clamp(progress / opts.enter, 0, 1));

            /* Hover is a thing you do to the ring while you can see all
               of it. Once it has zoomed past you the cursor is inside the
               ring rather than outside it, and the push reads as
               twitching, so the whole of it fades out on the way in. */
            const weight = 1 - grown;

            const ride = clamp((progress - opts.enter) / (1 - opts.enter), 0, 1);

            stage.style.transform =
                `rotate(${lean.z * weight}deg) rotateX(${lean.x * weight}deg) rotateY(${lean.y * weight}deg)`;

            ring.style.transform =
                `translate3d(0, ${lift * grown}px, 0) rotate(${-ride * opts.turns * 360}deg) scale(${fit + (close - fit) * grown})`;

            for (const card of cards) {
                const x = opts.radius * Math.cos(card.angle) + card.x * weight;
                const y = opts.radius * Math.sin(card.angle) + card.y * weight;
                const spin = (card.angle * 180) / Math.PI + 90;
                card.node.style.transform =
                    `perspective(${CARD_PERSPECTIVE}px) translate3d(${x}px, ${y}px, 0) rotate(${spin}deg) rotateY(${card.rotation * weight}deg) scale(${1 + (card.scale - 1) * weight})`;
            }
        };

        /* Reduced motion keeps the ring and drops everything that moves
           on its own: it stands at the size the panel gives it and the
           travel never runs. The page makes the same trade with its own
           panels, so this only follows it. */
        const calm = matchMedia('(prefers-reduced-motion: reduce)');

        let raf = 0;
        let last = 0;
        let visible = false;

        const tick = now => {
            raf = requestAnimationFrame(tick);
            const dt = last ? Math.min(0.064, (now - last) / 1000) : 1 / 60;
            last = now;

            /* The drive. Zero when the panel's middle is at the foot of
               the window, one when it has reached the top — so the ring
               spends a whole window's worth of scroll turning, and is at
               its close-up just as the panel is squarely on screen.

               Read once at the top of the frame, before anything is
               written: a measurement taken after a write is a forced
               layout, and there are eleven panels on this page. */
            if (!still && !calm.matches) {
                const box = this.getBoundingClientRect();
                const view = window.innerHeight || 1;
                progressTo = clamp(1 - (box.top + box.height / 2) / view, 0, 1);
            }

            const slide = 1 - Math.pow(1 - ease, dt * 60);
            progress += (progressTo - progress) * slide;

            const k = 1 - Math.pow(1 - HOVER_LERP, dt * 60);
            lean.x += (lean.xTo - lean.x) * k;
            lean.y += (lean.yTo - lean.y) * k;
            lean.z += (lean.zTo - lean.z) * k;

            for (const card of cards) {
                card.rotation += (card.rotationTo - card.rotation) * k;
                card.scale += (card.scaleTo - card.scale) * k;
                card.x += (card.xTo - card.x) * k;
                card.y += (card.yTo - card.y) * k;
            }

            paint();
        };

        const start = () => {
            if (raf || calm.matches) return;
            last = 0;
            raf = requestAnimationFrame(tick);
        };

        const stop = () => {
            if (!raf) return;
            cancelAnimationFrame(raf);
            raf = 0;
        };

        /* ---------- the cursor ---------- */

        let fine = false;
        const pointer = matchMedia('(hover: hover) and (pointer: fine)');
        const onPointer = () => { fine = pointer.matches; };
        onPointer();
        pointer.addEventListener('change', onPointer);

        const rest = () => {
            for (const card of cards) {
                card.rotationTo = 0;
                card.scaleTo = 1;
                card.xTo = 0;
                card.yTo = 0;
            }
            lean.xTo = 0;
            lean.yTo = 0;
            lean.zTo = 0;
        };

        const onMove = event => {
            if (!fine || calm.matches) return;
            const box = this.getBoundingClientRect();
            const midX = box.width / 2;
            const midY = box.height / 2;
            const atX = event.clientX - box.left;
            const atY = event.clientY - box.top;
            const offX = midX ? (atX - midX) / midX : 0;
            const offY = midY ? (atY - midY) / midY : 0;

            lean.yTo = offX * HOVER_TILT;
            lean.xTo = -offY * HOVER_TILT;
            lean.zTo = (offX + offY) * HOVER_TWIST;

            /* Cards are placed in the ring's own coordinates, so they
               have to be put back on the panel before a distance to the
               cursor means anything. Only the fitted ring is measured
               here — by the time it has zoomed the hover is already
               weighted out. */
            for (const card of cards) {
                const cardX = midX + fit * (opts.radius * Math.cos(card.angle) + card.x);
                const cardY = midY + fit * (opts.radius * Math.sin(card.angle) + card.y);
                const away = Math.hypot(atX - cardX, atY - cardY);

                if (away < reach) {
                    const force = Math.max(0, 1 - away / falloff);
                    const push = HOVER_PUSH * force;
                    card.rotationTo = 180 * force;
                    card.scaleTo = 1 + HOVER_GROW * force;
                    card.xTo = push * Math.cos(card.angle);
                    card.yTo = push * Math.sin(card.angle);
                } else {
                    card.rotationTo = 0;
                    card.scaleTo = 1;
                    card.xTo = 0;
                    card.yTo = 0;
                }
            }
        };

        this.addEventListener('pointermove', onMove);
        this.addEventListener('pointerleave', rest);

        /* ---------- when it runs ---------- */

        const sizes = new ResizeObserver(() => { measure(); paint(); });
        sizes.observe(this);
        measure();

        /* Off screen it is not drawing anything anyone can see, and this
           page stacks eleven panels. The observer is the on switch. */
        const seen = new IntersectionObserver(entries => {
            visible = entries[entries.length - 1].isIntersecting;
            if (visible) start();
            else { stop(); rest(); }
        }, { rootMargin: '10% 0px' });
        seen.observe(this);

        const onCalm = () => {
            if (calm.matches) { stop(); rest(); progress = 0; progressTo = 0; paint(); }
            else if (visible) start();
        };
        calm.addEventListener('change', onCalm);

        paint();

        this._stop = () => {
            stop();
            sizes.disconnect();
            seen.disconnect();
            pointer.removeEventListener('change', onPointer);
            calm.removeEventListener('change', onCalm);
            this.removeEventListener('pointermove', onMove);
            this.removeEventListener('pointerleave', rest);
        };
    }

    disconnectedCallback() {
        if (this._stop) this._stop();
    }
}

customElements.define('circular-gallery', CircularGallery);
