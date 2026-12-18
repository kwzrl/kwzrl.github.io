/* ------------------------------------------------------------------------
   14 — SIDEBAR NAV

   Their description is "collapsible workspace and chat navigation with
   gliding hover states", and the order of those three is the order of the
   work. The collapse is the piece that earns the panel: the sidebar already
   standing further up this page answers the cursor by drawing the page
   beside it, and two studies of a sidebar next to each other have to disagree
   about something. That one is about what a navigation does to the thing it
   sits next to. This one is about what it does to itself.

   The width animates and the labels do not simply go with it. Text that
   fades on the same curve as the box it is in reads as one thing shrinking;
   text that leaves first and comes back last reads as a panel closing and
   opening, which is what is happening. Eighteen hundredths for the copy
   against twenty-eight for the width, and on the way out the copy has no
   delay while on the way back it waits for the room to exist.
   --------------------------------------------------------------------- */

import { Bui, say, label } from "./index.js";
import { sidebarNav as data, projects, t } from "./data.js";

/* Their icon set is drawn as masked fills at stroke-width 2. These are
   strokes at 1.6 — the page around them is set in a grey that never reaches
   black, and a 2px mark inside it reads as bold. */
const paths = {
    aperture: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v8.4M20.3 16.2l-8.3-4.2M3.7 16.2l8.3-4.2"/>',
    chevron: '<path d="M8.5 10.5 12 14l3.5-3.5"/>',
    panel: '<rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.6"/><path d="M9.6 4.6v14.8M16.2 10l-2 2 2 2"/>',
    compose: '<path d="M4 20h4L18.8 9.2a2.7 2.7 0 0 0-3.8-3.8L4 16.2V20Z"/>',
    home: '<path d="M3.6 10.2 12 3.9l8.4 6.3V19a1.5 1.5 0 0 1-1.5 1.5h-3.9v-6H9v6H5.1A1.5 1.5 0 0 1 3.6 19v-8.8Z"/>',
    invite: '<path d="M14.6 20.4v-1.8a3.6 3.6 0 0 0-3.6-3.6H7.1a3.6 3.6 0 0 0-3.6 3.6v1.8"/><circle cx="9.1" cy="7.8" r="3.5"/><path d="M18.4 8.2v5M20.9 10.7h-5"/>',
    spark: '<path d="M12 4.4l1.9 5.2 5.2 1.9-5.2 1.9-1.9 5.2-1.9-5.2L4.9 11.5l5.2-1.9L12 4.4Z"/>',
    check: '<path d="M5.5 12.4 9.6 16.5 18.5 7.6"/>',
};

const icon = (name, size) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;

const shots = (project) => t(`${project.shots} shots`, `${project.shots} Shots`);

