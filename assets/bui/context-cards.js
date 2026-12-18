/* ------------------------------------------------------------------------
   10 — CONTEXT CARDS

   What the agent went and read before it said anything. The card is the
   chunk; the pill under it is the file the chunk was cut out of.

   That pill is the whole component. A retrieved passage with no provenance
   is a claim, and the difference between a system you can check and one you
   have to trust is exactly the line at the bottom of each of these. So it
   arrives a beat after the text it belongs to — first what was found, then
   where it came from — rather than being part of the same block of grey.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { contextCards as data } from "./data.js";

const paths = {
    chunk: '<path d="M5 6.5h14M5 12h14M5 17.5h9"/>',
    open: '<path d="M8.5 15.5 15.5 8.5M15.5 8.5h-5M15.5 8.5v5"/>',
};

const icon = (name, size) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

class ContextCards extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .wrap { width: 100%; max-width: var(--bui-measure, 340px); display: grid; gap: 8px; }

        .head { display: flex; align-items: center; gap: 7px; padding: 0 2px 1px; }
        .head .title { font-size: 13px; font-weight: 600; color: var(--ink); }

        .card { animation: fade-up .4s var(--ease) both; }
        .card:nth-of-type(2) { animation-delay: .1s; }

        .card__bar .name { display: flex; align-items: center; gap: 7px; min-width: 0; }
        .card__bar .name svg { color: var(--ink-3); }
        .card__bar .name span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

        .body {
            padding: 9px 12px 0;
            color: var(--ink-2);
            font-size: 12px;
            line-height: 1.55;
        }

        .foot { padding: 9px 12px 11px; }

        /* The provenance, in two parts: a hard little block with the format
           in it, and the name of the file. The block is a fill and not a
           colour — their red PDF and green CSV said nothing the three letters
           did not already say. */
        .source {
            display: inline-flex; align-items: center; gap: 7px;
            height: 26px;
            padding: 0 8px;
            border-radius: 999px;
            background: var(--inset);
            color: var(--ink-2);
            font-size: 12px;
            max-width: 100%;
            animation: fade-up .35s var(--ease) .26s both;
        }
        .card:nth-of-type(2) .source { animation-delay: .36s; }

        .source .kind[data-kind="PDF"] { background: var(--bad); }
        .source .kind[data-kind="CSV"] { background: var(--good); }

        .source .kind {
            display: flex; align-items: center; justify-content: center;
            height: 15px;
            padding: 0 3px;
            border-radius: 3px;
            background: var(--ink);
            color: var(--ground);
            font-size: 8px;
            font-weight: 700;
            letter-spacing: .04em;
        }
        .source .file { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .source .go { color: var(--ink-3); margin-left: -2px; }
    `;

    render(root) {
        root.innerHTML = `
            <div class="wrap">
                <div class="head">
                    <span class="title" ${say(data.heading)}>${data.heading.en}</span>
                    <span class="tag">${data.total}</span>
                </div>

                ${data.cards.map((card) => `
                    <article class="card">
                        <div class="card__bar">
                            <span class="name grow">${icon("chunk", 14)}<span ${say(card.title)}>${card.title.en}</span></span>
                            <span class="count" ${say(card.size)}>${card.size.en}</span>
                        </div>
                        <p class="body" ${say(card.body)}>${card.body.en}</p>
                        <div class="foot">
                            <span class="source">
                                <span class="kind" data-kind="${card.kind}">${card.kind}</span>
                                <span class="file">${card.file}</span>
                                <span class="go">${icon("open", 13)}</span>
                            </span>
                        </div>
                    </article>`).join("")}
            </div>
        `;
    }
}

customElements.define("bui-context-cards", ContextCards);
