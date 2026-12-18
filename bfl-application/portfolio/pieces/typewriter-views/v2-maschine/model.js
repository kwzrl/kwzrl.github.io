// A procedural manual typewriter (front-strike, basket of typebars, carriage with platen).
// Units: centimetres. x right, y up, z towards the typist. The print point PP never moves;
// the carriage (platen, paper, knobs, lever) slides along x.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js?v=final-r6';

export const PLATEN = { y: 12.6, z: -6.4, r: 1.55, len: 27 };
export const PP = new THREE.Vector3(0, PLATEN.y, PLATEN.z + PLATEN.r + 0.02);

export const KEYROWS = ['1234567890-', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./'];
const SHIFTED = { '!': '1', '"': '2', '#': '3', '$': '4', '%': '5', '_': '6', '&': '7', "'": '8', '(': '9', ')': '0', '*': '-', ':': ';', '?': '/', '@': '2', '€': 'e' };
export function keyFor(ch) {
  const c = ch.toLowerCase();
  if (KEYROWS.some(r => r.includes(c))) return c;
  return SHIFTED[ch] || '.';
}

export const M = {};
function materials(env) {
  M.lacquer = new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.5, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.14, envMapIntensity: 0.28 });
  M.lacquerMatte = new THREE.MeshPhysicalMaterial({ color: 0x0e0e0f, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.4 });
  M.chrome = new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: 1, roughness: 0.14, envMapIntensity: 1.3 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 1, roughness: 0.34 });
  M.darkSteel = new THREE.MeshStandardMaterial({ color: 0x4a4a4c, metalness: 1, roughness: 0.42 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x121212, roughness: 0.86, metalness: 0 });
  M.felt = new THREE.MeshStandardMaterial({ color: 0x1a1612, roughness: 1 });
  M.ribbon = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 });
  M.keySide=new THREE.MeshPhysicalMaterial({color:0x0d1210,roughness:.3,clearcoat:1});
  M.well = new THREE.MeshStandardMaterial({ color: 0x010101, roughness: 1, envMapIntensity: 0 });
}

/** Extrude a side profile given as [z, y] points along x (width). */
function extrudeX(pts, width, { bevel = 0.25, mat = M.lacquer } = {}) {
  const s = new THREE.Shape();
  const p=pts.map(([z,y])=>new THREE.Vector2(-z,y));
  for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length],m=a.clone().lerp(b,.5),n=b.clone().lerp(c,.5);if(i===0)s.moveTo(m.x,m.y);s.quadraticCurveTo(b.x,b.y,n.x,n.y);}
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24 });
  g.rotateY(Math.PI / 2);
  g.translate(-(width - bevel * 2) / 2, 0, 0);
  // ExtrudeGeometry keeps each curve segment flat. Average adjoining normals at
  // the same point so the lacquer catches a continuous strip of studio light.
  const pos=g.attributes.position,norm=g.attributes.normal,groups=new Map();
  for(let i=0;i<pos.count;i++){const k=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*1000)).join(',');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)}
  const original=norm.array.slice();
  for(const ids of groups.values())for(const i of ids){const n=new THREE.Vector3(original[i*3],original[i*3+1],original[i*3+2]),sum=new THREE.Vector3();for(const j of ids){const other=new THREE.Vector3(original[j*3],original[j*3+1],original[j*3+2]);if(n.dot(other)>.45)sum.add(other)}sum.normalize();norm.setXYZ(i,sum.x,sum.y,sum.z)}
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function capTexture(label) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(54, 46, 8, 64, 64, 64);
  g.addColorStop(0, '#282d29'); g.addColorStop(0.75, '#111512'); g.addColorStop(1, '#050806');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#eee8d8'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `700 ${label.length > 2 ? 26 : 56}px "Courier Prime"`;
  x.fillText(label.toUpperCase(), 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.center.set(0.5, 0.5); t.rotation = 0;
  return t;
}

/** One round key: chrome ring, glass-topped cap, lever stem. */
function makeKey(label, radius = 0.78) {
  const g = new THREE.Group();
  const top = new THREE.MeshPhysicalMaterial({ map: capTexture(label), roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.16 });
  const side=M.keySide;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * .9,radius*.9,.34,32,1,true),side);
  const glass=new THREE.Mesh(new THREE.CircleGeometry(radius*.9,32),top);glass.rotation.x=-Math.PI/2;glass.position.y=.17;
  cap.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.94, 0.11, 12, 48), M.chrome);
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; ring.castShadow = true;
  const ring2 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.02, radius * 0.96, 0.22, 40, 1, true), M.chrome);
  ring2.position.y = 0.0;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.1, 8), M.darkSteel);
  stem.position.y = -1.1; stem.castShadow = true;
  g.add(cap, ring, ring2, stem,glass);
  return g;
}

