/* ------------------------------------------------------------------------
   THE WORLD THESE COMPONENTS STAND IN

   The originals are all set in an ice cream shop — one workspace, one set of
   flavours, one supplier list, carried across all twenty-one. That shared
   fiction is most of what makes them read as a library rather than as
   twenty-one screenshots, so it is the part worth keeping and the part worth
   replacing: rebuilt with their data these are somebody else's demos sitting
   on this page. Rebuilt with Avo's they are twenty-one views of the thing the
   rest of the page is already about.

   Every string that a reader sees carries both languages. The text lives
   behind a shadow root, where the page's own translation pass cannot reach
   it, so the components are handed a language the same way they are handed
   a skin.
   --------------------------------------------------------------------- */

/* en first, because en is what the page is authored in. */
export const t = (en, de) => ({ en, de });

export const studio = t("Avo Studio", "Avo Studio");

/* The three films are the ones already standing in the folder panel further
   down the page. Nothing here should be a name this page has not met. */
export const projects = [
    { key: "kestrel", name: "Kestrel", shots: 96, renders: 31 },
    { key: "halcyon", name: "Halcyon", shots: 74, renders: 22 },
    { key: "mara", name: "Mara", shots: 128, renders: 44 },
];

export const sidebarNav = {
    /* The three fixed rows above the list. The count on the last one is the
       one number in the component, and it is there because an invite with a
       seat count reads as a real workspace and an invite without one reads
       as a button. */
    rows: [
        { key: "new", icon: "compose", label: t("New chat", "Neuer Chat") },
        { key: "home", icon: "home", label: t("Home", "Start") },
        { key: "invite", icon: "invite", label: t("Invite crew", "Crew einladen"), badge: "3/10" },
    ],

    section: t("Chats", "Chats"),

    /* Eight, and the last one is off-task on purpose. A list of work in which
       every line is work is a list nobody has actually used. */
    chats: [
        t("Shot list, reel two", "Shotliste, Rolle zwei"),
        t("Dailies to cut this morning", "Dailies für heute früh"),
        t("Kestrel title card", "Titelkarte für Kestrel"),
        t("Render queue summary", "Überblick Renderqueue"),
        t("Archive the Halcyon plates", "Halcyon-Platten archivieren"),
        t("Batch re-render function", "Funktion für Stapel-Rerender"),
        t("Propose grade edits", "Grading-Korrekturen"),
        t("Seagulls, for reference", "Möwen, als Referenz"),
    ],

    current: 1,
    upgrade: t("Upgrade", "Upgrade"),
};

/* ---------------------------------------------------------------------
   01 — LOADING STATE
   The pills name the shape of the mark; the label names what the shape is
   waiting for. Shapes are not sentences and keep their names in both
   languages. */
export const loadingState = {
    variants: [
        { key: "drive", pill: "Drive", label: t("Rendering", "Rendert") },
        { key: "dots", pill: "Dots", label: t("Thinking", "Denkt nach") },
        { key: "orbit", pill: "Orbit", label: t("Sampling", "Sampelt") },
        { key: "surfer", pill: "Surfer", label: t("Encoding", "Kodiert") },
    ],
};

/* ---------------------------------------------------------------------
   05 — TOOL CHIPS
   Six lines of work folded into one. The summary counts them, and the count
   is the only thing visible until somebody asks. */
export const toolChips = {
    summary: (calls, messages) => t(
        `${calls} tool calls, ${messages} messages`,
        `${calls} Tool-Aufrufe, ${messages} Nachrichten`),
    chips: [
        { kind: "read", text: t("Read plate_014.exr", "plate_014.exr gelesen") },
        { kind: "search", text: t("Searched the Halcyon plates", "Die Halcyon-Platten durchsucht") },
        { kind: "edit", text: t("Edited grade.avo", "grade.avo bearbeitet") },
        { kind: "run", text: t("Ran a 40-frame test", "40-Frame-Test gelaufen") },
        { kind: "message", text: t("Asked about the dusk pass", "Nach dem Dusk-Pass gefragt") },
        { kind: "message", text: t("Confirmed the crop", "Den Beschnitt bestätigt") },
    ],
};

