/* ------------------------------------------------------------------------
   17 — INSIGHT CARDS

   Three readings, one at a time, each with the figures it is standing on.

   On the chart, the rules that matter here are the ones that survive having
   no colour. Identity is never carried by the line: every series is named on
   its own row, directly above the line it belongs to, so there is no legend
   to match against and nothing to match it with. One measure per plot — a
   sparkline with two scales in it is the dual-axis mistake at small size.
   The line is 2px and does not thin out at the ends; the grid is a single
   baseline; the figures are text, in text ink, never in the mark's.

   And it scrubs, because a plot on a page that answers the cursor everywhere
   else and not here reads as an image of a chart. The figure beside the name
   is the readout: point at the line and it becomes the value under the
   pointer, let go and it goes back to the summary.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { insightCards as data, t } from "./data.js";

const WIDTH = 300;
const HEIGHT = 34;

/* preserveAspectRatio="none" lets the plot fill whatever width the panel
   turns out to be; non-scaling-stroke is what keeps the line 2px through
   that stretch instead of 2px times however far it was pulled. */
const plot = (points) => {
    const low = Math.min(...points);
    const high = Math.max(...points);
    const span = high - low || 1;
    const x = (index) => (index / (points.length - 1)) * WIDTH;
    const y = (value) => HEIGHT - 3 - ((value - low) / span) * (HEIGHT - 8);
    const line = points.map((value, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(value).toFixed(1)}`).join(" ");

    return `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="none" aria-hidden="true">
        <path class="fill" d="${line} L${WIDTH} ${HEIGHT} L0 ${HEIGHT} Z"/>
        <path class="line" d="${line}" vector-effect="non-scaling-stroke"/>
    </svg>`;
};

class InsightCards extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .wrap { width: 100%; max-width: var(--bui-measure, 340px); }

        .head { display: flex; align-items: center; gap: 7px; padding: 0 2px 8px; }
        .head .name { color: var(--ink); font-size: 13px; font-weight: 600; }
        .head .of { color: var(--ink-3); font-size: 13px; font-variant-numeric: tabular-nums; }
        .head .pager { display: flex; gap: 1px; margin-left: auto; }

        .lead { padding: 0 2px 10px; color: var(--ink-2); font-size: 12px; line-height: 1.6; }
        .lead .scope { color: var(--ink); font-weight: 500; }

        .card { padding: 11px 12px 12px; }

        .series + .series { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }

        /* The name sits directly over its own line. This is the legend, and
           putting it here rather than in a box at the foot is what lets the
           chart have no colour at all. */
        .row { display: flex; align-items: baseline; gap: 8px; }
        .row .who { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                    color: var(--ink); font-size: 12px; font-weight: 500; }
        .row .change { color: var(--ink-3); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; }
        .row .figure { color: var(--ink); font-size: 15px; font-weight: 600; letter-spacing: -.01em;
                       font-variant-numeric: tabular-nums; }

        .plot { position: relative; height: ${HEIGHT}px; margin-top: 7px; touch-action: none; }
        .plot svg { display: block; width: 100%; height: 100%; }
        /* One hue per plot and one measure per plot: the line takes the
           tone the series was given, and the name above it still carries the
           identity, so nothing here depends on telling two colours apart. */
        .plot .line { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
        .plot .fill { fill: var(--ink); opacity: .08; stroke: none; }
        .series[data-tone="bad"]  .plot .line { stroke: var(--bad); }
        .series[data-tone="bad"]  .plot .fill { fill: var(--bad); opacity: .1; }
        .series[data-tone="good"] .plot .line { stroke: var(--good); }
        .series[data-tone="good"] .plot .fill { fill: var(--good); opacity: .1; }
        .series[data-tone="bad"]  .row .change,
        .series[data-tone="bad"]  .head-mark, .series[data-tone="bad"] .scrub { color: var(--bad); }
        .series[data-tone="good"] .row .change,
        .series[data-tone="good"] .head-mark, .series[data-tone="good"] .scrub { color: var(--good); }

        /* The baseline, and the only rule on the plot. */
        .plot::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 1px; background: var(--line); }

        .head-mark, .scrub {
            position: absolute;
            width: 8px; height: 8px;
            margin: -4px 0 0 -4px;
            border-radius: 50%;
            color: var(--ink);
            background: currentColor;
            box-shadow: 0 0 0 2px var(--ground);
            pointer-events: none;
        }
        .scrub { opacity: 0; transition: opacity var(--t-state) linear; }
        .plot[data-scrubbing] .scrub { opacity: 1; }
        .plot[data-scrubbing] .head-mark { opacity: 0; }

        .crosshair {
            position: absolute; top: 0; bottom: 0; width: 1px;
            background: var(--line-strong);
            opacity: 0;
            pointer-events: none;
        }
        .plot[data-scrubbing] .crosshair { opacity: 1; }

        .deck { animation: fade-up .3s var(--ease) both; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="wrap">
                <div class="head">
                    <span class="name" ${say(data.heading)}>${data.heading.en}</span>
                    <span class="of">${data.cards.length}</span>
                    <span class="pager">
                        <button class="icon-btn" type="button" data-step="-1"
                                ${label(t("Previous insight", "Vorherige Erkenntnis"))}>${icon("left", 14)}</button>
                        <button class="icon-btn" type="button" data-step="1"
                                ${label(t("Next insight", "Nächste Erkenntnis"))}>${icon("right", 14)}</button>
                    </span>
                </div>
                <div class="deck"></div>
            </div>
        `;

        this.root = root;
        this.at = 0;
        this.show();

        root.querySelector(".pager").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            this.at = (this.at + Number(button.dataset.step) + data.cards.length) % data.cards.length;
            this.show();
        });
    }

    show() {
        const card = data.cards[this.at];
        const deck = this.root.querySelector(".deck");

        deck.innerHTML = `
            <p class="lead">
                <span ${say(card.lead)}>${card.lead.en}</span>
                <span class="scope">${card.scope}</span>
                <span ${say(card.tail)}>${card.tail.en}</span>
            </p>
            <div class="card">
                ${card.series.map((series) => `
                    <div class="series" data-tone="${series.tone ?? "flat"}">
                        <div class="row">
                            <span class="who" ${say(series.name)}>${series.name.en}</span>
                            <span class="change">${series.change}</span>
                            <span class="figure" data-figure="${series.figure}">${series.figure}</span>
                        </div>
                        <div class="plot" data-points="${series.points.join(",")}">
                            ${plot(series.points)}
                            <span class="crosshair"></span>
                            <span class="scrub"></span>
                            <span class="head-mark"></span>
                        </div>
                    </div>`).join("")}
            </div>
        `;

        /* Re-triggered by hand: the same element with new content keeps the
           animation it already ran, so the paging would be silent. */
        deck.style.animation = "none";
        void deck.offsetWidth;
        deck.style.animation = "";

        deck.querySelectorAll(".plot").forEach((node) => this.wire(node));
        this.setLang(this.dataset.lang === "de" ? "de" : "en");
    }

    wire(node) {
        const points = node.dataset.points.split(",").map(Number);
        const low = Math.min(...points);
        const high = Math.max(...points);
        const span = high - low || 1;
        const at = (index) => ({
            left: (index / (points.length - 1)) * 100,
            top: HEIGHT - 3 - ((points[index] - low) / span) * (HEIGHT - 8),
        });

        const place = (element, index) => {
            const spot = at(index);
            element.style.left = `${spot.left}%`;
            element.style.top = `${spot.top}px`;
        };

        const head = node.querySelector(".head-mark");
        const scrub = node.querySelector(".scrub");
        const crosshair = node.querySelector(".crosshair");
        const figure = node.previousElementSibling.querySelector(".figure");

        place(head, points.length - 1);

        node.addEventListener("pointermove", (event) => {
            const box = node.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
            const index = Math.round(ratio * (points.length - 1));
            place(scrub, index);
            crosshair.style.left = `${at(index).left}%`;
            node.dataset.scrubbing = "";
            figure.textContent = `${points[index]}m`;
        });

        node.addEventListener("pointerleave", () => {
            delete node.dataset.scrubbing;
            figure.textContent = figure.dataset.figure;
        });
    }
}

customElements.define("bui-insight-cards", InsightCards);