class SidebarNav extends Bui {
    static css = `
        /* max-content and not a width of its own: the rail states the width
           and the host follows it, so the panel's centring re-centres what is
           left as it closes. The host cannot clip — the workspace menu is a
           child of it and has to get out — so the clipping happens one level
           in, on the rail. */
        :host {
            --rail: 224px;
            --tuck: 56px;
            display: inline-block;
            width: max-content;
            height: 100%;
        }

        /* The clip that makes the collapse possible: the column inside keeps
           its full width throughout and the rail closes over it, so nothing
           reflows and no label re-wraps on the way. */
        .rail {
            position: relative;
            width: var(--rail);
            height: 100%;
            overflow: hidden;
            border-radius: 10px;
            background: var(--ground);
            /* The same hairline the studio sidebar beside it wears, so the
               two rails are edged by one decision rather than two. */
            box-shadow: 0 0 0 1px var(--frame, var(--line));
            transition: width var(--t-move) var(--ease);
        }
        .rail[data-collapsed="true"] { width: var(--tuck); }

        .col { display: flex; flex-direction: column; width: var(--rail); height: 100%; padding-bottom: 8px; }

        .copy { transition: opacity var(--t-move) var(--ease), transform var(--t-move) var(--ease); transition-delay: .1s; }
        .rail[data-collapsed="true"] .copy { opacity: 0; transform: translateX(-8px); transition-delay: 0s; }

        /* ---------- the head ---------- */
        .head { position: relative; flex: none; height: 40px; margin-bottom: 8px; }

        .ws {
            position: absolute;
            left: 8px; top: 4px;
            display: flex; align-items: center; gap: 6px;
            width: 164px; height: 32px;
            padding: 0 8px;
            border-radius: var(--radius);
            color: var(--ink-2);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease), opacity var(--t-move) var(--ease);
        }
        .ws:hover { background: var(--hover); color: var(--ink); }
        .ws[aria-expanded="true"] { background: var(--active); color: var(--ink); }
        .ws-mark { display: flex; color: var(--ink); }
        .ws-name {
            flex: 1; min-width: 0;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
            text-align: left;
            font-size: 13px; font-weight: 500;
        }
        .ws-chev { display: flex; color: var(--ink-3); transition: transform var(--t-move) var(--ease); }
        .ws[aria-expanded="true"] .ws-chev { transform: rotate(180deg); }
        .rail[data-collapsed="true"] .ws { opacity: 0; pointer-events: none; }

        .tuck, .untuck {
            position: absolute; top: 4px;
            display: flex; align-items: center; justify-content: center;
            width: 32px; height: 32px;
            border-radius: var(--radius);
            color: var(--ink-3);
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease), opacity var(--t-move) var(--ease);
        }
        .tuck { right: 8px; }
        .untuck { left: 12px; opacity: 0; pointer-events: none; }
        .untuck svg { transform: rotate(180deg); }
        .tuck:hover, .untuck:hover { background: var(--hover); color: var(--ink); }
        .rail[data-collapsed="true"] .tuck { opacity: 0; pointer-events: none; }
        .rail[data-collapsed="true"] .untuck { opacity: 1; pointer-events: auto; transition-delay: .1s; }

        /* ---------- the rows ----------
           One scroller holds both groups, so the highlight can travel from
           the fixed rows into the list without meeting a boundary. */
        .body {
            position: relative;
            flex: 1; min-height: 0;
            overflow-y: auto; overflow-x: hidden;
            scrollbar-width: thin;
            scrollbar-color: var(--line-strong) transparent;
        }

        .rows, .list { display: grid; gap: 1px; }

        .row {
            position: relative; z-index: 1;
            display: flex; align-items: center; gap: 7px;
            width: calc(var(--rail) - 16px); height: 32px;
            margin: 0 8px; padding: 0 8px;
            border-radius: var(--radius);
            color: var(--ink-2);
            font-size: 13px; font-weight: 500;
            transition: color var(--t-state) var(--ease), width var(--t-move) var(--ease);
        }
        .row:hover { color: var(--ink); }
        .row[aria-current="page"] { color: var(--ink); background: var(--active); }
        /* Clipped to the rail rather than run off it: a highlight that ends
           in mid-air is a highlight that looks broken. */
        .rail[data-collapsed="true"] .row { width: calc(var(--tuck) - 16px); }

        .row-mark { display: flex; }
        .row-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
        .badge { flex: none; font-size: 11px; font-weight: 500; color: var(--ink-3); }

        .section {
            margin: 16px 8px 5px;
            padding: 0 8px;
            font-size: 11px; font-weight: 500;
            color: var(--ink-3);
        }

        .list .row { font-weight: 450; }
        .rail[data-collapsed="true"] .section,
        .rail[data-collapsed="true"] .list { opacity: 0; transition: opacity var(--t-state) var(--ease); }

        /* ---------- the foot ---------- */
        .foot { flex: none; padding: 8px 8px 0; }
        .up {
            display: flex; align-items: center; justify-content: center; gap: 6px;
            width: calc(var(--rail) - 16px); height: 32px;
            border-radius: var(--radius);
            box-shadow: inset 0 0 0 1px var(--line-strong);
            color: var(--ink-2);
            font-size: 13px; font-weight: 500;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease), width var(--t-move) var(--ease);
        }
        .up:hover { background: var(--hover); color: var(--ink); }
        .rail[data-collapsed="true"] .up { width: 32px; }

        /* ---------- the workspace menu ----------
           Outside the rail in the tree, because the rail clips and a popover
           that is clipped by the thing it belongs to is not a popover. */
        .menu {
            position: absolute; z-index: 3;
            left: 8px; top: 42px;
            width: 196px;
            padding: 4px;
            border-radius: var(--radius-lg);
            background: var(--ground);
            box-shadow: 0 0 0 1px var(--line-strong), 0 10px 26px -8px #00000033;
            transform-origin: 20px top;
            animation: open .2s var(--ease) both;
        }
        .menu[hidden] { display: none; }
        @keyframes open { from { opacity: 0; transform: scale(.96) translateY(-4px); } }

        .mrow {
            display: flex; align-items: center; gap: 8px;
            width: 100%; height: 30px;
            padding: 0 8px;
            border-radius: 6px;
            color: var(--ink-2);
            font-size: 13px;
            transition: background var(--t-state) var(--ease), color var(--t-state) var(--ease);
        }
        .mrow:hover { background: var(--hover); color: var(--ink); }
        .mname { flex: 1; text-align: left; font-weight: 500; }
        .mmeta { color: var(--ink-3); font-size: 11px; }
        .mcheck { display: flex; color: var(--ink); opacity: 0; }
        .mrow[aria-checked="true"] { color: var(--ink); }
        .mrow[aria-checked="true"] .mcheck { opacity: 1; }
    `;

