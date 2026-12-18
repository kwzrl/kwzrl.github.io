import { defaults, wheelAt } from './avo08.js';

const byId = id => document.getElementById(id);
const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const embedded = document.documentElement.classList.contains('embed');
const mount = byId('mount');
const play = byId('play');
const down = new Map();
const stepLength = 3 / 8; // Eighth notes at 80 bpm.
let visible = true;
let scale;

function fit() {
  scale = Math.min(innerWidth / 1600, innerHeight / 1000);
  // The case occupies 1312 of the plate's 1600 pixels. Leave 72% for it
  // in the portfolio and use this same scale for dial travel and lighting.
  if (embedded) scale *= .88;
}
fit();
window.addEventListener('resize', fit);

// The buttons prevent native focus on pointerdown. Give the iframe keyboard
// focus on a real press so the next number or Space reaches the instrument.
if (embedded && window.parent !== window) {
  window.addEventListener('pointerdown', () => {
    if (!document.hasFocus()) window.focus();
  });
}

// Integrate in short substeps so the same spring works at 60 and 120 Hz.
const spring = (x = 0) => ({ x, v: 0 });
function follow(s, target, frequency, dt, damping = .8) {
  if (motion.matches || (Math.abs(s.x - target) < .0001 && Math.abs(s.v) < .001)) {
    s.v = 0;
    return s.x = target;
  }
  const steps = Math.ceil(300 * dt);
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    s.v += (frequency * (target - s.x) - 2 * damping * s.v) * frequency * h;
    s.x += s.v * h;
  }
  return s.x;
}

// A user gesture creates the audio context. Queue even the first short tap
// while Chrome connects the worklet. No sound file or timer drives playback.
let context, node, connecting;
let running = false, take = 0, start = null, elapsed = 0;
let bass = 0, lastMeter = 0;
let automatic = true;

function sendDials() {
  node?.port.postMessage({ type: 'dials', values: {
    wheel: automatic ? null : wheel.value.x,
    decay: decay.value.x,
    space: space.value.x,
  } });
}

async function connect() {
  await context.audioWorklet.addModule('./processor.js');
  node = new AudioWorkletNode(context, 'avo-08', {
    numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
  });
  node.port.onmessage = ({ data }) => {
    if (data.take === take) start = data.start;
    if (data.bass !== undefined) {
      bass = data.bass;
      lastMeter = performance.now();
    }
  };
  node.connect(context.destination);
  sendDials();
}

async function sound(message) {
  try {
    context ??= new AudioContext({ sampleRate: 48000, latencyHint: 'interactive' });
    if (context.state !== 'running') context.resume();
    if (!node) await (connecting ??= connect());
    node.port.postMessage(message);
  } catch (error) {
    connecting = null;
    setTransport(false);
    console.warn('Avo 08 needs Web Audio over HTTPS or localhost.', error);
  }
}

function setTransport(on) {
  running = on;
  start = null;
  elapsed = 0;
  play.setAttribute('aria-pressed', String(on));
  play.setAttribute('aria-label', on ? 'Stop sequence' : 'Play sequence');
}

function toggle() {
  setTransport(!running);
  sound({ type: 'transport', play: running, take: ++take });
}
play.addEventListener('click', toggle);
play.addEventListener('pointerdown', e => e.preventDefault());

function clock(now) {
  if (start === null || !running) return;
  // Follow the audio leaving the speakers, including device latency.
  const stamp = context.getOutputTimestamp();
  const heard = stamp.performanceTime
    ? stamp.contextTime + (now - stamp.performanceTime) / 1000
    : context.currentTime - context.baseLatency;
  elapsed = Math.max(elapsed, Math.min(heard, context.currentTime) - start);
}

const pitches = ['C', 'C sharp', 'D', 'E flat', 'E', 'F', 'F sharp', 'G', 'A flat', 'A', 'B flat', 'B'];
const keys = defaults.notes.map((note, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'key';
  button.setAttribute('aria-label', `Key ${i+1}, ${pitches[note % 12]}${Math.floor(note / 12) - 1}`);
  button.setAttribute('aria-keyshortcuts', i + 1);
  button.style.setProperty('--tile', -148 * i + 'px');
  button.innerHTML = '<span class="cast"></span><span class="cap"></span><span class="scan"></span><span class="lamp"></span>';
  byId('keys').append(button);
  const [cast, cap, scan, lamp] = button.children;
  const key = { button, cast, cap, scan, lamp, depth: spring(), until: 0, hot: false };

  button.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    strike(i, e.pointerId);
  });
  button.addEventListener('lostpointercapture', e => down.delete(e.pointerId));
  button.addEventListener('pointerenter', e => { key.hot = e.pointerType === 'mouse'; });
  button.addEventListener('pointerleave', () => { key.hot = false; });
  // Enter and assistive activation dispatch a click with no pointer press.
  button.addEventListener('click', e => { if (!e.detail) strike(i); });
  return key;
});

let inviteAt = 0;
function strike(i, input) {
  if (input !== undefined) down.set(input, i);
  const now = performance.now();
  keys[i].until = now + 120;
  inviteAt = now + 6000;
  sound({ type: 'note', key: i });
}

