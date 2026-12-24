// Il profilo di una pista: pendenze vere in gradi, tratto per tratto, e i salti.
// Lo stesso profilo serve alla fisica e alla scheda grafica (una quota ogni metro).
export const LUNGO = 4096
const R = Math.PI / 180

/** tratti: [[metri, gradi], ...]; l'ultimo vale fino in fondo. I cambi sono raccordati. */
export function profilo(tratti) {
  const gradi = new Float32Array(LUNGO)
  let i = 0
  for (const [m, g] of tratti) for (let k = 0; k < m && i < LUNGO; k++) gradi[i++] = g
  while (i < LUNGO) gradi[i++] = tratti.at(-1)[1]
  const morbidi = new Float32Array(LUNGO), r = 14
  for (let s = 0; s < LUNGO; s++) { let t = 0; for (let k = -r; k <= r; k++) t += gradi[Math.min(LUNGO - 1, Math.max(0, s + k))]; morbidi[s] = t / (2 * r + 1) }
  const quota = new Float32Array(LUNGO)
  for (let s = 1; s < LUNGO; s++) quota[s] = quota[s - 1] - Math.tan(morbidi[s - 1] * R)
  return {
    quota, gradi: morbidi,
    pendenza: (s) => morbidi[Math.min(LUNGO - 1, Math.max(0, Math.round(s)))],
    y(s) { const i = Math.min(LUNGO - 2, Math.max(0, Math.floor(s))); return quota[i] + (quota[i + 1] - quota[i]) * (s - i) },
  }
}
export const costante = (gradi) => profilo([[1, gradi]])

/** Rampa di neve: sale per `lunga` metri fino al labbro in `s`, poi finisce. */
export const RAMPA = { lunga: 7, mezza: 2.4 }
export function rampa(salti, l, s) {
  let h = 0
  for (const j of salti) {
    const d = s - j.s, q = Math.abs(l - j.l)
    if (d < -RAMPA.lunga || d > 0.8 || q > RAMPA.mezza + 1) continue
    const su = d <= 0 ? ((d + RAMPA.lunga) / RAMPA.lunga) ** 2 : 1 - d / 0.8
    h += j.h * su * (1 - Math.min(1, Math.max(0, q - RAMPA.mezza)))
  }
  return h
}
