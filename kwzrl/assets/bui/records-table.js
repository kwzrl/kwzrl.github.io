/* ------------------------------------------------------------------------
   12 — RECORDS TABLE

   The big one. Sixty rows, a column that stays put, sorting, and a
   selection.

   Their version of this is, on its own, about forty percent of the markup on
   their whole page — sixty rows written out by hand. Here the rows are
   generated from the data, which is not only shorter: it is the only version
   where sorting can be a real sort rather than a second copy of the table in
   a different order.

   The first column is sticky and the rest scroll under it. That is the one
   thing a wide table on a narrow panel has to get right — scroll the name
   column away and every row becomes an anonymous line of numbers, and the
   reader has to scroll back to find out whose numbers they were.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { recordsTable as data, t } from "./data.js";

const COLUMNS = [
    { key: "shot", sort: (a, b) => a.shot.localeCompare(b.shot) },
    { key: "tags" },
    { key: "when", sort: (a, b) => Number(a.when.split(" ")[0]) - Number(b.when.split(" ")[0]) },
    { key: "coverage", sort: (a, b) => a.coverage - b.coverage },
    { key: "files", sort: (a, b) => a.files - b.files },
];

class RecordsTable extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .card { display: flex; flex-direction: column; width: 100%; max-width: var(--bui-measure, 350px); }

        .card__bar { flex: none; justify-content: space-between; gap: 8px; }
        .card__bar .picked { color: var(--ink-2); font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; }
        .card__bar .picked[hidden] { display: none; }

        /* Both axes on one element. The sticky column below needs a scroll
           container it is actually inside, and splitting the scrolls across
           two boxes is how sticky quietly stops working. */
        /* A stated height, not a share of the parent's. The panel this stands
           in sizes itself to what is in it, so a table asking the panel how
           tall it may be is asking a question whose answer is "as tall as you
           are" — and sixty rows take that literally. */
        .scroll {
            /* A header and six and a half rows. Landing on a whole row reads
               as a table that happens to end there; landing halfway through one
               is the standard way of saying there is more under it, and the
               half has to be deliberate or it reads as a clipping bug. */
            max-height: 238px;
            overflow: auto;
            scrollbar-width: thin;
            scrollbar-color: var(--line-strong) transparent;
        }

        table { width: 480px; border-collapse: separate; border-spacing: 0; text-align: left; }

        th, td {
            height: 32px;
            padding: 0 10px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 12px;
            font-weight: 400;
        }

        thead th {
            position: sticky; top: 0; z-index: 2;
            height: 30px;
            background: var(--ground);
            box-shadow: inset 0 -1px 0 var(--line);
            color: var(--ink-3);
            font-size: 11px;
            font-weight: 500;
        }

        /* The name column: sticky sideways, and a rule on its right edge that
           only appears once there is something hidden behind it. */
        th:first-child, td:first-child {
            position: sticky; left: 0;
            width: 150px;
            background: var(--ground);
            color: var(--ink);
            font-weight: 500;
        }
        thead th:first-child { z-index: 3; }
        td:first-child { z-index: 1; }
        .scroll[data-shifted] th:first-child,
        .scroll[data-shifted] td:first-child { box-shadow: 1px 0 0 var(--line); }
        .scroll[data-shifted] thead th:first-child { box-shadow: 1px 0 0 var(--line), inset 0 -1px 0 var(--line); }

        tbody tr { transition: background var(--t-state) var(--ease); }
        tbody tr:hover td { background: var(--hover); }
        tbody tr:hover td:first-child { background: var(--hover); }
        tbody tr[data-picked] td, tbody tr[data-picked] td:first-child { background: var(--active); }
        tbody td { border-bottom: 1px solid var(--line); color: var(--ink-2); }

        .name { display: flex; align-items: center; gap: 8px; }

        input[type="checkbox"] {
            width: 13px; height: 13px;
            flex: none;
            margin: 0;
            accent-color: var(--ink);
            cursor: pointer;
        }

        .sort {
            display: inline-flex; align-items: center; gap: 4px;
            color: inherit;
            font: inherit;
            transition: color var(--t-state) var(--ease);
        }
        .sort:hover { color: var(--ink); }
        .sort svg { opacity: 0; transition: opacity var(--t-state) var(--ease), transform var(--t-move) var(--ease); }
        .sort:hover svg { opacity: .45; }
        th[data-dir] .sort { color: var(--ink); }
        th[data-dir] .sort svg { opacity: 1; }
        th[data-dir="desc"] .sort svg { transform: rotate(180deg); }

        .tags { display: flex; gap: 4px; }
        .tags .tag { height: 17px; padding: 0 5px; font-size: 11px; }

        td.num { font-variant-numeric: tabular-nums; }
        .meter i { width: 9px; }
        .meter i[data-on] { background: var(--accent); }
    `;

    render(root) {
        const heads = data.columns.map((column, index) => {
            const spec = COLUMNS[index];
            const inner = `<span ${say(column)}>${column.en}</span>${spec.sort ? icon("up", 11) : ""}`;
            return `<th data-col="${spec.key}">${index === 0
                ? `<span class="name"><input type="checkbox" class="all" ${label(t("Select all shots", "Alle Shots auswählen"))}>
                     ${spec.sort ? `<button class="sort" type="button">${inner}</button>` : inner}</span>`
                : (spec.sort ? `<button class="sort" type="button">${inner}</button>` : inner)}</th>`;
        }).join("");

        root.innerHTML = `
            <div class="card">
                <div class="card__bar">
                    <span class="grow">${data.rows.length} ${data.columns[0].en}s</span>
                    <span class="picked" hidden></span>
                </div>
                <div class="scroll" tabindex="0" ${label(t("Shots table, scrolls sideways", "Shot-Tabelle, seitlich scrollbar"))}>
                    <table>
                        <thead><tr>${heads}</tr></thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        `;

        this.root = root;
        this.order = null;
        this.picked = new Set();
        this.paint();

        const scroll = root.querySelector(".scroll");
        scroll.addEventListener("scroll", () => {
            scroll.toggleAttribute("data-shifted", scroll.scrollLeft > 0);
        });

        root.querySelector("thead").addEventListener("click", (event) => {
            const button = event.target.closest(".sort");
            if (!button) return;
            const cell = button.closest("th");
            const key = cell.dataset.col;
            const dir = cell.dataset.dir === "asc" ? "desc" : "asc";
            root.querySelectorAll("th").forEach((other) => delete other.dataset.dir);
            cell.dataset.dir = dir;
            this.order = { key, dir };
            this.paint();
        });

        root.querySelector(".all").addEventListener("change", (event) => {
            if (event.target.checked) data.rows.forEach((row) => this.picked.add(row.shot));
            else this.picked.clear();
            this.paint();
        });

        root.querySelector("tbody").addEventListener("change", (event) => {
            const box = event.target.closest('input[type="checkbox"]');
            if (!box) return;
            const shot = box.closest("tr").dataset.shot;
            box.checked ? this.picked.add(shot) : this.picked.delete(shot);
            this.count();
        });
    }

    paint() {
        let rows = [...data.rows];

        if (this.order) {
            const spec = COLUMNS.find((column) => column.key === this.order.key);
            rows.sort(spec.sort);
            if (this.order.dir === "desc") rows.reverse();
        }

        this.root.querySelector("tbody").innerHTML = rows.map((row) => `
            <tr data-shot="${row.shot}"${this.picked.has(row.shot) ? " data-picked" : ""}>
                <td><span class="name">
                    <input type="checkbox"${this.picked.has(row.shot) ? " checked" : ""} aria-label="${row.shot}">
                    ${row.shot}</span></td>
                <td><span class="tags">${row.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</span></td>
                <td class="num">${row.when}</td>
                <td><span class="meter" aria-label="${row.coverage} of 4">${[1, 2, 3, 4].map((step) =>
                    `<i${step <= row.coverage ? " data-on" : ""}></i>`).join("")}</span></td>
                <td class="num">${row.files}</td>
            </tr>`).join("");

        this.count();
        this.setLang(this.dataset.lang === "de" ? "de" : "en");
    }

    /* The selection count is built in code rather than from a [data-de]
       node, so the base class walks straight past it. */
    setLang(lang) {
        super.setLang(lang);
        if (this.root) this.count();
    }

    count() {
        const picked = this.root.querySelector(".picked");
        const all = this.root.querySelector(".all");
        picked.hidden = this.picked.size === 0;
        picked.textContent = `${this.picked.size} ${this.dataset.lang === "de" ? data.selected.de : data.selected.en}`;
        all.checked = this.picked.size === data.rows.length;
        all.indeterminate = this.picked.size > 0 && this.picked.size < data.rows.length;
        this.root.querySelectorAll("tbody tr").forEach((row) => {
            row.toggleAttribute("data-picked", this.picked.has(row.dataset.shot));
        });
    }
}

customElements.define("bui-records-table", RecordsTable);
