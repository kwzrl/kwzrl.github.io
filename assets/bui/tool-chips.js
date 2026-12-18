/* ------------------------------------------------------------------------
   05 — TOOL CHIPS

   Six things the agent did, folded into the one line that says how many.
   The whole component is the fold: open, it is a short list of small facts;
   shut, it is a sentence you can scroll past. Almost every transcript gets
   this wrong in the same direction — it shows all of it, always, and the
   reading turns into an audit.

   The row of rows opens on grid-template-rows, 0fr to 1fr, so the height it
   opens to is the content's own and there is no measured number here to go
   stale when the language changes and every chip gets longer.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { toolChips as data } from "./data.js";

const paths = {
    read: '<path d="M6 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M13 3.5V9h5"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.1 4.1"/>',
    edit: '<path d="M4 20h4L18.8 9.2a2.7 2.7 0 0 0-3.8-3.8L4 16.2V20Z"/>',
    run: '<path d="M8 5.4v13.2l10-6.6L8 5.4Z"/>',
    message: '<path d="M20.5 12a7.5 7.5 0 0 1-10.9 6.7L4.5 20l1.3-5.1A7.5 7.5 0 1 1 20.5 12Z"/>',
    chevron: '<path d="M9.5 7.5 14 12l-4.5 4.5"/>',
};

const icon = (name, size) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

class ToolChips extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .fold { width: 100%; max-width: var(--bui-measure, 320px); }

        .summary {
            display: flex; align-items: center; gap: 6px;
            margin-left: -6px;
            padding: 4px 6px;
            border-radius: 7px;
            color: var(--ink-2);
            font-size: 12px;
            font-variant-numeric: tabular-nums;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .summary:hover { background: var(--hover); color: var(--ink); }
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
        .list { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; padding-top: 8px; }

        /* fit-content and not a row: a chip is the width of what it says, and
           a column of chips all stretched to the same edge is a table with
           the rules left out. */
        .chip {
            display: inline-flex; align-items: center; gap: 6px;
            width: fit-content; max-width: 100%;
            height: 26px;
            padding: 0 9px 0 7px;
            border-radius: 7px;
            background: var(--inset);
            color: var(--ink-2);
            font-size: 12px;
        }
        .chip svg { color: var(--ink-3); }
        .chip span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        /* A message is the agent talking rather than the agent working, and
           it is drawn as an outline for the same reason a quotation is set in
           a different face. */
        .chip[data-kind="message"] { background: none; box-shadow: inset 0 0 0 1px var(--line-strong); }
    `;

    render(root) {
        const calls = data.chips.filter((chip) => chip.kind !== "message").length;
        const messages = data.chips.length - calls;
        const summary = data.summary(calls, messages);

        root.innerHTML = `
            <div class="fold">
                <button class="summary" type="button" aria-expanded="true" aria-controls="rows">
                    <span class="turn">${icon("chevron", 14)}</span>
                    <span ${say(summary)}>${summary.en}</span>
                </button>
                <div class="rows" id="rows">
                    <div class="rows-inner">
                        <div class="list">
                            ${data.chips.map((chip) => `
                                <span class="chip" data-kind="${chip.kind}">
                                    ${icon(chip.kind, 13)}<span ${say(chip.text)}>${chip.text.en}</span>
                                </span>`).join("")}
                        </div>
                    </div>
                </div>
            </div>
        `;

        const button = root.querySelector(".summary");
        const rows = root.querySelector(".rows");

        button.addEventListener("click", () => {
            const open = button.getAttribute("aria-expanded") === "true";
            button.setAttribute("aria-expanded", String(!open));
            rows.inert = open;
        });
    }
}

customElements.define("bui-tool-chips", ToolChips);