/* ---------------------------------------------------------------------
   10 — CONTEXT CARDS
   What the agent went and read before it answered, with the file it came
   out of and how much of it was taken. */
export const contextCards = {
    total: 32,
    heading: t("All chunks", "Alle Abschnitte"),
    cards: [
        {
            title: t("Colour pipeline note", "Notiz zur Farbpipeline"),
            size: t("290 characters", "290 Zeichen"),
            body: t(
                "Every plate from the Halcyon shoot is graded against the dusk LUT before it reaches the editor.",
                "Jede Platte aus dem Halcyon-Dreh wird gegen die Dusk-LUT gegradet, bevor sie in den Editor geht."),
            kind: "PDF",
            file: "Halcyon grading notes.pdf",
        },
        {
            title: t("Shot velocity row", "Zeile zur Shot-Geschwindigkeit"),
            size: t("1,250 characters", "1.250 Zeichen"),
            body: t(
                "Reel two is running 18% over its render budget, and the ridge sequence accounts for most of it.",
                "Rolle zwei liegt 18% über ihrem Renderbudget, und das meiste davon geht auf die Grat-Sequenz."),
            kind: "CSV",
            file: "Render budget export.csv",
        },
    ],
};

/* ---------------------------------------------------------------------
   18 — CODE BLOCK
   Tokens rather than a string, because the highlighting has to survive being
   rebuilt without colour: each piece says what it is and the component
   decides how that is shown. `key` is a keyword, `fn` a call, `str` a
   string, and anything unmarked is plain. */
export const codeBlock = {
    file: "render.ts",
    lines: [
        [["key", "export"], ["", " "], ["key", "async"], ["", " "], ["key", "function"], ["", " "],
         ["fn", "renderBatch"], ["", "() {"]],
        [["", "  const plate = "], ["key", "await"], ["", " "], ["fn", "getPlate"], ["", "("],
         ["str", '"halcyon-014"'], ["", ");"]],
        [["", "  const graded = "], ["key", "await"], ["", " grade."], ["fn", "apply"], ["", "({ plate });"]],
        [["", "  "], ["key", "await"], ["", " queue."], ["fn", "push"], ["", "(graded, { pass: "],
         ["str", '"dusk"'], ["", " });"]],
        [["", "  "], ["key", "if"], ["", " (!graded.approved) "], ["key", "return"], ["", " "],
         ["key", "null"], ["", ";"]],
        [["", "  "], ["key", "return"], ["", " graded.frames;"]],
        [["", "}"]],
    ],

    /* The same function after the agent has been at it. */
    diff: [
        { mark: " ", text: "export async function renderBatch() {" },
        { mark: "-", text: '  const plate = await getPlate("halcyon-014");' },
        { mark: "+", text: "  const plate = await getPlate(shot.id);" },
        { mark: " ", text: "  const graded = await grade.apply({ plate });" },
        { mark: "-", text: '  await queue.push(graded, { pass: "dusk" });' },
        { mark: "+", text: "  await queue.push(graded, { pass: shot.pass });" },
        { mark: " ", text: "  return graded.frames;" },
    ],
    copy: t("Copy", "Kopieren"),
    copied: t("Copied", "Kopiert"),
};

/* ---------------------------------------------------------------------
   21 — AGENT SCREEN
   A window onto the machine the agent is working on. Drawn rather than
   photographed: a screenshot would be a picture of a product that does not
   exist, and it would be the one asset in the set that cannot follow the
   page into its other skin. */
export const agentScreen = {
    caption: t("Agent's screen", "Bildschirm des Agenten"),
    open: t("Open", "Öffnen"),
    states: [
        { key: "working", pill: t("Working", "Arbeitet") },
        { key: "loading", pill: t("Loading", "Lädt") },
    ],
    task: t("Grading reel two", "Rolle zwei wird gegradet"),
};

