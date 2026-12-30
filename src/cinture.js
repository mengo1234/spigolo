// Le cinture di sicurezza di chi sta seduto in auto: un nastro solo per tutti, steso ogni volta sul petto vero di quella persona.
//   const F = misuraCintura(geometria, riga, P, lato)   una volta per persona: dove passa il nastro sopra i vestiti (geometria: la maglia cucita, anche quella leggera)
//   cinture.apri(); cinture.metti(P, F, G, montante, fibbia); cinture.chiudi()   a ogni fotogramma; G: matrice del gruppo, montante e fibbia: due punti del mondo
import * as THREE from 'three'
import { datiOssa as D, INDICE as I, RIGA } from './persone-corpo.js'

const LARGA = 0.023, STACCO = 0.009, PASSI = 9, QUANTE = 16, FILA = PASSI + 4 // mezza larghezza; quanto sta sopra la stoffa; punti addosso; nastri al massimo; punti in tutto
let ossa = null; const TRONCO = () => ossa ??= new Set(['Pelvis', 'Spine', 'Spine1', 'Spine2', 'L_Clavicle', 'R_Clavicle'].map((n) => I[n])), NOSSA_ = () => Object.keys(I).length
const A = { x: 0, y: 0, z: 0 }, V = [...Array(FILA)].map(() => new THREE.Vector3()), N = [...Array(FILA)].map(() => new THREE.Vector3()), T = new THREE.Vector3(), S = new THREE.Vector3(), M3 = new THREE.Matrix4()
/** lato 1: il montante è alla sua sinistra (chi guida); −1: alla sua destra. P è già nella posa da seduto: col braccio avanti la spalla e la giacca si alzano, a riposo la misura era sbagliata.
 *  Torna [{ osso, x, y, z }] dalla cima della spalla all'anca, in metri dall'osso. */
export function misuraCintura(g, riga, P, lato) {
  P.scrivi(riga); const p = g.attributes.position, chi = g.attributes.chi, os = g.attributes.ossa4, pe = g.attributes.pesi4, r = P.r, k = P.scala, base = riga * RIGA, T_ = TRONCO(), quante = NOSSA_(), torso = []
  const dove = (b) => new THREE.Vector3(P.punto(A, b).x, A.y, A.z), O = dove(I.Pelvis), su = dove(I.Neck).sub(O).normalize(), sx = dove(I.L_UpperArm).sub(dove(I.R_UpperArm)); sx.addScaledVector(su, -sx.dot(su)).normalize(); const av = new THREE.Vector3().crossVectors(sx, su), q = new THREE.Vector3(), alto = dove(lato > 0 ? I.L_UpperArm : I.R_UpperArm).sub(O).dot(su), basso = 0.02
  for (let i = 0; i < p.count; i += p.count > 30000 ? 3 : 1) { // la maglia da vicino è fitta: un punto ogni tre basta
    let m = 0; for (let n = 1; n < 4; n++) if (pe.getComponent(i, n) > pe.getComponent(i, m)) m = n; const b = os.getComponent(i, m), spalla = b === I.L_UpperArm || b === I.R_UpperArm || b >= quante; if (chi.getY(i) !== riga || !spalla && !T_.has(b)) continue; const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let w = 0; q.set(0, 0, 0)
    for (let n = 0; n < 4; n++) { const e = pe.getComponent(i, n); if (!e) continue; const o = base + 12 * os.getComponent(i, n); w += e; q.x += e * (D[o] * x + D[o + 1] * y + D[o + 2] * z + D[o + 3]); q.y += e * (D[o + 4] * x + D[o + 5] * y + D[o + 6] * z + D[o + 7]); q.z += e * (D[o + 8] * x + D[o + 9] * y + D[o + 10] * z + D[o + 11]) }
    q.divideScalar(w).sub(O); const X = q.dot(sx), Y = q.dot(su), Z = q.dot(av); if (Y < basso - 0.08 || Y > alto + 0.16 || Math.abs(X) > 0.2 || spalla && (Y < alto - 0.03 || Z > 0.09)) continue; torso.push([X, Y, Z]) // della manica conta solo la cima della spalla
  }
  if (torso.length < 20) return null
  const L = [], sopra = (x, y, a) => { let z = -1; for (let d = a; z < -0.5 && d < 0.16; d += 0.03) for (const t of torso) if (Math.abs(t[0] - x) < d && Math.abs(t[1] - y) < d) z = Math.max(z, t[2]); return z }
  for (let n = 0; n < PASSI; n++) { const t = n / (PASSI - 1), x = lato * (0.118 - 0.268 * t), y = alto + 0.02 + (basso - alto - 0.02) * t; L.push([x, y, sopra(x, y, 0.035) + STACCO + (n ? 0 : 0.008)]) }
  for (let n = 0; n < 40; n++) for (let i = 1; i < PASSI - 1; i++) L[i][2] = Math.max(L[i][2], (L[i - 1][2] + L[i + 1][2]) / 2) // il nastro è teso: salta le pieghe, non ci entra
  for (const [z0, z1, z] of [[0.02, 0.09, 0.055], [-0.06, 0.03, -0.015]]) { let y = -1; for (const t of torso) if (Math.abs(t[0] - lato * 0.12) < 0.035 && t[2] > z0 && t[2] < z1) y = Math.max(y, t[1]); L.unshift([lato * 0.12, Math.max(y, alto) + STACCO + 0.004, z]) } // davanti e in cima alla spalla
  const quota = [I.Spine2, I.Spine1, I.Spine].map((b) => [b, dove(b).sub(O).dot(su)]), E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  return L.map(([x, y, z]) => { const osso = quota.find(([, h]) => y > h - 0.01)?.[0] ?? I.Pelvis, o = dove(osso), v = q.copy(O).addScaledVector(sx, x).addScaledVector(su, y).addScaledVector(av, z).sub(o), c = E.map((e) => (P.punto(A, osso, ...e), new THREE.Vector3(A.x, A.y, A.z).sub(o).dot(v) / (k * k))); return { osso, x: c[0], y: c[1], z: c[2] } })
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