    render(root) {
        const rows = data.rows.map((row) => `
            <button class="row" type="button" data-key="${row.key}">
                <span class="row-mark">${icon(row.icon, 16)}</span>
                <span class="row-label copy" ${say(row.label)}>${row.label.en}</span>
                ${row.badge ? `<span class="badge copy">${row.badge}</span>` : ""}
            </button>`).join("");

        const chats = data.chats.map((chat, index) => `
            <button class="row" type="button" ${index === data.current ? 'aria-current="page"' : ""}>
                <span class="row-label copy" ${say(chat)}>${chat.en}</span>
            </button>`).join("");

        const menu = projects.map((project, index) => `
            <button class="mrow" type="button" role="menuitemradio" aria-checked="${index === 0}" data-project="${project.name}">
                <span class="mname">${project.name}</span>
                <span class="mmeta" ${say(shots(project))}>${shots(project).en}</span>
                <span class="mcheck">${icon("check", 14)}</span>
            </button>`).join("");

        root.innerHTML = `
            <aside class="rail" data-collapsed="false" ${label(t("Workspace navigation", "Workspace-Navigation"))}>
                <div class="col">
                    <div class="head">
                        <button class="ws" type="button" aria-haspopup="menu" aria-expanded="false">
                            <span class="ws-mark">${icon("aperture", 18)}</span>
                            <span class="ws-name copy">${projects[0].name}</span>
                            <span class="ws-chev copy">${icon("chevron", 15)}</span>
                        </button>
                        <button class="tuck" type="button" ${label(t("Collapse sidebar", "Seitenleiste einklappen"))}>${icon("panel", 17)}</button>
                        <button class="untuck" type="button" tabindex="-1" aria-hidden="true" ${label(t("Expand sidebar", "Seitenleiste ausklappen"))}>${icon("panel", 17)}</button>
                    </div>

                    <div class="body">
                        <div class="glide" aria-hidden="true"></div>
                        <div class="rows">${rows}</div>
                        <p class="section copy" ${say(data.section)}>${data.section.en}</p>
                        <nav class="list" ${label(t("Recent chats", "Letzte Chats"))}>${chats}</nav>
                    </div>

                    <div class="foot">
                        <button class="up" type="button">
                            <span class="row-mark">${icon("spark", 15)}</span>
                            <span class="copy" ${say(data.upgrade)}>${data.upgrade.en}</span>
                        </button>
                    </div>
                </div>
            </aside>
            <div class="menu" role="menu" hidden>${menu}</div>
        `;

        this.#wire(root);
    }

