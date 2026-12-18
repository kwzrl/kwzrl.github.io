/* ------------------------------------------------------------------------
   09 — RECOMMENDATION CARD

   A suggestion, what it would cost, how sure the thing is, and — the part
   that matters — what else it considered.

   "Alternatives" is not a courtesy button. A recommendation with no visible
   second option is an instruction wearing a question mark, and the only way
   to disagree with it is to do nothing. Opening the drawer is what turns it
   back into a choice, which is why the drawer is part of the card rather
   than a link to somewhere else.

   Their confidence is a word in a colour. Here it is the word and a row of
   three bars, because length is the one encoding of an amount that needs no
   key printed beside it.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { recommendationCard as data, t } from "./data.js";

class RecommendationCard extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .card { position: relative; width: 100%; max-width: var(--bui-measure, 366px); }

        .pad { padding: 13px 13px 14px; }
        .title { display: block; padding-right: 22px; color: var(--ink); font-size: 13px; font-weight: 500; }
        .lead { margin-top: 7px; color: var(--ink-2); font-size: 12px; line-height: 1.65; }

        /* A figure quoted inside the sentence, marked as a figure. */
        .value {
            display: inline-block;
            margin: 0 1px;
            padding: 1px 5px;
            border-radius: 5px;
            background: var(--good-tint);
            color: var(--good);
            font-size: 12px;
            font-weight: 500;
            font-variant-numeric: tabular-nums;
        }

        .dismiss { position: absolute; right: 9px; top: 9px; z-index: 1; }

        .rows { display: grid; grid-template-rows: 0fr; opacity: 0;
                transition: grid-template-rows var(--t-reveal) var(--ease), opacity var(--t-reveal) var(--ease); }
        .rows[data-open] { grid-template-rows: 1fr; opacity: 1; }
        .rows-inner { min-height: 0; overflow: hidden; }

        .others { padding: 7px 8px; border-top: 1px solid var(--line); }
        .others > p { padding: 0 6px 3px; color: var(--ink-3); font-size: 11px; font-weight: 500; }
        .other {
            display: flex; align-items: center; gap: 10px;
            width: 100%; height: 28px;
            padding: 0 6px;
            border-radius: 6px;
            text-align: left;
            transition: background var(--t-state) var(--ease);
        }
        .other:hover { background: var(--hover); }
        .other span:first-child { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis;
                                  white-space: nowrap; color: var(--ink); font-size: 12px; }
        .other .note { flex: none; color: var(--ink-3); font-size: 11px; }

        /* Wraps rather than truncates. German sets "Alternativen" and
           "Übernehmen" a good thirty pixels wider than the English, and the
           thing that loses that argument should not be the sentence saying how
           sure the agent is. */
        .foot {
            display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
            gap: 8px 12px;
            padding: 9px 11px;
            border-top: 1px solid var(--line);
            background: var(--ground);
        }
        .sure { display: flex; align-items: center; gap: 7px; min-width: 0; }
        .sure span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                     color: var(--good); font-size: 12px; font-weight: 500; }
        .buttons { display: flex; gap: 6px; flex: none; }

        /* Tighter than the shared button, and a narrower meter, because this
           footer carries three things across 340px and the first of them was
           losing its last word to an ellipsis. */
        .foot .btn { height: 26px; padding: 0 9px; font-size: 12px; }
        .foot .meter i { width: 11px; }
    `;

    render(root) {
        const { entity, confidence } = data;

        root.innerHTML = `
            <div class="card">
                <button class="icon-btn dismiss" type="button"
                        ${label(t("Dismiss", "Verwerfen"))}>${icon("close", 14)}</button>

                <div class="pad">
                    <span class="title" ${say(data.title)}>${data.title.en}</span>
                    <p class="lead">
                        <span ${say(data.lead)}>${data.lead.en}</span>
                        <span class="entity"><span class="avatar">${entity.short}</span><span ${say(entity.name)}>${entity.name.en}</span></span>
                        <span ${say(data.tail)}>${data.tail.en}</span>
                        <span class="value">${data.value}</span>.
                    </p>
                </div>

                <div class="rows">
                    <div class="rows-inner">
                        <div class="others">
                            <p ${say(data.othersLabel)}>${data.othersLabel.en}</p>
                            ${data.others.map((other) => `
                                <button class="other" type="button">
                                    <span ${say(other.text)}>${other.text.en}</span>
                                    <span class="note" ${say(other.note)}>${other.note.en}</span>
                                </button>`).join("")}
                        </div>
                    </div>
                </div>

                <div class="foot">
                    <span class="sure">
                        <span class="meter" data-tone="good" aria-hidden="true">${[1, 2, 3].map((step) =>
                            `<i${step <= confidence.level ? " data-on" : ""}></i>`).join("")}</span>
                        <span ${say(confidence.label)}>${confidence.label.en}</span>
                    </span>
                    <span class="buttons">
                        <button class="btn btn--quiet alts" type="button" aria-expanded="false"
                                ${say(data.alternatives)}>${data.alternatives.en}</button>
                        <button class="btn btn--go" type="button" ${say(data.accept)}>${data.accept.en}</button>
                    </span>
                </div>
            </div>
        `;

        const alternatives = root.querySelector(".alts");
        const rows = root.querySelector(".rows");
        rows.inert = true;

        alternatives.addEventListener("click", () => {
            const open = alternatives.getAttribute("aria-expanded") === "true";
            alternatives.setAttribute("aria-expanded", String(!open));
            rows.toggleAttribute("data-open", !open);
            rows.inert = open;
        });
    }
}

customElements.define("bui-recommendation-card", RecommendationCard);
