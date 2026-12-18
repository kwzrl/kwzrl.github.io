/* ------------------------------------------------------------------------
   01 — LOADING STATE

   Four marks and one sentence. The mark is the part everybody builds; the
   two pieces beside it are the part that makes it a loading *state* rather
   than a spinner — a word for what is being waited on, and a clock saying
   how long it has been. A spinner with no verb is a page that has stopped
   talking to you.

   The word is set in a gradient clipped to the glyphs, so the light travels
   through the letters rather than over them. It is the one effect in this
   set that survives the loss of colour completely intact: it was already
   made of two greys.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { loadingState as data } from "./data.js";

/* The mark for each pill. Nine cells on a stagger, three dots, a ring with
   something going round it, and a row of bars with a wave running along. */
const marks = {
    drive: `<span class="drive">${[90, 180, 270, 0, 90, 180, 90, 180, 270]
        .map((delay) => `<i style="animation-delay:${delay}ms"></i>`).join("")}</span>`,
    dots: `<span class="dots">${[0, 160, 320].map((d) => `<i style="animation-delay:${d}ms"></i>`).join("")}</span>`,
    orbit: `<span class="orbit"><i></i></span>`,
    surfer: `<span class="surfer">${[0, 90, 180, 270, 360]
        .map((d) => `<i style="animation-delay:${d}ms"></i>`).join("")}</span>`,
};

class LoadingState extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* Bigger than the original's. Theirs stands in a 272px case beside
           twenty others and is read as one row in a list; this one is the whole
           subject of its panel, and at fifteen pixels tall in four hundred it
           was a speck rather than a study. */
        .state { display: flex; align-items: center; gap: 12px; margin-bottom: 26px; }

        /* ---------- the marks ---------- */
        .drive { display: grid; grid-template-columns: repeat(3, 5px); gap: 2px; }
        .drive i { width: 5px; height: 5px; border-radius: 1.5px; background: var(--ink); opacity: .15;
                   animation: pixel 650ms ease-in-out infinite; }

        .dots { display: flex; gap: 5px; }
        .dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--ink); opacity: .18;
                  animation: pulse 900ms ease-in-out infinite; }

        .orbit { position: relative; width: 19px; height: 19px; border-radius: 50%;
                 box-shadow: inset 0 0 0 1.5px var(--inset); animation: turn 1.1s linear infinite; }
        .orbit i { position: absolute; top: -1.5px; left: 50%; width: 5px; height: 5px; margin-left: -2.5px;
                   border-radius: 50%; background: var(--ink); }

        .surfer { display: flex; align-items: flex-end; gap: 2.5px; height: 18px; }
        .surfer i { width: 3px; height: 5px; border-radius: 1.5px; background: var(--ink); opacity: .3;
                    animation: swell 900ms ease-in-out infinite; }

        @keyframes pixel { 0%, 100% { opacity: .15; } 45% { opacity: 1; } }
        @keyframes pulse { 0%, 100% { opacity: .18; transform: translateY(0); } 45% { opacity: 1; transform: translateY(-2px); } }
        @keyframes turn { to { transform: rotate(360deg); } }
        @keyframes swell { 0%, 100% { height: 5px; opacity: .3; } 45% { height: 17px; opacity: 1; } }

        /* ---------- the word ----------
           Clipped to the glyphs, which is why the text itself is transparent:
           what you are reading is the gradient, seen through the letters. */
        .label { font-size: 15px; font-weight: 500; }

        .time { color: var(--ink-3); font-size: 13px; font-variant-numeric: tabular-nums; }

        /* Without the animations there is no loader left, so the marks stop
           being marks and become one steady dot: still a status, and an
           honest one. */
        @media (prefers-reduced-motion: reduce) {
            .drive i, .dots i, .surfer i { opacity: .55; }
        }
    `;

    render(root) {
        root.innerHTML = `
            <div class="state" role="status">
                <span class="shape" aria-hidden="true"></span>
                <span class="label shimmer"></span>
                <span class="time">0.0s</span>
            </div>
            <div class="pills" role="group" aria-label="Loader shape">
                ${data.variants.map((variant, index) => `
                    <button type="button" data-key="${variant.key}" aria-pressed="${index === 0}">${variant.pill}</button>
                `).join("")}
            </div>
        `;

        this.root = root;
        this.show(data.variants[0]);

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            this.show(data.variants.find((variant) => variant.key === button.dataset.key));
        });
    }

    /* Both readings go onto the node and the current one is painted, so the
       language switch finds it the same way it finds everything else — the
       word changes with the pill, and neither one has to know about the
       other. */
    show(variant) {
        const label = this.root.querySelector(".label");
        this.root.querySelector(".shape").innerHTML = marks[variant.key];
        label.dataset.en = variant.label.en;
        label.dataset.de = variant.label.de;
        label.textContent = this.dataset.lang === "de" ? variant.label.de : variant.label.en;
        this.start();
    }

    /* It loops rather than counting up forever. A clock that has been left
       open in a tab and says 4,180.6s is not a loading state, it is a bug
       report. */
    start() {
        clearInterval(this.tick);
        const time = this.root.querySelector(".time");
        let elapsed = 0;
        this.tick = setInterval(() => {
            elapsed = elapsed >= 11.9 ? 0 : elapsed + 0.1;
            time.textContent = `${elapsed.toFixed(1)}s`;
        }, 100);
    }

    disconnectedCallback() {
        clearInterval(this.tick);
    }
}

customElements.define("bui-loading-state", LoadingState);
