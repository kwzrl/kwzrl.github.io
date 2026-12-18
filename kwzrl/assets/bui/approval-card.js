/* ------------------------------------------------------------------------
   04 — APPROVAL CARD

   The question asked before anything irreversible happens.

   Three answers and a fourth that is a text field, which is the detail that
   makes it a question rather than a menu: the agent proposing the options is
   also the thing that decided what the options are, and a human-in-the-loop
   step with no way to say something it did not think of is a rubber stamp
   with extra clicks.

   Skip is as prominent as Continue and deliberately so. The pair is *do it*
   and *do not*, and hiding the second one behind a smaller, quieter control
   is how a confirmation dialog becomes a formality.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { approvalCard as data, t } from "./data.js";

class ApprovalCard extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .card { position: relative; width: 100%; max-width: var(--bui-measure, 330px); }
        .dismiss { position: absolute; right: 9px; top: 9px; z-index: 1; }

        .pad { padding: 13px 12px 13px; }
        .question { display: block; padding-right: 24px; color: var(--ink); font-size: 13px; font-weight: 500; }

        .options { position: relative; margin-top: 10px; display: flex; flex-direction: column; gap: 2px; }

        .option {
            position: relative; z-index: 1;
            display: flex; align-items: center; gap: 8px;
            width: 100%;
            padding: 6px 8px;
            border-radius: 7px;
            text-align: left;
            transition: color var(--t-state) var(--ease);
        }
        .option span:last-child { color: var(--ink-2); font-size: 13px; }
        .option:hover span:last-child { color: var(--ink); }

        /* A ring that fills rather than a tick that appears: the row is a
           choice among several and the shape has to say "one of these",
           which a circle does and a checkmark does not. */
        .pip {
            flex: none;
            width: 15px; height: 15px;
            border-radius: 50%;
            box-shadow: inset 0 0 0 1.5px var(--line-strong);
            transition: box-shadow var(--t-move) var(--ease), background var(--t-move) var(--ease);
        }
        .option[aria-pressed="true"] .pip { background: var(--accent); box-shadow: inset 0 0 0 4.5px var(--ground), 0 0 0 1px var(--accent); }
        .option[aria-pressed="true"] span:last-child { color: var(--ink); }

        .other { display: flex; align-items: center; gap: 8px; padding: 6px 8px; }
        .other .pip { box-shadow: inset 0 0 0 1.5px var(--line-strong); }
        .other:focus-within .pip { box-shadow: inset 0 0 0 1.5px var(--ink-3); }

        .foot {
            display: flex; align-items: center; justify-content: space-between; gap: 12px;
            padding: 9px 11px;
            border-top: 1px solid var(--line);
        }
        .pager { display: flex; align-items: center; gap: 3px; color: var(--ink-3);
                 font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; }
        .pager .icon-btn { width: 20px; height: 20px; border-radius: 5px; }
        .pager .now { color: var(--ink); }
        .buttons { display: flex; gap: 6px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="card">
                <button class="icon-btn dismiss" type="button"
                        ${label(t("Dismiss", "Verwerfen"))}>${icon("close", 14)}</button>

                <div class="pad">
                    <span class="question" ${say(data.question)}>${data.question.en}</span>

                    <div class="options" role="group" aria-live="polite">
                        <span class="glide" aria-hidden="true"></span>
                        ${data.options.map((option) => `
                            <button class="option" type="button" aria-pressed="false">
                                <span class="pip"></span><span ${say(option)}>${option.en}</span>
                            </button>`).join("")}
                        <label class="other">
                            <span class="pip"></span>
                            <input class="input" type="text" ${label(t("Custom answer", "Eigene Antwort"))}>
                        </label>
                    </div>
                </div>

                <div class="foot">
                    <span class="pager">
                        <button class="icon-btn" type="button" data-step="-1"
                                ${label(t("Previous question", "Vorherige Frage"))}>${icon("left", 12)}</button>
                        <span class="now">${data.index}</span>/<span>${data.total}</span>
                        <button class="icon-btn" type="button" data-step="1"
                                ${label(t("Next question", "Nächste Frage"))}>${icon("right", 12)}</button>
                    </span>
                    <span class="buttons">
                        <button class="btn btn--quiet" type="button" ${say(data.skip)}>${data.skip.en}</button>
                        <button class="btn btn--go" type="button" ${say(data.go)}>${data.go.en}</button>
                    </span>
                </div>
            </div>
        `;

        const options = root.querySelector(".options");
        const glide = root.querySelector(".glide");
        const field = root.querySelector(".input");

        const place = (row) => {
            glide.style.top = `${row.offsetTop}px`;
            glide.style.left = `${row.offsetLeft}px`;
            glide.style.width = `${row.offsetWidth}px`;
            glide.style.height = `${row.offsetHeight}px`;
            glide.style.opacity = "1";
        };

        options.addEventListener("pointerover", (event) => {
            const row = event.target.closest(".option, .other");
            if (row) place(row);
        });
        options.addEventListener("pointerleave", () => { glide.style.opacity = "0"; });

        options.addEventListener("click", (event) => {
            const option = event.target.closest(".option");
            if (!option) return;
            options.querySelectorAll(".option").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === option)));
            field.value = "";
        });

        /* Typing an answer of your own is choosing it. Leaving the three
           pressed while the field has words in it is a card that is about to
           send the wrong one. */
        field.addEventListener("input", () => {
            if (!field.value) return;
            options.querySelectorAll(".option").forEach((other) => other.setAttribute("aria-pressed", "false"));
        });

        const now = root.querySelector(".now");
        root.querySelector(".pager").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            const next = Number(now.textContent) + Number(button.dataset.step);
            now.textContent = String(((next - 1 + data.total) % data.total) + 1);
        });

        /* The placeholder is a sentence, so it translates like one. */
        this.field = field;
        this.placeholder();
    }

    placeholder() {
        if (this.field) this.field.placeholder = this.dataset.lang === "de" ? data.other.de : data.other.en;
    }

    setLang(lang) {
        super.setLang(lang);
        this.placeholder();
    }
}

customElements.define("bui-approval-card", ApprovalCard);
