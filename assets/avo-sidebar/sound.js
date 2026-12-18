'use client';
/**
 * navSound — the track behind the [ Sound ] toggle in the nav and the sidebar.
 *
 * ONE <audio> element for the whole app, built on the first press and never
 * before: an element nobody asked for still pulls 10MB down the wire. It loops,
 * so the ten minutes restart from the top instead of falling silent, and it
 * lives in module scope, so a client-side route change never interrupts it.
 *
 * The element plays straight out, with no Web Audio graph in front of it. The
 * tile's dot grid keeps its own CSS timing and is not a meter.
 *
 * The press itself answers with a short blip, so the button confirms itself
 * before the track has faded up.
 */
const SRC = new URL('./decoherence.mp3', import.meta.url).href;
// Background level, not foreground: the visitor asked for a room tone, not a
// player.
const VOLUME = 0.7;
// A hard cut on a sustained track reads as a glitch, both directions.
const FADE_MS = 320;
let audio = null;
let on = false;
let fadeToken = 0;
const stateListeners = new Set();
// The blip is synthesized rather than loaded from a file: a file has to be
// fetched, and feedback that arrives whenever a request returns is not
// feedback. Two oscillators' worth of code lands on the frame of the press.
let blipCtx = null;
// Rising on, falling off — the direction is the whole message, so the press
// says WHICH way it went and not merely that it registered.
function blip(rising) {
    try {
        const AC = window.AudioContext ??
            window.webkitAudioContext;
        if (!AC)
            return;
        const ctx = (blipCtx ?? (blipCtx = new AC()));
        // Its own context, so it never waits on the track and the track never waits
        // on it.
        if (ctx.state === 'suspended')
            void ctx.resume();
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        // A low-passed sweep an octave down from where this started: the blip should
        // sit under the track, not over it.
        const tone = ctx.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.setValueAtTime(700, t);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(rising ? 300 : 280, t);
        osc.frequency.exponentialRampToValueAtTime(rising ? 520 : 160, t + 0.09);
        // Ramps, never a step: a gain that starts at full clicks on its own, and a
        // click is the one thing a soft blip cannot have.
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.018, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(tone).connect(gain).connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
    }
    catch {
        // The blip is a nicety — never let it break the toggle.
    }
}
function build() {
    if (audio)
        return audio;
    audio = new Audio(SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    return audio;
}
// Ramps the element's volume. Every ramp takes a token, so a fast off→on→off
// leaves exactly one ramp running — two fades fighting over `volume` would
// stall halfway.
function fade(to, done) {
    const el = audio;
    if (!el)
        return;
    const token = ++fadeToken;
    const from = el.volume;
    // The ramp is timed off its FIRST frame, not off the press: a rAF callback
    // carries the timestamp of the frame it runs in, and a frame already under
    // way when the press lands is stamped BEFORE the press. Measured against
    // performance.now() that is a negative t, and a negative volume throws.
    let start = 0;
    const step = (now) => {
        if (token !== fadeToken)
            return;
        if (!start)
            start = now;
        const t = Math.min(1, (now - start) / FADE_MS);
        el.volume = from + (to - from) * t;
        if (t < 1)
            requestAnimationFrame(step);
        else
            done?.();
    };
    requestAnimationFrame(step);
}
export function isNavSoundOn() {
    return on;
}
export function toggleNavSound() {
    on = !on;
    const el = build();
    blip(on);
    if (on) {
        // The toggle IS the user gesture, so this is where autoplay policy lets the
        // track start.
        void el.play().catch(() => {
            on = false;
            ++fadeToken;
            el.pause();
            stateListeners.forEach((fn) => fn(false));
        });
        fade(VOLUME);
    }
    else {
        fade(0, () => {
            // A second press during the fade already restarted it; only pause if the
            // toggle is still off when the ramp lands.
            if (!on)
                el.pause();
        });
    }
    stateListeners.forEach((fn) => fn(on));
    return on;
}
export function subscribeNavSound(fn) {
    stateListeners.add(fn);
    return () => {
        stateListeners.delete(fn);
    };
}
