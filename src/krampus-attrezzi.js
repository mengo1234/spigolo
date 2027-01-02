// Gli attrezzi con cui si scrivono le pose dei Krampus: li usano krampus-mosse.js e krampus-vicino.js.
import { B, liscio } from './movimenti.js'

const { cos, sin, PI } = Math, GRADI = 180 / PI
/** Una gobba: sale fra a e b, resta, scende fra c e d. */
export const gobba = (a, b, c, d, u) => liscio(a, b, u) * (1 - liscio(c, d, u))

// ───────── Gli attrezzi delle pose. x è «dalla sua parte»: + in fuori, − oltre il centro. Punti e versi seguono il busto, tranne quanto `m` li inchioda a un punto fermo.
export function arto(c, i, k, p, d, q, dita, g, m = 0) {
  if (k <= 0) return
  const s = i ? -1 : 1, T = c.T, o = i ? B.R : B.L, a = (T[B.brx] * .5 + T[B.sx]) / GRADI * (1 - m), co = cos(a), si = sin(a), verso = (j, v) => { T[o + j] += (s * v[0] - T[o + j]) * k; T[o + j + 1] += (v[1] * co - v[2] * si - T[o + j + 1]) * k; T[o + j + 2] += (v[1] * si + v[2] * co - T[o + j + 2]) * k }
  T[o] += (s * p[0] - T[o]) * k; T[o + 1] += (p[1] - T[o + 1]) * k; T[o + 2] += (p[2] - T[o + 2]) * k
  verso(3, g); verso(6, d); verso(9, q); T[o + 12] += (dita - T[o + 12]) * k; T[o + 13] += (dita * .8 - T[o + 13]) * k; const h = i ? B.mR : B.mL; T[h] += (m - T[h]) * k
}
/** Somma gradi e metri ai bersagli: { sx: 4, bz: .03 }. */
export const piu = (c, k, o) => { for (const n in o) c.T[B[n]] += o[n] * k }
/** Porta un canale verso un valore, qualunque cosa ci fosse. */
export const verso = (c, k, o) => { for (const n in o) c.T[B[n]] += (o[n] - c.T[B[n]]) * k }