/* ---------------------------------------------------------------------
   02 — THINKING    Four readings of the same trace. */
export const thinking = {
    label: t("Thinking", "Denkt nach"),
    tabs: [
        { key: "steps", pill: t("Steps", "Schritte"), rows: [
            { text: t("Opened the Halcyon plates", "Die Halcyon-Platten geöffnet"), note: "24 files" },
            { text: t("Checked the dusk LUT against reel one", "Die Dusk-LUT gegen Rolle eins geprüft"), note: "match" },
            { text: t("Queued forty frames for a test pass", "Vierzig Frames für einen Testlauf eingereiht"), note: "40/40" },
        ] },
        { key: "reasoning", pill: t("Reasoning", "Begründung"), rows: [
            { text: t("Reel two runs warmer than reel one, so the same LUT will not hold across the cut.", "Rolle zwei läuft wärmer als Rolle eins, dieselbe LUT trägt über den Schnitt also nicht.") },
            { text: t("The ridge sequence is the expensive part; testing it first answers the budget question.", "Die Grat-Sequenz ist der teure Teil; sie zuerst zu testen beantwortet die Budgetfrage.") },
        ] },
        { key: "search", pill: t("Search", "Suche"), rows: [
            { text: t("grade presets, reel two", "Grading-Presets, Rolle zwei"), note: "6 hits" },
            { text: t("dusk LUT revision history", "Revisionsverlauf der Dusk-LUT"), note: "2 hits" },
            { text: t("render budget, Halcyon", "Renderbudget, Halcyon"), note: "1 hit" },
        ] },
        { key: "coding", pill: t("Coding", "Code"), rows: [
            { text: { en: "grade.apply({ plate, lut: 'dusk' })", de: "grade.apply({ plate, lut: 'dusk' })" }, mono: true },
            { text: { en: "queue.push(graded, { frames: 40 })", de: "queue.push(graded, { frames: 40 })" }, mono: true },
        ] },
    ],
};

/* ---------------------------------------------------------------------
   03 — STREAMING TEXT    An answer being written, with its receipts. */
export const streamingText = {
    answer: t(
        "Reel two is running 18% over its render budget. Almost all of the overrun is the ridge sequence, which is being re-graded on every pass instead of caching.",
        "Rolle zwei liegt 18% über ihrem Renderbudget. Fast der gesamte Überhang ist die Grat-Sequenz, die bei jedem Durchgang neu gegradet wird, statt zwischengespeichert zu werden."),
    sourcesLabel: (n) => t(`${n} sources`, `${n} Quellen`),
    sources: [
        { name: t("Render log", "Renderlog"), where: "avo/logs" },
        { name: t("Shot database", "Shot-Datenbank"), where: "avo/shots" },
        { name: t("Dailies notes", "Dailies-Notizen"), where: "avo/notes" },
    ],
    followLabel: t("Follow-ups", "Anschlussfragen"),
    follows: [
        t("Which shots are cached already?", "Welche Shots sind schon gecacht?"),
        t("Compare reel one and reel two", "Rolle eins und Rolle zwei vergleichen"),
    ],
};

/* ---------------------------------------------------------------------
   04 — APPROVAL CARD    The question asked before anything is done. */
export const approvalCard = {
    total: 3,
    index: 1,
    question: t("How many passes should we run?", "Wie viele Durchgänge sollen wir fahren?"),
    options: [
        t("One: dusk only", "Einen: nur Dusk"),
        t("Two: dusk and dawn", "Zwei: Dusk und Dawn"),
        t("Every pass in the preset", "Jeden Durchgang des Presets"),
    ],
    other: t("Something else…", "Etwas anderes …"),
    skip: t("Skip", "Überspringen"),
    go: t("Continue", "Weiter"),
};

