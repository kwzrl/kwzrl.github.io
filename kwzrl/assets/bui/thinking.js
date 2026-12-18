/* ------------------------------------------------------------------------
   02 — THINKING

   The trace, folded. Four readings of the same run — the steps it took, the
   reasoning behind them, what it searched for, what it wrote — and the pills
   choose which of the four you are looking at rather than showing all four
   at once, which is what every transcript does and why nobody reads them.

   Shut, it is one shimmering word. That is the honest default: while it is
   still thinking there is nothing to read yet, and a panel that unfolds
   itself before you have asked is a panel arguing with you.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { icon } from "./icons.js";
import { thinking as data } from "./data.js";

class Thinking extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .fold { width: 100%; max-width: var(--bui-measure, 330px); margin-bottom: 26px; }

        .summary {
            display: flex; align-items: center; gap: 6px;
            margin-left: -6px;
            padding: 4px 6px;
            border-radius: 7px;
            transition: background var(--t-state) var(--ease);
        }
        .summary:hover { background: var(--hover); }
        .summary .word { font-size: 15px; font-weight: 500; }
        .summary .turn { display: flex; color: var(--ink-3); transition: transform var(--t-reveal) var(--ease); }
        .summary[aria-expanded="true"] .turn { transform: rotate(90deg); }

        .rows {
            display: grid;
            grid-template-rows: 0fr;
            opacity: 0;
            transition: grid-template-rows var(--t-reveal) var(--ease), opacity var(--t-reveal) var(--ease);
        }
        .summary[aria-expanded="true"] + .rows { grid-template-rows: 1fr; opacity: 1; }
        .rows-inner { min-height: 0; overflow: hidden; }

        /* One rail for the whole fold. The chevron is 14px and starts at 0,
           so its centre is the column the markers take and the rail reads as
           the chevron continued downwards; the rows start at 20px, which is
           where the heading's own text starts. Three columns before this —
           chevron at 7, rail at 3.5, heading at 20, rows at 16 — in a
           component whose entire subject is a left rail. */
        .trace {
            padding: 10px 0 2px 20px;

            /* Room for the tallest of the four readings, so pressing a pill
               swaps the trace instead of moving the heading 20px up the
               panel. Under the set's measure a long row wraps past this and
               that one tab grows, which is the right way round. */
            min-height: 96px;
        }

        .step { position: relative; display: flex; align-items: baseline; gap: 8px; padding: 3px 0; }

        /* The marker hangs off the left of its row, so the offset is
           negative — but it stops at 4px rather than crossing zero. The
           reveal above this is a 0fr/1fr grid and the thing that makes that
           animate is overflow: hidden on the inner box; anything left of
           the trace's own edge is not offset, it is cut in half. */
        .step::before {
            content: "";
            position: absolute;
            left: -16px; top: 8.5px;
            width: 7px; height: 7px;
            border-radius: 50%;
            background: var(--ground);
            box-shadow: 0 0 0 1.5px var(--line-strong);
        }

        /* The rail is drawn per step, from this marker to the next, rather
           than as the set's single .spine rule down the whole trace. A
           row here wraps — the reasoning tab is two lines a row — and one
           rule can only be told where the trace ends, which is a good deal
           further down than where the last marker is. */
        .step::after {
            content: "";
            position: absolute;
            left: -13px; top: 15.5px; bottom: -8.5px;
            width: 1px;
            background: var(--line);
        }
        .step:last-child::after { display: none; }

        /* The one that has happened most recently is filled. Reading down a
           trace, the eye wants to know where it stopped. */
        .step:last-child::before { background: var(--accent); box-shadow: none; }

        .step p { flex: 1; min-width: 0; color: var(--ink-2); font-size: 12px; line-height: 1.5; }
        .step .note { flex: none; color: var(--ink-3); font-size: 11px; font-variant-numeric: tabular-nums; }
        .step[data-mono] p { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="fold">
                <button class="summary" type="button" aria-expanded="false" aria-controls="trace" role="status">
                    <span class="turn">${icon("chevronRight", 14)}</span>
                    <span class="word shimmer" ${say(data.label)}>${data.label.en}</span>
                </button>
                <div class="rows" id="trace">
                    <div class="rows-inner"><div class="trace">
                        <div class="steps"></div>
                    </div></div>
                </div>
            </div>

            <div class="pills" role="group" aria-label="Trace">
                ${data.tabs.map((tab, index) => `
                    <button type="button" data-key="${tab.key}" aria-pressed="${index === 0}"
                            ${say(tab.pill)}>${tab.pill.en}</button>`).join("")}
            </div>
        `;

        this.root = root;
        this.show(data.tabs[0]);

        const summary = root.querySelector(".summary");
        const rows = root.querySelector(".rows");
        rows.inert = true;

        summary.addEventListener("click", () => {
            const open = summary.getAttribute("aria-expanded") === "true";
            summary.setAttribute("aria-expanded", String(!open));
            rows.inert = open;
        });

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            this.show(data.tabs.find((tab) => tab.key === button.dataset.key));

            /* Changing the reading is a reason to show it. */
            summary.setAttribute("aria-expanded", "true");
            rows.inert = false;
        });
    }

    show(tab) {
        this.root.querySelector(".steps").innerHTML = tab.rows.map((row) => `
            <div class="step"${row.mono ? " data-mono" : ""}>
                <p ${say(row.text)}>${row.text.en}</p>
                ${row.note ? `<span class="note">${row.note}</span>` : ""}
            </div>`).join("");

        /* The rows were just replaced, so the language has to be put back on
           them: setLang paints what is in the tree, and this is a new tree. */
        this.setLang(this.dataset.lang === "de" ? "de" : "en");
    }
}

customElements.define("bui-thinking", Thinking);
