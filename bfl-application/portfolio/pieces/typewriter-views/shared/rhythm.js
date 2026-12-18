// How a person types on a manual machine: not a metronome.
// Bursts inside familiar words, alternating hands are fast, the same finger twice is slow,
// pauses after punctuation and before long words, a shift key costs time, weak fingers hit lighter.

import { gauss } from './rand.js?v=final-r6';

const ROWS = ['qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
const FINGER = {}; // key -> [hand 0/1, finger 0..3 (pinky..index)]
const FMAP = [0, 1, 2, 3, 3, 3, 3, 2, 1, 0];
ROWS.forEach(row => [...row].forEach((k, i) => { FINGER[k] = [i < 5 ? 0 : 1, FMAP[i]]; }));
'1234567890'.split('').forEach((k, i) => { FINGER[k] = [i < 5 ? 0 : 1, FMAP[i]]; });
Object.assign(FINGER, { '-': [1, 0], "'": [1, 0], '&': [1, 3], '?': [1, 0], '!': [0, 0], ':': [1, 0], '"': [1, 0], '(': [1, 1], ')': [1, 0], '_': [1, 0], '@': [0, 1], '€': [0, 2] });

const FAST = new Set(('th he in er an re on at en nd ti es or te of ed is it al ar st to nt ng se ha as ou io le ve co me de hi ri ro ic ne ea ra ce li ch ll be ma si om ur').split(' '));
const STRENGTH = [0.76, 0.86, 1.0, 1.06]; // pinky, ring, middle, index

export function finger(ch) { return FINGER[ch.toLowerCase()] || [1, 2]; }

/** Strike force for a character (before randomness). */
export function strength(ch) {
  if (ch === ' ') return 1;
  let f = STRENGTH[finger(ch)[1]];
  if ('.,'.includes(ch)) f *= 0.92; // small slugs cut into the paper, typists go easy
  if (/[A-Z]/.test(ch)) f *= 1.05;
  return f;
}

/**
 * Milliseconds between the previous key and this one.
 * @param {string} prev previous char ('' at start)
 * @param {string} ch   this char
 * @param {string} word the word this char belongs to
 * @param {number} iInWord index inside the word
 * @param {() => number} r random source
 * @param {number} base mean interval in ms
 */
export function interval(prev, ch, word, iInWord, r, base = 175) {
  let k = 1;
  const p = prev.toLowerCase(), c = ch.toLowerCase();
  if (ch === ' ') k *= 0.85;
  else if (prev && prev !== ' ') {
    const [h0, f0] = finger(p), [h1, f1] = finger(c);
    if (p === c) k *= 1.1;
    else if (h0 !== h1) k *= 0.82;
    else if (f0 === f1) k *= 1.38;
    else k *= 1.02;
    if (FAST.has(p + c)) k *= 0.72;
  }
  if (iInWord === 0 && ch !== ' ') {
    k *= 1.18 + Math.min(word.length, 12) * 0.018; // longer words: a breath before
    if (r() < 0.035) k += 1.6 + r() * 2.8; // thinking
  }
  if (prev === '.' || prev === '?' || prev === '!' || prev === ':') k += 1.6 + r() * 1.8;
  else if (prev === ',' || prev === ';') k += 0.5 + r() * 0.7;
  if (/[A-Z]/.test(ch) && !/[A-Z]/.test(prev)) k += 0.55; // reach for shift
  if (/[0-9]/.test(ch) && !/[0-9]/.test(prev)) k += 0.35; // top row
  const jitter = Math.exp(gauss(r) * 0.2);
  return Math.max(55, base * k * jitter);
}
