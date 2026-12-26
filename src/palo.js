// Il palo snodato vero, quello delle porte e delle paline: resta piantato, chi ci passa lo spinge giù con il corpo finché non l'ha scavalcato,
// poi il palo sbatte sulla neve, la molla lo rialza di scatto, passa la verticale e oscilla sempre meno. La punta arriva dopo: il palo frusta.
// Solo conti, niente grafica: si prova a tavolino con `node prove/urti.mjs`.
const limita = (v, a, b) => Math.min(b, Math.max(a, v))
/** molla e peso in rad/s², sfrega = attrito dello snodo, aria = quanto lo frena il telo, alto = lunghezza, tocca = a che altezza lo prende il corpo. */
export const PALI = {
  porta: { molla: 165, peso: 8, sfrega: 3.6, aria: 0.14, alto: 1.8, tocca: 0.92, raggio: 0.3 },
  palina: { molla: 120, peso: 9, sfrega: 3.8, aria: 0.03, alto: 1.5, tocca: 0.72, raggio: 0.27 },
}
/** a: inclinazione (vettore nel mondo, in radianti, verso dove pende la punta) · w: quanto veloce · f, u: la frusta e la sua velocità. */
export const palo = () => ({ a: [0, 0], w: [0, 0], f: [0, 0], u: [0, 0], botta: 0, spinto: 0 })

/**
 * Il corpo addosso al palo. (dx, dz): dove sta chi scia rispetto al piede del palo; (ux, uz): dove va; v: metri al secondo.
 * È un contatto, non un calcio: il palo non può stare dentro il corpo, quindi sta almeno così inclinato. Se è più svelto lui, scappa avanti da solo.
 * Torna quanto forte l'ha preso (m/s) la prima volta che lo tocca, se no 0.
 */
export function spingi(P, K, dx, dz, ux, uz, v, dt, raggio = K.raggio) {
  const s = dx * ux + dz * uz, l = dx * uz - dz * ux // quanto l'hai già passato, e quanto di lato
  if (Math.abs(l) >= raggio || s < -raggio || s > K.alto) return 0
  const corda = Math.sqrt(raggio * raggio - l * l), via = s + corda; if (via <= 0) return 0
  let nx = ux + uz * -l / raggio * 0.45, nz = uz - ux * -l / raggio * 0.45; const L = Math.hypot(nx, nz); nx /= L; nz /= L // di striscio il palo scappa anche di fianco
  const h = K.tocca + (0.10 - K.tocca) * limita(s / (K.alto * 0.62), 0, 1) ** 0.8, serve = Math.min(1.5, Math.atan2(via, h)), ora = P.a[0] * nx + P.a[1] * nz
  if (ora >= serve) return 0
  const w = P.w[0] * nx + P.w[1] * nz, spinta = Math.min(v / K.tocca, (serve - ora) / Math.max(dt, 1e-3)) * 1.05, primo = P.spinto <= 0
  P.a[0] += nx * (serve - ora); P.a[1] += nz * (serve - ora)
  if (w < spinta) { P.w[0] += nx * (spinta - w); P.w[1] += nz * (spinta - w); P.u[0] -= nx * (spinta - w) * 0.35; P.u[1] -= nz * (spinta - w) * 0.35 } // la punta resta indietro
  P.spinto = 0.12; return primo ? Math.max(0.1, v * corda / raggio) : 0
}
/** Un colpo secco (scoppio, spostamento d'aria): radianti al secondo. */
export function colpetto(P, x, z) { P.w[0] += x; P.w[1] += z; P.u[0] -= x * 0.35; P.u[1] -= z * 0.35 }

/** Va avanti di dt. (gx, gz): pendenza della neve; altro: l'altro palo dello stesso telo. Torna vero quando è fermo. P.botta: quanto forte ha sbattuto a terra. */
export function oscilla(P, K, dt, gx = 0, gz = 0, altro = null) {
  const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n; P.botta = 0; P.spinto = Math.max(0, P.spinto - dt)
  for (let k = 0; k < n; k++) {
    const a = Math.hypot(P.a[0], P.a[1]), w = Math.hypot(P.w[0], P.w[1]), forza = -K.molla * Math.tanh(1.9 * a) / 1.9 + K.peso * Math.sin(a), q = a > 1e-4 ? forza / a : -K.molla + K.peso
    for (let i = 0; i < 2; i++) {
      const acc = P.a[i] * q - P.w[i] * (K.sfrega + K.aria * w) + (altro ? (altro.a[i] - P.a[i]) * 55 + (altro.w[i] - P.w[i]) * 1.5 : 0) // il telo tira il palo vicino
      P.w[i] += acc * h; P.a[i] += P.w[i] * h; P.u[i] += (-620 * P.f[i] - 7 * P.u[i] - 0.4 * acc) * h; P.f[i] = limita(P.f[i] + P.u[i] * h, -0.55, 0.55)
    }
    const l = Math.hypot(P.a[0], P.a[1]); if (l < 0.8) continue
    const x = P.a[0] / l, z = P.a[1] / l, fino = limita(1.53 - Math.atan(gx * x + gz * z), 0.9, 1.95); if (l <= fino) continue // a valle si corica di più, a monte trova prima la neve
    const vn = P.w[0] * x + P.w[1] * z; P.a[0] = x * fino; P.a[1] = z * fino
    if (vn > 0) { P.botta = Math.max(P.botta, vn * K.alto * 0.6); const r = vn * (vn > 2 ? 1.24 : 1); P.w[0] -= x * r; P.w[1] -= z * r; P.u[0] += x * vn * 0.3; P.u[1] += z * vn * 0.3 }
  }
  const fermo = Math.hypot(P.a[0], P.a[1]) < 0.004 && Math.hypot(P.w[0], P.w[1]) < 0.05 && Math.hypot(P.f[0], P.f[1]) < 0.004
  if (fermo) for (const v of [P.a, P.w, P.f, P.u]) v[0] = v[1] = 0
  return fermo
}
