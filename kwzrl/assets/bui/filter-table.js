/* ------------------------------------------------------------------------
   13 — FILTER TABLE

   Chips that reorganise the rows under them.

   The counts are the component. A filter that does not say how many it will
   leave you with is a filter you have to click to find out about, and a row
   of chips reading All 5 · To do 2 · In progress 2 · Completed 1 has already
   answered the question most people were going to use the filter to ask.

   They are counted from the rows rather than written down beside them, so
   they cannot drift out of step with what is actually in the table — which
   is the failure mode of every hand-numbered tab strip ever shipped.
   --------------------------------------------------------------------- */

import { Bui, say } from "./index.js";
import { filterTable as data } from "./data.js";

const states = { done: "done", doing: "running", todo: "open" };

class FilterTable extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* Wider than the rest, and every column but the first is measured:
           with table-fixed the columns that state nothing split what is left
           evenly, which gave the task name the same width as a date. */
        .card { width: 100%; max-width: 470px; }

        .chips { display: flex; flex-wrap: wrap; gap: 5px; padding: 10px; border-bottom: 1px solid var(--line); }

        .chip {
            display: inline-flex; align-items: center; gap: 6px;
            height: 25px; padding: 0 9px;
            border-radius: 999px;
            color: var(--ink-2);
            font-size: 12px;
            font-weight: 500;
            box-shadow: inset 0 0 0 1px var(--line-strong);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease), box-shadow var(--t-state) var(--ease);
        }
        .chip:hover { background: var(--hover); color: var(--ink); }
        /* Pressed is a choice, so it is the accent. The count riding inside the
           chip keeps its own step down and is legible either way round. */
        .chip[aria-pressed="true"] { background: var(--accent); color: var(--accent-on); box-shadow: none; }

        .chip b { font-weight: 500; font-variant-numeric: tabular-nums; opacity: .65; }

        .table td { transition: opacity var(--t-move) var(--ease); }
        .table tbody tr[hidden] { display: none; }

        .who { display: flex; align-items: center; gap: 6px; }
        .who i {
            display: flex; align-items: center; justify-content: center;
            width: 17px; height: 17px; flex: none;
            border-radius: 50%;
            background: var(--inset);
            color: var(--ink-2);
            font-size: 8px;
            font-weight: 700;
            font-style: normal;
        }

        .state { display: flex; align-items: center; gap: 7px; }
        .state span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        tr[data-state="done"]  .state span { color: var(--good); }
        tr[data-state="doing"] .state span { color: var(--accent-ink); }

        .none { padding: 20px 10px 22px; color: var(--ink-3); font-size: 12px; text-align: center; }
        .none[hidden] { display: none; }

        /* On a phone the fourth column goes rather than the first one being
           squeezed into ellipses. Who owns a task is the thing you can most
           afford to lose from a row; what the task is, is not. */
        @media (max-width: 620px) {
            .table th:nth-child(4), .table td:nth-child(4) { display: none; }
            .table th:nth-child(2), .table td:nth-child(2) { width: 58px; }
        }
    `;

    render(root) {
        const label = (key) => data.filters.find((filter) => filter.key === key).label;

        root.innerHTML = `
            <div class="card">
                <div class="chips" role="group">
                    ${data.filters.map((filter, index) => `
                        <button class="chip" type="button" data-key="${filter.key}" aria-pressed="${index === 0}">
                            <span ${say(filter.label)}>${filter.label.en}</span><b></b>
                        </button>`).join("")}
                </div>

                <table class="table">
                    <thead><tr>
                        ${data.columns.map((column, index) =>
                            `<th${[" ", ' style="width:62px"', ' style="width:108px"', ' style="width:80px"'][index]} ${say(column)}>${column.en}</th>`).join("")}
                    </tr></thead>
                    <tbody>
                        ${data.rows.map((row) => `
                            <tr data-state="${row.state}">
                                <td ${say(row.task)}>${row.task.en}</td>
                                <td>${row.date}</td>
                                <td><span class="state"><span class="dot" data-state="${states[row.state]}"></span>
                                    <span ${say(label(row.state))}>${label(row.state).en}</span></span></td>
                                <td><span class="who"><i>${row.who.slice(0, 2).toUpperCase()}</i>${row.who}</span></td>
                            </tr>`).join("")}
                    </tbody>
                </table>

                <p class="none" hidden>…</p>
            </div>
        `;

        const rows = [...root.querySelectorAll("tbody tr")];
        const chips = [...root.querySelectorAll(".chip")];

        /* Counted off the rows, every time, so the number on the chip is a
           fact about the table rather than a claim about it. */
        chips.forEach((chip) => {
            const key = chip.dataset.key;
            const count = key === "all" ? rows.length : rows.filter((row) => row.dataset.state === key).length;
            chip.querySelector("b").textContent = String(count);
        });

        root.querySelector(".chips").addEventListener("click", (event) => {
            const chip = event.target.closest(".chip");
            if (!chip) return;
            chips.forEach((other) => other.setAttribute("aria-pressed", String(other === chip)));
            const key = chip.dataset.key;
            rows.forEach((row) => { row.hidden = key !== "all" && row.dataset.state !== key; });
            root.querySelector(".none").hidden = rows.some((row) => !row.hidden);
        });
    }
}

customElements.define("bui-filter-table", FilterTable);
