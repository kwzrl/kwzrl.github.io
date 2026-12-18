/* ------------------------------------------------------------------------
   08 — PROMPT BAR

   The one component in the set that people actually type into, which is why
   it is the one that gets paired with the palette further up this page
   rather than filed in the index below.

   It grows with what you write and stops. A composer that grows without a
   ceiling pushes the conversation off the top of the screen; one that never
   grows hides the third line of what you are writing. Both are worse than a
   maximum height and a scrollbar, which is all this is.

   The model picker sits inside the bar and not in a settings page, because
   which model answers is part of the message, not part of the account.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { promptBar as data, t } from "./data.js";

class PromptBar extends Bui {
    static css = `
        /* At the foot, and now that it has a panel its own size that reads as
           the right answer rather than the empty one: a composer sits under the
           conversation, so the room above it is not a void, it is where the
           conversation would be. In the 560px panel it used to stand in, that
           reading did not survive the scale. */
        :host { display: grid; place-items: end center; height: 100%; }

        /* Pinned to the bottom rather than centred, and it carries a line of
           hints under the bar, so it needs more clearance than the components
           that float in the middle of their panel. */
        .wrap { position: relative; width: 100%; max-width: var(--bui-measure, 420px); margin-bottom: 36px; }

        .bar {
            display: grid;
            grid-template-columns: 28px minmax(0, 1fr) auto;
            align-items: end;
            gap: 2px 4px;
            padding: 5px;
            border-radius: 16px;
            background: var(--ground);
            box-shadow: inset 0 0 0 1px var(--line-strong), var(--lift);
            transition: border-radius var(--t-move) var(--ease), box-shadow var(--t-state) var(--ease);
        }
        .bar:focus-within { box-shadow: inset 0 0 0 1px var(--ink-3), var(--lift); }
        .bar[data-shape="boxed"] { border-radius: 8px; }

        textarea {
            grid-column: 1 / -1;
            resize: none;
            max-height: 84px;
            padding: 5px 6px;
            border: 0;
            background: none;
            color: var(--ink);
            font: inherit;
            font-size: 13px;
            line-height: 18px;
            outline: none;
            scrollbar-width: thin;
            scrollbar-color: var(--line-strong) transparent;
        }
        textarea::placeholder { color: var(--ink-3); }

        .left { display: flex; gap: 2px; }
        .right { display: flex; align-items: center; gap: 2px; grid-column: 3; justify-self: end; }

        .icon-btn { width: 28px; height: 28px; border-radius: 8px; }
        .send { background: var(--accent); color: var(--accent-on); }
        .send:hover { background: var(--accent-ink); color: var(--accent-on-ink); }
        .mic[aria-pressed="true"] { background: var(--accent-tint); color: var(--accent-ink); }

        .model {
            display: flex; align-items: center; gap: 3px;
            height: 28px; padding: 0 7px;
            border-radius: 8px;
            color: var(--ink-2);
            font-size: 12px;
            font-weight: 500;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .model:hover, .model[aria-expanded="true"] { background: var(--hover); color: var(--ink); }
        .model svg { color: var(--ink-3); }

        .menu {
            position: absolute;
            right: 42px; bottom: calc(100% - 38px);
            z-index: 3;
            min-width: 132px;
            padding: 4px;
            border-radius: 10px;
            background: var(--ground);
            box-shadow: 0 0 0 1px var(--line-strong), 0 10px 26px -8px #00000033;
            animation: fade-up .18s var(--ease) both;
        }
        .menu[hidden] { display: none; }
        .menu button {
            display: flex; align-items: center; gap: 7px;
            width: 100%; height: 28px; padding: 0 8px;
            border-radius: 6px;
            color: var(--ink-2);
            font-size: 12px;
            text-align: left;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .menu button:hover { background: var(--hover); color: var(--ink); }
        .menu button[aria-checked="true"] { color: var(--ink); }
        .menu .tick { margin-left: auto; opacity: 0; }
        .menu button[aria-checked="true"] .tick { opacity: 1; }

        /* The two things you can type that mean something, said once under
           the bar instead of in a tooltip nobody opens. */
        .hints { display: flex; gap: 12px; margin: 7px 0 0 12px; }
        .hints span { color: var(--ink-3); font-size: 11px; }
        .hints b { color: var(--ink-2); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="wrap">
                <div class="bar" data-shape="round">
                    <textarea rows="1" ${label(t("Prompt", "Prompt"))}></textarea>
                    <span class="left">
                        <button class="icon-btn" type="button"
                                ${label(t("Add attachments and sources", "Anhänge und Quellen hinzufügen"))}>${icon("clip", 15)}</button>
                    </span>
                    <span class="right">
                        <button class="model" type="button" aria-haspopup="menu" aria-expanded="false"
                                ${label(t("Choose model", "Modell wählen"))}>
                            <span>${data.model}</span>${icon("chevron", 12)}
                        </button>
                        <button class="icon-btn mic" type="button" aria-pressed="false"
                                ${label(t("Start dictation", "Diktat starten"))}>${icon("mic", 15)}</button>
                        <button class="icon-btn send" type="button"
                                ${label(t("Send", "Senden"))}>${icon("send", 15)}</button>
                    </span>
                </div>

                <div class="menu" role="menu" hidden>
                    ${data.models.map((model, index) => `
                        <button type="button" role="menuitemradio" aria-checked="${index === 0}">
                            <span>${model}</span><span class="tick">${icon("check", 13)}</span>
                        </button>`).join("")}
                </div>

                <div class="hints">
                    ${data.commands.map((command) => `
                        <span><b>${command.key}</b> <span ${say(command.label)}>${command.label.en}</span></span>`).join("")}
                </div>
            </div>

            <div class="pills" role="group" ${label(t("Shape", "Form"))}>
                ${data.shapes.map((shape, index) => `
                    <button type="button" data-key="${shape.key}" aria-pressed="${index === 0}"
                            ${say(shape.pill)}>${shape.pill.en}</button>`).join("")}
            </div>
        `;

        const bar = root.querySelector(".bar");
        const area = root.querySelector("textarea");
        const model = root.querySelector(".model");
        const menu = root.querySelector(".menu");
        const mic = root.querySelector(".mic");

        /* Measured by letting it collapse first: without the reset the box
           only ever learns how to get taller. */
        const fit = () => {
            area.style.height = "auto";
            area.style.height = `${Math.min(area.scrollHeight, 84)}px`;
        };
        area.addEventListener("input", fit);
        fit();

        const shut = () => { menu.hidden = true; model.setAttribute("aria-expanded", "false"); };
        const outside = (event) => {
            if (event.composedPath().some((node) => node === menu || node === model)) return;
            shut();
        };

        model.addEventListener("click", () => {
            if (model.getAttribute("aria-expanded") === "true") {
                shut();
                document.removeEventListener("pointerdown", outside, true);
                return;
            }
            menu.hidden = false;
            model.setAttribute("aria-expanded", "true");
            document.addEventListener("pointerdown", outside, true);
        });

        menu.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            menu.querySelectorAll("button").forEach((other) =>
                other.setAttribute("aria-checked", String(other === button)));
            model.querySelector("span").textContent = button.querySelector("span").textContent;
            shut();
            model.focus({ preventScroll: true });
        });

        mic.addEventListener("click", () => {
            mic.setAttribute("aria-pressed", String(mic.getAttribute("aria-pressed") !== "true"));
        });

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            bar.dataset.shape = button.dataset.key;
        });

        root.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && !menu.hidden) { shut(); model.focus({ preventScroll: true }); }
        });

        this.field = area;
        this.placeholder();
    }

    placeholder() {
        if (this.field) this.field.placeholder = this.dataset.lang === "de" ? data.placeholder.de : data.placeholder.en;
    }

    setLang(lang) {
        super.setLang(lang);
        this.placeholder();
    }
}

customElements.define("bui-prompt-bar", PromptBar);
