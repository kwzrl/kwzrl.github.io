/* ------------------------------------------------------------------------
   24 — NOTIFICATION REVEAL

   A notice that arrives as a mark and then admits what it is.

   The whole component is one object in three states, and the reason it is
   worth building rather than fading a toast in is what the two-step buys.
   The mark comes up from below, small and round and already the colour of
   the thing it is about, and for six hundred milliseconds that is all it is:
   something has happened, and it is this kind of something. Then it opens
   into the sentence. A reader who was looking elsewhere gets the category
   before the words, and a reader who was looking at it gets a shape that
   grew rather than a rectangle that appeared.

   It is one element throughout — the circle does not hand over to a pill,
   it becomes one. That is the part a cross-fade cannot fake, and the reason
   the ground and the edge are painted only in the open state: a circle with
   a hairline around it reads as a button, and this is not one.

   It dismisses itself. A notice that waits to be acknowledged is a dialog,
   and a dialog about dailies is a bad trade — so the clock runs, and the
   close is there for the reader who is faster than it.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { icon } from "./icons.js";
import { notificationReveal as data } from "./data.js";

const HOLD = 620;     /* the mark alone, before it opens */
const LIFE = 3600;    /* the whole notice, before it goes */

class NotificationReveal extends Bui {
    static css = `
        :host { display: grid; height: 100%; }

        .frame { position: relative; justify-self: center; align-self: center; width: 100%; height: 100%; display: grid; place-items: center; }

        .trigger {
            height: 30px;
            padding: 0 13px;
            border-radius: 999px;
            background: var(--ground);
            box-shadow: var(--btn-lift);
            color: var(--ink-2);
            font-size: 12px;
            font-weight: 500;
            transition: color var(--t-state) var(--ease), box-shadow var(--t-state) var(--ease);
        }
        .trigger:hover { color: var(--ink); box-shadow: var(--card-lift); }

        /* Pinned to the foot of the panel, the way a real one is pinned to
           the foot of a window. The room it needs is reserved by the frame
           around it and not by the host: the page these stand in zeroes the
           padding on every element it can reach, and it can reach the host. */
        .toast {
            position: absolute;
            left: 50%;
            bottom: 6px;
            display: flex;
            align-items: center;
            width: 40px;
            height: 40px;
            overflow: hidden;
            border-radius: 999px;
            opacity: 0;
            transform: translateX(-50%) translateY(34px) scale(.64);
            pointer-events: none;
            transition: opacity .36s var(--ease), transform .36s var(--ease),
                        width .42s cubic-bezier(.22, 1.08, .36, 1),
                        background .2s var(--ease), box-shadow .2s var(--ease);
        }

        .toast[data-phase="icon"], .toast[data-phase="open"] {
            opacity: 1;
            transform: translateX(-50%);
            pointer-events: auto;
        }

        /* The padding is on the open state only. A four-pixel ring of ground
           around a forty-pixel circle is a forty-eight-pixel circle, and the
           mark would grow by eight the instant the notice opened. */
        .toast[data-phase="open"] {
            width: 236px;
            padding: 4px;
            background: var(--ground);
            box-shadow: var(--card-lift), var(--lift);
        }

        .mark {
            display: grid;
            place-items: center;
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 999px;
            background: var(--warm-tint);
            color: var(--warm);
            transition: width .42s cubic-bezier(.22, 1.08, .36, 1), height .42s cubic-bezier(.22, 1.08, .36, 1);
        }
        .toast[data-phase="open"] .mark { width: 32px; height: 32px; }

        .body {
            display: flex;
            align-items: center;
            flex: 1;
            min-width: 0;
            padding-left: 9px;
            opacity: 0;
            transform: translateX(-8px);
            transition: opacity .16s ease-out, transform .16s ease-out;
        }
        .toast[data-phase="open"] .body { opacity: 1; transform: none; transition-delay: .1s; }

        .title {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 13px;
            font-weight: 500;
        }

        .x {
            display: grid;
            place-items: center;
            flex: none;
            width: 28px;
            height: 28px;
            border-radius: 999px;
            color: var(--ink-3);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .x:hover { background: var(--hover); color: var(--ink); }

        @media (prefers-reduced-motion: reduce) {
            .toast { transform: translateX(-50%); }
        }
    `;

    render(root) {
        root.innerHTML = `
            <div class="frame">
                <button class="trigger" type="button"></button>
                <div class="toast" data-phase="hidden" role="status" aria-live="polite">
                    <span class="mark">${icon("bell", 17)}</span>
                    <div class="body">
                        <span class="title"></span>
                        <button class="x" type="button">${icon("close", 14)}</button>
                    </div>
                </div>
            </div>
        `;

        this.toast = root.querySelector(".toast");
        this.trigger = root.querySelector(".trigger");
        /* Not this.title: HTMLElement already has one, it is a string, and
           an element assigned to it arrives back as "[object HTMLSpanElement]"
           the next time anybody reads it. */
        this.headline = root.querySelector(".title");
        this.x = root.querySelector(".x");
        this.timers = [];

        this.trigger.addEventListener("click", () => this.play());
        this.x.addEventListener("click", () => this.stop());

        this.onKey = (event) => {
            if (event.key === "Escape" && this.toast.dataset.phase !== "hidden") this.stop();
        };
        document.addEventListener("keydown", this.onKey);

        this.words();
    }

    play() {
        this.stop();
        /* Back to hidden, then forward on the next frame. Setting the
           opening state on an element that is already open is a no-op as
           far as the browser is concerned, and the second press of the
           button would do nothing at all. */
        requestAnimationFrame(() => {
            this.toast.dataset.phase = "icon";
            this.timers.push(setTimeout(() => (this.toast.dataset.phase = "open"), HOLD));
            this.timers.push(setTimeout(() => this.stop(), LIFE));
        });
    }

    stop() {
        this.timers.forEach(clearTimeout);
        this.timers = [];
        this.toast.dataset.phase = "hidden";
    }

    words() {
        const de = this.dataset.lang === "de";
        this.trigger.textContent = de ? data.trigger.de : data.trigger.en;
        this.headline.textContent = de ? data.title.de : data.title.en;
        this.x.setAttribute("aria-label", de ? data.dismiss.de : data.dismiss.en);
    }

    setLang(lang) {
        super.setLang(lang);
        if (this.toast) this.words();
    }

    disconnectedCallback() {
        this.timers?.forEach(clearTimeout);
        document.removeEventListener("keydown", this.onKey);
    }
}

customElements.define("bui-notification-reveal", NotificationReveal);