function knurledKnob(r, len) {
  // lathe profile with grooves: a platen knob
  const pts = [];
  pts.push(new THREE.Vector2(0.001, 0));
  pts.push(new THREE.Vector2(r * 0.55, 0));
  pts.push(new THREE.Vector2(r * 0.9, len * 0.05));
  for (let i = 0; i <= 14; i++) {
    const t = 0.08 + (i / 14) * 0.78;
    pts.push(new THREE.Vector2(r * (i % 2 ? 0.94 : 1), len * t));
  }
  pts.push(new THREE.Vector2(r * 0.95, len * 0.9));
  pts.push(new THREE.Vector2(r * 0.7, len));
  pts.push(new THREE.Vector2(0.001, len));
  const g = new THREE.LatheGeometry(pts, 48);
  g.rotateZ(-Math.PI / 2);
  const m = new THREE.Mesh(g, M.lacquer); m.castShadow = true;
  return m;
}

export function buildMachine(scene) {
  materials();
  const root = new THREE.Group();
  scene.add(root);

  // ---- body -------------------------------------------------------------
  const base = extrudeX([[15, 0], [15.4, 0.9], [15, 1.9], [3.8, 6.1], [-11.5, 6.4], [-12, 5.6], [-12, 0]], 35, { bevel: 0.6 });
  root.add(base);
  // shoulders over the ribbon spools
  for (const sx of [-1, 1]) {
    const sh = extrudeX([[4.2, 6], [2.6, 8.8], [0.2, 10.3], [-3.4, 10.9], [-8.8, 10.9], [-11.3, 9.6], [-11.6, 6]], 7.6, { bevel: 0.9 });
    sh.position.x = sx * 13.7;
    root.add(sh);
    // ribbon spool cover: round chrome-rimmed lid
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.35, 48), M.lacquer);
    lid.position.set(sx * 13.4, 11.1, -5.6); lid.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.08, 8, 64), M.chrome);
    rim.rotation.x = Math.PI / 2; rim.position.set(sx * 13.4, 11.28, -5.6);
    root.add(lid, rim);
  }
  // the well in the middle, where the basket sits
  const well = new THREE.Mesh(new THREE.BoxGeometry(20, 0.2, 14), M.well);
  well.position.set(0, 6.2, -3.6); well.receiveShadow = true;
  root.add(well);
  // front plate with a thin chrome trim line
  const trim = new THREE.Mesh(new THREE.BoxGeometry(33.4, 0.08, 0.08), M.chrome);
  trim.position.set(0, 1.2, 15.35); root.add(trim);
  // nameplate on the front lip
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 96;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 96); g.addColorStop(0, '#f4f4f4'); g.addColorStop(0.5, '#a9a9a9'); g.addColorStop(1, '#5e5e5e');
    x.fillStyle = g; x.fillRect(0, 0, 512, 96);
    x.fillStyle = '#0b0b0b'; x.fillRect(6, 6, 500, 84);
    x.fillStyle = g; x.font = '700 58px "Courier Prime"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 44px "Courier Prime"'; x.fillText('K W Z R L', 256, 52);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.79), new THREE.MeshStandardMaterial({ map: t, metalness: 0.85, roughness: 0.3 }));
    plate.position.set(0, 0.95, 15.42); root.add(plate);
  }

  // ---- keyboard -----------------------------------------------------------
  const keys = new Map();
  const deckY = z => 1.9 + (15 - z) * ((6.1 - 1.9) / (15 - 3.8));
  const rowsZ = [5.6, 7.9, 10.2, 12.5];
  KEYROWS.forEach((row, ri) => {
    const z = rowsZ[ri];
    const n = row.length, sp = 2.15;
    const off = [-0.5, 0, 0.45, 0.95][ri];
    [...row].forEach((ch, i) => {
      const k = makeKey(ch === ';' ? ';' : ch);
      const x = (i - (n - 1) / 2) * sp + off;
      k.position.set(x, deckY(z) + 1.15, z);
      k.rotation.x = -0.08;
      k.userData = { y0: k.position.y, press: 0, v: 0 };
      root.add(k); keys.set(ch, k);
    });
  });
  // shift keys, space bar
  for (const [lbl, x] of [['shift', -12.3], ['shift', 12.6]]) {
    const k = makeKey(lbl, 0.95); k.position.set(x, deckY(12.5) + 1.15, 12.5); k.rotation.x = -0.08;
    k.userData = { y0: k.position.y, press: 0, v: 0 }; root.add(k); keys.set('shift' + (x < 0 ? 'L' : 'R'), k);
  }
  const space = new THREE.Group();
  const bar = new THREE.Mesh(new RoundedBoxGeometry(15, 0.5, 1.1, 4, 0.22), new THREE.MeshPhysicalMaterial({ color: 0x0d0d0d, roughness: 0.3, clearcoat: 1 }));
  bar.castShadow = true;
  const barTrim = new THREE.Mesh(new THREE.BoxGeometry(15.1, 0.06, 1.16), M.chrome); barTrim.position.y = -0.24;
  space.add(bar, barTrim);
  space.position.set(0, deckY(14.6) + 0.95, 14.6);
  space.userData = { y0: space.position.y, press: 0, v: 0 };
  root.add(space); keys.set(' ', space);
  // key levers: thin bars running back under the deck opening
  const leverMat = M.darkSteel;
  for (const [ch, k] of keys) {
    if (ch === ' ' || ch.startsWith('shift')) continue;
    const from = new THREE.Vector3(k.position.x, k.position.y - 1.6, k.position.z);
    const to = new THREE.Vector3(k.position.x * 0.55, 5.9, 3.6);
    const len = from.distanceTo(to);
    const lv = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, len), leverMat);
    lv.position.copy(from).lerp(to, 0.5); lv.lookAt(to); lv.receiveShadow = true;
    root.add(lv);
  }

  // ---- basket of typebars -----------------------------------------------------
  const typebars = new Map();
  const chars = KEYROWS.join('');
  const N = chars.length;
  const segment = new THREE.Mesh(new THREE.TorusGeometry(5.0, 0.42, 12, 64, Math.PI * 1.05), M.darkSteel);
  segment.position.set(0, 9.25, -3.4); segment.rotation.set(-Math.PI / 2 + 0.38, 0, -Math.PI * 0.025);
  segment.scale.set(1, 0.48, 1);
  segment.castShadow = segment.receiveShadow = true;
  root.add(segment);
  const pad = new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.35, 8, 64, Math.PI), M.felt);
  pad.rotation.x = -Math.PI / 2 + 0.1; pad.position.set(0, 6.7, -2.2); pad.scale.set(1, 0.55, 1); pad.receiveShadow = true;
  root.add(pad);
  // order the slugs around the segment like a real basket (not alphabetical)
  const order = [...'1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik,9ol.0p;/-'];
  order.forEach((ch, i) => {
    const phi = (i / (order.length - 1) - 0.5) * Math.PI * 0.92;
    const Rs = 5.0;
    const pivot = new THREE.Vector3(Rs * Math.sin(phi), 9.2 + Rs * (1 - Math.cos(phi)) * 0.3, -3.4 + Rs * Math.cos(phi) * 0.42);
    const strike = PP.clone().sub(pivot);
    const L = strike.length();
    strike.normalize();
    const rest = new THREE.Vector3(Math.sin(phi) * 0.92, -0.42, Math.cos(phi) * 0.92 + 0.22).normalize();
    const g = new THREE.Group();
    g.position.copy(pivot);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 1), M.steel);
    arm.scale.z=L-.5;arm.position.z = (L - 0.5) / 2; arm.castShadow = true;
    const slug = new THREE.Mesh(new RoundedBoxGeometry(.34,.5,.36,3,.035), M.chrome);
    slug.position.z = L - 0.25; slug.castShadow = true;
    g.add(arm, slug);
    const qRest = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), rest);
    const qStrike = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), strike);
    g.quaternion.copy(qRest);
    g.userData = { qRest, qStrike, t: 0, phase: 'rest' };
    root.add(g);
    typebars.set(ch, g);
  });
  // type guide + ribbon vibrator at the print point
  const guide = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.1, 0.25, 3, 0.08), M.chrome);
  guide.position.set(0, PP.y - 1.05, PP.z + 0.5); guide.castShadow = true;
  const guideHole = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.3), M.well);
  guideHole.position.copy(guide.position).add(new THREE.Vector3(0, 0.15, 0.02));
  guide.userData.printGuide=true;guideHole.userData.printGuide=true;root.add(guide, guideHole);
  // ribbon: from spool to spool, past the print point
  const ribbonPath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-13.4, 11.2, -5.6), new THREE.Vector3(-9, 11.45, -4.95), new THREE.Vector3(-3, PP.y - 1.3, PP.z + 0.32),
    new THREE.Vector3(3, PP.y - 1.3, PP.z + 0.32), new THREE.Vector3(9, 11.45, -4.95), new THREE.Vector3(13.4, 11.2, -5.6)]);
  const ribbon = new THREE.Mesh(new THREE.TubeGeometry(ribbonPath, 80, 0.06, 4, false), M.ribbon);
  ribbon.scale.set(1, 1, 1);
  root.add(ribbon);
  const ribbonBand = ribbonBandMesh(ribbonPath);
  root.add(ribbonBand); ribbon.name = "ribbonTube"; ribbonBand.name = "ribbonBand";

  // ---- carriage -----------------------------------------------------------------
  const carriage = new THREE.Group();
  root.add(carriage);
  const platenGroup = new THREE.Group(); // lifts on shift
  carriage.add(platenGroup);
  const platen = new THREE.Mesh(new THREE.CylinderGeometry(PLATEN.r, PLATEN.r, PLATEN.len, 64), M.rubber);
  platen.rotation.z = Math.PI / 2; platen.position.set(0, PLATEN.y, PLATEN.z);
  platen.castShadow = platen.receiveShadow = true;
  platenGroup.add(platen);
  const knobs=[];
  for (const sx of [-1, 1]) {
    const knob = knurledKnob(1.25, 2.4);
    knob.position.set(sx > 0 ? PLATEN.len / 2 + 0.4 : -PLATEN.len / 2 - 0.4 - 2.4, PLATEN.y, PLATEN.z);
    platenGroup.add(knob);knobs.push(knob);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.15, 32), M.chrome);
    cap.rotation.z = Math.PI / 2; cap.position.set(sx * (PLATEN.len / 2 + 0.4 + 2.45), PLATEN.y, PLATEN.z);
    platenGroup.add(cap);
    // carriage end frames
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.5, 3.4, 4.6, 3, 0.15), M.lacquer);
    frame.position.set(sx * (PLATEN.len / 2 + 0.15), PLATEN.y - 0.6, PLATEN.z - 0.2); frame.castShadow = true;
    carriage.add(frame);
  }
  // rails
  for (const dz of [-1.8, 1.4]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, PLATEN.len + 1, 16), M.chrome);
    rail.rotation.z = Math.PI / 2; rail.position.set(0, PLATEN.y - 2.1, PLATEN.z + dz); carriage.add(rail);
  }
  // paper bail with two rollers
  const bail = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, PLATEN.len - 1, 16), M.chrome);
  bail.rotation.z = Math.PI / 2; bail.position.set(0, PLATEN.y + 2.5, PLATEN.z + 1.05);
  platenGroup.add(bail);
  for (const x of [-5.5, 5.5]) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.9, 24), M.rubber);
    roller.rotation.z = Math.PI / 2; roller.position.set(x, PLATEN.y + 2.35, PLATEN.z + 1.15); platenGroup.add(roller);
  }
  // card holder / scale in front of the paper
  const scaleMesh = scaleBar(PLATEN.len - 2);
  scaleMesh.position.set(0, PLATEN.y - 1.85, PLATEN.z + 1.75);
  platenGroup.add(scaleMesh);
  // carriage return lever (left)
  const lever = new THREE.Group();
  const lv1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 6.5, 16), M.chrome);
  lv1.rotation.z = Math.PI / 2; lv1.position.set(-3.25, 0, 0);
  const lv2 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), M.chrome); lv2.position.set(-6.5, 0, 0.3);
  const lvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.5, 20), M.chrome); lvBase.rotation.x = Math.PI / 2;
  lever.add(lv1, lv2, lvBase);
  lever.position.set(-PLATEN.len / 2 - 0.6, PLATEN.y + 1.6, PLATEN.z + 1.4);
  lever.rotation.z = 0.35;
  platenGroup.add(lever);

  platen.userData.rest=platen.quaternion.clone();
  return { root, keys, typebars, carriage, platenGroup, lever,platen,knobs };
}

