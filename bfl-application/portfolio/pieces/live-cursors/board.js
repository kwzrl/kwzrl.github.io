'use strict';

const stage = document.querySelector('main');
const board = document.getElementById('board');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const between = (min, max) => min + Math.random() * (max - min);
const pick = items => items[Math.floor(Math.random() * items.length)];
const translate = (x, y) => `translate3d(${x}px, ${y}px, 0)`;

let scale, left, topEdge;
function fit() {
  scale = Math.min(innerWidth / 1440, innerHeight / 900);
  left = (innerWidth - 1440 * scale) / 2;
  topEdge = (innerHeight - 900 * scale) / 2;
  board.style.transform = `${translate(left, topEdge)} scale(${scale})`;
  stage.style.backgroundSize = `${36 * scale}px ${36 * scale}px`;
}
fit();
window.addEventListener('resize', fit);

// Exact solution of a damped spring over dt seconds. Retargeting keeps the
// existing velocity, so a change of mind mid-gesture still looks continuous.
class Spring {
  constructor(value) { this.snap(value); }

  snap(value) {
    this.value = this.target = value;
    this.velocity = 0;
  }

  step(dt, speed, damping = 0.8) {
    const x = this.value - this.target;
    const v = this.velocity;
    if (!x && !v) return this.value;
    if (Math.abs(x) < 0.001 && Math.abs(v) < 0.01) {
      this.snap(this.target);
      return this.value;
    }

    const a = speed * damping;
    const b = Math.sqrt(speed * speed - a * a);
    const decay = Math.exp(-a * dt);
    const c = Math.cos(b * dt);
    const s = Math.sin(b * dt) / b;
    this.value = this.target + decay * ((c + a * s) * x + s * v);
    this.velocity = decay * ((c - a * s) * v - speed * speed * s * x);
    return this.value;
  }
}

function cursor(id, x, y) {
  const el = document.getElementById(id);
  return {
    el, arrow: el.querySelector('svg'), name: el.querySelector('span'),
    home: [x, y], x: new Spring(x), y: new Spring(y), speed: 12,
    size: new Spring(1), label: new Spring(1), idleAt: 0,
  };
}

const mara = cursor('mara', 144, 460);
const jonas = cursor('jonas', 1083, 268);
const noor = cursor('noor', 895, 683);
const you = cursor('you', 0, 0);
const people = [mara, jonas, noor, you];
const presence = new Spring(0);
let time = 0;

function move(person, x, y, speed = 12) {
  person.x.target = person === you ? x : Math.round(x);
  person.y.target = person === you ? y : Math.round(y);
  person.speed = speed;
  person.idleAt = time + 3;
}

function paintCursor(person, dt) {
  const {el, arrow, name, x, y, speed, size, label} = person;
  const oldX = x.value, oldY = y.value;
  const damping = person === you ? 0.92 : 0.8;
  x.step(dt, speed, damping);
  y.step(dt, speed, damping);
  if (!dt || x.value !== oldX || y.value !== oldY) {
    el.style.transform = translate(x.value, y.value);
  }
  const oldSize = size.value;
  if (size.step(dt, 33, 0.7) !== oldSize || !dt) {
    arrow.style.transform = `scale(${size.value})`;
  }
  label.target = time < person.idleAt ? 1 : 0;
  const oldLabel = label.value;
  if (label.step(dt, label.target ? 25 : 16, 0.96) !== oldLabel || !dt) {
    name.style.opacity = label.value;
  }
}

// A frame follows the actual spring position while held. There is no second
// easing curve between the tip and the point on the frame it picked up.
function frame(id, owner, x, y) {
  const el = document.getElementById(id);
  return {el, owner, x, y, dx: 0, dy: 0, selection: el.querySelector('.selection')};
}
const warm = frame('warm', mara, 450, 430);
const cool = frame('cool', jonas, 1020, 332);
let grip = null;

function place(frame, x, y) {
  frame.dx = x;
  frame.dy = y;
  frame.el.style.translate = `${x}px ${y}px`;
}

