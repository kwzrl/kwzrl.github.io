// What the machine types: Kilian's personal site, kwzrl.com (copy from ~/kwzrl/index.html).
// **bold** = struck twice, __underline__ = backspaced and underscored, like on paper.
// Straight apostrophes on purpose: a typewriter has no curly ones.

export const HERO = [
  { align: 'center', text: 'KILIAN WEINZIERL', after: 500 },
  { gap: 2, text: "Hey, I'm 21 and live in Regensburg, Germany.", after: 400 },
  { gap: 1, text: 'I craft the surface. The part people see, hear, and interact with.' },
];

export const PAGE = [
  { align: 'center', text: '**KILIAN WEINZIERL**' },
  { align: 'center', text: 'kwzrl.com', after: 500 },
  { gap: 2, text: "Hey, I'm 21 and live in Regensburg, Germany.", after: 500 },
  { gap: 1, text: 'I craft the surface. The part people see, hear, and interact with.', after: 300 },
  { gap: 1, text: 'It should feel good, hold up in practice and look clean. Every element earning its place.', after: 400 },
  { gap: 1, text: 'I work most days, and I design directly in code. No static mockups, no second version living in another tool.', after: 400 },
  { gap: 1, text: "I've started a handful of projects: iOS and macOS apps, web apps, a desktop app and some smaller tools. Mostly TypeScript and Swift, with Rust and Python where they fit.", after: 400 },
  { gap: 1, text: 'I left BMW in 2026 to build my own things full time. One of them is __Warning Room__, a group chat that lists the (in my opinion) most relevant AI warnings, straight from the public statements of frontier AI teams.', after: 500 },
  { gap: 2, align: 'right', text: 'Kilian' },
];

/** Underlined words that become real links once typed. */
export const LINKS = { 'Warning Room': 'https://warningroom.com', 'kwzrl.com': 'https://kwzrl.com' };

/** Plain text of a script (for the selectable / accessible layer). */
export function plain(blocks) {
  return blocks.filter(b => b.text).map(b => b.text.replace(/\*\*|__/g, '')).join('\n');
}
