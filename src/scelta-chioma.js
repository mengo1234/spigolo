// Chi porta che taglio. Un dado solo per i capelli: cambiare qui non sposta vestiti e colori degli altri capi.
// Fabio non vuole teste rasate o spelacchiate: nessuno è calvo, rasato o stempiato.
const mischia = (h, k, f = 1) => [16, 8, 0].reduce((o, b) => o << 8 | Math.max(0, Math.min(255, Math.round((h >> b & 255) * k * (b === 16 ? f : b === 0 ? 1 / f : 1)))), 0), verso = (h, m, t) => [16, 8, 0].reduce((o, b) => o << 8 | Math.round((h >> b & 255) * (1 - t) + (m >> b & 255) * t), 0)
const PESI = {
  uomo: { ricci: 17, scalato: 14, corti: 12, riga: 11, mosso: 13, spettinato: 12, ciuffo: 9, mediolungo: 9, lunghi: 2 },
  anziano: { riga: 27, corti: 18, scalato: 14, mosso: 14, ciuffo: 6, ricci: 10, mediolungo: 8 },
  donna: { lunghi: 15, lisci: 13, ricci: 15, frangia: 9, boccoli: 13, caschetto: 11, coda: 7, codabassa: 5, raccolti: 3, trecce: 5, treccia: 4 },
  anziana: { caschetto: 28, mosso: 13, ricci: 17, raccolti: 17, scalato: 9, mediolungo: 16 },
  bambino: { scodella: 24, scalato: 18, spettinato: 18, corti: 13, mosso: 14, ricci: 16 },
  bambina: { coda: 9, lisci: 18, trecce: 18, frangia: 16, lunghi: 12, treccia: 10, caschetto: 9, ricci: 8 },
  dirndl: { lunghi: 28, trecce: 28, raccolti: 16, treccia: 14, boccoli: 11, codabassa: 3 },
}
const pesca = (P, x) => { let s = 0; for (const k in P) s += P[k]; x *= s; for (const k in P) if ((x -= P[k]) < 0) return k; return Object.keys(P)[0] }
/** Il taglio di una persona. r: il suo dado. Non torna mai null. */
export const taglioDi = (r, { bimbo, donna, vecchio, tipo }) => pesca(PESI[tipo === 'dirndl' || tipo === 'cameriera' ? 'dirndl' : bimbo ? donna ? 'bambina' : 'bambino' : donna ? vecchio ? 'anziana' : 'donna' : vecchio ? 'anziano' : 'uomo'], r())
/** Le donne adulte tengono anche il viso di prima: niente tratti scolpiti e niente testa vera da vicino, finché la regia non dice sì ai visi nuovi. */
export const VISO_PRIMA = Object.freeze({ comePrima: true, lentiggini: 0, trucco: 0, rosso: 0 }), VISI_DONNE_PRIMA = !!globalThis.DONNE_DI_PRIMA /* secondo gruppo: visi nuovi, e con loro la chioma da vicino (chiome-vicine.js), che cresce solo sulla testa vera */
/** Donne e bambine tengono i tagli di prima (capelli-donne.js) finché quelli nuovi non piacciono. Per passare a quelli nuovi basta metterlo a false. */
/** In dirndl la regia vuole capelli lunghi, trecce e raccolti morbidi: coda, caschetto e ricci restano a poche. Coi tagli di prima. */
export const dirndlPrima = (r) => pesca({ lunghi: 42, trecce: 32, raccolti: 18, ricci: 5, caschetto: 3 }, r())
export const DONNE_PRIMA = true, TAGLI_PRIMA = ['ricci', 'lunghi', 'caschetto', 'coda', 'raccolti', 'trecce']
/** Sotto un cappuccio i lunghi entrerebbero nella stoffa: restano raccolti o al collo. */
export const colCappuccio = (chioma, seme, donna) => ['lunghi', 'lisci', 'frangia', 'boccoli', 'coda', 'codabassa', 'treccia'].includes(chioma) ? (donna ? ['caschetto', 'raccolti', 'mediolungo', 'caschetto', 'trecce'][seme % 5] : 'mediolungo') : chioma
/** I colori delle ciocche: [base, sotto, mèche]. Il castano non è mai uguale a quello del vicino, e chi è grigio ha ancora qualche ciocca scura. */
export function tinteChioma(r, capello, { donna, vecchio, bimbo }) {
  let base = mischia(capello, .90 + .22 * r(), .97 + .06 * r()); const buio = Math.max(base >> 16, base >> 8 & 255, base & 255); if (buio < 72) base = verso(base, 0x503827, .85 * (1 - buio / 110)) // il nero vero al sole è un bruno scurissimo: se no le ciocche si perdono
  const luce = Math.max(base >> 16, base >> 8 & 255, base & 255), x = r()
  if (vecchio && luce > 90) { if (luce > 150 && !donna) base = mischia(base, 150 / luce + .10 * r()) /* al sole il bianco pieno brucia: i capelli bianchi veri rimandano meno di metà della luce */; return [base, verso(mischia(base, .70), 0x3a332d, .35 * r()), mischia(base, 1.08)] }
  const forte = donna && !bimbo && x < .24 ? .34 + .22 * r() : bimbo ? .16 : .06 + .14 * r() // qualcuna le mèches se le fa
  return [base, mischia(base, luce > 130 ? .64 : .80, 1.02), verso(base, luce > 130 ? 0xdccba6 : luce < 72 ? 0x8a6242 : 0xb98a55, luce < 72 ? forte + .12 : forte)]
}
/** Quanto volume (attorno a 1) e quanto lunghi, diversi per ognuno. */
export const misureChioma = (r, chioma) => ({ vol: .72 + .62 * r(), lungo: ['trecce', 'raccolti'].includes(chioma) ? 1 : .84 + .30 * r() })
const DI_BAMBINA = { trecce: 'trecce', treccia: 'coda', coda: 'coda', codabassa: 'coda', lunghi: 'lunghi', lisci: 'lunghi', frangia: 'lunghi', caschetto: 'caschetto' }
/** Chi scia per conto suo: C è la corporatura di folla.js. Col casco e senza chioma lunga torna null: si vedono solo nuca e basette. */
export function chiomaPista(C, i, sua) {
  if (C.bimbo && i % 2 && !C.berretto && !C.capelli) return DI_BAMBINA[sua] ?? null // sotto il casco le trecce e le code delle bambine escono, come nel loro guardaroba
  if (DONNE_PRIMA && C.donna && !C.berretto && C.capelli === 'lunghi' && i % 2) return 'coda' // sotto il casco metà delle donne ha la coda fuori, sulla schiena; alle altre i capelli finiscono nel colletto
  if (DONNE_PRIMA && (C.donna || C.bimbo && i % 2)) return C.capelli ?? null
  const k = Math.abs(i * 7 + (i >> 3))
  if (C.capelli === 'coda') return ['coda', 'codabassa', 'treccia', 'coda'][k % 4]
  if (C.capelli) return ['lunghi', 'lisci', 'boccoli', 'frangia', 'trecce'][k % 5]
  if (C.berretto) return C.donna ? ['lisci', 'boccoli', 'caschetto', 'treccia', 'ricci'][k % 5] : ['corti', 'scalato', 'spettinato', 'mosso', 'mediolungo', 'riga', 'ricci'][k % 7]
  return C.donna ? ['treccia', 'codabassa', 'mediolungo'][k % 3] : C.bimbo ? null : k % 5 === 0 ? 'mediolungo' : null
}
/** I colori dei capelli delle donne, da vicino e da lontano gli stessi: un biondo non è mai verde, un rosso è ramato e non pomodoro, un moro non è mai nero pieno. */
export const lineare = (h) => [h >> 16, h >> 8 & 255, h & 255].map((x) => { x /= 255; return x < .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4 })
export function naturale(h) { const [r, g, b] = lineare(h); if (r > .1 && Math.min(g, b) > .68 * r) return h /* i capelli grigi e bianchi restano tali */; const k = Math.max(1, .030 / Math.max(r, 1e-4)), c = [r * k, Math.min(g * k, r * k * (.60 + .09 * Math.min(1, Math.max(0, (r - .16) / .28)))) /* i biondi tengono più giallo: con lo stesso tetto dei castani diventavano rosa */, b * k]; c[1] = Math.max(c[1], c[0] * .34); c[2] = Math.min(Math.max(c[2], c[0] * .16), c[1] * .75); return c.reduce((s, x) => s * 256 + Math.round(255 * Math.min(1, x < .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055)), 0) }
