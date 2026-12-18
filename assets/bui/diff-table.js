/* ------------------------------------------------------------------------
   11 — DIFF TABLE

   Edits an agent wants to make to a table, shown before they happen.

   The same problem as the code block and the same answer, one level up:
   added and removed cannot be green and red here, so added is a solid left
   rule with a faint fill and removed is a dashed rule with the text struck
   through. The struck row is doing the most work — it is the one reading
   that is impossible to mistake for anything else, at any size, in any
   skin, for any reader.

   Both buttons are in the bar and neither is hidden. The whole value of
   proposing an edit rather than making it is that saying no costs one click.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { diffTable as data } from "./data.js";

class DiffTable extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .card { width: 100%; max-width: var(--bui-measure, 350px); }

        .card__bar { justify-content: space-between; gap: 8px; }
        .card__bar .buttons { display: flex; gap: 5px; flex: none; }
        .card__bar .btn { height: 24px; padding: 0 9px; font-size: 11px; }

        .table td:first-child { padding-left: 16px; }
        .table th:first-child { padding-left: 16px; }

        /* The mark column is drawn as a rule on the row rather than as a cell
           with a plus in it: a cell would take width from the data, and the
           rule reaches the full height of the row, which a glyph cannot. */
        .table tbody tr { position: relative; }
        .table tbody tr[data-mark="+"] { background: var(--good-tint); box-shadow: inset 3px 0 0 var(--good); }
        .table tbody tr[data-mark="-"] { background: var(--bad-tint); box-shadow: inset 3px 0 0 var(--bad); }
        .table tbody tr[data-mark="-"] td {
            color: var(--ink-3);
            text-decoration: line-through;
            text-decoration-thickness: 1px;
        }
        .table tbody tr[data-mark="-"] td:first-child { color: var(--ink-3); font-weight: 400; }

        .legend { display: flex; gap: 14px; padding: 8px 12px 10px; border-top: 1px solid var(--line); }
        .legend span { display: flex; align-items: center; gap: 6px; color: var(--ink-3); font-size: 11px; }
        .legend i { width: 3px; height: 12px; border-radius: 2px; background: var(--good); }
        .legend span:last-child i { background: var(--bad); }
    `;

    render(root) {
        root.innerHTML = `
            <div class="card">
                <div class="card__bar">
                    <span class="grow" ${say(data.title)}>${data.title.en}</span>
                    <span class="buttons">
                        <button class="btn btn--quiet" type="button" ${say(data.reject)}>${data.reject.en}</button>
                        <button class="btn btn--go" type="button" ${say(data.apply)}>${data.apply.en}</button>
                    </span>
                </div>

                <table class="table">
                    <thead><tr>${data.columns.map((column) =>
                        `<th ${say(column)}>${column.en}</th>`).join("")}</tr></thead>
                    <tbody>
                        ${data.rows.map((row) => `
                            <tr${row.mark === " " ? "" : ` data-mark="${row.mark}"`}>
                                ${row.cells.map((cell) => `<td>${cell}</td>`).join("")}
                            </tr>`).join("")}
                    </tbody>
                </table>

                <div class="legend" aria-hidden="true">
                    <span><i></i>added</span>
                    <span><i></i>removed</span>
                </div>
            </div>
        `;

        /* The legend words are the only two strings in the component that are
           not in the data, because they are naming the drawing rather than
           the table. They still translate. */
        const [added, removed] = root.querySelectorAll(".legend span");
        added.lastChild.textContent = this.dataset.lang === "de" ? "hinzugefügt" : "added";
        removed.lastChild.textContent = this.dataset.lang === "de" ? "entfernt" : "removed";
        this.legend = { added, removed };
    }

    setLang(lang) {
        super.setLang(lang);
        if (!this.legend) return;
        this.legend.added.lastChild.textContent = lang === "de" ? "hinzugefügt" : "added";
        this.legend.removed.lastChild.textContent = lang === "de" ? "entfernt" : "removed";
    }
}

customElements.define("bui-diff-table", DiffTable);
