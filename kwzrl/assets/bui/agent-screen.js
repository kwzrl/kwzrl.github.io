/* ------------------------------------------------------------------------
   21 — AGENT SCREEN

   A window onto the machine somebody else is working on.

   The first version of this was a wireframe: a grey rectangle with grey bars
   in it. Faithful to the monochrome rule and wrong anyway, because the one
   thing this panel has to communicate is *that is a real screen, and someone
   else is driving it* — and a diagram of a screen communicates the opposite.

   So it is a desktop now, standing on the same painted wall the dock further
   up this page stands on. That wall is the only colour in the whole set, and
   it is here for a reason rather than for decoration: a machine has a
   wallpaper, and a machine with no wallpaper is a drawing of a machine. It
   ships in two files, light and dark, so the panel still turns the lights off
   with the rest of the page — which is what an ordinary screenshot could not
   have done.

   Everything standing on the wall is still drawn. The window is Avo, and Avo
   has no screenshots because Avo is the fiction this whole set is set in.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { icon } from "./icons.js";
import { agentScreen as data, t } from "./data.js";

class AgentScreen extends Bui {
    static css = `
        :host { display: grid; place-items: center; height: 100%; }

        .wrap { width: 100%; max-width: var(--bui-measure, 330px); margin-bottom: 26px; }

        .frame {
            position: relative;
            aspect-ratio: 16 / 10;
            overflow: hidden;
            border-radius: var(--radius-lg);
            box-shadow: 0 0 0 1px var(--frame, var(--line-strong)), 0 10px 26px -12px #00000040;
        }

        /* The wall, handed in from the page so it can be swapped with the
           skin the way the dock's is. */
        .desk {
            position: absolute;
            inset: 0;
            background: var(--inset) var(--wall) center / cover no-repeat;
        }

        /* ---------- the window on it ----------
           Percentages of the frame throughout, so the whole machine scales
           with the panel instead of being a layout that works at one width. */
        .app {
            position: absolute;
            inset: 11% 7% 9% 9%;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            border-radius: 7px;
            background: var(--ground);
            box-shadow: 0 0 0 1px #0000001f, 0 10px 22px -8px #00000040;
        }

        .bar {
            display: flex; align-items: center; gap: 3px;
            height: 15px; flex: none;
            padding: 0 6px;
            border-bottom: 1px solid var(--line);
        }
        .bar i { width: 4px; height: 4px; border-radius: 50%; background: var(--line-strong); }

        .body { flex: 1; min-height: 0; display: flex; }

        .side { width: 27%; flex: none; padding: 6px 5px; border-right: 1px solid var(--line); display: grid; gap: 5px; align-content: start; }
        .side b { display: block; height: 4px; border-radius: 2px; background: var(--line-strong); }
        .side b:first-child { width: 78%; background: var(--ink-3); }
        .side b:nth-child(2) { width: 58%; }
        .side b:nth-child(3) { width: 68%; }
        .side b:nth-child(4) { width: 46%; }

        .main { flex: 1; min-width: 0; padding: 7px; display: grid; gap: 5px; align-content: start; }
        .main > b { display: block; width: 42%; height: 4px; border-radius: 2px; background: var(--ink-3); }

        /* The thing being worked on: six stills in a grid, and one of them is
           the one the cursor is going to. */
        .stills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; margin-top: 2px; }
        .stills i {
            display: block;
            aspect-ratio: 4 / 3;
            border-radius: 3px;
            background: var(--inset);
            box-shadow: inset 0 0 0 1px var(--line);
        }
        [data-state="working"] .stills i:nth-child(5) { animation: attend 3.6s var(--ease) infinite; }

        @keyframes attend {
            0%, 42%, 100% { box-shadow: inset 0 0 0 1px var(--line); }
            56%, 86%      { box-shadow: inset 0 0 0 1.5px var(--ink-2); }
        }

        /* Somebody else's pointer, which is the whole difference between a
           screenshot of an application and a screen being used. White with a
           dark seam, so it holds up over a painting as well as over the app. */
        .cursor {
            position: absolute;
            top: 0; left: 0;
            width: 13px; height: 13px;
            opacity: 0;
        }
        .cursor svg { display: block; filter: drop-shadow(0 1px 1.5px #00000059); }
        [data-state="working"] .cursor { animation: drift 3.6s var(--ease) infinite; }

        @keyframes drift {
            0%   { opacity: 0; transform: translate(210%, 300%); }
            12%  { opacity: 1; }
            52%  { transform: translate(340%, 480%); }
            80%  { opacity: 1; transform: translate(370%, 505%); }
            100% { opacity: 0; transform: translate(370%, 505%); }
        }

        /* ---------- loading ---------- */
        [data-state="loading"] .stills,
        [data-state="loading"] .main > b,
        [data-state="loading"] .side b { background: var(--inset); box-shadow: none; }

        [data-state="loading"] .main > b,
        [data-state="loading"] .side b,
        [data-state="loading"] .stills i {
            background: linear-gradient(90deg, var(--inset) 30%, var(--line-strong) 50%, var(--inset) 70%);
            background-size: 220% 100%;
            animation: sweep 1.5s linear infinite;
        }
        [data-state="loading"] .side b:nth-child(2) { animation-delay: .1s; }
        [data-state="loading"] .side b:nth-child(3) { animation-delay: .2s; }
        [data-state="loading"] .stills i:nth-child(even) { animation-delay: .15s; }

        @keyframes sweep { from { background-position: 120% 0; } to { background-position: -120% 0; } }

        /* ---------- the way in ---------- */
        .veil {
            position: absolute; inset: 0;
            display: grid; place-items: center;
            background: #0000;
            opacity: 0;
            transition: opacity var(--t-state) var(--ease), background var(--t-state) var(--ease);
        }
        .frame:hover .veil,
        .frame:focus-within .veil { opacity: 1; background: #00000033; }

        .open {
            display: inline-flex; align-items: center; gap: 5px;
            height: 28px;
            padding: 0 11px;
            border-radius: 999px;
            background: var(--ground);
            color: var(--ink);
            font-size: 12px;
            font-weight: 500;
            box-shadow: 0 1px 3px #00000040;
            transform: translateY(3px);
            transition: transform var(--t-move) var(--ease);
        }
        .frame:hover .open, .frame:focus-within .open { transform: none; }

        /* ---------- the line under it ---------- */
        .caption { display: flex; align-items: baseline; gap: 7px; margin-top: 10px; padding: 0 2px; }
        .caption .what { font-size: 13px; font-weight: 500; color: var(--ink); }
        .caption .task { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
                         font-size: 12px; color: var(--ink-3); }

        @media (prefers-reduced-motion: reduce) {
            .cursor { opacity: 1; transform: translate(340%, 480%); }
        }
    `;

    render(root) {
        const arrow = `<svg viewBox="0 0 12 14" width="13" height="13" aria-hidden="true">
            <path d="M1 1.2 10.4 8.1H5.9l-1.2 4.5L1 1.2Z" fill="#fff" stroke="#1c1c1c" stroke-width="1.1" stroke-linejoin="round"/>
        </svg>`;

        root.innerHTML = `
            <div class="wrap">
                <div class="frame" data-state="working">
                    <div class="desk" aria-hidden="true">
                        <div class="app">
                            <div class="bar"><i></i><i></i><i></i></div>
                            <div class="body">
                                <div class="side"><b></b><b></b><b></b><b></b></div>
                                <div class="main">
                                    <b></b>
                                    <div class="stills"><i></i><i></i><i></i><i></i><i></i><i></i></div>
                                </div>
                            </div>
                        </div>
                        <span class="cursor">${arrow}</span>
                    </div>

                    <div class="veil">
                        <button class="open" type="button">
                            ${icon("open", 13)}<span ${say(data.open)}>${data.open.en}</span>
                        </button>
                    </div>
                </div>

                <p class="caption">
                    <span class="what" ${say(data.caption)}>${data.caption.en}</span>
                    <span class="task" ${say(data.task)}>${data.task.en}</span>
                </p>
            </div>

            <div class="pills" role="group" ${label(t("Screen state", "Zustand des Bildschirms"))}>
                ${data.states.map((state, index) => `
                    <button type="button" data-key="${state.key}" aria-pressed="${index === 0}"
                            ${say(state.pill)}>${state.pill.en}</button>`).join("")}
            </div>
        `;

        const frame = root.querySelector(".frame");

        root.querySelector(".pills").addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) return;
            root.querySelectorAll(".pills button").forEach((other) =>
                other.setAttribute("aria-pressed", String(other === button)));
            frame.dataset.state = button.dataset.key;
        });
    }
}

customElements.define("bui-agent-screen", AgentScreen);
