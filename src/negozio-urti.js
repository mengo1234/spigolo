// Gli ostacoli del negozio di sci per chi ci cammina dentro (calpestio.js), nel sistema di negozio-misure.js: muri, mobili e vetrine in scatole.
import * as THREE from 'three'
import { APERTURE, STANZA } from './negozio-misure.js'

/** Quello che ferma chi cammina, in scatole [x, y, z del centro, largo, alto, fondo], e il pavimento. */
export function scatoleNegozio() {
  const { W, D, H, piano, muro } = STANZA, B = [[0, piano - 0.05, -D / 2, 2 * W, 0.1, D], [0, H / 2, -D - 0.1, 2 * W, H, 0.2], [-W - 0.1, H / 2, -D / 2, 0.2, H, D], [W + 0.1, H / 2, -D / 2, 0.2, H, D], [0, H + 0.05, -D / 2, 2 * W, 0.1, D]]
  let u = -W; for (const a of APERTURE) { const l = a.x - a.w / 2; B.push([(u + l) / 2, H / 2, -muro / 2, l - u, H, muro]); u = l + a.w; if (!a.porta) B.push([a.x, H / 2, -0.12, a.w, H, 0.1]); else B.push([l + a.w / 4, H / 2, -0.12, a.w / 2, H, 0.08]) } B.push([(u + W) / 2, H / 2, -muro / 2, W - u, H, muro])
  for (const l of [-1, 1]) B.push([l * 1.75, H / 2, -3.1, 0.3, H, 0.3], [l * 4.3, 0.6, -0.62, 3.0, 1.2, 0.85]) // colonne, vetrine
  B.push([0, 0.6, -4.35, 2.66, 1.2, 0.74], [-2.35, 1, -2.55, 2.36, 2, 0.66], [3.12, 1, -2.75, 2.46, 2, 0.68], [4.35, 0.4, -3.7, 0.48, 0.8, 1.7]) // banco, isole, panca
  B.push([-W + 0.17, 1.2, -3.07, 0.34, 2.4, 5.3], [W - 0.22, 1.2, -2.94, 0.44, 2.4, 5.0], [-3.87, 1.2, -D + 0.18, 3.5, 2.4, 0.36], [4.12, 1.2, -D + 0.23, 3.9, 2.4, 0.46], [-1.05, 1.1, -D + 0.19, 1.9, 2.2, 0.38], [1.12, 0.6, -5.62, 1.56, 1.2, 0.68]) // le pareti piene di merce, il laboratorio
  return B
}
export function urtoNegozio() {
  const B = scatoleNegozio(), P = [], I = [], N = []; for (const [x, y, z, w, h, d] of B) { const g = new THREE.BoxGeometry(w, h, d).translate(x, y, z), n = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...[...g.index.array].map((i) => i + n)) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