/* ---------------------------------------------------------------------
   06 — TASK ROWS    What is running, what failed, what is done. */
export const taskRows = {
    tasks: [
        { state: "done", title: t("Verified plate checksums", "Prüfsummen der Platten verifiziert"),
          note: t("24 plates", "24 Platten"), status: t("Completed", "Fertig"), steps: [
            { text: t("Matched shot and reel ids", "Shot- und Rollen-IDs abgeglichen"), note: "24/24" },
            { text: t("Flagged missing frames", "Fehlende Frames markiert"), note: "0" },
        ] },
        { state: "running", title: t("Build the re-render list", "Re-Render-Liste bauen"),
          note: t("7 shots", "7 Shots"), status: t("In progress", "Läuft"), steps: [
            { text: t("Reading the render log", "Renderlog wird gelesen"), note: "3 files" },
            { text: t("Scoring overrun risk", "Überhang-Risiko wird bewertet"), note: "68%" },
        ] },
        { state: "open", title: t("Draft the notes for dailies", "Dailies-Notizen entwerfen"),
          note: t("2 messages", "2 Nachrichten"), status: t("Queued", "Wartet"), steps: [
            { text: t("Ridge sequence follow-up", "Nachfassen zur Grat-Sequenz"), note: "draft" },
            { text: t("Dusk pass note", "Notiz zum Dusk-Pass"), note: "draft" },
        ] },
    ],
    views: [{ key: "capsules", pill: t("Capsules", "Kapseln") }, { key: "list", pill: t("List", "Liste") }],
};

/* ---------------------------------------------------------------------
   07 — CHAT    Two threads, a reply with its working shown, a composer. */
export const chat = {
    tabs: [t("Reel two", "Rolle zwei"), t("Plates", "Platten")],
    ask: t("Compare reel two to reel one", "Rolle zwei mit Rolle eins vergleichen"),
    turns: [
        { tools: [t("Render log", "Renderlog"), t("Shot data", "Shot-Daten")], took: "4s",
          text: t("Pulled three passes of reel two for comparison.", "Drei Durchgänge von Rolle zwei zum Vergleich geholt.") },
        { tools: [t("Comparison", "Vergleich"), t("Trend", "Trend")], took: "2s",
          text: t("Reel two is 12% slower, and almost all of it lands in the ridge sequence.", "Rolle zwei ist 12% langsamer, und fast alles davon fällt in die Grat-Sequenz.") },
    ],
    placeholder: t("Prompt, or tag a shot with @", "Prompt, oder einen Shot mit @ markieren"),
};

/* ---------------------------------------------------------------------
   08 — PROMPT BAR    The one component on the page people actually type in. */
export const promptBar = {
    placeholder: t("Write a message…", "Nachricht schreiben …"),
    model: "Avo 1",
    models: ["Avo 1", "Avo 1 Draft", "Avo 1 Max"],
    shapes: [{ key: "round", pill: t("Rounded", "Rund") }, { key: "boxed", pill: t("Boxed", "Eckig") }],
    commands: [
        { key: "@", label: t("Tag a shot", "Shot markieren") },
        { key: "/", label: t("Run a command", "Befehl ausführen") },
    ],
};

/* ---------------------------------------------------------------------
   09 — RECOMMENDATION CARD    A suggestion, how sure it is, and the way out. */
export const recommendationCard = {
    title: t("Want me to re-render the ridge sequence?", "Soll ich die Grat-Sequenz neu rendern?"),
    lead: t("Re-render", "Neu rendern"),
    entity: { short: "RS", name: t("Ridge sequence", "Grat-Sequenz") },
    tail: t("at the cached dusk pass, which takes", "im gecachten Dusk-Pass, das dauert"),
    value: "1h 40m",
    confidence: { level: 3, label: t("High confidence", "Hohe Konfidenz") },
    othersLabel: t("Other options", "Andere Möglichkeiten"),
    others: [
        { text: t("Re-grade without re-rendering", "Neu graden, ohne neu zu rendern"), note: t("Needs review", "Zu prüfen") },
        { text: t("Full re-render across the reel", "Komplettes Re-Render der Rolle"), note: t("No signal", "Kein Signal") },
    ],
    alternatives: t("Alternatives", "Alternativen"),
    accept: t("Accept", "Übernehmen"),
};