function* arrange(frame) {
  const {owner, x, y, dx, dy, selection} = frame;
  const gripX = x + dx + between(-65, 50);
  const gripY = y + dy + between(-42, 40);
  const approach = Math.sign(gripX - owner.x.value);
  move(owner, gripX - 40 * approach, gripY + between(-20, 32), 10);
  yield between(0.41, 0.56);
  move(owner, gripX, gripY, 15);
  yield 0.28;

  owner.size.target = 0.88;
  selection.style.opacity = 1;
  yield 0.18;
  grip = {frame, x: owner.x.value - dx, y: owner.y.value - dy};

  // Keep the composition bounded. A longer pull ends with a small correction.
  const nextX = (dx > 0 ? -1 : 1) * between(22, 32);
  const nextY = dx ? between(-30, 30) : (frame === warm ? 31 : -27);
  const correction = (nextY > dy ? 1 : -1) * between(6, 14);
  move(owner, grip.x + nextX, grip.y + nextY + correction, 10);
  yield 0.46;
  move(owner, grip.x + nextX, grip.y + nextY, 15);
  yield between(0.32, 0.48);

  grip = null;
  owner.size.target = 1;
  yield between(0.28, 0.47);
  move(owner, x + nextX + between(-115, 82), y + nextY + between(-92, 32));
  yield 0.28;
  selection.style.opacity = 0;
}

// Measure the system font once. Changing the note needs no layout reads or
// text reflow in the animation loop, including when the canvas is scaled.
const copy = document.getElementById('copy');
const caret = document.getElementById('caret');
const messages = [
  ['A little', 'warmer?'],
  ['Try softer', 'shadows'],
  ['A bit more', 'contrast?'],
  ['More light', 'on the left'],
];
copy.replaceChildren();
const drafts = messages.map(lines => {
  const el = document.createElement('div');
  el.className = 'draft';
  const letters = [];
  for (const text of lines) {
    const line = document.createElement('div');
    for (const char of text) {
      const glyph = document.createElement('span');
      glyph.textContent = char;
      line.append(glyph);
      letters.push({glyph, line});
    }
    el.append(line);
  }
  copy.append(el);
  return {el, letters};
});
for (const {letters} of drafts) {
  for (const letter of letters) {
    letter.x = letter.glyph.offsetLeft + letter.glyph.offsetWidth + 2;
    letter.y = letter.line.offsetTop;
  }
}

let note;
function* writeNote() {
  move(noor, 860, 626, 13);
  yield 0.42;
  noor.size.target = 0.88;
  note.el.classList.add('selected');
  yield 0.14;
  noor.size.target = 1;
  yield 0.28;

  note.el.style.opacity = 0;
  note.el.classList.remove('selected');
  note = pick(drafts.filter(draft => draft !== note));
  for (const {glyph} of note.letters) glyph.style.opacity = 0;
  note.el.style.opacity = 1;
  move(noor, 929, 677);
  caret.style.opacity = 1;
  let baseline = 0;
  for (const {glyph, x, y} of note.letters) {
    if (y !== baseline) yield between(0.13, 0.22);
    baseline = y;
    glyph.style.opacity = 1;
    caret.style.transform = translate(x, y);
    noor.idleAt = time + 2.5;
    yield glyph.textContent === ' ' ? between(0.14, 0.29) : between(0.065, 0.15);
  }
  yield 0.35;
  caret.style.opacity = 0;
  yield 0.38;
  const [x, y] = pick([[499, 616], [1070, 546], [818, 704]]);
  move(noor, x, y, 10);
}

// Generators yield pauses in seconds. Only the board clock below resumes
// them. Hiding the tab also pauses a held drag or a half-written word.
function inspect(frame) {
  const side = frame.owner.x.value > frame.x + frame.dx ? -1 : 1;
  const distance = frame === warm ? between(102, 150) : between(68, 109);
  move(frame.owner, frame.x + frame.dx + side * distance,
    frame.y + frame.dy + between(-79, 16), between(9, 13));
}

