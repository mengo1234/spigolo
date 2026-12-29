// Chi porta che taglio. Un dado solo per i capelli: cambiare qui non sposta vestiti e colori degli altri capi.
// Fabio non vuole teste rasate o spelacchiate: calvi e rasati sono pochi uomini maturi, tutti gli altri hanno capelli veri.
const mischia = (h, k, f = 1) => [16, 8, 0].reduce((o, b) => o << 8 | Math.max(0, Math.min(255, Math.round((h >> b & 255) * k * (b === 16 ? f : b === 0 ? 1 / f : 1)))), 0), verso = (h, m, t) => [16, 8, 0].reduce((o, b) => o << 8 | Math.round((h >> b & 255) * (1 - t) + (m >> b & 255) * t), 0)
const PESI = {
  uomo: { scalato: 17, corti: 13, riga: 12, mosso: 14, spettinato: 14, ciuffo: 10, ricci: 8, mediolungo: 9, lunghi: 2, stempiati: 1 },
  anziano: { riga: 27, corti: 18, scalato: 14, mosso: 14, ciuffo: 7, ricci: 5, mediolungo: 5, stempiati: 6, corona: 3, rasato: 1 },
  donna: { lunghi: 14, lisci: 14, frangia: 10, boccoli: 11, caschetto: 12, coda: 10, codabassa: 7, raccolti: 7, trecce: 4, treccia: 6, ricci: 5 },
  anziana: { caschetto: 28, mosso: 13, ricci: 17, raccolti: 17, scalato: 9, mediolungo: 16 },
  bambino: { scodella: 24, scalato: 18, spettinato: 18, corti: 14, mosso: 15, ricci: 11 },
  bambina: { coda: 16, lisci: 16, trecce: 18, frangia: 16, lunghi: 12, treccia: 12, caschetto: 10 },
  dirndl: { trecce: 30, raccolti: 22, treccia: 18, codabassa: 12, boccoli: 9, lunghi: 9 },
}
const pesca = (P, x) => { let s = 0; for (const k in P) s += P[k]; x *= s; for (const k in P) if ((x -= P[k]) < 0) return k === 'rasato' ? null : k; return Object.keys(P)[0] }
/** Il taglio di una persona. r: il suo dado. Torna null solo per chi ha scelto di radersi. */
export const taglioDi = (r, { bimbo, donna, vecchio, tipo }) => pesca(PESI[tipo === 'dirndl' || tipo === 'cameriera' ? 'dirndl' : bimbo ? donna ? 'bambina' : 'bambino' : donna ? vecchio ? 'anziana' : 'donna' : vecchio ? 'anziano' : 'uomo'], r())
/** Sotto un cappuccio i lunghi entrerebbero nella stoffa: restano raccolti o al collo. */
export const colCappuccio = (chioma, seme, donna) => ['lunghi', 'lisci', 'frangia', 'boccoli', 'coda', 'codabassa', 'treccia'].includes(chioma) ? (donna ? ['caschetto', 'raccolti', 'mediolungo', 'caschetto', 'trecce'][seme % 5] : 'mediolungo') : chioma
/** I colori delle ciocche: [base, sotto, mèche]. Il castano non è mai uguale a quello del vicino, e chi è grigio ha ancora qualche ciocca scura. */
export function tinteChioma(r, capello, { donna, vecchio, bimbo }) {
  const base = mischia(capello, .90 + .22 * r(), .97 + .06 * r()), luce = Math.max(base >> 16, base >> 8 & 255, base & 255), x = r()
  if (vecchio && luce > 90) return [base, verso(mischia(base, .72), 0x3a332d, .35 * r()), mischia(base, 1.08)]
  const forte = donna && !bimbo && x < .24 ? .34 + .22 * r() : bimbo ? .16 : .06 + .14 * r() // qualcuna le mèches se le fa
  return [base, mischia(base, .80, 1.02), verso(base, luce > 130 ? 0xe6cd98 : 0xb98a55, forte)]
}
/** Quanto volume (attorno a 1) e quanto lunghi, diversi per ognuno. */
export const misureChioma = (r, chioma) => ({ vol: .72 + .62 * r(), lungo: ['trecce', 'raccolti'].includes(chioma) ? 1 : .84 + .30 * r() })
/** Chi scia per conto suo: C è la corporatura di folla.js. Col casco e senza chioma lunga torna null: si vedono solo nuca e basette. */
export function chiomaPista(C, i) {
  const k = Math.abs(i * 7 + (i >> 3))
  if (C.capelli === 'coda') return ['coda', 'codabassa', 'treccia', 'coda'][k % 4]
  if (C.capelli) return ['lunghi', 'lisci', 'boccoli', 'frangia', 'trecce'][k % 5]
  if (C.berretto) return C.donna ? ['lisci', 'boccoli', 'caschetto', 'treccia'][k % 4] : ['corti', 'scalato', 'spettinato', 'mosso', 'mediolungo', 'riga'][k % 6]
  return C.donna ? ['treccia', 'codabassa', 'mediolungo'][k % 3] : C.bimbo ? null : k % 5 === 0 ? 'mediolungo' : null
}
