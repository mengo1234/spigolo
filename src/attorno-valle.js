// Le cose attorno all'entrata degli impianti, guardate in Street View: la sbarra del parcheggio, la garitta vetrata, il lampione a braccio, i cassonetti,
// l'aiuola col cordolo, il tombino, e il cavalletto che manda al negozio di sci. Stesso sistema della biglietteria: +z verso la strada, piano del piazzale a 0,40.
import { cassonetto, sbarra, lettore, garitta, lampione, cordolo, cavalletto, tombino } from './arredi-entrata.js'
import { abetino } from './arredi-fini.js'

const Y = 0.4, PI = Math.PI
const SBARRA = [-13.2, 15.4], GARITTA = [-16.4, 15.0], LAMPIONI = [[-9.4, 15.8], [15.6, 15.8]], CASSONETTI = [[10.35, 8.55], [11.75, 8.6]], AIUOLA = { x: 11.3, z: 15.3, w: 4.6, d: 1.2 }, CARTELLO = [9.3, 12.9]

/** I muri di queste cose, nelle coordinate della stazione: `ax` e `z0` sono l'origine della biglietteria. */
export function muriAttorno(muri, ax, z0) {
  const cassa = (x, z, w, d, alto, tipo = 'ferro') => muri.push({ p: [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]].map(([a, b]) => [ax + a, z0 + b]), tipo, alto, chiuso: true })
  cassa(...GARITTA, 1.7, 1.5, 2.5); cassa(...SBARRA, 0.4, 0.34, 1.1); for (const p of LAMPIONI) cassa(...p, 0.24, 0.24, 5); for (const p of CASSONETTI) cassa(...p, 1.2, 0.8, 1.15); cassa(AIUOLA.x, AIUOLA.z, AIUOLA.w, AIUOLA.d, 0.5, 'legno'); cassa(...CARTELLO, 0.7, 0.5, 1.1, 'legno')
}

/** Le forme stanno in arredi-entrata.js: qui si dice solo dove va ogni cosa. */
export function* attornoValle(C, M) {
  C.entro(SBARRA[0], Y, SBARRA[1], -PI / 2, () => sbarra(C, M)); C.entro(SBARRA[0] - 1.2, Y, SBARRA[1] + 0.1, 0, () => lettore(C, M))
  yield
  C.entro(GARITTA[0], Y, GARITTA[1], 0, () => garitta(C, M))
  yield
  for (const [x, z] of LAMPIONI) C.entro(x, Y, z, 0, () => lampione(C, M))
  for (const [k, [x, z]] of CASSONETTI.entries()) C.entro(x, Y, z + 0.08, k ? 0.05 : -0.03, () => cassonetto(C, M, k ? 0x2f5b3c : 0x2c2f33, k))
  yield
  C.entro(AIUOLA.x, Y, AIUOLA.z, 0, () => cordolo(C, M, AIUOLA.w, AIUOLA.d))
  for (const [k, [u, h]] of [[-1.5, 1.7], [0.1, 1.25], [1.45, 1.95]].entries()) C.entro(AIUOLA.x + u, Y + 0.2, AIUOLA.z, k * 1.9, () => abetino(C, M, h, M.vecchio, 3 + k))
  yield
  C.entro(CARTELLO[0], Y, CARTELLO[1], -0.35, () => cavalletto(C, M, [['Lamina', 0.46, -0.145, 0.13, '#163e86'], ['Sci · Scarponi', 0.5, -0.36, 0.07, '#ffffff'], ['Caschi · Racchette', 0.52, -0.49, 0.06, '#ffffff'], ['20 m →', 0.42, -0.74, 0.12, '#ffd23f', 1]]))
  C.in(1, () => C.entro(3.4, Y + 0.004, 13.9, 0, () => tombino(C, M)))
}
