/* ------------------------------------------------------------------------
   23 — SEARCH EXPAND

   A search that is a button until somebody needs a field.

   The set already has a search — a field with a list under it, always open,
   always costing its own width. This is the other answer to the same
   question, and the two are worth having side by side because the trade is
   real: a field that is always there is one click cheaper and forty times
   wider, and which of those matters depends entirely on what else is in the
   bar it stands in.

   Three things carry most of the weight here and none of them is the width
   animation. The first is that it grows from its own centre. The original is
   left-anchored, which is right in a toolbar and wrong in the middle of a
   panel: a lone round button parked two hundred pixels off centre, waiting
   for the room it is going to need, reads as a mistake rather than as a
   promise. The cost is that the icon travels, and it is worth paying. The
   second is that closing waits: the field fades before the bar starts
   collapsing, so the text never appears to be crushed by the edge coming
   in. The third is the list, which arrives a beat after the bar has
   stopped, because a dropdown that races the thing it hangs off arrives
   before there is anything to hang off.

   One deviation from the original, deliberate: theirs hides the list when
   nothing matches, and a search that shows an empty box is indistinguishable
   from a search that is broken. It says so instead — the same argument the
   set's other search is built around.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { icon } from "./icons.js";
import { searchExpand as data } from "./data.js";

/* Six, and the list ships with five. A cap you cannot reach is a cap
   nobody has tested; this one is one search away. */
const CAP = 6;

class SearchExpand extends Bui {
    static css = `
        :host { display: grid; height: 100%; }

        /* Above centre rather than on it: everything this component does
           happens below the bar, and a bar in the middle of the panel puts
           its own list through the floor. The frame is the width the bar
           will need, so the list can hang off its left edge and land where
           the open bar is rather than where the closed one was. */
        .frame {
            position: relative;
            justify-self: center;
            display: flex;
            flex-direction: column;
            align-items: center;
            width: 288px;
            padding-top: 66px;
        }

        .bar {
            position: relative;
            display: flex;
            align-items: center;
            width: 40px;
            height: 40px;
            overflow: hidden;
            border-radius: 999px;
            background: var(--ground);
            transition: width .42s cubic-bezier(.22, 1.08, .36, 1) .1s;
        }
        .bar[data-open] { width: 288px; transition-delay: 0s; }

        /* The edge is an overlay and not a border on the bar, so the content
           box stays exactly forty by forty while it is closed. A border there
           takes two pixels out of the inside, the round button no longer fits
           its own container, and the mark ends up half a pixel off centre —
           which on a circle is the one place it shows. */
        .ring {
            position: absolute;
            inset: 0;
            pointer-events: none;
            border-radius: 999px;
            box-shadow: var(--card-lift), var(--lift);
        }

        .trigger {
            display: grid;
            place-items: center;
            flex: none;
            width: 40px;
            height: 40px;
            border-radius: 999px;
            color: var(--ink-3);
            transition: color var(--t-state) var(--ease), transform var(--t-move) var(--ease);
        }
        .trigger:hover { color: var(--ink); transform: scale(1.06); }

        .form {
            display: flex;
            align-items: center;
            gap: 4px;
            flex: 1;
            min-width: 0;
            padding-right: 8px;
            opacity: 0;
            transform: translateX(-6px);
            filter: blur(3px);
            pointer-events: none;
            transition: opacity .16s ease-out, transform .16s ease-out, filter .16s ease-out;
        }
        .bar[data-open] .form { opacity: 1; transform: none; filter: none; pointer-events: auto; }

        .clear {
            display: grid;
            place-items: center;
            flex: none;
            width: 22px;
            height: 22px;
            border-radius: 999px;
            color: var(--ink-3);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease), opacity var(--t-state) var(--ease);
        }
        .clear:hover { background: var(--hover); color: var(--ink); }
        .clear[hidden] { display: none; }

        /* ---------- the list ---------- */
        .menu {
            position: absolute;
            top: calc(66px + 48px);
            left: 0;
            width: 288px;
            padding: 5px;
            border-radius: var(--radius-lg);
            background: var(--ground);
            box-shadow: var(--card-lift), var(--lift);
            opacity: 0;
            transform: translateY(-8px);
            pointer-events: none;
            transition: opacity .14s ease-in, transform .14s ease-in;
        }
        .menu[data-open] {
            opacity: 1;
            transform: none;
            pointer-events: auto;
            transition: opacity .16s ease-out .12s, transform .32s cubic-bezier(.22, 1.08, .36, 1) .12s;
        }

        .menu h4 { padding: 5px 7px 3px; color: var(--ink-3); font-size: 11px; font-weight: 500; }

        .row {
            display: flex;
            align-items: center;
            gap: 9px;
            width: 100%;
            padding: 7px;
            border-radius: var(--radius);
            color: var(--ink-2);
            font-size: 12px;
            text-align: left;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .row:hover, .row:focus-visible { background: var(--hover); color: var(--ink); }
        .row svg { color: var(--ink-3); }
        .row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .row b { color: var(--accent-ink); font-weight: 600; }

        .none { padding: 8px 7px 12px; color: var(--ink-3); font-size: 12px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="frame">
                <div class="bar">
                    <button class="trigger" type="button" aria-expanded="false"></button>
                    <form class="form">
                        <input class="input" type="text" autocomplete="off" spellcheck="false">
                        <button class="clear" type="button" hidden>${icon("close", 12)}</button>
                    </form>
                    <span class="ring" aria-hidden="true"></span>
                </div>
                <div class="menu" role="listbox"></div>
            </div>
        `;