function ribbonBandMesh(path) {
  // the ribbon as a flat band (13 mm), shaded by the tube underneath
  const pts = path.getSpacedPoints(120);
  const pos = [], idx = [];
  pts.forEach((p, i) => { pos.push(p.x, p.y + 0.55, p.z, p.x, p.y - 0.1, p.z + 0.02); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.95, side: THREE.DoubleSide }));
  m.castShadow = true;
  return m;
}

function scaleBar(len) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 64;
  const x = c.getContext('2d');
  x.fillStyle = '#d9d4c6'; x.fillRect(0, 0, 2048, 64);
  x.fillStyle = '#1b1b1b'; x.font = '600 24px "Courier Prime"'; x.textAlign = 'center';
  const pxPerCm = 2048 / len, pitch = 0.254 * pxPerCm;
  for (let i = 0, n = 0; i * pitch < 2048; i++, n++) {
    const xx = i * pitch;
    const h = n % 10 === 0 ? 26 : n % 5 === 0 ? 18 : 11;
    x.fillRect(xx - 1, 64 - h, 2, h);
    if (n % 10 === 0) x.fillText(String(n), xx, 28);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.42, 0.06), [M.chrome, M.chrome, M.chrome, M.chrome, new THREE.MeshStandardMaterial({ map: t, roughness: 0.5, metalness: 0.2 }), M.chrome]);
  return m;
}
