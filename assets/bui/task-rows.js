/* ------------------------------------------------------------------------
   06 — TASK ROWS

   What is finished, what is running, what has not started.

   Their three states are green, blue and grey. Here they are a filled disc,
   a half-filled one and an open ring — and the substitution is an upgrade
   rather than a compromise: full, half and empty is the literal shape of
   "done, part done, not started", where the colours were a convention you
   had to have been taught. Nothing about it needs a key, and it survives
   being printed, or read by the eight percent of men who would have seen the
   green and the red as the same thing.

   The status word stays anyway. Shape and word together is the rule.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { icon } from "./icons.js";
import { taskRows as data } from "./data.js";

class TaskRows extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* 340 was the originals' measure, and at 340 the title of every second
           row ends in an ellipsis once the note, the status and the chevron have
           taken their share. The panel has the room; the card was just not
           asking for it. */
        .stack { display: flex; flex-direction: column; gap: 6px; width: 100%; max-width: var(--bui-measure, 400px); margin-bottom: 26px; }
        .stack[data-view="list"] { gap: 0; }

        .task {
            overflow: hidden;
            border-radius: 10px;
            background: var(--ground);
            box-shadow: var(--card-lift);
            transition: border-radius var(--t-move) var(--ease), box-shadow var(--t-move) var(--ease);
        }
        /* The list reading: one block with rules between, instead of a stack
           of separate capsules. Same rows, different claim about whether
           they are three things or one thing. */
        .stack[data-view="list"] .task { border-radius: 0; box-shadow: none; }
        .stack[data-view="list"] .task + .task { border-top: 1px solid var(--line); }
        .stack[data-view="list"] { border-radius: 10px; background: var(--ground); box-shadow: var(--card-lift); }

        .head {
            display: flex; align-items: center; gap: 10px;
            width: 100%; height: 42px;
            padding: 0 10px;
            text-align: left;
            transition: background var(--t-state) var(--ease);
        }
        .head:hover { background: var(--hover); }
        .head .title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                       color: var(--ink); font-size: 12px; font-weight: 500; }
        .head .note { flex: none; color: var(--ink-2); font-size: 12px; font-variant-numeric: tabular-nums; }
        .head .turn { flex: none; display: flex; color: var(--ink-3); transition: transform var(--t-reveal) var(--ease); }
        .head[aria-expanded="true"] .turn { transform: rotate(90deg); }

        /* Same trade at the same width: the count beside the title is a
           detail, the title is the row. */
        @media (max-width: 620px) {
            .head .note { display: none; }
        }

        .pill { flex: none; }

        .rows { display: grid; grid-template-rows: 0fr; opacity: 0;
                transition: grid-template-rows var(--t-reveal) var(--ease), opacity var(--t-reveal) var(--ease); }
        .rows[data-open] { grid-template-rows: 1fr; opacity: 1; }
        .rows-inner { min-height: 0; overflow: hidden; }

        .steps { position: relative; margin: 0 10px 10px; padding-left: 20px; }
        .spine { left: 9px; }
        .step { display: flex; align-items: baseline; gap: 8px; padding: 2px 0; }
        .step::before {
            content: "";
            position: absolute; left: 6px;
            width: 7px; height: 7px;
            margin-top: 5px;
            border-radius: 50%;
            background: var(--ground);
            box-shadow: 0 0 0 1.5px var(--line-strong);
        }
        .step p { flex: 1; min-width: 0; color: var(--ink-2); font-size: 12px; }
        .step .count { flex: none; color: var(--ink-3);
                       font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="stack" data-view="capsules">
                ${data.tasks.map((task, index) => `
                    <div class="task">
                        <button class="head" type="button" aria-expanded="${index === 1}">
                            <span class="dot" data-state="${task.state}" aria-hidden="true"></span>
                            <span class="title" ${say(task.title)}>${task.title.en}</span>
                            <span class="note" ${say(task.note)}>${task.note.en}</span>
                            <span class="pill" data-state="${task.state}" ${say(task.status)}>${task.status.en}</span>
                            <span class="turn">${icon("chevronRight", 14)}</span>
                        </button>
                        <div class="rows"${index === 1 ? " data-open" : ""}>
                            <div class="rows-inner">
                                <div class="steps">
                                    <span class="spine" aria-hidden="true"></span>
                                    ${task.steps.map((step) => `
                                        <div class="step">
                                            <p ${say(step.text)}>${step.text.en}</p>
                                            <span class="count">${step.note}</span>
                                        </div>`).join("")}
                                </div>
                            </div>
                        </div>
                    </div>`).join("")}
            </div>

            <div class="pills" role="group" aria-label="View">
                ${data.views.map((view, index) => `
                    <button type="button" data-key="${view.key}" aria-pressed="${index === 0}"
                            ${say(view.pill)}>${view.pill.en}</button>`).join("")}
            </div>
        `;

        const stack = root.querySelector(".stack");

        stack.addEventListener("click", (event) => {
            const head = event.target.closest(".head");
            if (!head) return;
            const open = head.getAttribute("aria-expanded") === "true";
            head.setAttribute("aria-expanded", String(!open));
            const rows = head.nextElementSibling;
            rows.toggleAttribute("data-open", !open);
            rows.inert = open;
        });

        root.querySelectorAll(".rows").forEach((rows) => { rows.inert = !rows.hasAttribute("data-open"); });

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            stack.dataset.view = button.dataset.key;
        });
    }
}

customElements.define("bui-task-rows", TaskRows);