        this.terms = data.terms.slice();
        this.isOpen = false;

        const bar = root.querySelector(".bar");
        const menu = root.querySelector(".menu");
        const trigger = root.querySelector(".trigger");
        const field = root.querySelector(".input");
        const clear = root.querySelector(".clear");

        Object.assign(this, { bar, menu, trigger, field, clear });

        trigger.addEventListener("click", () => (this.isOpen ? field.focus() : this.reveal()));

        root.querySelector(".form").addEventListener("submit", (event) => {
            event.preventDefault();
            const value = field.value.trim();
            if (value) this.remember(value);
            this.list(false);
        });

        field.addEventListener("input", () => this.list(true));
        field.addEventListener("focus", () => this.list(true));

        clear.addEventListener("click", () => {
            field.value = "";
            this.list(true);
            field.focus();
        });

        /* Down out of the field and on through the rows, up and back. The
           rows are buttons, so Tab already reaches them; the arrows are
           there because a list that drops under a field is a list the field
           is expected to drive. */
        this.shadowRoot.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            const rows = [...menu.querySelectorAll(".row")];
            if (!rows.length) return;
            event.preventDefault();
            const at = rows.indexOf(this.shadowRoot.activeElement);
            const step = event.key === "ArrowDown" ? 1 : -1;
            const next = at < 0
                ? rows[step > 0 ? 0 : rows.length - 1]
                : rows[(at + step + rows.length) % rows.length];
            next.focus();
        });

        menu.addEventListener("click", (event) => {
            const row = event.target.closest(".row");
            if (!row) return;
            field.value = row.dataset.term;
            this.remember(row.dataset.term);
            this.list(false);
            field.focus();
        });

        /* Bound once and removed on the way out rather than added and
           removed with every open. Two listeners that spend most of their
           life returning immediately cost less than the bookkeeping of
           keeping the document clean. */
        this.onKey = (event) => {
            if (!this.isOpen || event.key !== "Escape") return;
            this.hide();
            this.trigger.focus();
        };
        this.onDown = (event) => {
            /* composedPath, because the pointer landing on the field inside
               this root is reported to the document as having landed on the
               host — every click inside would read as a click outside. */
            if (this.isOpen && !event.composedPath().includes(this)) this.hide();
        };

        document.addEventListener("keydown", this.onKey);
        document.addEventListener("pointerdown", this.onDown);

        this.words();
    }

    reveal() {
        this.isOpen = true;
        this.bar.dataset.open = "";
        this.trigger.setAttribute("aria-expanded", "true");
        this.list(true);
        /* After the field has been given back its pointer events, or the
           focus lands on something still marked inert. */
        requestAnimationFrame(() => this.field.focus());
    }

    hide() {
        this.isOpen = false;
        delete this.bar.dataset.open;
        this.trigger.setAttribute("aria-expanded", "false");
        this.list(false);
    }

    /* Newest first, deduped, capped. The same term searched twice moves up
       rather than appearing twice, which is the only behaviour anybody has
       ever wanted from a recents list. */
    remember(term) {
        this.terms = [term, ...this.terms.filter((item) => item !== term)].slice(0, CAP);
    }

    list(open) {
        const menu = this.menu;
        if (!open) {
            delete menu.dataset.open;
            return;
        }

        const de = this.dataset.lang === "de";
        const needle = this.field.value.trim().toLowerCase();
        const words = this.terms.map((term) => (typeof term === "string" ? term : de ? term.de : term.en));
        const hits = needle ? words.filter((word) => word.toLowerCase().includes(needle)) : words;

        const mark = (word) => {
            if (!needle) return word;
            const at = word.toLowerCase().indexOf(needle);
            return `${word.slice(0, at)}<b>${word.slice(at, at + needle.length)}</b>${word.slice(at + needle.length)}`;
        };

        const head = needle ? (de ? data.matches.de : data.matches.en) : (de ? data.recent.de : data.recent.en);

        menu.innerHTML = `
            <h4>${head}</h4>
            ${hits.length
                ? hits.map((word) => `
                    <button class="row" type="button" role="option" data-term="${word.replace(/"/g, "&quot;")}">
                        ${icon("history", 13)}<span>${mark(word)}</span>
                    </button>`).join("")
                : `<p class="none">${de ? data.none.de : data.none.en}</p>`}
        `;

        menu.dataset.open = "";
        this.clear.hidden = !this.field.value;
    }

    words() {
        const de = this.dataset.lang === "de";
        this.field.placeholder = de ? data.placeholder.de : data.placeholder.en;
        this.field.setAttribute("aria-label", de ? data.field.de : data.field.en);
        this.trigger.innerHTML = icon("search", 17);
        this.trigger.setAttribute("aria-label", de ? data.open.de : data.open.en);
        this.clear.setAttribute("aria-label", de ? data.clear.de : data.clear.en);
    }

    /* The rows are built rather than declared, so the base class's walk over
       data-de has nothing to find. The component answers for its own text. */
    setLang(lang) {
        super.setLang(lang);
        if (!this.field) return;
        this.words();
        this.list(this.isOpen);
    }

    disconnectedCallback() {
        document.removeEventListener("keydown", this.onKey);
        document.removeEventListener("pointerdown", this.onDown);
    }
}

customElements.define("bui-search-expand", SearchExpand);
