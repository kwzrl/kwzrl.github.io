/* ------------------------------------------------------------------------
   25 — TABS

   Three panels and one capsule that travels between them.

   The travelling highlight is the same argument the set makes in half a
   dozen other places: one object with a position says the three tabs are one
   control, three backgrounds switching on and off say they are three
   buttons that happen to be adjacent. What is different here is that the
   capsule is the only thing that moves immediately. The panel under it waits
   — out, then in, rather than the two crossing — because two blocks of
   different shape dissolving through each other is a smear, and a smear is
   the one thing a tab switch must not look like.

   The lean is the detail worth stealing. Press a tab you are not on and the
   capsule shifts eight pixels towards it before you have let go: the control
   has understood the press and is already leaving. Let go somewhere else and
   it settles back, which is the same promise a button makes when you slide
   off it before releasing.

   The capsule is placed in pixels read off the buttons rather than by a
   nth-child rule per tab, because the labels are two languages long and the
   German ones are not the width of the English ones.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { tabSwitch as data } from "./data.js";

const OUT = 150;    /* the old panel's exit, before the new one starts */
const LEAN = 8;     /* how far the capsule goes towards a press */

class TabSwitch extends Bui {
    static css = `
        :host { display: grid; height: 100%; }

        .frame { justify-self: center; align-self: center; width: 100%; }

        .track {
            position: relative;
            display: inline-flex;
            gap: 2px;
            padding: 3px;
            border-radius: 999px;
            background: var(--field);
        }

        .capsule {
            position: absolute;
            top: 3px;
            left: 0;
            height: calc(100% - 6px);
            border-radius: 999px;
            background: var(--ground);
            box-shadow: var(--btn-lift);
            transform: translateX(var(--at, 0px));
            transition: transform .34s cubic-bezier(.32, .72, .28, 1), width .34s cubic-bezier(.32, .72, .28, 1);
        }
        .capsule[data-cold] { transition: none; }

        .tab {
            position: relative;
            z-index: 1;
            padding: 6px 13px;
            border-radius: 999px;
            color: var(--ink-3);
            font-size: 13px;
            font-weight: 500;
            white-space: nowrap;
            transition: color var(--t-state) var(--ease);
        }
        .tab:hover { color: var(--ink-2); }
        /* The capsule under it stays the ground — it is a raised physical
           chip and colouring it would break that — so the label carries the
           accent instead. Same call as the segmented control in
           fine-tune-card, which is the other place in the set with this
           idiom. */
        .tab[aria-selected="true"] { color: var(--accent); }

        /* All three stacked in one cell, and the one that is not being read
           is hidden rather than removed. Two reasons, and the second is the
           real one: it keeps the box the height of the tallest panel without
           anybody having to write that number down. Three panels of different
           height under a centred frame would walk the tabs up and down every
           time one was pressed, and a control that moves away from the
           pointer is worse than a little room under a short list.

           visibility rather than display, because a display:none panel
           contributes nothing to the grid and the floor goes away with it.
           Both take the panel out of the tab order and off the screen
           reader, which is the part that actually matters. */
        .views { display: grid; margin-top: 14px; }

        .view {
            grid-area: 1 / 1;
            transition: opacity .25s var(--ease), transform .25s var(--ease), filter .25s var(--ease);
        }
        .view[data-state="out"] { opacity: 0; transform: translateY(-12px); filter: blur(4px); }
        .view[data-state="off"] {
            opacity: 0;
            visibility: hidden;
            transform: translateY(12px);
            filter: blur(4px);
            transition: none;
        }

        /* ---------- what the three panels hold ----------
           Three shapes, not three greys. A list, a contact sheet and a pair
           of columns differ enough that the swap is legible as a swap. */
        img {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: inherit;
        }

        .rows { display: flex; flex-direction: column; gap: 8px; }

        .row {
            display: flex;
            align-items: center;
            gap: 11px;
            padding: 8px 11px 8px 8px;
            border-radius: var(--radius);
            background: var(--ground);
            box-shadow: var(--card-lift);
        }
        .row .thumb {
            flex: none;
            width: 48px;
            height: 32px;
            overflow: hidden;
            border-radius: 5px;
            background: var(--inset);
        }
        .row .grow { flex: 1; min-width: 0; }
        .row .title { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; }
        .row .code { color: var(--ink-3); font-size: 11px; }
        .row .when { flex: none; color: var(--ink-3); font-size: 11px; }

        .sheet { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }

        .tile {
            position: relative;
            aspect-ratio: 1;
            overflow: hidden;
            border-radius: var(--radius);
            background: var(--inset);
            box-shadow: inset 0 0 0 1px var(--line);
        }

        /* The code sits on the frame, so it needs a ground of its own — a
           grey label over a photograph is a label you cannot read on half
           the photographs. */
        .tile span, .plate span {
            position: absolute;
            left: 5px;
            bottom: 5px;
            padding: 1px 5px;
            border-radius: 4px;
            background: #00000073;
            color: #fff;
            font-size: 10px;
            font-weight: 500;
        }

        .pairs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }

        .pair { display: flex; flex-direction: column; gap: 7px; }
        .pair .line { display: flex; align-items: baseline; gap: 8px; }
        .pair .plate {
            position: relative;
            aspect-ratio: 16 / 9;
            overflow: hidden;
            border-radius: var(--radius);
            background: var(--inset);
            box-shadow: inset 0 0 0 1px var(--line);
        }
        .pair .name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 500; }
        .pair .cost { flex: none; color: var(--ink-3); font-size: 11px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="frame">
                <div class="track" role="tablist">
                    <span class="capsule" data-cold aria-hidden="true"></span>
                    ${data.tabs.map((tab, index) => `
                        <button class="tab" type="button" role="tab"
                                aria-selected="${index === 0}" data-at="${index}"></button>`).join("")}
                </div>
                <div class="views">
                    <div class="view" data-key="dailies"></div>
                    <div class="view" data-key="frames" data-state="off"></div>
                    <div class="view" data-key="renders" data-state="off"></div>
                </div>
            </div>
        `;

