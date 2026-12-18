/* ------------------------------------------------------------------------
   One set of marks for the whole collection.

   The originals draw theirs as masked fills at stroke-width 2. These are
   strokes at 1.6 on the same 24 grid: the page around them is set in a grey
   that never reaches black, and a 2px mark inside it reads as bold.

   Kept in one file rather than one per component because the set has to look
   like a set — the same chevron in nine places, drawn nine times, is nine
   slightly different chevrons by the end.
   --------------------------------------------------------------------- */

export const paths = {
    aperture: '<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v8.4M20.3 16.2l-8.3-4.2M3.7 16.2l8.3-4.2"/>',
    chevron: '<path d="M8.5 10.5 12 14l3.5-3.5"/>',
    chevronRight: '<path d="M9.5 7.5 14 12l-4.5 4.5"/>',
    left: '<path d="M14 7.5 9.5 12l4.5 4.5"/>',
    right: '<path d="M10 7.5 14.5 12 10 16.5"/>',
    panel: '<rect x="3.6" y="4.6" width="16.8" height="14.8" rx="2.6"/><path d="M9.6 4.6v14.8M16.2 10l-2 2 2 2"/>',
    compose: '<path d="M4 20h4L18.8 9.2a2.7 2.7 0 0 0-3.8-3.8L4 16.2V20Z"/>',
    home: '<path d="M3.6 10.2 12 3.9l8.4 6.3V19a1.5 1.5 0 0 1-1.5 1.5h-3.9v-6H9v6H5.1A1.5 1.5 0 0 1 3.6 19v-8.8Z"/>',
    invite: '<path d="M14.6 20.4v-1.8a3.6 3.6 0 0 0-3.6-3.6H7.1a3.6 3.6 0 0 0-3.6 3.6v1.8"/><circle cx="9.1" cy="7.8" r="3.5"/><path d="M18.4 8.2v5M20.9 10.7h-5"/>',
    spark: '<path d="M12 4.4l1.9 5.2 5.2 1.9-5.2 1.9-1.9 5.2-1.9-5.2L4.9 11.5l5.2-1.9L12 4.4Z"/>',
    check: '<path d="M5.5 12.4 9.6 16.5 18.5 7.6"/>',
    close: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>',
    file: '<path d="M6 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M13 3.5V9h5"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5h-9a2 2 0 0 0-2 2v9"/>',
    chunk: '<path d="M5 6.5h14M5 12h14M5 17.5h9"/>',
    open: '<path d="M8.5 15.5 15.5 8.5M15.5 8.5h-5M15.5 8.5v5"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.4 15.4 4.1 4.1"/>',
    edit: '<path d="M4 20h4L18.8 9.2a2.7 2.7 0 0 0-3.8-3.8L4 16.2V20Z"/>',
    run: '<path d="M8 5.4v13.2l10-6.6L8 5.4Z"/>',
    read: '<path d="M6 3.5h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 20.5v-15A1.5 1.5 0 0 1 6.5 3.5Z"/><path d="M13 3.5V9h5"/>',
    message: '<path d="M20.5 12a7.5 7.5 0 0 1-10.9 6.7L4.5 20l1.3-5.1A7.5 7.5 0 1 1 20.5 12Z"/>',
    send: '<path d="M5 12h13M12.5 6.5 19 12l-6.5 5.5"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
    clip: '<path d="M17.5 10.5 11 17a3.5 3.5 0 0 1-5-5l7-7a2.4 2.4 0 0 1 3.4 3.4l-7 7a1.3 1.3 0 0 1-1.8-1.8l6.3-6.3"/>',
    bolt: '<path d="M13.5 3.5 5.5 13.5h5l-1 7 8-10h-5l1-7Z"/>',
    branch: '<circle cx="7" cy="6.5" r="2.5"/><circle cx="7" cy="17.5" r="2.5"/><circle cx="17" cy="12" r="2.5"/><path d="M7 9v6M9.5 6.5H13a1.5 1.5 0 0 1 1.5 1.5v2M9.5 17.5H13a1.5 1.5 0 0 0 1.5-1.5v-2"/>',
    filter: '<path d="M4.5 5.5h15l-5.8 6.8v5.4l-3.4 1.8v-7.2L4.5 5.5Z"/>',
    sort: '<path d="M8 5.5v13M8 5.5 5 8.5M8 5.5l3 3M16 18.5v-13M16 18.5l3-3M16 18.5l-3-3"/>',
    tag: '<path d="M4.5 11V5.5a1 1 0 0 1 1-1H11l8 8-6.5 6.5-8-8Z"/><circle cx="8" cy="8" r="1.1"/>',
    link: '<path d="M10 14a3.5 3.5 0 0 0 5 0l3-3a3.5 3.5 0 0 0-5-5l-1 1"/><path d="M14 10a3.5 3.5 0 0 0-5 0l-3 3a3.5 3.5 0 0 0 5 5l1-1"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12l3.2 2"/>',
    grid: '<rect x="4.5" y="4.5" width="6" height="6" rx="1.4"/><rect x="13.5" y="4.5" width="6" height="6" rx="1.4"/><rect x="4.5" y="13.5" width="6" height="6" rx="1.4"/><rect x="13.5" y="13.5" width="6" height="6" rx="1.4"/>',
    rows: '<rect x="4.5" y="5.5" width="15" height="5" rx="1.4"/><rect x="4.5" y="13.5" width="15" height="5" rx="1.4"/>',
    cols: '<rect x="5.5" y="4.5" width="5" height="15" rx="1.4"/><rect x="13.5" y="4.5" width="5" height="15" rx="1.4"/>',
    wand: '<path d="M5 19 16 8M14.5 4.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1ZM19 13l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6.6-1.4Z"/>',
    undo: '<path d="M8.5 8.5 4.5 12l4 3.5M4.5 12h10a5 5 0 0 1 0 10h-3"/>',
    up: '<path d="M12 19V5.5M12 5.5 6.5 11M12 5.5 17.5 11"/>',
    ask: '<circle cx="12" cy="12" r="8.4"/><path d="M9.7 9.7a2.4 2.4 0 1 1 2.9 2.4v1.2M12 16.6h.01"/>',
    bell: '<path d="M18 10a6 6 0 1 0-12 0c0 4.9-2 6.2-2 6.2h16s-2-1.3-2-6.2Z"/><path d="M13.8 19.3a2.1 2.1 0 0 1-3.6 0"/>',
    history: '<path d="M3.6 12a8.4 8.4 0 1 0 2.4-5.9L3.6 8.5"/><path d="M3.6 4v4.5h4.5"/><path d="M12 7.6V12l3.2 2"/>',
};

export const icon = (name, size = 16, extra = "") =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
          stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"
          ${extra}>${paths[name]}</svg>`;