/* ---------------------------------------------------------------------
   11 — DIFF TABLE    Edits proposed across a table, still reversible. */
export const diffTable = {
    title: t("Proposed shot cleanup", "Shot-Bereinigung"),
    columns: [t("Shot", "Shot"), t("Sequence", "Sequenz"), t("Plate", "Platte")],
    rows: [
        { mark: " ", cells: ["Ridge 12", "Ridge", "plate_012"] },
        { mark: "-", cells: ["Ridge 14", "Ridge", "plate_014a"] },
        { mark: "+", cells: ["Ridge 14", "Ridge", "plate_014b"] },
        { mark: " ", cells: ["Tower 03", "Tower", "plate_031"] },
        { mark: "-", cells: ["Tower 04", "Tower", "n/a"] },
    ],
    apply: t("Apply 3 edits", "3 übernehmen"),
    reject: t("Reject", "Verwerfen"),
};

/* ---------------------------------------------------------------------
   13 — FILTER TABLE    Chips that reorganise the rows under them. */
export const filterTable = {
    columns: [t("Task", "Aufgabe"), t("Date", "Datum"), t("Status", "Status"), t("Owner", "Zuständig")],
    filters: [
        { key: "all", label: t("All", "Alle") },
        { key: "todo", label: t("To do", "Offen") },
        { key: "doing", label: t("In progress", "Läuft") },
        { key: "done", label: t("Completed", "Fertig") },
    ],
    rows: [
        { state: "done", task: t("Ingest the Halcyon plates", "Halcyon-Platten einlesen"), date: "12 Sep", who: "Noor" },
        { state: "doing", task: t("Grade the ridge sequence", "Grat-Sequenz graden"), date: "13 Sep", who: "Jonas" },
        { state: "doing", task: t("Cache the dusk pass", "Dusk-Pass cachen"), date: "13 Sep", who: "Mara" },
        { state: "todo", task: t("Cut the dailies", "Dailies schneiden"), date: "14 Sep", who: "Noor" },
        { state: "todo", task: t("Send the reel two note", "Notiz zu Rolle zwei"), date: "15 Sep", who: "Jonas" },
    ],
};

/* ---------------------------------------------------------------------
   15 — SEARCH    A command field with an empty state behind it. */
export const search = {
    placeholder: t("Search shots…", "Shots suchen …"),
    empty: t("Nothing matches that.", "Dazu passt nichts."),
    commands: [
        t("Forecast the render budget", "Renderbudget prognostizieren"),
        t("Find plates without a grade", "Platten ohne Grading finden"),
        t("Compare reel one and reel two", "Rolle eins und Rolle zwei vergleichen"),
        t("Draft a dailies note", "Dailies-Notiz entwerfen"),
        t("Check the render queue", "Renderqueue prüfen"),
    ],
};

/* ---------------------------------------------------------------------
   16 — FLOWCHART    A trigger and a condition, on a canvas. */
export const flowchart = {
    triggerLabel: t("Trigger", "Auslöser"),
    trigger: {
        title: t("New plate ingested", "Neue Platte eingelesen"),
        note: t("Runs when a plate lands in the library", "Läuft, wenn eine Platte in der Library ankommt"),
    },
    conditionLabel: t("If / Else", "Wenn / Sonst"),
    ifWord: t("If", "Wenn"),
    andWord: t("and", "und"),
    isWord: t("is", "ist"),
    subject: t("plate", "Platte"),
    /* Both halves of each clause open: a control drawn with a chevron and
       nothing behind it is a control that lies. */
    fields: ["sequence", "pass", "shot", "reel"],
    clauses: [
        { field: t("sequence", "Sequenz"), value: "Ridge", options: ["Ridge", "Tower", "Dusk"] },
        { field: t("pass", "Durchgang"), value: t("dusk", "Dusk"), options: ["dusk", "dawn", "flat"] },
    ],
};

