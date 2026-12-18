/* ------------------------------------------------------------------------
   26 — CODE PREVIEW

   The set's second listing, and the argument with the first one is the whole
   reason it is here.

   The code block further up stores its lines as tokens: somebody decided,
   once, in the data file, that this word is a keyword and that one is a
   literal. It is a picture of code, and it is the right answer when you know
   at build time exactly which seven lines you are showing — nothing can be
   mis-marked because nothing is being worked out.

   This one is handed a string and has to find out. That is a lexer, which is
   a hundred lines of somebody else's bad afternoon, and it is worth it
   exactly when the source is not yours to know in advance: a file the agent
   just wrote, a snippet out of a reply, anything arriving at runtime. The
   marking is deliberately shallow — five kinds of token, no parser, no
   understanding of scope — because a highlighter that is ninety-five percent
   right and cheap beats one that is ninety-nine percent right and is a
   dependency.

   The colours are the set's: a keyword carries the accent and the weight, a
   literal is warm and sits in its own box, and a comment steps back into the
   grey it has always been. Both channels again, so the listing still reads
   in a printout.

   The fold is the other half. Seven lines and a button that says how many it
   is holding back — a number, not the word "more", because "more" is the one
   thing the reader already knows.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { icon } from "./icons.js";
import { codePreview as data } from "./data.js";

/* Shallow on purpose. Every word that changes what the line DOES, and
   nothing that only changes what it is called. */
const keywords = new Set([
    "async", "await", "break", "case", "catch", "class", "const", "continue", "default",
    "delete", "else", "export", "extends", "finally", "for", "from", "function", "if",
    "import", "in", "instanceof", "let", "new", "of", "return", "static", "switch",
    "this", "throw", "try", "typeof", "var", "void", "while", "yield",
    "true", "false", "null", "undefined",
]);

const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* One line at a time, which is the limitation worth stating: a block comment
   or a template string that runs over a line break is marked on its first
   line and forgotten on the next. Carrying that state between lines is a
   lexer with a mode stack, and this is not that. */
