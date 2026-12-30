// Le cinture di sicurezza di chi sta seduto in auto: un nastro solo per tutti, steso ogni volta sul petto vero di quella persona.
//   const F = misuraCintura(geometria, riga, P, lato)   una volta per persona: dove passa il nastro sopra i vestiti (geometria: la maglia cucita, anche quella leggera)
//   cinture.apri(); cinture.metti(P, F, G, montante, fibbia); cinture.chiudi()   a ogni fotogramma; G: matrice del gruppo, montante e fibbia: due punti del mondo
import * as THREE from 'three'
import { INDICE as I } from './persone-corpo.js'

const LARGA = 0.023, STACCO = 0.009, PASSI = 9, QUANTE = 16, FILA = PASSI + 4 // mezza larghezza; quanto sta sopra la stoffa; punti addosso; nastri al massimo; punti in tutto
let braccia = null; const BRACCIA = () => braccia ??= new Set(['L_UpperArm', 'R_UpperArm', 'L_Forearm', 'R_Forearm', 'L_Hand', 'R_Hand', 'Head', 'Neck'].map((n) => I[n]))
const A = { x: 0, y: 0, z: 0 }, V = [...Array(FILA)].map(() => new THREE.Vector3()), N = [...Array(FILA)].map(() => new THREE.Vector3()), T = new THREE.Vector3(), S = new THREE.Vector3(), M3 = new THREE.Matrix4()
/** lato 1: il montante è alla sua sinistra (chi guida); −1: alla sua destra. Torna [{ osso, x, y, z }] dalla spalla all'anca, in metri dall'osso nella posa di riposo. */
export function misuraCintura(g, riga, P, lato) {
  const p = g.attributes.position, chi = g.attributes.chi, os = g.attributes.ossa4, r = P.r, torso = [], B_ = BRACCIA(), alto = r[I.L_UpperArm * 3 + 1], basso = r[I.Pelvis * 3 + 1] + 0.02
  for (let i = 0; i < p.count; i++) { if (chi.getY(i) !== riga || B_.has(os.getX(i))) continue; const y = p.getY(i); if (y > basso - 0.08 && y < alto + 0.12) torso.push([p.getX(i), y, p.getZ(i)]) }
  if (torso.length < 20) return null
  const L = [], sopra = (x, y, a) => { let z = -1; for (let d = a; z < -0.5 && d < 0.16; d += 0.03) for (const q of torso) if (Math.abs(q[0] - x) < d && Math.abs(q[1] - y) < d) z = Math.max(z, q[2]); return z }
  for (let k = 0; k < PASSI; k++) { const t = k / (PASSI - 1), x = lato * (0.118 - 0.268 * t), y = alto + 0.035 + (basso - alto - 0.035) * t, z = sopra(x, y, 0.035) + STACCO, osso = y > r[I.Spine2 * 3 + 1] - 0.02 ? I.Spine2 : y > r[I.Spine1 * 3 + 1] ? I.Spine1 : y > r[I.Spine * 3 + 1] ? I.Spine : I.Pelvis; L.push({ osso, x: x - r[osso * 3], y: y - r[osso * 3 + 1], z: z - r[osso * 3 + 2] }) }
  for (let n = 0; n < 40; n++) for (let k = 1; k < PASSI - 1; k++) { const z = (i) => L[i].z + r[L[i].osso * 3 + 2]; L[k].z = Math.max(z(k), (z(k - 1) + z(k + 1)) / 2) - r[L[k].osso * 3 + 2] } // il nastro è teso: salta le pieghe, non ci entra
  // sopra la spalla, davanti e in cima: col braccio avanti la giacca lì si alza, quindi il nastro sta un po' più su
  for (const [z0, z1, z] of [[0.015, 0.075, 0.045], [-0.05, 0.03, -0.012]]) { let y = -1; for (const q of torso) if (Math.abs(q[0] - lato * 0.120) < 0.035 && q[2] > z0 && q[2] < z1) y = Math.max(y, q[1]); const o = I.Spine2; L.unshift({ osso: o, x: lato * 0.120 - r[o * 3], y: Math.max(y, alto) + STACCO + 0.016 - r[o * 3 + 1], z: z - r[o * 3 + 2] }) }
  return L
}
export class Cinture {
  constructor(scena) {
    this.n = 0; const g = this.g = new THREE.BufferGeometry(), U = QUANTE * FILA * 2, i = []; for (const n of ['position', 'normal']) { const a = new THREE.BufferAttribute(new Float32Array(U * 3), 3); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a) }
    for (let q = 0; q < QUANTE; q++) for (let k = 0; k < FILA - 1; k++) { const a = (q * FILA + k) * 2; i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) } g.setIndex(i)
    this.o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.82, side: THREE.DoubleSide })); this.o.name = 'cinture'; this.o.frustumCulled = false; this.o.receiveShadow = true; this.o.visible = false; scena.add(this.o)
  }
  apri() { this.n = 0; this.o.visible = false }
  metti(P, F, G, montante, fibbia) {
    if (!F || this.n >= QUANTE) return; const q = this.n++; V[0].copy(montante); N[0].set(0, 0, 0); M3.extractRotation(G)
    F.forEach((f, k) => { P.punto(A, f.osso, f.x, f.y, f.z); V[k + 1].set(A.x, A.y, A.z).applyMatrix4(G); const x = A.x, y = A.y, z = A.z; P.punto(A, f.osso, f.x, f.y + (k > 1 ? 0 : 0.1), f.z + (k > 1 ? 0.1 : k * 0.06)); N[k + 1].set(A.x - x, A.y - y, A.z - z).applyMatrix4(M3).normalize() }); N[0].copy(N[1]); V[FILA - 1].copy(fibbia); N[FILA - 1].copy(N[FILA - 2])
    const p = this.g.attributes.position.array, n = this.g.attributes.normal.array
    for (let k = 0; k < FILA; k++) { T.subVectors(V[Math.min(FILA - 1, k + 1)], V[Math.max(0, k - 1)]).normalize(); S.crossVectors(T, N[k]).normalize().multiplyScalar(LARGA); const j = (q * FILA + k) * 6; for (const [d, s] of [[0, 1], [3, -1]]) { p[j + d] = V[k].x + s * S.x; p[j + d + 1] = V[k].y + s * S.y; p[j + d + 2] = V[k].z + s * S.z; n[j + d] = N[k].x; n[j + d + 1] = N[k].y; n[j + d + 2] = N[k].z } }
  }
  chiudi() { const o = this.o; o.visible = this.n > 0; if (!this.n) return; this.g.setDrawRange(0, this.n * (FILA - 1) * 6); this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true }
  togli() { this.o.removeFromParent(); this.g.dispose(); this.o.material.dispose() }
}