function* collaborate() {
  yield 0.5;
  yield* arrange(warm);
  inspect(cool);
  yield 0.5;
  yield* writeNote();
  yield 0.82;
  inspect(warm);
  yield 0.74;
  yield* arrange(cool);

  // Vary both the order and the thinking time after the first exchange.
  let previous = cool;
  while (true) {
    const pending = [warm, cool, copy];
    while (pending.length) {
      yield between(0.9, 2.2);
      const next = pick(pending.filter(task => task !== previous));
      pending.splice(pending.indexOf(next), 1);
      previous = next;
      inspect(pick([warm, cool].filter(frame => frame !== next)));
      yield between(1.0, 2.4);
      if (next === copy) yield* writeNote();
      else yield* arrange(next);
    }
  }
}

function track(event) {
  if (reduced.matches || event.pointerType !== 'mouse') return;
  const x = (event.clientX - left) / scale;
  const y = (event.clientY - topEdge) / scale;
  if (!presence.target) {
    you.x.snap(x);
    you.y.snap(y);
    you.el.style.transform = translate(x, y);
    you.label.snap(1);
    you.name.style.opacity = 1;
    presence.snap(1);
    you.el.style.opacity = 1;
    stage.classList.add('tracking');
  }
  move(you, x, y, 118);
  // Keep the label inside the iframe, even at the bottom right corner.
  const right = (innerWidth - event.clientX) / scale;
  const bottom = (innerHeight - event.clientY) / scale;
  const offset = Math.min(0, right - 140);
  const below = offset < 0 ? 13 : 0;
  you.name.style.transform = translate(offset, bottom < 112 ? -109 : below);
}

function leave() {
  stage.classList.remove('tracking');
  presence.target = 0;
  you.size.target = 1;
}
stage.addEventListener('pointerenter', track);
stage.addEventListener('pointermove', track);
stage.addEventListener('pointerleave', leave);
stage.addEventListener('pointercancel', leave);
stage.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') you.size.target = 0.88;
});
window.addEventListener('pointerup', () => { you.size.target = 1; });
window.addEventListener('blur', leave);

let scene, nextAction, lastTick, animation;
let onScreen = true;
function tick(now) {
  const dt = lastTick == null ? 0 : Math.min((now - lastTick) / 1000, 0.05);
  lastTick = now;
  time += dt;
  if (time >= nextAction) nextAction = time + scene.next().value;
  for (const person of people) paintCursor(person, dt);
  if (grip) {
    const {frame, x, y} = grip;
    place(frame, frame.owner.x.value - x, frame.owner.y.value - y);
  }
  const oldPresence = presence.value;
  if (presence.step(dt, 32, 0.98) !== oldPresence) you.el.style.opacity = presence.value;
  animation = requestAnimationFrame(tick);
}

function sync() {
  cancelAnimationFrame(animation);
  lastTick = null;
  if (!onScreen || document.hidden || reduced.matches) {
    leave();
    presence.snap(0);
    you.el.style.opacity = 0;
  } else {
    animation = requestAnimationFrame(tick);
  }
}

function reset() {
  time = nextAction = 0;
  grip = null;
  scene = collaborate();
  for (const person of people) {
    person.x.snap(person.home[0]);
    person.y.snap(person.home[1]);
    person.label.snap(1);
    person.idleAt = 4;
    person.size.snap(1);
    paintCursor(person, 0);
  }
  for (const frame of [warm, cool]) {
    place(frame, 0, 0);
    frame.selection.style.opacity = 0;
  }
  if (reduced.matches) {
    mara.x.snap(321);
    mara.y.snap(430);
    paintCursor(mara, 0);
  }
  note = drafts[0];
  for (const draft of drafts) {
    draft.el.classList.remove('selected');
    draft.el.style.opacity = draft === note ? 1 : 0;
    for (const {glyph} of draft.letters) glyph.style.opacity = 1;
  }
  caret.style.opacity = 0;
  sync();
}

document.addEventListener('visibilitychange', sync);
reduced.addEventListener('change', reset);
new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  sync();
}).observe(stage);
reset();
