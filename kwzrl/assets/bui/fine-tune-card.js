/* ------------------------------------------------------------------------
   19 — FINE-TUNE CARD

   The inspector, with the agent's hand on it.

   Every number in it is draggable by its label. That is the one interaction
   worth getting right here: a value you can only type is a value you have to
   already know, and design is mostly not knowing — you want 12 to become
   "whatever looks right", which is a gesture, not a number. Pointer capture
   makes it work past the edge of the 40px label you started on.

   The field is still a field. Dragging is the fast way and typing is the
   exact way, and an inspector that offers only one of them is half an
   inspector.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { fineTuneCard as data, t } from "./data.js";

const marks = { row: "rows", col: "cols", grid: "grid" };

class FineTuneCard extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        /* 250 was the original's measure, and at 250 "Opacity" and its
           number do not both fit in half of it — the label is the handle, so
           it cannot be truncated, and what gave way was the value. */
        .card { width: 100%; max-width: var(--bui-measure, 280px); }

        .card__bar { justify-content: space-between; }
        .adjust { display: flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 500; }
        .adjust .badge {
            display: flex; align-items: center; justify-content: center;
            width: 18px; height: 18px;
            border-radius: 5px;
            box-shadow: inset 0 0 0 1px var(--line-strong);
            color: var(--ink-2);
        }

        .group { display: flex; flex-direction: column; gap: 8px; padding: 11px; border-bottom: 1px solid var(--line); }
        .group > p { color: var(--ink); font-size: 12px; font-weight: 500; }

        /* Three cells and a thumb that slides between them, rather than
           three buttons that each turn their own background on. The thumb
           travelling is what says these are one control. */
        .seg { position: relative; display: grid; grid-template-columns: repeat(3, 1fr);
               padding: 2px; border-radius: 8px; background: var(--field); }
        .seg .thumb {
            position: absolute; top: 2px; bottom: 2px;
            width: calc((100% - 4px) / 3);
            border-radius: 6px;
            background: var(--ground);
            box-shadow: var(--btn-lift);
            transition: transform var(--t-move) var(--ease);
        }
        .seg button {
            position: relative; z-index: 1;
            display: flex; align-items: center; justify-content: center;
            height: 24px;
            color: var(--ink-3);
            transition: color var(--t-move) var(--ease);
        }
        .seg button[aria-pressed="true"] { color: var(--accent); }

        .pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }

        .field {
            display: flex; align-items: center; gap: 2px;
            height: 26px;
            padding: 0 6px 0 0;
            border-radius: 7px;
            background: var(--field);
            transition: box-shadow var(--t-state) var(--ease);
        }
        .field:focus-within { box-shadow: inset 0 0 0 1px var(--ink-3); }

        /* The handle. ew-resize is the whole affordance — there is no room
           for a word saying "drag me" and no need for one. */
        .grip {
            flex: none;
            white-space: nowrap;
            display: flex; align-items: center; justify-content: center;
            height: 100%; min-width: 26px;
            padding: 0 5px;
            border-radius: 7px 0 0 7px;
            color: var(--ink-3);
            font-size: 11px;
            font-weight: 500;
            cursor: ew-resize;
            touch-action: none;
            user-select: none;
            transition: color var(--t-state) var(--ease), background var(--t-state) var(--ease);
        }
        .grip:hover, .field[data-dragging] .grip { color: var(--ink); background: var(--active); }

        .field input {
            flex: 1 1 auto;
            min-width: 0; width: auto;
            border: 0; background: none; outline: none;
            color: var(--ink);
            font: inherit; font-size: 12px;
            font-variant-numeric: tabular-nums;
            text-align: right;
        }
        .field .suffix { color: var(--ink-3); font-size: 11px; }

        .foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 9px 11px; }
        .foot > span { color: var(--ink-3); font-size: 12px; }
        .type {
            display: flex; align-items: center; justify-content: space-between; gap: 6px;
            min-width: 120px; height: 26px;
            padding: 0 7px;
            border-radius: 7px;
            background: var(--field);
            color: var(--ink);
            font-size: 12px;
            transition: background var(--t-state) var(--ease);
        }
        .type:hover { background: var(--active); }
        .type svg { color: var(--ink-3); }
    `;

    render(root) {
        root.innerHTML = `
            <div class="card">
                <div class="card__bar">
                    <span ${say(data.title)}>${data.title.en}</span>
                    <span class="adjust">
                        <span class="badge">${icon("wand", 12)}</span>
                        <span class="shimmer" ${say(data.adjust)}>${data.adjust.en}</span>
                    </span>
                </div>

                <div class="group">
                    <p ${say(data.layoutLabel)}>${data.layoutLabel.en}</p>
                    <div class="seg" role="group">
                        <span class="thumb" aria-hidden="true"></span>
                        ${data.layouts.map((layout, index) => `
                            <button type="button" data-at="${index}" aria-pressed="${index === 0}"
                                    ${label(layout.label)}>${icon(marks[layout.key], 15)}</button>`).join("")}
                    </div>

                    <div class="pair">
                        ${data.fields.slice(0, 2).map((field) => this.cell(field)).join("")}
                    </div>
                    <div class="pair">
                        ${data.fields.slice(2).map((field) => this.cell(field)).join("")}
                    </div>
                </div>

                <div class="foot">
                    <span ${say(data.typeLabel)}>${data.typeLabel.en}</span>
                    <button class="type" type="button" data-options="${data.types.join("|")}">
                        <span>${data.types[0]}</span>${icon("chevron", 12)}
                    </button>
                </div>
            </div>
        `;

        const seg = root.querySelector(".seg");
        const thumb = root.querySelector(".thumb");

        seg.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            seg.querySelectorAll("button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            thumb.style.transform = `translateX(${Number(button.dataset.at) * 100}%)`;
        });

        root.querySelectorAll(".field").forEach((field) => this.drag(field));

        const type = root.querySelector(".type");
        type.addEventListener("click", () => {
            const options = type.dataset.options.split("|");
            const word = type.querySelector("span");
            word.textContent = options[(options.indexOf(word.textContent) + 1) % options.length];
        });
    }

    cell(field) {
        const name = typeof field.label === "string" ? field.label : field.label.en;
        const say_ = typeof field.label === "string" ? "" : say(field.label);
        return `
            <label class="field" data-min="${field.min}" data-max="${field.max}">
                <span class="grip" role="slider" tabindex="0" aria-valuemin="${field.min}"
                      aria-valuemax="${field.max}" aria-valuenow="${field.value}"
                      ${say_ || `aria-label="${name}"`}>${name}</span>
                <input type="text" inputmode="numeric" value="${field.value}"
                       ${label(t(`${name} value`, `Wert für ${name}`))}>
                ${field.suffix ? `<span class="suffix">${field.suffix}</span>` : ""}
            </label>`;
    }

    /* Pointer capture, so the drag survives leaving the 26px handle it
       started on — without it the number stops moving the moment the pointer
       crosses into the field beside it, which feels like the control broke. */
    drag(field) {
        const grip = field.querySelector(".grip");
        const input = field.querySelector("input");
        const min = Number(field.dataset.min);
        const max = Number(field.dataset.max);
        let from = 0;
        let start = 0;

        const set = (value) => {
            const next = Math.round(Math.min(max, Math.max(min, value)));
            input.value = String(next);
            grip.setAttribute("aria-valuenow", String(next));
        };

        grip.addEventListener("pointerdown", (event) => {
            grip.setPointerCapture(event.pointerId);
            field.dataset.dragging = "";
            from = event.clientX;
            start = Number(input.value) || 0;
            event.preventDefault();
        });

        grip.addEventListener("pointermove", (event) => {
            if (field.dataset.dragging === undefined) return;
            set(start + (event.clientX - from) * ((max - min) / 180));
        });

        const stop = () => { delete field.dataset.dragging; };
        grip.addEventListener("pointerup", stop);
        grip.addEventListener("pointercancel", stop);

        grip.addEventListener("keydown", (event) => {
            const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
            if (!step) return;
            event.preventDefault();
            set((Number(input.value) || 0) + step * (event.shiftKey ? 10 : 1));
        });

        input.addEventListener("change", () => set(Number(input.value) || min));
    }
}

customElements.define("bui-fine-tune-card", FineTuneCard);