/* ---------------------------------------------------------------------
   17 — INSIGHT CARDS    Three readings, one at a time, with the figures. */
export const insightCards = {
    heading: t("Insights", "Erkenntnisse"),
    cards: [
        { lead: t("The slowest sequence in", "Die langsamste Sequenz in"), scope: "Halcyon",
          tail: t("is Ridge: 18% over, or 1h 40m", "ist Ridge: 18% drüber, also 1h 40m"),
          series: [
            /* Which way a number reads is not decided by its sign — eighteen
               percent more render time is bad and twenty-six minutes less is
               good, and both of those are the opposite of what the arithmetic
               suggests. So each series says which it is. */
            { name: t("Ridge", "Ridge"), change: "+18.0%", figure: "1h 40m", tone: "bad",
              points: [12, 18, 15, 22, 26, 24, 31, 34, 30, 38, 42, 40] },
            { name: t("Tower", "Tower"), change: "-4.4%", figure: "-22m", tone: "good",
              points: [30, 28, 29, 26, 27, 24, 25, 22, 23, 21, 20, 19] },
        ] },
        { lead: t("The cheapest win in", "Der billigste Gewinn in"), scope: "Halcyon",
          tail: t("is caching the dusk pass: 26m back", "ist das Cachen des Dusk-Passes: 26m zurück"),
          series: [
            { name: t("Dusk pass", "Dusk-Pass"), change: "-26m", figure: "cached", tone: "good",
              points: [40, 38, 36, 30, 28, 22, 20, 18, 14, 12, 10, 9] },
        ] },
        { lead: t("The steadiest reel in", "Die gleichmäßigste Rolle in"), scope: "Halcyon",
          tail: t("is reel one: within 2% all week", "ist Rolle eins: die ganze Woche innerhalb von 2%"),
          series: [
            { name: t("Reel one", "Rolle eins"), change: "+0.8%", figure: "steady", tone: "flat",
              points: [22, 23, 22, 23, 22, 23, 22, 22, 23, 22, 23, 22] },
        ] },
    ],
};

/* ---------------------------------------------------------------------
   19 — FINE-TUNE CARD    The inspector, with the agent's hand on it. */
export const fineTuneCard = {
    title: t("Shot card", "Shot-Karte"),
    adjust: t("Adjust", "Anpassen"),
    layoutLabel: t("Layout", "Layout"),
    layouts: [
        { key: "row", label: t("row layout", "Zeilen-Layout") },
        { key: "col", label: t("column layout", "Spalten-Layout") },
        { key: "grid", label: t("grid layout", "Raster-Layout") },
    ],
    fields: [
        { key: "w", label: "W", value: 248, min: 120, max: 420 },
        { key: "h", label: "H", value: 156, min: 80, max: 320 },
        { key: "radius", label: t("Radius", "Radius"), value: 12, min: 0, max: 28 },
        { key: "opacity", label: t("Opacity", "Deckkraft"), value: 100, min: 0, max: 100, suffix: "%" },
    ],
    typeLabel: t("Type", "Schrift"),
    types: ["Inter", "Inria Serif", "Geist Mono"],
};

/* ---------------------------------------------------------------------
   20 — SELECTION ACTIONS    Highlight a line and hand it over. */
