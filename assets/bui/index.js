/* ------------------------------------------------------------------------
   BEAUTIFUL UI — the loader

   One module tag in the page for the whole set, rather than one per
   component. Two reasons, and neither is tidiness.

   The first is weight. The six studies already on this page are eager: six
   script tags, six modules fetched whether or not anybody scrolls that far.
   Six is fine. Twenty-seven is not — one of these components is a sixty-row
   table that is, on its own, larger than the rest of the set put together.
   So nothing here is fetched until its panel is nearly in view, and a reader
   who stops at the top of the page pays for none of it.

   The second is the stylesheet. A component that loads its own CSS with a
   <link> inside its shadow root — which is how the studies above do it —
   spends a request per component and holds its own first paint until that
   request lands. These share one sheet, fetched once, built into a
   constructed stylesheet and adopted into every root. What is left over is
   each component's own rules, and those ride along inside its module as a
   string: already downloaded by the time they are needed, and never a
   request of their own.
   --------------------------------------------------------------------- */

const asset = (file) => new URL(file, import.meta.url).href;

/* A CSSStyleSheet where the browser has them and a <style> where it does
   not. Everything above Safari 16.4 takes the first branch; the second is a
   few lines and means the page does not simply lose its components on an
   older one. Adopted sheets are ordered ahead of a root's own <style>, so the
   floor stays under the component either way round. */
const supported = "adoptedStyleSheets" in Document.prototype;

const build = (text) => {
    if (!supported) return text;
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return sheet;
};

/* Built once per class rather than once per instance: eight of these on a
   page is eight elements, not eight copies of the same rules. */
const own = (constructor) => (constructor.sheet ??= build(constructor.css));

const adopt = (root, sheets) => {
    if (supported) {
        root.adoptedStyleSheets = sheets;
        return;
    }
    root.append(...sheets.map((text) => {
        const element = document.createElement("style");
        element.textContent = text;
        return element;
    }));
};

/* Constructed once, adopted everywhere. The promise is the lock: twenty
   components asking at once still produce one fetch. */
let floor;

export const styles = () => (floor ??= fetch(asset("bui.css"))
    .then((response) => response.text())
    .then(build));

const escape = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* Both readings on the element, the way the page does it one boundary out.
   The English is written into the attribute rather than read back off the
   node later: these components re-render, and a cache of "what the text said
   the first time" does not survive that. */
export const say = (pair) => `data-en="${escape(pair.en)}" data-de="${escape(pair.de)}"`;
export const label = (pair) => `data-en-label="${escape(pair.en)}" data-de-label="${escape(pair.de)}" aria-label="${escape(pair.en)}"`;

const translate = (root, lang) => {
    root.querySelectorAll("[data-de]").forEach((element) => {
        element.textContent = lang === "de" ? element.dataset.de : element.dataset.en;
    });
    root.querySelectorAll("[data-de-label]").forEach((element) => {
        element.setAttribute("aria-label", lang === "de" ? element.dataset.deLabel : element.dataset.enLabel);
    });
};

/* ---------- what every one of them is ----------

   The base holds the three things the page needs from a component and the
   component has no opinion about: that it paints once, that it can be told
   the skin, and that it can be told the language. It reads both for itself
   on the way in, which is what covers the case these are lazy about — the
   page announced the skin long before this module existed. */
export class Bui extends HTMLElement {
    static css = "";

    async connectedCallback() {
        if (!this.shadowRoot) {
            const root = this.attachShadow({ mode: "open" });
            adopt(root, [await styles(), own(this.constructor)].filter(Boolean));
            this.render(root);
        }

        const page = document.documentElement;
        this.setTheme(page.dataset.theme === "dark");
        this.setLang(page.lang === "de" ? "de" : "en");
    }

    render() {}

    setTheme(dark) {
        this.classList.toggle("dark", dark);
    }

    setLang(lang) {
        this.dataset.lang = lang;
        if (this.shadowRoot) translate(this.shadowRoot, lang);
    }
}

/* ---------- the set ----------

   The name in the markup and the module that answers to it. Adding a
   component is one line here and one file beside this one. */
const set = {
    "bui-loading-state": () => import("./loading-state.js"),
    "bui-thinking": () => import("./thinking.js"),
    "bui-streaming-text": () => import("./streaming-text.js"),
    "bui-approval-card": () => import("./approval-card.js"),
    "bui-tool-chips": () => import("./tool-chips.js"),
    "bui-task-rows": () => import("./task-rows.js"),
    "bui-chat": () => import("./chat.js"),
    "bui-prompt-bar": () => import("./prompt-bar.js"),
    "bui-recommendation-card": () => import("./recommendation-card.js"),
    "bui-context-cards": () => import("./context-cards.js"),
    "bui-diff-table": () => import("./diff-table.js"),
    "bui-records-table": () => import("./records-table.js"),
    "bui-filter-table": () => import("./filter-table.js"),
    "bui-sidebar-nav": () => import("./sidebar-nav.js"),
    "bui-search": () => import("./search.js"),
    "bui-flowchart": () => import("./flowchart.js"),
    "bui-insight-cards": () => import("./insight-cards.js"),
    "bui-code-block": () => import("./code-block.js"),
    "bui-fine-tune-card": () => import("./fine-tune-card.js"),
    "bui-selection-actions": () => import("./selection-actions.js"),
    "bui-password-input": () => import("./password-input.js"),
    "bui-agent-screen": () => import("./agent-screen.js"),

    /* The second batch. Two of these answer a question the set already had
       an answer to — a search and a listing — which is the reason they are
       worth having rather than an argument against them. */
    "bui-search-expand": () => import("./search-expand.js"),
    "bui-notification-reveal": () => import("./notification-reveal.js"),
    "bui-tab-switch": () => import("./tab-switch.js"),
    "bui-code-preview": () => import("./code-preview.js"),
    "bui-text-highlight": () => import("./text-highlight.js"),
};

/* rootMargin is generous on purpose: a component that starts fetching as its
   panel crosses the bottom edge arrives visibly late, and the whole point of
   a panel that answers the cursor is that it is already there when the cursor
   gets to it. */
const pending = new Set(Object.keys(set));

const load = async (tag) => {
    if (!pending.has(tag)) return;
    pending.delete(tag);
    await styles();
    await set[tag]();
};

const names = Object.keys(set).join(", ");
const waiting = document.querySelectorAll(names);

if (!waiting.length) {
    /* nothing from the set is on this page */
} else if (!("IntersectionObserver" in window)) {
    waiting.forEach((element) => load(element.localName));
} else {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            observer.unobserve(entry.target);
            load(entry.target.localName);
        });
    }, { rootMargin: "600px 0px" });

    waiting.forEach((element) => observer.observe(element));
}
