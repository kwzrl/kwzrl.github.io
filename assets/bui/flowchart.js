/* ------------------------------------------------------------------------
   16 — FLOWCHART

   Two blocks on a dotted field: the thing that starts the run, and the
   question asked before it continues.

   The condition is written as a sentence with the variable parts drawn as
   controls — *if the plate's [sequence] is [Ridge] and the plate's [pass] is
   [dusk]*. That is the whole idea, and it is a better one than the node
   graph it usually gets drawn as: a builder made of boxes and wires asks you
   to learn a notation, while a builder made of a sentence with holes in it
   asks you to read English and change four words.

   The dots are a background-image rather than elements. A canvas drawn out
   of a few hundred spans is a few hundred spans that exist to be grey.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { flowchart as data, t } from "./data.js";

class Flowchart extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .canvas {
            position: relative;
            width: 100%;
            max-width: var(--bui-measure, 340px);
            padding: 14px;
            border-radius: var(--radius-lg);
            background-color: var(--inset);
            background-image: radial-gradient(var(--line-strong) 1px, transparent 1px);
            background-size: 12px 12px;
            background-position: -1px -1px;
        }

        .label {
            display: inline-flex; align-items: center;
            height: 21px;
            margin-bottom: 6px;
            padding: 0 7px;
            border-radius: 6px;
            background: var(--ground);
            box-shadow: inset 0 0 0 1px var(--line-strong);
            color: var(--ink-3);
            font-size: 11px;
            font-weight: 500;
        }

        .node {
            display: flex; align-items: center; gap: 10px;
            width: 100%;
            padding: 9px 11px 9px 9px;
            border-radius: 12px;
            background: var(--ground);
            box-shadow: var(--card-lift);
            text-align: left;
            transition: box-shadow var(--t-state) var(--ease);
        }
        .node:hover { box-shadow: var(--card-lift), 0 6px 16px -8px #00000033; }
        .node .badge {
            display: flex; align-items: center; justify-content: center;
            width: 32px; height: 32px; flex: none;
            border-radius: 8px;
            background: var(--ink);
            color: var(--ground);
        }
        .node .what { min-width: 0; }
        .node .what b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                        color: var(--ink); font-size: 13px; font-weight: 600; }
        .node .what span { display: block; margin-top: 1px; color: var(--ink-2); font-size: 12px; line-height: 1.35; }

        /* The wire. One element, and it is the only thing in the component
           that says the two blocks are in an order. */
        .wire { width: 1px; height: 16px; margin: 0 auto; background: var(--line-strong); }

        .rule {
            display: flex; flex-direction: column; gap: 8px;
            padding: 11px;
            border-radius: 16px;
            background: var(--ground);
            box-shadow: var(--card-lift);
        }
        .clause { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
        .clause > .word { color: var(--ink-2); font-size: 12px; }

        .subject {
            display: inline-flex; align-items: center; gap: 5px;
            height: 24px;
            padding: 0 8px;
            border-radius: 6px;
            background: var(--inset);
            color: var(--ink-2);
            font-size: 12px;
        }
        .subject svg { color: var(--ink-3); }

        .pick {
            display: inline-flex; align-items: center; gap: 3px;
            max-width: 150px; height: 24px;
            padding: 0 5px 0 8px;
            border-radius: 6px;
            background: var(--field);
            color: var(--ink);
            font-size: 12px;
            font-weight: 500;
            transition: background var(--t-state) var(--ease);
        }
        .pick:hover { background: var(--active); }
        .pick span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .pick svg { flex: none; color: var(--ink-3); }
    `;

    render(root) {
        const pick = (value, options, field) => `
            <button class="pick" type="button" data-options="${options.join("|")}"
                    ${label(t(`Choose ${field.en}`, `${field.de} wählen`))}>
                <span>${value}</span>${icon("chevron", 12)}
            </button>`;

        root.innerHTML = `
            <div class="canvas">
                <span class="label" ${say(data.triggerLabel)}>${data.triggerLabel.en}</span>
                <button class="node" type="button">
                    <span class="badge">${icon("bolt", 17)}</span>
                    <span class="what">
                        <b ${say(data.trigger.title)}>${data.trigger.title.en}</b>
                        <span ${say(data.trigger.note)}>${data.trigger.note.en}</span>
                    </span>
                </button>

                <div class="wire" aria-hidden="true"></div>

                <span class="label" ${say(data.conditionLabel)}>${data.conditionLabel.en}</span>
                <div class="rule">
                    ${data.clauses.map((clause, index) => `
                        <div class="clause">
                            <span class="word" ${say(index ? data.andWord : data.ifWord)}>${index ? data.andWord.en : data.ifWord.en}</span>
                            <span class="subject">${icon("file", 13)}<span ${say(data.subject)}>${data.subject.en}</span></span>
                            ${pick(clause.field.en, data.fields, clause.field)}
                            <span class="word" ${say(data.isWord)}>${data.isWord.en}</span>
                            ${pick(typeof clause.value === "string" ? clause.value : clause.value.en, clause.options, clause.field)}
                        </div>`).join("")}
                </div>
            </div>
        `;

        /* One menu for all of them, built where it is needed: four pickers
           each carrying their own list is four lists in the tree that are
           shut ninety-nine percent of the time. */
        root.addEventListener("click", (event) => {
            const button = event.target.closest(".pick");
            if (!button || !button.dataset.options) return;
            const options = button.dataset.options.split("|").filter(Boolean);
            if (!options.length) return;
            const current = button.querySelector("span").textContent;
            const next = options[(options.indexOf(current) + 1) % options.length];
            button.querySelector("span").textContent = next;
        });
    }
}

customElements.define("bui-flowchart", Flowchart);