export const selectionActions = {
    passage: t(
        "Ridge holds the top of the render queue all week. Cache the dusk pass before the Thursday cut and the sequence comes back inside budget, which also buys reel one a clean night.",
        "Ridge steht die ganze Woche oben in der Renderqueue. Cache den Dusk-Pass vor dem Donnerstagsschnitt, dann liegt die Sequenz wieder im Budget und Rolle eins bekommt eine saubere Nacht dazu."),
    hint: t("Select any part of this and hand it to the agent.", "Markiere einen Teil davon und gib ihn dem Agenten."),
    describe: t("Describe edits", "Änderung beschreiben"),
    /* Two out in front and three behind the chevron. A toolbar that shows you
       five equal verbs has decided that all five are equally likely, which is
       never true — explain and improve are what people reach for. */
    actions: [
        { key: "explain", icon: "ask", label: t("Explain", "Erklären") },
        { key: "improve", icon: "spark", label: t("Improve", "Verbessern") },
    ],
    more: [
        t("Shorten", "Kürzen"), t("Tone", "Ton"), t("Grammar", "Grammatik"),
    ],
};

/* ---------------------------------------------------------------------
   12 — RECORDS TABLE    The big one. Sixty rows, generated: sixty rows of
   hand-written markup is how their page ended up forty percent one
   component. */
const sequences = ["Ridge", "Tower", "Dusk", "Harbour", "Vault", "Marsh"];
const tagSets = [["grade", "cached"], ["plate"], ["grade", "retake"], ["cached"], ["plate", "retake"], ["grade"]];

export const recordsTable = {
    columns: [t("Shot", "Shot"), t("Tags", "Tags"), t("Last render", "Letzter Render"),
              t("Coverage", "Abdeckung"), t("Files", "Dateien")],
    rows: Array.from({ length: 60 }, (_, index) => ({
        shot: `${sequences[index % sequences.length]} ${String(index + 1).padStart(2, "0")}`,
        tags: tagSets[index % tagSets.length],
        when: `${(index % 27) + 1} Sep`,
        coverage: 1 + ((index * 7) % 4),
        files: 2 + ((index * 3) % 9),
    })),
    selected: t("selected", "ausgewählt"),
};

/* ---------------------------------------------------------------------
   THE SECOND BATCH

   Five more of theirs, and the first two of them do a job the set already
   has somebody for. That is the interesting part rather than an oversight:
   a search that is a field, and a search that is a button until you need a
   field; a listing drawn as a picture of code, and a listing you hand a
   string to. Kept side by side because the pair says more about the
   decision than either says alone. */

/* ---------------------------------------------------------------------
   23 — SEARCH EXPAND
   Five terms and a cap of six, so the sixth thing anybody types pushes the
   oldest off the end where it can be watched happening. A recents list that
   silently grows forever is a recents list nobody has used twice. */
export const searchExpand = {
    placeholder: t("Search the studio…", "Im Studio suchen …"),
    open: t("Open search", "Suche öffnen"),
    field: t("Search", "Suchen"),
    clear: t("Clear the field", "Feld leeren"),
    recent: t("Previous searches", "Zuletzt gesucht"),
    matches: t("Matches", "Treffer"),
    none: t("Nothing under that name", "Nichts unter diesem Namen"),
    terms: [
        t("dusk grade pass", "dusk grading"),
        t("kestrel title card", "titelkarte kestrel"),
        t("halcyon plates", "halcyon platten"),
        t("render queue", "renderqueue"),
        t("seagulls, for reference", "möwen, als referenz"),
    ],
};

/* ---------------------------------------------------------------------
   24 — NOTIFICATION REVEAL
   Ten minutes, because a notice with a number in it is a notice you can act
   on and one without is an interruption. */
export const notificationReveal = {
    trigger: t("Show notification", "Benachrichtigung zeigen"),
    title: t("Dailies in ten minutes", "Dailies in zehn Minuten"),
    dismiss: t("Dismiss", "Schließen"),
};

/* ---------------------------------------------------------------------
   25 — TABS
   Three readings of one morning: what came in, what it looks like, what it
   cost. The shapes under the three have to differ — a capsule that travels
   between three panels of the same grey is a capsule travelling for no
   reason. */
