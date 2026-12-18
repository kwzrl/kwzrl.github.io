/* ------------------------------------------------------------------------
   03 — STREAMING TEXT

   An answer arriving, and then everything an arrived answer owes you: what
   it was based on, what you can do with it, and what to ask next.

   It streams by word rather than by character. Character-by-character is the
   effect people copy from terminals, and it is wrong here — a word appearing
   whole is how reading actually works, and the line does not reflow on every
   frame while a half-built word decides which line it belongs on.

   The caret is the only part that is theatre, and it earns it: it is the
   difference between text that is still coming and text that has stopped.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { streamingText as data, t } from "./data.js";

class StreamingText extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .wrap { width: 100%; max-width: var(--bui-measure, 340px); }

        .answer { color: var(--ink); font-size: 13px; line-height: 1.6; }
        .answer span { opacity: 0; transition: opacity var(--t-move) linear; }
        .answer span[data-in] { opacity: 1; }

        .caret {
            display: inline-block;
            width: 2px; height: 12px;
            margin-left: 2px;
            border-radius: 1px;
            /* The one moving thing on the panel, and the place a reader's eye
               already is. A caret is the cheapest accent in any interface. */
            background: var(--accent);
            transform: translateY(1px);
            animation: blink 1s steps(2, start) infinite;
        }
        .caret[hidden] { display: none; }
        @keyframes blink { 50% { opacity: 0; } }

        .actions { display: flex; flex-wrap: wrap; align-items: center; gap: 1px; margin: 12px 0 0 -5px; }

        /* The sources button sits on the same row as the actions but is a
           different kind of thing, so it is pushed away from them rather
           than spaced evenly among them. */
        /* flex:none, or the row squeezes it: four icon buttons and a label in
           340px is tight enough that the label is the first thing flex decides
           to shrink, and a shrunk label wraps "3 sources" onto two lines under
           a stack of collapsed avatars. */
        .sources-btn {
            flex: none;
            white-space: nowrap;
            display: flex; align-items: center; gap: 6px;
            margin-left: 6px;
            padding: 3px 7px;
            border-radius: 7px;
            color: var(--ink-2);
            font-size: 12px;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .sources-btn:hover { background: var(--hover); color: var(--ink); }

        /* Three initials overlapping, which is the shape everyone reads as
           "and some others" without being told. */
        .faces { display: flex; }
        .faces i {
            flex: none;
            display: flex; align-items: center; justify-content: center;
            width: 15px; height: 15px;
            border-radius: 50%;
            background: var(--inset);
            box-shadow: 0 0 0 1.5px var(--ground);
            color: var(--ink-2);
            font-size: 8px;
            font-weight: 700;
            font-style: normal;
        }
        .faces i + i { margin-left: -5px; }

        .rows { display: grid; grid-template-rows: 0fr; opacity: 0;
                transition: grid-template-rows var(--t-reveal) var(--ease), opacity var(--t-reveal) var(--ease); }
        .sources-btn[aria-expanded="true"] + .rows { grid-template-rows: 1fr; opacity: 1; }
        .rows-inner { min-height: 0; overflow: hidden; }

        .sources { display: flex; flex-direction: column; margin-top: 8px; padding: 4px;
                   border-radius: 10px; background: var(--inset); }
        .source { display: flex; align-items: center; gap: 8px; height: 28px; padding: 0 6px;
                  border-radius: 6px; font-size: 12px; color: var(--ink); transition: background var(--t-state) var(--ease); }
        .source:hover { background: var(--hover); }
        .source i { display: flex; align-items: center; justify-content: center; width: 16px; height: 16px;
                    border-radius: 4px; background: var(--ground); color: var(--ink-2);
                    font-size: 8px; font-weight: 700; font-style: normal; }
        .source .where { margin-left: auto; color: var(--ink-3);
                         font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }

        .follows { margin-top: 14px; }
        .follows p { padding-left: 1px; color: var(--ink-2); font-size: 12px; font-weight: 500; }
        .follow {
            display: flex; align-items: center; gap: 8px;
            width: 100%;
            margin-left: -6px;
            padding: 7px 6px;
            border-radius: 7px;
            border-bottom: 1px solid var(--line);
            color: var(--ink-2);
            font-size: 12px;
            text-align: left;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .follow:last-child { border-bottom: 0; }
        .follow:hover { background: var(--hover); color: var(--ink); }
        .follow svg { flex: none; color: var(--ink-3); }

        @media (prefers-reduced-motion: reduce) {
            .answer span { opacity: 1; }
            .caret { display: none; }
        }
    `;

    render(root) {
        /* One letter, not two. The faces overlap by five pixels to read as a
           stack, and at fifteen pixels across that leaves ten visible — enough
           for a letter and not enough for two, which come out as a smudge. */
        const initial = (value) => (value.trim()[0] ?? "?").toUpperCase();

        root.innerHTML = `
            <div class="wrap">
                <p class="answer" ${say(data.answer)}></p>

                <div class="actions">
                    ${["copy", "up", "undo", "open"].map((name) => `
                        <button class="icon-btn" type="button" data-act="${name}"
                                ${label(t("Action", "Aktion"))}>${icon(name, 14)}</button>`).join("")}

                    <button class="sources-btn" type="button" aria-expanded="false">
                        <span class="faces">${data.sources.map((source) =>
                            `<i>${initial(source.name.en)}</i>`).join("")}</span>
                        <span ${say(data.sourcesLabel(data.sources.length))}>${data.sourcesLabel(data.sources.length).en}</span>
                    </button>
                    <div class="rows">
                        <div class="rows-inner">
                            <div class="sources">
                                ${data.sources.map((source) => `
                                    <button class="source" type="button">
                                        <i>${initial(source.name.en)}</i>
                                        <span ${say(source.name)}>${source.name.en}</span>
                                        <span class="where">${source.where}</span>
                                    </button>`).join("")}
                            </div>
                        </div>
                    </div>
                </div>

                <div class="follows">
                    <p ${say(data.followLabel)}>${data.followLabel.en}</p>
                    ${data.follows.map((follow) => `
                        <button class="follow" type="button">
                            ${icon("plus", 13)}<span ${say(follow)}>${follow.en}</span>
                        </button>`).join("")}
                </div>
            </div>
        `;

        const answer = root.querySelector(".answer");
        const sources = root.querySelector(".sources-btn");
        const rows = root.querySelector(".rows");
        rows.inert = true;

        sources.addEventListener("click", () => {
            const open = sources.getAttribute("aria-expanded") === "true";
            sources.setAttribute("aria-expanded", String(!open));
            rows.inert = open;
        });

        /* The undo button is the replay: the one action in the row that can
           honestly do something here, so it does the thing the panel is about. */
        root.querySelector('[data-act="undo"]').addEventListener("click", () => this.stream(answer));

        this.stream(answer);
    }

    /* Rebuilt from the text on the node, so a language switch mid-stream ends
       up streaming the other language rather than a mix of both. */
    stream(answer) {
        clearInterval(this.tick);
        const lang = this.dataset.lang === "de" ? "de" : "en";
        const words = (lang === "de" ? answer.dataset.de : answer.dataset.en).split(" ");

        answer.innerHTML = words.map((word) => `<span>${word} </span>`).join("") +
            '<span class="caret" aria-hidden="true"></span>';

        const spans = [...answer.querySelectorAll("span:not(.caret)")];
        const caret = answer.querySelector(".caret");
        let index = 0;

        this.tick = setInterval(() => {
            if (index >= spans.length) {
                clearInterval(this.tick);
                caret.hidden = true;
                return;
            }
            spans[index++].dataset.in = "";
        }, 55);
    }

    /* The base repaints [data-de] nodes, which would drop the whole stream
       back to one unsplit paragraph. Restarting it is the honest answer: the
       sentence is different, so it is being written again. */
    setLang(lang) {
        super.setLang(lang);
        const answer = this.shadowRoot?.querySelector(".answer");
        if (answer && this.tick !== undefined) this.stream(answer);
    }

    disconnectedCallback() {
        clearInterval(this.tick);
    }
}

customElements.define("bui-streaming-text", StreamingText);