        this.track = root.querySelector(".track");
        this.capsule = root.querySelector(".capsule");
        this.tabs = [...root.querySelectorAll(".tab")];
        this.views = [...root.querySelectorAll(".view")];
        this.shown = 0;
        this.wanted = 0;
        this.lean = 0;

        this.tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => this.pick(index));

            /* The lean only says something when the press is going somewhere.
               A capsule shoving itself eight pixels sideways on the tab it is
               already sitting on is a twitch. */
            tab.addEventListener("pointerdown", () => {
                if (index === this.wanted) return;
                this.lean = index > this.wanted ? LEAN : -LEAN;
                this.place();
            });
        });

        const settle = () => {
            if (!this.lean) return;
            this.lean = 0;
            this.place();
        };
        this.track.addEventListener("pointerup", settle);
        this.track.addEventListener("pointerleave", settle);
        this.track.addEventListener("pointercancel", settle);

        this.words();

        /* Placed cold on the way in — a capsule that slides in from the left
           edge on first paint is announcing the wrong thing. It is told where
           to be, and only then allowed to move. */
        const start = () => {
            this.place();
            requestAnimationFrame(() => this.capsule.removeAttribute("data-cold"));
        };

        if (document.fonts?.ready) document.fonts.ready.then(start);
        else requestAnimationFrame(start);

        /* The panel is two columns wide or one, and the tabs are a different
           width in each. */
        this.watch = new ResizeObserver(() => this.place());
        this.watch.observe(this.track);
    }

    place() {
        const tab = this.tabs[this.wanted];
        if (!tab) return;
        this.capsule.style.width = `${tab.offsetWidth}px`;
        this.capsule.style.setProperty("--at", `${tab.offsetLeft + this.lean}px`);
    }

    pick(index) {
        if (index === this.wanted) return;
        this.wanted = index;
        this.lean = 0;
        this.tabs.forEach((tab, at) => tab.setAttribute("aria-selected", String(at === index)));
        this.place();

        /* The capsule has already gone. The panel leaves, and the next one
           arrives once the old one is off — one after the other rather than
           through each other. */
        const out = this.views[this.shown];
        out.dataset.state = "out";

        clearTimeout(this.swap);
        this.swap = setTimeout(() => {
            if (this.wanted === this.shown) {
                /* Back where it started before the exit finished. */
                delete out.dataset.state;
                return;
            }
            out.dataset.state = "off";

            this.shown = this.wanted;
            const into = this.views[this.shown];
            /* Two frames: one for the browser to lay the panel out where it
               is starting from, one for the transition to have something to
               travel from. One frame and it arrives with no animation at all. */
            requestAnimationFrame(() => requestAnimationFrame(() => delete into.dataset.state));
        }, OUT);
    }

    words() {
        const de = this.dataset.lang === "de";
        const read = (pair) => (de ? pair.de : pair.en);

        /* Resolved against this module rather than against the page, so the
           set keeps working wherever it is dropped. */
        const frame = (at) => {
            const shot = data.shots[at];
            return `<img src="${new URL(`../avo-folder/${shot.file}`, import.meta.url).href}" alt="" loading="lazy" decoding="async">`;
        };

        this.tabs.forEach((tab, index) => (tab.textContent = read(data.tabs[index].label)));

        this.views[0].innerHTML = `
            <div class="rows">
                ${data.dailies.map((item) => `
                    <div class="row">
                        <span class="thumb">${frame(item.at)}</span>
                        <span class="grow">
                            <span class="title">${read(item.title)}</span>
                            <span class="code">${data.shots[item.at].code}</span>
                        </span>
                        <span class="when">${read(item.when)}</span>
                    </div>`).join("")}
            </div>`;

        this.views[1].innerHTML = `
            <div class="sheet">
                ${data.shots.map((shot, at) => `
                    <div class="tile">${frame(at)}<span>${shot.code}</span></div>`).join("")}
            </div>`;

        this.views[2].innerHTML = `
            <div class="pairs">
                ${data.renders.map((item) => `
                    <div class="pair">
                        <div class="plate">${frame(item.at)}<span>${data.shots[item.at].code}</span></div>
                        <div class="line">
                            <span class="name">${read(item.name)}</span>
                            <span class="cost">${item.cost}</span>
                        </div>
                    </div>`).join("")}
            </div>`;
    }

    setLang(lang) {
        super.setLang(lang);
        if (!this.tabs) return;
        this.words();
        this.place();
    }

    disconnectedCallback() {
        clearTimeout(this.swap);
        this.watch?.disconnect();
    }
}

customElements.define("bui-tab-switch", TabSwitch);