    #wire(root) {
        const rail = root.querySelector(".rail");
        const body = root.querySelector(".body");
        const glide = root.querySelector(".glide");
        const workspace = root.querySelector(".ws");
        const name = root.querySelector(".ws-name");
        const menu = root.querySelector(".menu");
        const list = root.querySelector(".list");
        const section = root.querySelector(".section");

        /* ---------- the travelling highlight ----------
           Measured against the scroller, which is the highlight's offset
           parent, so the numbers are already the ones it needs and stay right
           through a scroll without being recomputed. */
        const place = (row) => {
            glide.style.top = `${row.offsetTop}px`;
            glide.style.left = `${row.offsetLeft}px`;
            glide.style.width = `${row.offsetWidth}px`;
            glide.style.height = `${row.offsetHeight}px`;
            glide.style.opacity = "1";
        };

        body.addEventListener("pointerover", (event) => {
            const row = event.target.closest(".row");
            if (row) place(row);
        });

        body.addEventListener("pointerleave", () => { glide.style.opacity = "0"; });

        /* The keyboard gets the same mark. Tabbing through a list whose only
           feedback is a hover state is tabbing through an unlit room. */
        body.addEventListener("focusin", (event) => {
            const row = event.target.closest(".row");
            if (row && row.matches(":focus-visible")) place(row);
        });

        list.addEventListener("click", (event) => {
            const row = event.target.closest(".row");
            if (!row) return;
            list.querySelectorAll(".row").forEach((other) => other.removeAttribute("aria-current"));
            row.setAttribute("aria-current", "page");
        });

        /* ---------- the collapse ---------- */
        const closeMenu = () => {
            menu.hidden = true;
            workspace.setAttribute("aria-expanded", "false");
        };

        const collapse = (shut) => {
            rail.dataset.collapsed = String(shut);
            glide.style.opacity = "0";
            if (shut) closeMenu();

            /* Hidden and unreachable have to move together: a label that has
               faded out but still takes a tab stop is a trap. */
            [workspace, root.querySelector(".tuck")].forEach((control) => {
                control.tabIndex = shut ? -1 : 0;
                control.setAttribute("aria-hidden", String(shut));
            });

            const untuck = root.querySelector(".untuck");
            untuck.tabIndex = shut ? 0 : -1;
            untuck.setAttribute("aria-hidden", String(!shut));

            list.inert = shut;
            section.setAttribute("aria-hidden", String(shut));
            (shut ? untuck : root.querySelector(".tuck")).focus({ preventScroll: true });
        };

        root.querySelector(".tuck").addEventListener("click", () => collapse(true));
        root.querySelector(".untuck").addEventListener("click", () => collapse(false));

        /* ---------- the workspace ---------- */
        const outside = (event) => {
            if (event.composedPath().some((node) => node === menu || node === workspace)) return;
            closeMenu();
        };

        workspace.addEventListener("click", () => {
            const open = workspace.getAttribute("aria-expanded") === "true";
            if (open) {
                closeMenu();
                document.removeEventListener("pointerdown", outside, true);
                return;
            }
            menu.hidden = false;
            workspace.setAttribute("aria-expanded", "true");
            document.addEventListener("pointerdown", outside, true);
        });

        menu.addEventListener("click", (event) => {
            const row = event.target.closest(".mrow");
            if (!row) return;
            menu.querySelectorAll(".mrow").forEach((other) => other.setAttribute("aria-checked", "false"));
            row.setAttribute("aria-checked", "true");
            name.textContent = row.dataset.project;
            closeMenu();
            workspace.focus({ preventScroll: true });
        });

        root.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || menu.hidden) return;
            closeMenu();
            workspace.focus({ preventScroll: true });
        });
    }
}

customElements.define("bui-sidebar-nav", SidebarNav);
