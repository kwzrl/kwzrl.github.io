/* ------------------------------------------------------------------------
   27 — TEXT HIGHLIGHT

   A phrase in a paragraph, marked in pen, with the thing it names under it.

   The mark is a drawn shape rather than a background colour, and that is the
   whole component. A rectangle behind a phrase is typesetting — it says the
   words were laid out that way. This says somebody went over them afterwards,
   which is a different claim and the one worth making: the reader is looking
   at a paragraph with a decision on top of it. The shape is one stroke with
   the ends slightly off square and a second, darker pass at the right where
   the pen doubled back, because that is what the second pass of a highlighter
   actually looks like and the detail is free.

   It stretches. The path is drawn on a fixed grid and squashed to whatever
   the phrase measures, which is the trick that lets one hand-drawn shape
   serve every length — within reason, and the reason is that a phrase four
   times the grid's width has a visibly stretched end cap. Mark short things.

   The colour is not the original's and it is not the page's either, which is
   the one place in the set where the accent had to be refused. Theirs is a
   lime highlighter. The accent was tried first, on the principle that
   everything drawn here follows the picker in the corner — and a pale blue
   wash behind a run of words is not a highlighter, it is selected text. The
   reading is that literal: every reader has seen that exact rectangle mean
   something else ten thousand times. So the pen is --warm, which is already
   the set's colour for a thing worth looking at, and is a pen colour rather
   than an interface colour.

   And the preview, which is the argument for marking this phrase rather than
   emboldening it: a highlight is already a claim that the phrase names
   something. Hovering it shows what.

   It drops from the marked line but it is centred on the paragraph, not on
   the phrase. Centred on the phrase is the original's behaviour and it is
   right in a wide page; in a four-hundred-pixel panel a phrase that starts
   a line puts half the picture through the left wall, and how close it comes
   depends on how wide the mark happens to measure — which is a font
   fallback away from being wrong. So the line it hangs from is the mark's
   and the axis it hangs on is the panel's.
   --------------------------------------------------------------------- */

import { Bui } from "./index.js";
import { textHighlight as data } from "./data.js";

/* Their path, kept. It is a hand-drawn stroke on a 137 by 25 grid and there
   is nothing to be gained by drawing a worse one. */
const STROKE = "M0.823 22.9875C2.12222 24.6601 14.0523 22.9134 20.6665 22.8763L128.906 22.7028C130.406 22.7028 131.393"
    + " 21.5171 131.665 20.5217C132.23 17.1425 132.726 15.8892 133.13 13.4661C133.535 11.043 133.968 8.40162 134.203"
    + " 5.66436C134.217 5.49971 134.26 5.06964 134.295 4.58343C134.381 3.39728 133.639 2.52232 132.734 2.4758C116.977"
    + " 1.66595 41.6503 1.76509 35.412 1.80003L15.5684 1.91116C11.8498 1.93197 5.72888 1.36927 3.82068 2.63216C2.72881"
    + " 3.35479 2.59275 6.24212 2.32068 7.23742C1.75573 9.30088 1.72532 10.0775 1.32068 12.5006C0.916036 14.9237"
    + " 1.31844 14.4746 0.820683 17.1061C0.438628 19.1258 -0.67937 21.0533 0.823 22.9875Z";

