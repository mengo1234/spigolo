// Dal conto della pattinata (pattini-conti.js) al corpo della gente (movimenti.js), e come si tiene una mazza. Le figure stanno in: x destra, y su, z avanti.
import { B } from './movimenti.js'
import { ASTA } from './lago-cose.js'
import { LAMA } from './pattini-conti.js'
import { limita } from './corpo.js'

export const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a))
/** Mette subito la mano dov'è chiesta: quello che si impugna non può arrivare prima della mano. */
export function subito(c, i) { const o = i ? B.R : B.L, m = i ? B.mR : B.mL; for (let j = 0; j < 14; j++) { c.X[o + j] = c.A1[o + j] = c.A2[o + j] = c.T[o + j]; c.V[o + j] = 0 } c.X[m] = c.A1[m] = c.A2[m] = c.T[m]; c.V[m] = 0 }
/** Il corpo di una persona del gruppo secondo una figura O (posaPattini). giroC: dove guarda, nel verso del gruppo. alta: quanto sono alte le lame. */
export function vestiFigura(c, O, alta = LAMA.alta, dt = 1 / 60) {
  const T = c.T, k = c.k, C = Math.cos(c.giro), S = Math.sin(c.giro), g = 57.3; c.fermi = true; c.punte = 0
  T[B.bx] = -O.a[0] / k; T[B.bz] = O.a[2] / k; T[B.ginocchia] = Math.max(0.01, 0.955 - O.a[1]); T[B.sx] = O.busto * g; T[B.brx] = O.busto * g * 0.3; T[B.sz] = O.rolla * g; T[B.brz] = O.rolla * g * 0.35; T[B.sy] = -O.gira * g; T[B.tx] = -O.busto * g * 0.55; T[B.ty] = O.gira * g * 0.8
  for (const i of [0, 1]) { const q = O.p[i], f = c.piedi[i], x = -q.x, z = q.z; f.x = f.x1 = c.x + x * C + z * S; f.z = f.z1 = c.z - x * S + z * C; f.y = f.y1 = c.y + q.y; f.g = f.g1 = c.giro - q.r; f.t = 1; f.punta = q.punta * g; c.mano(i, -O.m[i][0] / k, O.m[i][1] / k, O.m[i][2] / k, 1); c.gomito(i, (i ? -1 : 1) * 0.32, -0.5, -0.9) } void dt
}
/** La mazza in mano: P è dove la paletta tocca il ghiaccio (x destra, z avanti, y in su), lato 1 = destra. Torna { alto, basso, d } nel sistema del corpo, coi piedi a `alta` dal ghiaccio. */
export function impugna(O, P, lato, W = {}) {
  const a = O.a, gi = limita(O.gira, -0.9, 0.9), bx = a[0] - 0.03 * lato + 0.30 * Math.sin(gi), bz = a[2] + 0.30 * Math.cos(gi) + 0.25 * O.busto; /* la mano alta gira col petto */ let dx = P.x - bx, dz = P.z - bz, D = Math.hypot(dx, dz); const max = Math.sqrt(ASTA ** 2 - 0.8 ** 2); let hx = bx, hz = bz; if (D > max) { const k = (D - max) / D; hx += dx * k; hz += dz * k; D = max } const hy = Math.min(1.14, P.y + Math.sqrt(Math.max(0.3, ASTA ** 2 - D * D))); dx = P.x - hx; dz = P.z - hz; const dy = P.y - hy, l = Math.hypot(dx, dy, dz); W.alto = [hx, hy, hz]; W.d = [dx / l, dy / l, dz / l]; W.basso = [hx + W.d[0] * 0.47, hy + W.d[1] * 0.47, hz + W.d[2] * 0.47]; W.lunga = l; return W
}
/** Le due mani di una persona su quella mazza. alta: di quanto il corpo sta sopra il ghiaccio. */
export function maniMazza(c, W, lato, alta) {
  const k = c.k, su = lato > 0 ? 0 : 1; for (const i of [0, 1]) { const p = i === su ? W.alto : W.basso, l = i ? 1 : -1; c.mano(i, -p[0] / k, (p[1] - alta) / k, p[2] / k, 1); c.gomito(i, -l * 0.9, -0.55, i === su ? -0.2 : -0.6); c.palmo(i, l * 0.75, -0.25, 0.6, l * 0.3, 0.2, -0.9); c.dita(i, 0.86, 0.6); subito(c, i) }
}
/** Matrice della mazza nel mondo: corpo in (x, y del ghiaccio, z) con rotta (0 = −z). */
export function matriceMazza(e, W, x, y, z, rotta, lato) {
  const s = Math.sin(rotta), c = Math.cos(rotta), m = (v) => [v[0] * c + v[2] * s, v[1], v[0] * s - v[2] * c] // destra = (c, s), avanti = (s, −c)
  const Y = m(W.d).map((v) => -v); let Z = m([-0.12 * lato, 0, 1]).map((v) => -v); const d = Z[0] * Y[0] + Z[1] * Y[1] + Z[2] * Y[2]; Z = Z.map((v, i) => v - Y[i] * d); const l = Math.hypot(...Z); Z = Z.map((v) => v / l); const X = [Y[1] * Z[2] - Y[2] * Z[1], Y[2] * Z[0] - Y[0] * Z[2], Y[0] * Z[1] - Y[1] * Z[0]], o = m(W.alto)
  e[0] = X[0]; e[1] = X[1]; e[2] = X[2]; e[3] = 0; e[4] = Y[0]; e[5] = Y[1]; e[6] = Y[2]; e[7] = 0; e[8] = Z[0]; e[9] = Z[1]; e[10] = Z[2]; e[11] = 0; e[12] = x + o[0]; e[13] = y + o[1]; e[14] = z + o[2]; e[15] = 1; return e
}
export const tende = (a, b, dt, r) => a + (b - a) * (1 - Math.exp(-dt * r)), stringi = limita