window.addEventListener('keydown', e => {
  if (!visible || document.hidden || e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  if (e.code === 'Space') {
    e.preventDefault();
    if (!e.repeat) toggle();
  } else if (/^(Digit|Numpad)[1-8]$/.test(e.code)) {
    e.preventDefault();
    if (!e.repeat) strike(Number(e.code.at(-1)) - 1, e.code);
  }
});
window.addEventListener('keyup', e => down.delete(e.code));
window.addEventListener('blur', () => down.clear());

function paintKeys(now, dt) {
  const slot = running && start !== null ? Math.floor(elapsed / stepLength) % 8 : -1;
  const phase = elapsed % stepLength;
  const held = [...down.values()];
  for (const [i, key] of keys.entries()) {
    const manual = held.includes(i) || now < key.until;
    const hit = slot === i && defaults.enabled[i];
    const pressed = manual || (hit && phase < .14);
    const depth = follow(key.depth, +pressed, pressed ? 75 : 40, dt, .72);
    if (key.lastDepth !== depth) {
      key.cap.style.transform = `translateY(${depth * 3.8}px) scale(${1 - depth * .032})`;
      key.cap.style.setProperty('--press', clamp(depth));
      key.cast.style.opacity = clamp(depth);
      key.lastDepth = depth;
    }

    // Rest steps scan at the original 14% lamp power, without moving a key.
    const scan = slot === i && !hit && !manual;
    const invitation = !motion.matches && !running && i === 0 && now > inviteAt;
    const glow = invitation ? .18 + .62 * (.5 + .5 * Math.cos(now * .0024)) ** 3 : 0;
    key.scan.style.opacity = scan ? 1 : key.hot && !running ? .74 : glow;
    key.lamp.style.opacity = manual ? 1 : hit ? 1 - .68 * (phase / stepLength) ** 2 : clamp(depth);
  }
}

// Vertical drags have fine resolution near the centre. A tangential gesture
// on the rim instead accumulates angles past the -pi / pi boundary.
const arc = Math.PI * 1.5;
const magnets = value => {
  const major = Math.round(value * 10) / 10;
  const tick = Math.round(value * 50) / 50;
  if (Math.abs(value - major) < .012) return major;
  return Math.abs(value - tick) < .004 ? tick : value;
};

function makeDial(id) {
  const el = byId(id);
  const filter = id === 'wheel';
  // Rotate the vector geometry inside its viewport. This keeps the index
  // anti-aliased when an outer iframe scales the device a second time.
  const radius = filter ? 192 : 80;
  const width = filter ? 9.92 : 7.04;
  el.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 ${2*radius} ${2*radius}" aria-hidden="true">
    <g>
      <rect x="${radius - width/2}" y="${radius*.015 + 1}" width="${width}" height="${radius*.425}" rx="2.56" fill="#ffffff85"/>
      <rect x="${radius - width/2}" y="${radius*.015}" width="${width}" height="${radius*.425}" rx="2.56" fill="#201e1c"/>
    </g>
  </svg>`);
  const dial = {
    el, rotor: el.querySelector('.rotor'), glint: el.querySelector('.glint'),
    index: el.querySelector('g'), radius, press: spring(),
    value: spring(defaults[id]), goal: defaults[id], filter, drag: null,
  };
  function set(value) {
    if (filter && automatic) {
      automatic = false;
      sendDials();
    }
    dial.goal = clamp(value);
  }
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || dial.drag) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const x = e.clientX - cx, y = e.clientY - cy;
    el.setPointerCapture(e.pointerId);
    el.classList.add('dragging');
    dial.drag = {
      pointer: e.pointerId, cx, cy, x, y, start: dial.value.x,
      angle: Math.atan2(y, x), turn: 0, circular: false, radius: rect.width / 2,
    };
  });
  el.addEventListener('pointermove', e => {
    const d = dial.drag;
    if (!d || e.pointerId !== d.pointer) return;
    const x = e.clientX - d.cx, y = e.clientY - d.cy;
    const dx = x - d.x, dy = y - d.y;
    if (Math.abs(dx) + Math.abs(dy) < 1 && !d.moved) return;
    d.moved = true;
    const angle = Math.atan2(y, x);
    const change = angle - d.angle;
    d.turn += Math.atan2(Math.sin(change), Math.cos(change));
    d.angle = angle;
    if (Math.hypot(d.x, d.y) > d.radius * .46 && Math.hypot(x, y) > d.radius * .32 &&
        Math.abs(dx) > Math.max(2, Math.abs(dy) * .22)) d.circular = true;
    const raw = clamp(d.start + (d.circular ? d.turn / arc : -dy / (scale * (filter ? 370 : 260))));
    set(filter ? magnets(raw) : raw);
  });
  el.addEventListener('lostpointercapture', e => {
    const d = dial.drag;
    if (!d || d.pointer !== e.pointerId) return;
    dial.drag = null;
    el.classList.remove('dragging');
    if (!d.moved) return;
    const coast = motion.matches ? 0 : clamp(dial.value.v * .023, -.032, .032);
    const end = clamp(dial.goal + coast);
    set(filter ? Math.round(magnets(end) * 50) / 50 : end);
  });
  el.addEventListener('keydown', e => {
    const delta = {ArrowDown: -1, ArrowLeft: -1, ArrowUp: 1, ArrowRight: 1}[e.key];
    if (delta) set((automatic && filter ? dial.value.x : dial.goal) + delta * (filter ? .02 : .01));
    else if (e.key === 'Home') set(0);
    else if (e.key === 'End') set(1);
    else return;
    e.preventDefault();
  });
  el.addEventListener('dblclick', () => {
    dial.goal = defaults[id];
    if (filter) automatic = true;
    sendDials();
  });
  return dial;
}

const decay = makeDial('decay');
const space = makeDial('space');
const wheel = makeDial('wheel');
const dials = [decay, space, wheel];

function paintDials(dt, lightAngle, shine) {
  let changed = false;
  for (const dial of dials) {
    const { el, value, filter, drag } = dial;
    if (filter && automatic) {
      value.x = wheelAt(elapsed % 15 * 24);
      value.v = 0;
    } else {
      follow(value, dial.goal, drag ? 46 : 31, dt, .76);
      value.x = clamp(value.x);
    }
    if (dial.drawn !== value.x) {
      const degrees = (value.x - .5) * 270;
      dial.rotor.style.transform = `rotate(${degrees}deg)`;
      dial.index.setAttribute('transform', `rotate(${degrees} ${dial.radius} ${dial.radius})`);
      el.setAttribute('aria-valuenow', +(value.x * (filter ? 10 : 100)).toFixed(2));
      dial.drawn = value.x;
      if (!(filter && automatic)) changed = true;
    }
    const push = follow(dial.press, drag ? 1 : 0, 42, dt);
    el.style.transform = `translateZ(${(filter ? 17 : 12) - 6 * push}px) scale(${1 - push * .009})`;
    dial.glint.style.transform = `rotate(${lightAngle + (filter ? 0 : value.x * 17)}deg)`;
    dial.glint.style.opacity = shine + push * .12;
  }
  if (changed) sendDials();
}

const device = byId('device'), shadow = byId('shadow');
const reflection = byId('reflection'), tint = byId('tint');
const speaker = byId('speaker'), driver = byId('driver');
const horizontal = spring(), vertical = spring(), intensity = spring();
const cone = spring(), transport = spring();
let aimX = 0, aimY = 0, over = false;

window.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch' || dials.some(d => d.drag)) return;
  over = true;
  aimX = clamp((e.clientX - innerWidth / 2) / (800 * scale), -1, 1);
  aimY = clamp((e.clientY - innerHeight / 2) / (500 * scale), -1, 1);
});
function level() { over = false; aimX = aimY = 0; }
document.documentElement.addEventListener('pointerleave', level);
window.addEventListener('blur', level);

function paintDevice(now, dt) {
  const still = motion.matches;
  const x = follow(horizontal, still ? 0 : aimX, 10, dt);
  const y = follow(vertical, still ? 0 : aimY, 10, dt);
  const hover = follow(intensity, still ? 0 : +over, 9, dt);
  const breath = still ? 0 : Math.sin(now * .00087);
  const press = follow(transport, +running, 45, dt, .69);
  play.firstElementChild.style.transform = `translateY(${press * 2.5}px) scale(${1 - .04 * press})`;

  // Fit and tilt in one transform to avoid filtering the printed legends twice.
  const pose = still ? '' : `perspective(3400px) rotateX(${1.2 - 3.2*y}deg) rotateY(${3.8*x}deg)`;
  device.style.transform = `scale(${scale}) ${pose}`;
  shadow.style.transform = `scale(${scale}) translate3d(${5 - 10*x}px, ${13 - 10*y}px, 0)`;
  reflection.style.transform = `translate3d(${x*575 - 120 + breath*135}px, ${y*370 - 80}px, 0)`;
  reflection.style.opacity = .085 + .147 * hover + .042 * breath;
  paintDials(dt, 82*x + 26*y + 15*breath, .09 + .24*hover + .045*breath);
  tint.style.opacity = .025 + wheel.value.x * .82;

  const low = still || now - lastMeter > 130 ? 0 : clamp(bass * 4.1);
  const power = follow(cone, low, 58, dt, .72);
  speaker.style.transform = `scale(${1 + power * .022})`;
  driver.style.opacity = .68 * power;
}

let frame, last;
function tick(now) {
  const dt = last == null ? 1/60 : clamp((now - last) / 1000, .001, .05);
  last = now;
  clock(now);
  paintDevice(now, dt);
  paintKeys(now, dt);
  frame = requestAnimationFrame(tick);
}

function sync() {
  cancelAnimationFrame(frame);
  last = null;
  if (document.hidden || !visible) {
    down.clear();
    level();
    context?.suspend();
    return;
  }
  if (context?.state === 'suspended') context.resume();
  frame = requestAnimationFrame(tick);
}

document.addEventListener('visibilitychange', sync);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(mount);
sync();
