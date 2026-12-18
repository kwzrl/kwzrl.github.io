/* ------------------------------------------------------------------------
   07 — CHAT

   Two threads, an answer with its working shown above it, and a composer.

   The tool row over each reply is the part worth copying. Most chat UIs put
   the reasoning behind a disclosure and the tools nowhere, which leaves the
   reader holding a paragraph and no way to ask where it came from. Here each
   turn wears the two or three things it consulted and how long it took, in
   one line, always — small enough to skip and specific enough to check.

   The seconds are not decoration either. "For 4s" is the only number in a
   chat transcript that tells you whether the thing actually went and looked.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { chat as data, t } from "./data.js";

class Chat extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .panel { display: flex; flex-direction: column; width: 100%; max-width: var(--bui-measure, 340px); height: 290px; }

        .top { display: flex; align-items: center; gap: 4px; flex: none;
               padding: 7px 8px; border-bottom: 1px solid var(--line); }
        .tab {
            padding: 3px 8px;
            border-radius: 6px;
            color: var(--ink-3);
            font-size: 12px;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .tab:hover { color: var(--ink-2); }
        .tab[aria-pressed="true"] { background: var(--field); color: var(--ink); }
        .top .icon-btn { width: 24px; height: 24px; }
        .top .icon-btn:first-of-type { margin-left: auto; }

        .thread { flex: 1; min-height: 0; overflow-y: auto; padding: 11px;
                  scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; }

        .ask { width: fit-content; max-width: 85%; margin-left: auto; padding: 6px 11px;
               border-radius: 12px; background: var(--field); color: var(--ink);
               font-size: 12px; line-height: 1.45; }

        .turn { margin-top: 12px; }
        .tools { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; margin-bottom: 5px; }
        .tool {
            display: inline-flex; align-items: center; gap: 4px;
            height: 20px; padding: 0 7px;
            border-radius: 5px;
            background: var(--inset);
            color: var(--ink-2);
            font-size: 11px;
            font-weight: 500;
        }
        .took { color: var(--ink-3); font-size: 11px; font-variant-numeric: tabular-nums; }
        .turn p { color: var(--ink); font-size: 12px; line-height: 1.55; }

        .composer {
            flex: none;
            display: flex; align-items: center; gap: 6px;
            margin: 0 11px 11px;
            padding: 6px 6px 6px 10px;
            border-radius: 10px;
            box-shadow: inset 0 0 0 1px var(--line-strong);
            transition: box-shadow var(--t-state) var(--ease);
        }
        .composer:focus-within { box-shadow: inset 0 0 0 1px var(--ink-3); }
        .composer .send { flex: none; width: 26px; height: 26px; border-radius: 7px;
                          background: var(--accent); color: var(--accent-on); }
        .composer .send:hover { background: var(--accent-ink); color: var(--accent-on-ink); }
    `;

    render(root) {
        root.innerHTML = `
            <div class="card panel">
                <div class="top">
                    ${data.tabs.map((tab, index) => `
                        <button class="tab" type="button" aria-pressed="${index === 0}"
                                ${say(tab)}>${tab.en}</button>`).join("")}
                    ${["search", "clock", "plus"].map((name) => `
                        <button class="icon-btn" type="button"
                                ${label(t("Action", "Aktion"))}>${icon(name, 14)}</button>`).join("")}
                </div>

                <div class="thread">
                    <p class="ask" ${say(data.ask)}>${data.ask.en}</p>
                    ${data.turns.map((turn) => `
                        <div class="turn">
                            <div class="tools">
                                ${turn.tools.map((tool) => `
                                    <span class="tool" ${say(tool)}>${tool.en}</span>`).join("")}
                                <span class="took">${turn.took}</span>
                            </div>
                            <p ${say(turn.text)}>${turn.text.en}</p>
                        </div>`).join("")}
                </div>

                <div class="composer">
                    <input class="input" type="text" ${label(t("Message", "Nachricht"))}>
                    <button class="icon-btn send" type="button"
                            ${label(t("Send", "Senden"))}>${icon("send", 14)}</button>
                </div>
            </div>
        `;

        const thread = root.querySelector(".thread");

        root.querySelector(".top").addEventListener("click", (event) => {
            const tab = event.target.closest(".tab");
            if (!tab) return;
            root.querySelectorAll(".tab").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === tab)));
            /* Switching threads puts you at the bottom of the new one, which
               is where a conversation is. */
            thread.scrollTop = thread.scrollHeight;
        });

        this.field = root.querySelector(".input");
        this.placeholder();
        thread.scrollTop = thread.scrollHeight;
    }

    placeholder() {
        if (this.field) this.field.placeholder = this.dataset.lang === "de" ? data.placeholder.de : data.placeholder.en;
    }

    setLang(lang) {
        super.setLang(lang);
        this.placeholder();
    }
}

customElements.define("bui-chat", Chat);
