// The sheet of paper: a canvas texture (paper + ink) on a strip that wraps around the platen.
// Every vertex knows its distance from the top edge of the sheet; the platen feed decides
// where along the paper path that point currently is.

import * as THREE from 'three';
import { PLATEN, PP } from './model.js?v=final-r6';
import { paperTile } from '../shared/paper.js?v=final-r6';

export const SHEET = { w: 21.0, h: 29.7 };     // A4, cm
export const PXCM = 120;                          // texture resolution

export function buildSheet(parent) {
  const W = Math.round(SHEET.w * PXCM), H = Math.round(SHEET.h * PXCM);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  const tile = paperTile({ size: 512, seed: 8, tone: [240, 237, 229], mottle: 0.035, grain: 0.04, fibres: 0.7 });
  const pat = ctx.createPattern(tile, 'repeat');
  const paint = () => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); };
  paint();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;

  const nx = 10, ny = 220;
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((nx + 1) * (ny + 1) * 3), uv = new Float32Array((nx + 1) * (ny + 1) * 2), idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const k = j * (nx + 1) + i; uv[k * 2] = i / nx; uv[k * 2 + 1] = 1 - j / ny;
    if (i < nx && j < ny) { const a = k, b = k + 1, c = k + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.96, metalness: 0, bumpMap:tex,bumpScale:.012, side: THREE.FrontSide });
  const back = new THREE.MeshStandardMaterial({ color: 0xd8d4ca, roughness: 0.95, side: THREE.BackSide });
  const mesh = new THREE.Group();
  const m1 = new THREE.Mesh(g, front), m2 = new THREE.Mesh(g, back);
  m1.castShadow = m1.receiveShadow = true; m2.receiveShadow = true;
  mesh.add(m1, m2);
  parent.add(mesh);

  const R = PLATEN.r + 0.025;
  const axis = new THREE.Vector3(0, PLATEN.y, PLATEN.z);
  const lean = 0.2; // the sheet leans back above the platen
  /** s = arc length from the print line, positive towards the top edge */
  function pathPoint(s, out) {
    if (s >= 0) {
      // above the print line the sheet still hugs the platen, then leaves it on the tangent
      const arc = R * lean;
      if (s <= arc) { const b = s / R; return out.set(0, axis.y + Math.sin(b) * R, axis.z + Math.cos(b) * R); }
      const f = s - arc;
      const a = lean + f * 0.01; // free paper curls back a little
      return out.set(0, axis.y + Math.sin(lean) * R + Math.cos(a) * f, axis.z + Math.cos(lean) * R - Math.sin(a) * f);
    }
    const al = -s / R;
    if (al <= Math.PI) return out.set(0, axis.y - Math.sin(al) * R, axis.z + Math.cos(al) * R);
    const rest = (al - Math.PI) * R; // under the platen it goes back and down into the machine
    return out.set(0, axis.y - rest * 0.15, axis.z - R - rest * 0.98);
  }

  const tmp = new THREE.Vector3();
  /** feed = distance of the print line from the top edge of the sheet (cm) */
  function setFeed(feed, wave = 0, flat = 0) {
    for (let j = 0; j <= ny; j++) {
      const v = (j / ny) * SHEET.h;
      const s = feed - v;
      pathPoint(s, tmp);
      for (let i = 0; i <= nx; i++) {
        const x = (i / nx - 0.5) * SHEET.w;
        const k = (j * (nx + 1) + i) * 3;
        // a sheet is never perfectly flat: soft waves away from the platen
        const free = Math.max(0, s - 2.2);
        const w = free * free * 0.0016 * Math.sin(x * 0.35 + 1.3) + free * 0.004 * Math.sin(x * 0.9) + wave;
        pos[k] = x; pos[k + 1] = (tmp.y)*(1-flat)+.12*flat; pos[k + 2] = (tmp.z+w)*(1-flat)+(18+v)*flat;
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  }

  return { mesh, canvas: cv, ctx, tex, setFeed, paint, W, H };
}