const readScript = (line) => {
    const out = [];
    let at = 0;

    while (at < line.length) {
        const rest = line.slice(at);
        const head = rest[0];

        if (rest.startsWith("//")) { out.push(["com", rest]); break; }

        if (rest.startsWith("/*")) {
            const end = rest.indexOf("*/");
            const text = end >= 0 ? rest.slice(0, end + 2) : rest;
            out.push(["com", text]);
            at += text.length;
            continue;
        }

        if (head === '"' || head === "'" || head === "`") {
            let to = 1;
            while (to < rest.length) {
                if (rest[to] === "\\") { to += 2; continue; }
                if (rest[to] === head) { to++; break; }
                to++;
            }
            out.push(["str", rest.slice(0, to)]);
            at += to;
            continue;
        }

        const number = rest.match(/^\d+(?:\.\d+)?/);
        if (number) { out.push(["num", number[0]]); at += number[0].length; continue; }

        const word = rest.match(/^[_$a-zA-Z][_$a-zA-Z0-9]*/);
        if (word) {
            const text = word[0];
            /* A name with a bracket after it is a call, which is the one
               distinction worth making beyond keyword and not-keyword: it is
               where the line does something rather than names something. */
            const called = /^\s*\(/.test(rest.slice(text.length));
            out.push([keywords.has(text) ? "key" : called ? "fn" : "id", text]);
            at += text.length;
            continue;
        }

        const space = rest.match(/^\s+/);
        if (space) { out.push(["", space[0]]); at += space[0].length; continue; }

        out.push(["punct", head]);
        at += 1;
    }

    return out;
};

const readMarkup = (line) => {
    const out = [];
    let at = 0;

    while (at < line.length) {
        const rest = line.slice(at);

        const tag = rest.match(/^<\/?[a-zA-Z0-9-]+/);
        if (tag) { out.push(["key", tag[0]]); at += tag[0].length; continue; }

        const attribute = rest.match(/^\s+[a-zA-Z-:]+(?==)/);
        if (attribute) { out.push(["fn", attribute[0]]); at += attribute[0].length; continue; }

        const value = rest.match(/^="[^"]*"|^='[^']*'/);
        if (value) { out.push(["str", value[0]]); at += value[0].length; continue; }

        out.push(["", rest[0]]);
        at += 1;
    }

    return out;
};

const read = (line, lang) =>
    (lang === "html" || lang === "xml" ? readMarkup : readScript)(line);

class CodePreview extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* The measure is stated on the wrapper and the card fills it. A card
           that asks its parent how wide it is, inside a centring grid whose
           parent is as wide as the card, settles the circle on max-content —
           which is the longest line of code and nothing to do with the set. */
        .wrap { width: 100%; max-width: var(--bui-measure, 400px); }

        .card { position: relative; }

        .card__bar .file { display: flex; align-items: center; gap: 7px; min-width: 0; }
        .card__bar .file svg { color: var(--ink-3); }

        /* Over the code rather than in the bar, which is where the original
           puts it and where it belongs: the button copies the listing, not
           the file, and a control that sits inside the thing it acts on needs
           no label to say which thing that is. */
        .copy {
            position: absolute;
            top: 44px;
            right: 8px;
            z-index: 2;
            display: grid;
            place-items: center;
            width: 26px;
            height: 26px;
            border-radius: 6px;
            background: var(--ground);
            box-shadow: var(--btn-lift);
            color: var(--ink-3);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .copy:hover { background: var(--hover); color: var(--ink); }

        .copy span {
            grid-area: 1 / 1;
            display: grid;
            place-items: center;
            transition: opacity .14s ease-out, transform .14s ease-out, filter .14s ease-out;
        }
        .copy .done { color: var(--good); }
        .copy span[data-off] { opacity: 0; transform: scale(.8); filter: blur(4px); }

        .listing {
            position: relative;
            max-height: 250px;
            padding: 10px 0;
            overflow: auto;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 11px;
            line-height: 1.65;
            scrollbar-width: thin;
            -webkit-user-select: text;
            user-select: text;
        }

        .listing::-webkit-scrollbar { width: 5px; height: 5px; }
        .listing::-webkit-scrollbar-thumb { border-radius: 999px; background: var(--line-strong); }

        /* min-height rather than a space in the markup: an empty line with
           white-space: pre is nought pixels tall, and the obvious fix — a
           non-breaking space — is a character that ends up in the clipboard. */
        .line { min-height: 1.65em; padding: 0 14px; white-space: pre; color: var(--ink-2); }
        .line[hidden] { display: none; }

        .key   { color: var(--accent-ink); font-weight: 600; }
        .fn    { color: var(--ink); font-weight: 500; }
        .id    { color: var(--ink); }
        .num   { color: var(--warm); }
        .str   { color: var(--warm); background: var(--warm-tint); border-radius: 4px; padding: 0 3px; }
        .com   { color: var(--ink-3); font-style: italic; }
        .punct { color: var(--ink-2); }

        .foot { display: flex; justify-content: flex-end; padding-top: 7px; }

        .more {
            padding: 2px 6px;
            margin-right: -6px;
            border-radius: 6px;
            color: var(--ink-3);
            font-size: 12px;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .more:hover { background: var(--hover); color: var(--ink); }
    `;

    render(root) {
        const lines = data.source.split("\n");

        root.innerHTML = `
            <div class="wrap">
                <div class="card">
                    <div class="card__bar">
                        <span class="file grow">${icon("file", 14)}<span>${data.file}</span></span>
                    </div>
                    <button class="copy" type="button">
                        <span class="mark">${icon("copy", 13)}</span>
                        <span class="done" data-off>${icon("check", 13)}</span>
                    </button>
                    <div class="listing">
                        ${lines.map((line, index) => `
                            <div class="line"${index < data.preview ? "" : " hidden"}>${
                                read(line, data.lang).map(([kind, text]) =>
                                    kind ? `<span class="${kind}">${escape(text)}</span>` : escape(text)
                                ).join("")
                            }</div>`).join("")}
                    </div>
                </div>
                <div class="foot"><button class="more" type="button"></button></div>
            </div>
        `;

        this.more = root.querySelector(".more");
        this.copy = root.querySelector(".copy");
        this.rows = [...root.querySelectorAll(".line")];
        this.rest = lines.length - data.preview;
        this.open = false;
        this.copied = false;

        this.more.addEventListener("click", () => {
            this.open = !this.open;
            this.rows.forEach((row, index) => (row.hidden = !this.open && index >= data.preview));
            this.words();
        });

        this.copy.addEventListener("click", () => this.take());

        this.words();
    }

    async take() {
        const text = this.rows.map((row) => row.textContent).join("\n");

        /* A refused clipboard is a real outcome — an insecure origin, a
           permission nobody granted — and a tick that appears anyway is a
           button telling the reader something untrue. */
        try { await navigator.clipboard.writeText(text); } catch { return; }

        const mark = this.copy.querySelector(".mark");
        const done = this.copy.querySelector(".done");
        mark.toggleAttribute("data-off", true);
        done.removeAttribute("data-off");
        this.copied = true;
        this.words();

        clearTimeout(this.back);
        this.back = setTimeout(() => {
            mark.removeAttribute("data-off");
            done.toggleAttribute("data-off", true);
            this.copied = false;
            this.words();
        }, 1600);
    }

    words() {
        const de = this.dataset.lang === "de";
        const said = this.copied ? data.copied : data.copy;
        this.copy.setAttribute("aria-label", de ? said.de : said.en);

        const fold = this.open ? data.less : data.more(this.rest);
        this.more.textContent = de ? fold.de : fold.en;
    }

    setLang(lang) {
        super.setLang(lang);
        if (this.more) this.words();
    }

    disconnectedCallback() {
        clearTimeout(this.back);
    }
}

customElements.define("bui-code-preview", CodePreview);
