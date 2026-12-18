/* ------------------------------------------------------------------------
   20 — SELECTION ACTIONS

   Highlight a passage and hand it to the agent.

   This is the smallest of the twenty-one and the one with the most opinion
   in it. Every other way of pointing an assistant at a piece of text —
   copying it into a box, naming the paragraph, describing what you mean —
   is a translation step where the thing you meant gets lost. Selecting it is
   not a shortcut for that; it is the actual gesture, and the panel exists to
   say that the gesture is available at all.

   The toolbar follows the selection rather than living at the top of the
   panel, because a control that appears where you are looking is a control
   you find without being told about it.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { selectionActions as data, t } from "./data.js";

class SelectionActions extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .wrap { position: relative; width: 100%; max-width: 330px; }

        .passage {
            color: var(--ink);
            font-size: 13px;
            line-height: 1.65;
            -webkit-user-select: text;
            user-select: text;
            cursor: text;
        }
        /* The one place a tint beats a shape. A selection has to be visible
           through the words without touching them, and grey-on-grey is a
           smudge rather than a highlight — so this is the set's single hue,
           and it is carrying something form cannot. */

        .hint { margin-top: 10px; color: var(--ink-3); font-size: 11px; }

        .bar {
            position: absolute;
            z-index: 2;
            max-width: calc(100% - 8px);
            display: flex;
            align-items: center;
            gap: 2px;
            padding: 3px 4px 3px 3px;
            border-radius: 999px;
            background: var(--ground);
            box-shadow: 0 0 0 1px var(--line-strong), 0 8px 22px -8px #00000033;
            transform: translate(-50%, -100%);
            opacity: 0;
            pointer-events: none;
            transition: opacity var(--t-state) var(--ease), transform var(--t-move) var(--ease);
        }
        .bar[data-open] { opacity: 1; pointer-events: auto; transform: translate(-50%, calc(-100% - 7px)); }
        .bar[data-side="under"] { transform: translate(-50%, 0); }
        .bar[data-side="under"][data-open] { transform: translate(-50%, 7px); }

        /* The field comes first, because the two verbs beside it are the
           common cases and this is the one that covers everything else. */
        /* Shrinkable, so the pill can never be wider than the panel: the
           verbs hold their size and the field gives up the difference. */
        .bar .describe {
            flex: 0 1 116px;
            min-width: 0;
            width: auto;
            padding: 0 8px 0 9px;
            font-size: 12px;
        }

        .sep { width: 1px; height: 16px; flex: none; background: var(--line); }

        .bar button {
            display: flex; align-items: center; gap: 5px;
            flex: none;
            padding: 5px 9px;
            border-radius: 999px;
            color: var(--ink-2);
            font-size: 12px;
            font-weight: 500;
            white-space: nowrap;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .bar button:hover { background: var(--hover); color: var(--ink); }
        .bar button svg { color: var(--ink-3); }
        .bar button:hover svg { color: var(--ink); }

        .more { padding: 5px 6px; }
        .more svg { transition: transform var(--t-move) var(--ease); }
        .bar[data-more] .more svg { transform: rotate(180deg); }

        /* The three behind the chevron. Width rather than display, so the pill
           grows into them instead of jumping a new row into existence. */
        .rest {
            display: flex; align-items: center; gap: 2px;
            max-width: 0;
            overflow: hidden;
            opacity: 0;
            transition: max-width var(--t-move) var(--ease), opacity var(--t-state) var(--ease);
        }
        .bar[data-more] .rest { max-width: 210px; opacity: 1; }

        /* What happened, said where the toolbar was, and then gone. A panel
           that swallows the click and shows nothing is a panel that looks
           broken. */
        .done {
            position: absolute;
            z-index: 2;
            display: flex; align-items: center; gap: 5px;
            padding: 5px 9px;
            border-radius: 999px;
            background: var(--ink);
            color: var(--ground);
            font-size: 11px;
            font-weight: 500;
            white-space: nowrap;
            transform: translate(-50%, calc(-100% - 7px));
            opacity: 0;
            pointer-events: none;
            transition: opacity var(--t-move) var(--ease);
        }
        .done[data-open] { opacity: 1; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="wrap">
                <p class="passage" ${say(data.passage)}>${data.passage.en}</p>
                <p class="hint" ${say(data.hint)}>${data.hint.en}</p>

                <div class="bar" role="toolbar" ${label(t("Selection actions", "Aktionen für die Auswahl"))}>
                    <input class="input describe" type="text" ${label(data.describe)}>
                    <span class="sep" aria-hidden="true"></span>
                    ${data.actions.map((action) => `
                        <button type="button">${icon(action.icon, 14)}<span ${say(action.label)}>${action.label.en}</span></button>`).join("")}
                    <span class="rest">
                        <span class="sep" aria-hidden="true"></span>
                        ${data.more.map((action) => `
                            <button type="button" ${say(action)}>${action.en}</button>`).join("")}
                    </span>
                    <button class="more" type="button" aria-expanded="false"
                            ${label(t("More actions", "Weitere Aktionen"))}>${icon("chevronRight", 14)}</button>
                </div>

                <span class="done">${icon("check", 12)}<span class="what"></span></span>
            </div>
        `;

        const wrap = root.querySelector(".wrap");
        const passage = root.querySelector(".passage");
        const bar = root.querySelector(".bar");
        const done = root.querySelector(".done");

        /* Chrome gives a shadow root its own getSelection; the others answer
           on the document and reach into the root. Asking for both is what
           makes this work in all of them. */
        const selection = () => root.getSelection?.() ?? document.getSelection();

        const show = () => {
            const found = selection();
            if (!found || found.isCollapsed || found.rangeCount === 0) return hide();

            const range = found.getRangeAt(0);
            if (!passage.contains(range.commonAncestorContainer)) return hide();

            const box = range.getBoundingClientRect();
            const frame = wrap.getBoundingClientRect();
            if (!box.width) return hide();

            /* Clamped by the bar's own half-width, not by a fixed margin: it
               is centred with a -50% translate, so keeping its *centre* inside
               the panel still leaves half of it hanging out over a selection
               near either edge. Measured rather than assumed, because the bar
               changes width when the chevron opens. */
            bar.dataset.open = "";
            const half = bar.offsetWidth / 2;
            const middle = box.left + box.width / 2 - frame.left;
            const room = Math.max(8, frame.width - half - 8);
            bar.style.left = `${Math.min(room, Math.max(half + 8, middle))}px`;

            /* Above the selection unless there is no room above, which there
               is not when the line you picked is the first one. */
            const over = box.top - frame.top;
            const under = over < bar.offsetHeight + 12;
            bar.dataset.side = under ? "under" : "over";
            bar.style.top = `${under ? box.bottom - frame.top : over}px`;

            done.removeAttribute("data-open");
        };

        const hide = () => { delete bar.dataset.open; };

        passage.addEventListener("pointerup", () => setTimeout(show, 0));
        passage.addEventListener("keyup", () => setTimeout(show, 0));

        document.addEventListener("selectionchange", () => {
            const found = selection();
            if (!found || found.isCollapsed) hide();
        });

        const more = root.querySelector(".more");
        more.addEventListener("click", () => {
            const open = more.getAttribute("aria-expanded") === "true";
            more.setAttribute("aria-expanded", String(!open));
            bar.toggleAttribute("data-more", !open);
        });

        this.placeholder();

        bar.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button || button === more) return;
            done.style.left = bar.style.left;
            done.style.top = bar.style.top;
            done.querySelector(".what").textContent = button.textContent.trim();
            root.querySelector(".describe").value = "";
            done.dataset.open = "";
            hide();
            selection()?.removeAllRanges();

            clearTimeout(this.clear);
            this.clear = setTimeout(() => done.removeAttribute("data-open"), 1500);
        });
    }

    placeholder() {
        const field = this.shadowRoot?.querySelector(".describe");
        if (field) field.placeholder = this.dataset.lang === "de" ? data.describe.de : data.describe.en;
    }

    setLang(lang) {
        super.setLang(lang);
        this.placeholder();
    }

    disconnectedCallback() {
        clearTimeout(this.clear);
    }
}

customElements.define("bui-selection-actions", SelectionActions);
