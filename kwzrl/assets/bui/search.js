/* ------------------------------------------------------------------------
   15 — SEARCH

   A command field, the list under it, and the state nobody builds: nothing
   found.

   The empty state is the whole reason this is a separate primitive rather
   than a styled input. A search that silently shows an empty box when it
   matches nothing is indistinguishable from a search that is broken, and the
   fix is one line of text that says which of the two just happened.

   The highlight travels between rows rather than each row lighting up on its
   own, and it follows the keyboard as well as the pointer — arrow keys move
   it, which is the only way a command field is worth having.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { search as data, t } from "./data.js";

class Search extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .card { width: 100%; max-width: var(--bui-measure, 320px); }

        .field {
            display: flex; align-items: center; gap: 8px;
            height: 40px;
            padding: 0 12px;
            border-bottom: 1px solid var(--line);
            color: var(--ink-3);
            transition: color var(--t-state) var(--ease);
        }
        .field:focus-within { color: var(--ink); }

        .list { position: relative; display: flex; flex-direction: column; gap: 1px; padding: 5px; }

        .row {
            position: relative; z-index: 1;
            display: flex; align-items: center; gap: 8px;
            height: 32px;
            padding: 0 8px;
            border-radius: 6px;
            color: var(--ink-2);
            font-size: 12px;
            text-align: left;
            transition: color var(--t-state) var(--ease);
        }
        .row[hidden] { display: none; }
        .row:hover, .row[data-at] { color: var(--ink); }
        .row svg { flex: none; color: var(--ink-3); }
        .row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        /* The match, marked in weight. There is no highlight colour to reach
           for, and weight is the better answer anyway: it survives being
           read by somebody who has turned colour off. */
        .row b { color: var(--accent-ink); font-weight: 600; }

        .none { padding: 18px 10px 20px; color: var(--ink-3); font-size: 12px; text-align: center; }
        .none[hidden] { display: none; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="card">
                <div class="field">
                    ${icon("search", 15)}
                    <input class="input" type="text" ${label(t("Search", "Suchen"))}>
                </div>
                <div class="list">
                    <span class="glide" aria-hidden="true"></span>
                    ${data.commands.map((command) => `
                        <button class="row" type="button">
                            ${icon("chevronRight", 13)}<span ${say(command)}>${command.en}</span>
                        </button>`).join("")}
                </div>
                <p class="none" hidden ${say(data.empty)}>${data.empty.en}</p>
            </div>
        `;

        const field = root.querySelector(".input");
        const list = root.querySelector(".list");
        const glide = root.querySelector(".glide");
        const none = root.querySelector(".none");
        const rows = [...root.querySelectorAll(".row")];

        const place = (row) => {
            glide.style.top = `${row.offsetTop}px`;
            glide.style.left = `${row.offsetLeft}px`;
            glide.style.width = `${row.offsetWidth}px`;
            glide.style.height = `${row.offsetHeight}px`;
            glide.style.opacity = "1";
        };

        list.addEventListener("pointerover", (event) => {
            const row = event.target.closest(".row");
            if (row) place(row);
        });
        list.addEventListener("pointerleave", () => {
            const at = rows.find((row) => row.dataset.at !== undefined);
            at ? place(at) : (glide.style.opacity = "0");
        });

        const filter = () => {
            const needle = field.value.trim().toLowerCase();
            let shown = 0;

            rows.forEach((row) => {
                const word = row.querySelector("span");
                const text = this.dataset.lang === "de" ? word.dataset.de : word.dataset.en;
                const at = text.toLowerCase().indexOf(needle);
                const hit = !needle || at >= 0;
                row.hidden = !hit;
                delete row.dataset.at;
                if (!hit) return;
                shown++;
                word.innerHTML = needle
                    ? `${text.slice(0, at)}<b>${text.slice(at, at + needle.length)}</b>${text.slice(at + needle.length)}`
                    : text;
            });

            none.hidden = shown > 0;
            glide.style.opacity = "0";
        };

        field.addEventListener("input", filter);

        /* Down and up walk the visible rows; the travelling highlight is the
           cursor, so it has to answer the keyboard too. */
        field.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            const open = rows.filter((row) => !row.hidden);
            if (!open.length) return;
            const down = event.key === "ArrowDown";
            const at = open.findIndex((row) => row.dataset.at !== undefined);
            const next = at < 0
                ? open[down ? 0 : open.length - 1]
                : open[(at + (down ? 1 : -1) + open.length) % open.length];
            open.forEach((row) => delete row.dataset.at);
            next.dataset.at = "";
            place(next);
        });

        this.field = field;
        this.filter = filter;
        this.placeholder();
    }

    placeholder() {
        if (this.field) this.field.placeholder = this.dataset.lang === "de" ? data.placeholder.de : data.placeholder.en;
    }

    setLang(lang) {
        super.setLang(lang);
        this.placeholder();
        /* The rows carry marked-up matches, which the base has just wiped
           back to plain text in the other language. Re-run the filter so the
           marks come back where they belong. */
        this.filter?.();
    }
}

customElements.define("bui-search", Search);