export const tabSwitch = {
    tabs: [
        { key: "dailies", label: t("Dailies", "Dailies") },
        { key: "frames", label: t("Frames", "Bilder") },
        { key: "renders", label: t("Renders", "Renders") },
    ],

    /* Six frames, and they are the six the folder panel further up the page
       is already holding. That panel sits above this one, so by the time
       anybody reaches these tabs the browser has them; a contact sheet of
       real frames costs this component nothing and a contact sheet of grey
       rectangles is indistinguishable from a component that has not
       finished loading. */
    shots: [
        { code: "118A", file: "snow-peaks-cloud-roll.webp" },
        { code: "118B", file: "riders-misty-ridge-tower.webp" },
        { code: "204C", file: "pool-terrace-peak-dusk.webp" },
        { code: "204D", file: "arch-desert-lanterns.webp" },
        { code: "061B", file: "river-bend-dusk.webp" },
        { code: "077A", file: "sun-disk-ridge-climb.webp" },
    ],

    dailies: [
        { at: 0, title: t("Ridge, dusk pass", "Ridge, Dusk-Pass"), when: t("7 min", "7 Min") },
        { at: 2, title: t("Tower, plate only", "Tower, nur Platte"), when: t("22 min", "22 Min") },
        { at: 4, title: t("Harbour, retake", "Harbour, Neuaufnahme"), when: t("1 hr", "1 Std") },
        { at: 5, title: t("Marsh, second unit", "Marsh, zweite Einheit"), when: t("3 hr", "3 Std") },
    ],

    renders: [
        { at: 0, name: t("Ridge", "Ridge"), cost: "4m 12s" },
        { at: 2, name: t("Tower", "Tower"), cost: "2m 48s" },
        { at: 4, name: t("Harbour", "Harbour"), cost: "9m 03s" },
        { at: 5, name: t("Marsh", "Marsh"), cost: "1m 30s" },
    ],
};

/* ---------------------------------------------------------------------
   26 — CODE PREVIEW
   Twelve lines and six of them shown, so the button under the block has a
   number to say. Stored as a string rather than as tokens: the whole point
   of this one, against the code block already in the set, is that it is
   handed source and works out the marking itself. */
export const codePreview = {
    file: "queue.ts",
    lang: "ts",
    preview: 6,
    source: [
        "export async function drain(queue: Queue) {",
        "  // one pass, never more than the box holds",
        "  const budget = Math.min(queue.depth, 8);",
        "",
        "  for (let done = 0; done < budget; done++) {",
        "    const shot = queue.take();",
        "    if (!shot) break;",
        "    const out = await render(shot, \"dusk\");",
        "    await store.put(shot.id, out);",
        "  }",
        "  return { left: queue.depth };",
        "}",
    ].join("\n"),
    copy: t("Copy code", "Code kopieren"),
    copied: t("Copied", "Kopiert"),
    more: (count) => t(`Show ${count} more`, `${count} weitere zeigen`),
    less: t("Show less", "Weniger zeigen"),
};

/* ---------------------------------------------------------------------
   27 — TEXT HIGHLIGHT
   One phrase in a paragraph, marked in pen, and the frame it names under it.
   The sentence has to be one somebody would actually write down, because a
   highlighter over lorem ipsum is a highlighter over nothing. */
export const textHighlight = {
    /* The marked phrase is the last thing in the sentence, and that is a
       layout decision rather than a writing one: the frame hangs off the
       line the mark is on, and a mark in the middle of a paragraph puts the
       picture over the two lines you were about to read. */
    lead: t(
        "Eleven seconds nobody had asked for, and the only frames in the reel that were not a plan: ",
        "Elf Sekunden, die niemand bestellt hatte, und die einzigen Bilder der Rolle, die kein Plan waren: ",
    ),
    mark: t("the fox at the treeline", "der Fuchs am Waldrand"),
    tail: t(".", "."),
    frame: "snow-forest-fox-sunrise.webp",
    alt: t("A fox at the treeline at sunrise", "Ein Fuchs am Waldrand bei Sonnenaufgang"),
};