class TextHighlight extends Bui {
    static css = `
        :host { display: grid; height: 100%; }

        /* Room for the frame to hang in, reserved on the frame and not on the
           host — the page around this zeroes the padding on anything it can
           select, and it can select the host. */
        .frame { position: relative; justify-self: center; width: 100%; padding-top: 54px; }

        .prose {
            color: var(--ink-2);
            font-size: 14px;
            line-height: 1.6;
            -webkit-user-select: text;
            user-select: text;
        }

        .mark {
            position: relative;
            display: inline-block;
            white-space: nowrap;
            cursor: pointer;
        }

        /* A little past the glyphs on every side, the way a pen overshoots. */
        .pen {
            position: absolute;
            left: -4px;
            top: -3px;
            width: calc(100% + 8px);
            height: calc(100% + 6px);
            pointer-events: none;
        }

        .pen path { fill: var(--warm); fill-opacity: .26; transition: fill-opacity var(--t-move) var(--ease); }
        .pen .again { fill-opacity: .18; }

        .mark:hover .pen path, .mark:focus-visible .pen path { fill-opacity: .36; }
        .mark:hover .pen .again, .mark:focus-visible .pen .again { fill-opacity: .22; }

        :host(.dark) .pen path { fill-opacity: .30; }
        :host(.dark) .pen .again { fill-opacity: .20; }
        :host(.dark) .mark:hover .pen path, :host(.dark) .mark:focus-visible .pen path { fill-opacity: .40; }

        /* Over the mark, not under it: the ink is the thing being read and
           the pen went on afterwards, but the pen is translucent, so the
           order that looks right is the order it actually happened in. */
        .word { position: relative; color: var(--ink); }

        /* --drop is the foot of the line the mark is on, measured rather
           than guessed: the mark is two languages and any number of panel
           widths away from being on a line anybody can predict. */
        .peek {
            position: absolute;
            left: 50%;
            top: var(--drop, 100%);
            z-index: 3;
            display: block;
            width: 200px;
            opacity: 0;
            transform: translateX(-50%) translateY(6px) scale(.94);
            filter: blur(8px);
            pointer-events: none;
            transition: opacity .18s ease-out, transform .3s cubic-bezier(.22, 1.08, .36, 1), filter .2s ease-out;
        }

        .frame[data-peek] .peek {
            opacity: 1;
            transform: translateX(-50%);
            filter: none;
        }

        .peek img {
            display: block;
            width: 100%;
            aspect-ratio: 4 / 3;
            object-fit: cover;
            border: 6px solid var(--ground);
            border-radius: 14px;
            box-shadow: 0 14px 30px #0000002e, 0 0 0 1px var(--line);
        }
    `;

    render(root) {
        root.innerHTML = `
            <div class="frame">
                <p class="prose">
                    <span class="lead"></span><span class="mark" tabindex="0" role="button" aria-describedby="peek">
                        <svg class="pen" viewBox="0 0 137 25" preserveAspectRatio="none" aria-hidden="true">
                            <mask id="again" maskUnits="userSpaceOnUse" x="124" y="0" width="13" height="25">
                                <path d="M126.6 25 129.9 0H137v25Z" fill="#fff"/>
                            </mask>
                            <path d="${STROKE}"/>
                            <path class="again" d="${STROKE}" mask="url(#again)"/>
                        </svg>
                        <span class="word"></span>
                    </span><span class="tail"></span>
                </p>
                <span class="peek" id="peek"><img alt=""></span>
            </div>
        `;

        this.lead = root.querySelector(".lead");
        this.word = root.querySelector(".word");
        this.tail = root.querySelector(".tail");
        this.shot = root.querySelector(".peek img");
        this.phrase = root.querySelector(".mark");
        this.frame = root.querySelector(".frame");

        /* The frame is forty kilobytes and most readers of this panel will
           never hover the phrase. It is fetched when the pointer arrives
           anywhere in the panel — earlier than it is needed, later than the
           panel itself, and by the time anybody has crossed three lines of
           prose to reach the mark it is there. */
        const fetchOnce = () => {
            if (this.shot.src) return;
            this.shot.src = new URL(`../avo-folder/${data.frame}`, import.meta.url).href;
        };
        this.frame.addEventListener("pointerenter", fetchOnce);

        const show = (on) => {
            if (on) fetchOnce();
            this.frame.toggleAttribute("data-peek", on);
        };

        this.phrase.addEventListener("pointerenter", () => show(true));
        this.phrase.addEventListener("pointerleave", () => show(false));
        this.phrase.addEventListener("focus", () => show(true));
        this.phrase.addEventListener("blur", () => show(false));

        /* The paragraph rewraps with the panel and with the language, and
           the line the mark ends up on moves with it. */
        this.watch = new ResizeObserver(() => this.drop());
        this.watch.observe(this.frame);

        this.words();
    }

    drop() {
        this.frame.style.setProperty("--drop", `${this.phrase.offsetTop + this.phrase.offsetHeight + 9}px`);
    }

    words() {
        const de = this.dataset.lang === "de";
        const read = (pair) => (de ? pair.de : pair.en);

        this.lead.textContent = read(data.lead);
        this.word.textContent = read(data.mark);
        this.tail.textContent = read(data.tail);
        /* The phrase names itself; what the picture is goes on the picture,
           and the mark points at it. A label on the mark would have replaced
           the words a reader can see with words about the photograph. */
        this.shot.alt = read(data.alt);
        this.drop();
    }

    setLang(lang) {
        super.setLang(lang);
        if (this.word) this.words();
    }

    disconnectedCallback() {
        this.watch?.disconnect();
    }
}

customElements.define("bui-text-highlight", TextHighlight);
