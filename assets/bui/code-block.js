/* ------------------------------------------------------------------------
   18 — CODE BLOCK

   A listing and the same listing after the agent has been at it.

   This is the one in the first batch where losing their colour actually
   costs something. Syntax highlighting is a colour code — keywords blue,
   strings orange — and taking the hues away without putting anything back
   leaves seven lines of undifferentiated grey.

   So the code is stored as tokens rather than as a string, and the marking
   is done in the two dimensions that are left. Weight carries structure: a
   keyword is the darkest ink at 600, a call the same ink at 500, everything
   else a step back. A string gets a fill instead — a literal is a piece of
   data sitting inside the program, and a box around it says that more
   plainly than orange ever did.

   The diff does the same trick one level up. Added is a solid rule and a
   fill; removed is a dashed rule and a line through the text. Both readings
   survive being printed, photocopied, or read by somebody who cannot tell
   the red from the green — which was always the argument.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { codeBlock as data, t } from "./data.js";

const paths = {
    file: '<path d="M6 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M13 3.5V9h5"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5h-9a2 2 0 0 0-2 2v9"/>',
    done: '<path d="M5.5 12.4 9.6 16.5 18.5 7.6"/>',
};

const icon = (name, size) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");

class CodeBlock extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* Wide enough for the longest line to stay one line. A listing that
           wraps is a listing that has stopped being code and started being a
           paragraph — the indentation, which is the only structure it has,
           comes apart at the wrap. */
        .card { width: 100%; max-width: var(--bui-measure, 400px); margin-bottom: 26px; }

        .card__bar .file { display: flex; align-items: center; gap: 7px; min-width: 0; }
        .card__bar .file svg { color: var(--ink-3); }

        .copy {
            display: flex; align-items: center; gap: 5px;
            margin-right: -4px;
            padding: 4px 6px;
            border-radius: 6px;
            color: var(--ink-3);
            font-size: 12px;
            font-weight: 500;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .copy:hover { background: var(--hover); color: var(--ink); }

        .listing {
            position: relative;
            padding: 10px 0;
            font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
            font-size: 11px;
            line-height: 1.75;
        }

        /* The gutter rule, drawn once behind the lines instead of as a border
           on each: a border per row is a row of dashes wherever the line
           height and the device pixels disagree. */
        /* Flush with the first and last line box, not floating a few pixels
           past both — the rule is there to say "these lines belong together",
           and one that starts above the first line and ends below the last
           reads as a block with room for one more. */
        .rule { position: absolute; top: 10px; bottom: 10px; left: 34px; width: 1px; background: var(--line); }
        .listing[data-view="diff"] .rule { display: none; }

        .line { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: 12px; padding: 0 12px; }
        .line .n { color: var(--ink-3); text-align: right; user-select: none; font-size: 11px; }
        .line code { min-width: 0; white-space: pre-wrap; word-break: break-word; color: var(--ink-2); }

        /* The colour is back and the weight stays: a keyword is blue *and*
           the heaviest thing on its line, a literal is orange *and* sitting in
           its own box. Either channel alone reads the code. */
        .key { color: var(--accent-ink); font-weight: 600; }
        .fn  { color: var(--ink); font-weight: 500; }
        .str { color: var(--warm); background: var(--warm-tint); border-radius: 4px; padding: 0 3px; }

        /* ---------- the diff ---------- */
        .listing[data-view="diff"] .line { padding: 0 12px 0 0; }
        .listing[data-view="diff"] .line .n { text-align: center; font-size: 11px; }

        .line[data-mark="+"] { background: var(--good-tint); box-shadow: inset 2px 0 0 var(--good); }
        .line[data-mark="+"] .n { color: var(--good); }
        .line[data-mark="-"] { background: var(--bad-tint); box-shadow: inset 2px 0 0 var(--bad); }
        .line[data-mark="-"] .n { color: var(--bad); }
        .line[data-mark="-"] .n,
        .line[data-mark="-"] code { color: var(--ink-3); text-decoration: line-through; text-decoration-thickness: 1px; }
    `;

    render(root) {
        const code = data.lines.map((line, index) => `
            <div class="line">
                <span class="n">${index + 1}</span>
                <code>${line.map(([kind, text]) =>
                    kind ? `<span class="${kind}">${escape(text)}</span>` : escape(text)).join("")}</code>
            </div>`).join("");

        const diff = data.diff.map((line) => `
            <div class="line" data-mark="${line.mark}">
                <span class="n">${line.mark === " " ? "" : line.mark}</span>
                <code>${escape(line.text)}</code>
            </div>`).join("");

        root.innerHTML = `
            <div class="card">
                <div class="card__bar">
                    <span class="file grow">${icon("file", 14)}<span>${data.file}</span></span>
                    <button class="copy" type="button" ${label(t("Copy code", "Code kopieren"))}>
                        <span class="copy-mark">${icon("copy", 13)}</span>
                        <span class="copy-word" ${say(data.copy)}>${data.copy.en}</span>
                    </button>
                </div>
                <div class="listing" data-view="code">
                    <span class="rule" aria-hidden="true"></span>
                    <div class="view code">${code}</div>
                    <div class="view diff" hidden>${diff}</div>
                </div>
            </div>

            <div class="pills" role="group" aria-label="View">
                <button type="button" data-view="code" aria-pressed="true">Code</button>
                <button type="button" data-view="diff" aria-pressed="false">Diff</button>
            </div>
        `;

        const listing = root.querySelector(".listing");

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            listing.dataset.view = button.dataset.view;
            root.querySelector(".view.code").hidden = button.dataset.view !== "code";
            root.querySelector(".view.diff").hidden = button.dataset.view !== "diff";
        });

        root.querySelector(".copy").addEventListener("click", async (event) => {
            const button = event.currentTarget;
            const text = [...root.querySelector(`.view.${listing.dataset.view}`).querySelectorAll("code")]
                .map((node) => node.textContent).join("\n");

            /* A clipboard write can be refused — an insecure origin, a
               permission the reader never granted — and a button that lies
               about having copied is worse than one that does nothing. */
            try { await navigator.clipboard.writeText(text); } catch { return; }

            const word = button.querySelector(".copy-word");
            button.querySelector(".copy-mark").innerHTML = icon("done", 13);
            word.dataset.en = data.copied.en;
            word.dataset.de = data.copied.de;
            word.textContent = this.dataset.lang === "de" ? data.copied.de : data.copied.en;

            clearTimeout(this.reset);
            this.reset = setTimeout(() => {
                button.querySelector(".copy-mark").innerHTML = icon("copy", 13);
                word.dataset.en = data.copy.en;
                word.dataset.de = data.copy.de;
                word.textContent = this.dataset.lang === "de" ? data.copy.de : data.copy.en;
            }, 1600);
        });
    }

    disconnectedCallback() {
        clearTimeout(this.reset);
    }
}

customElements.define("bui-code-block", CodeBlock);
