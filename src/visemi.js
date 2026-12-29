// Dal testo ai suoni e dai suoni alle forme della bocca, in italiano e tedesco. Solo conti: niente three.js, si prova da riga di comando.
//   fonemi(testo, lingua) → parole, ognuna un elenco di [suono, accento]
//   leggi(riga) → suoni coi tempi, dai dati preparati da strumenti/allinea-parlato.mjs
//   forma(suoni, t, F) → mascella, labbra e lingua all'istante t: funzione del solo tempo, uguale a 30, 60 e 120 quadri
import { dallaFine, scritta } from './accenti-parole.js'

/** I canali, nell'ordine di FORMA. mascella 0..1 (1 = 15 gradi); gli altri 0..1. */
export const CANALI = ['mascella', 'tondo', 'largo', 'scopre', 'punta', 'dorso', 'chiuse', 'morso']
export const FORMA = () => ({ mascella: 0, tondo: 0, largo: 0, scopre: 0, punta: 0, dorso: 0, chiuse: 0, morso: 0, accento: 0, voce: 0 })

// ───────── Dal testo ai suoni. Una lettera per suono; '_' è il silenzio.
// S = sc(i), C = c(i), G = g(i), T = z, N = gn, L = gli, x = ch tedesco, y = ü, O = ö, Q = e muta tedesca
export const SUONI = '_aeiouyOQjwpbmfvtdnlrszSCGTkgNLhx'
export const VOCALI = new Set('aeiouyOQ')
const ACCENTI = { à: 'a', á: 'a', è: 'e', é: 'e', ì: 'i', í: 'i', ò: 'o', ó: 'o', ù: 'u', ú: 'u' }
const ATONE = new Set('il lo la i gli le un uno una di a da in con su per tra fra e o ma se che chi mi ti si ci vi ne del dello della dei degli delle al allo alla ai agli alle dal dalla dai nel nella nei sul sulla sui non è the der die das ein eine und ist ich du wir es im am zu'.split(' '))
const UNITA = 'zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'.split(' ')
const DECINE = ',,venti,trenta,quaranta,cinquanta,sessanta,settanta,ottanta,novanta'.split(',')
/** Un numero in lettere, fino a 9999. */
export function numero(n) {
  if (n < 20) return UNITA[n]
  if (n < 100) { const d = DECINE[n / 10 | 0], u = n % 10; return (u === 1 || u === 8 ? d.slice(0, -1) : d) + (u ? UNITA[u] : '') }
  if (n < 1000) return (n < 200 ? '' : UNITA[n / 100 | 0]) + 'cento' + (n % 100 ? numero(n % 100) : '')
  return n < 10000 ? (n < 2000 ? 'mille' : UNITA[n / 1000 | 0] + 'mila') + (n % 1000 ? numero(n % 1000) : '') : String(n).split('').map((c) => UNITA[c]).join(' ')
}

function italiano(parola) {
  const w = scritta(parola)
  const out = []; let forte = -1; const metti = (s) => out.push([s, 0])
  for (let i = 0; i < w.length;) {
    const c = w[i], d = w[i + 1] ?? '', e = w[i + 2] ?? '', dolce = (x) => 'eièéìí'.includes(x) && x !== '', voc = (x) => x !== '' && 'aeiouàèéìòù'.includes(x)
    if (ACCENTI[c]) { forte = out.length; metti(ACCENTI[c]); i++; continue }
    if (c === d && !voc(c)) { i++; continue } // le doppie durano di più: lo dice l'audio
    if (c === 's' && d === 'c' && dolce(e)) { metti('S'); i += 2; if (w[i] === 'i' && voc(w[i + 1] ?? '')) i++; continue }
    if (c === 'g' && d === 'l' && e === 'i') { metti('L'); i += voc(w[i + 3] ?? '') ? 3 : 2; continue }
    if (c === 'g' && d === 'n') { metti('N'); i += 2; continue }
    if ((c === 'c' || c === 'g') && d === 'h') { metti(c === 'c' ? 'k' : 'g'); i += 2; continue }
    if ((c === 'c' || c === 'g') && dolce(d)) { metti(c === 'c' ? 'C' : 'G'); i++; if (w[i] === 'i' && 'aou'.includes(w[i + 1] || '-')) i++; continue }
    if (c === 'c' && d === 'k') { metti('k'); i += 2; continue }
    if (c === 'c') { if (d !== 'q') metti('k'); i++; continue }
    if (c === 'q') { metti('k'); i++; if (d === 'u') { metti('w'); i++ } continue }
    if (c === 'x') { metti('k'); metti('s'); i++; continue }
    if (c === 's' && d === 'h') { metti('S'); i += 2; continue }
    if (c === 'h') { i++; continue }
    if (c === 'i' && voc(d) && out.some(([s]) => VOCALI.has(s))) { metti('j'); i++; continue }
    if (c === 'u' && voc(d) && (d === 'o' || w[i - 1] === 'g')) { metti('w'); i++; continue }
    const s = { z: 'T', y: 'i', w: 'v', j: 'j', ü: 'y', ö: 'O', ä: 'e', ß: 's' }[c] ?? c; if (SUONI.includes(s) && s !== '_') metti(s); i++
  }
  const nuclei = out.map(([s], i) => VOCALI.has(s) ? i : -1).filter((i) => i >= 0)
  if (!ATONE.has(w) && nuclei.length) out[forte >= 0 ? forte : nuclei.length > 1 && VOCALI.has(out.at(-1)[0]) ? nuclei.at(-dallaFine(w, nuclei.length)) : nuclei.at(-1)][1] = 1
  return out
}
const TEDESCO = [['tsch', 'C'], ['sch', 'S'], ['chs', 'ks'], ['äu', 'oi'], ['eu', 'oi'], ['ei', 'ai'], ['ai', 'ai'], ['ie', 'i'], ['au', 'au'], ['ch', 'x'], ['ck', 'k'], ['ph', 'f'], ['pf', 'pf'], ['tz', 'T'], ['qu', 'kv'], ['ng', 'ng'], ['dt', 't'], ['th', 't'], ['aa', 'a'], ['ee', 'e'], ['oo', 'o']]
function tedesco(w) {
  const out = [], voc = 'aeiouäöüy'
  for (let i = 0; i < w.length;) {
    const c = w[i], d = w[i + 1] ?? '', fine = w.slice(i); if (c === d && !voc.includes(c)) { i++; continue }
    if (i === 0 && c === 's' && (d === 'p' || d === 't')) { out.push('S'); i++; continue }
    if (i > 0 && fine === 'er') { out.push('Q'); break } if (i > 0 && /^e[nlms]?$/.test(fine)) { out.push('Q', ...fine.slice(1)); break }
    const q = TEDESCO.find(([a]) => w.startsWith(a, i)); if (q) { out.push(...q[1]); i += q[0].length; continue }
    if (c === 'h') { if (i === 0 || !voc.includes(w[i - 1])) out.push('h'); i++; continue }
    const s = c === 's' ? (d && voc.includes(d) ? 'z' : 's') : { w: 'v', v: 'f', z: 'T', ß: 's', ä: 'e', ö: 'O', ü: 'y', c: 'k', x: 'k' }[c] ?? ACCENTI[c] ?? c; if (SUONI.includes(s)) out.push(s); if (c === 'x') out.push('s'); i++
  }
  const f = ATONE.has(w) ? -1 : out.findIndex((s) => VOCALI.has(s)); return out.map((s, i) => [s, i === f ? 1 : 0])
}
/** Le parole di una frase come elenchi di [suono, accento]. pausa: dopo quella parola c'è un segno che fa fermare. */
export function fonemi(testo, lingua = 'it') {
  const L = []; for (const m of testo.toLowerCase().normalize('NFC').replace(/['’](?=[a-zàèéìòù])/g, '').matchAll(/(\d+)|([a-zàáèéìíòóùúäöüß]+)|([.,;:!?…])/g)) {
    if (m[3]) { if (L.length) L.at(-1).pausa = m[3] === ',' ? 1 : 2; continue }
    for (const w of m[1] ? numero(+m[1]).split(' ') : [m[2]]) { const q = lingua === 'de' ? tedesco(w) : italiano(w); if (q.length) L.push(q) }
  } return L
}

// ───────── I dati preparati: per ogni taglio una riga «inizio in ms, base 36: suono+durata suono+durata …». Durate in centesimi di secondo.
const CIFRE = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
/** Suoni coi tempi { s, a, b, forte } da una riga. Un accento davanti alla vocale la segna forte; la durata più lunga di 61 si ripete. */
export function leggi(riga) {
  const L = []; let t = 0, forte = 0
  for (let i = 0; i < riga.length; i++) {
    if (riga[i] === "'") { forte = 1; continue }
    const s = riga[i], d = CIFRE.indexOf(riga[++i]) / 100, u = L.at(-1); if (u && u.s === s && s === '_') u.b += d; else L.push({ s, a: t, b: t + d, forte }); t += d; forte = 0
  } return L
}
/** L'inverso di leggi. I confini sono arrotondati, non le durate: l'errore non si somma. */
export function scrivi(suoni) {
  let r = '', t = 0
  for (const { s, b, forte } of suoni) { let n = Math.round(b * 100) - t; if (n <= 0) continue; t += n; if (forte) r += "'"; while (n > 61) { r += s + CIFRE[61]; n -= 61 } r += s + CIFRE[n] } return r
}

// Quanto durano i suoni nelle voci del gioco, in centesimi di secondo: mediane su 4245 frasi incise, prima della sillaba finale e lì, dove tutto si allunga.
const DURATE = { a: 5.6, e: 5.2, i: 5.6, o: 5.3, u: 6.3, y: 6, O: 6, Q: 4.5, j: 6.2, w: 7.6, p: 6, b: 6.7, m: 7, f: 9, v: 4.7, t: 5, d: 4.9, n: 5.6, l: 6.2, r: 4.3, s: 8.8, z: 7, S: 12.3, C: 9.1, G: 4.7, T: 7, k: 5.3, g: 7.1, N: 8.8, L: 9, h: 4, x: 8 }
/** Senza registrazione: tempi verosimili dal solo testo, dentro `dura` secondi se c'è; `lento` è quanto al massimo si allunga per riempirli.
 *  Al punto ci si ferma un quarto di secondo; alla virgola quasi mai, nelle voci incise una volta su sette. */
export function stima(testo, lingua = 'it', dura = 0, lento = 1.5) {
  const L = [{ s: '_', b: 0.05 }], P = fonemi(testo, lingua)
  P.forEach((w, i) => {
    const ultima = i === P.length - 1, fine = w.pausa > 1 || ultima, coda = w.length - 2
    w.forEach(([s, forte], j) => L.push({ s, forte, b: (DURATE[s] ?? 6) / 100 * (VOCALI.has(s) ? (forte ? (fine ? 2.35 : w.pausa ? 1.75 : 1.5) : fine && j >= coda ? 2.05 : w.pausa && j >= coda ? 1.4 : 1) : fine && j >= coda ? 1.2 : 1) })); if (w.pausa && !ultima) L.push({ s: '_', b: w.pausa > 1 ? 0.25 : 0.03 })
  })
  L.push({ s: '_', b: 0.08 }); const somma = L.reduce((n, q) => n + q.b, 0), k = dura > 0 ? Math.min(lento, dura / somma) : 1; let t = 0
  for (const q of L) { q.a = t; t += q.b * k; q.b = t; q.forte ??= 0 } return L
}

// ───────── Dai suoni alla bocca. Ogni suono tira verso la sua forma con una forza che cresce prima e cala dopo: i vicini si mescolano.
// [mascella, tondo, largo, scopre, punta, dorso] e quanto ciascuna conta per quel suono (0 = prende quella dei vicini)
const B = {
  _: [[0.0, 0, 0, 0, 0.1, 0.1], [0.55, 0.35, 0.35, 0.5, 0.3, 0.3]],
  a: [[0.56, 0, 0.16, 0.22, 0, 0], [1, 0.7, 0.6, 0.6, 0.7, 0.8]], e: [[0.36, 0, 0.44, 0.36, 0.1, 0.35], [0.9, 0.7, 0.8, 0.7, 0.6, 0.8]],
  i: [[0.17, 0, 0.72, 0.42, 0.15, 0.8], [0.9, 0.8, 1, 0.8, 0.6, 1]], o: [[0.38, 0.66, 0, 0.05, 0, 0.3], [0.9, 1.1, 0.8, 0.7, 0.7, 0.8]],
  u: [[0.17, 1, 0, 0, 0, 0.55], [0.9, 1.3, 0.9, 0.7, 0.7, 0.8]], y: [[0.15, 0.95, 0, 0.05, 0.1, 0.8], [0.9, 1.3, 0.9, 0.7, 0.6, 1]],
  O: [[0.29, 0.72, 0, 0.08, 0.05, 0.4], [0.9, 1.1, 0.8, 0.7, 0.6, 0.8]], Q: [[0.22, 0.05, 0.1, 0.15, 0.1, 0.2], [0.5, 0.2, 0.2, 0.3, 0.4, 0.4]],
  j: [[0.14, 0, 0.55, 0.32, 0.1, 0.85], [0.7, 0.4, 0.7, 0.5, 0.6, 1]], w: [[0.13, 0.95, 0, 0, 0, 0.5], [0.8, 1.2, 0.8, 0.5, 0.6, 0.7]],
  p: [[0.07, 0, 0, 0, 0, 0.1], [1.3, 0.1, 0.15, 0.6, 0.1, 0.1]], f: [[0.09, 0, 0.12, 0.3, 0, 0.1], [1.5, 0.15, 0.3, 0.9, 0.1, 0.1]],
  t: [[0.12, 0, 0.12, 0.26, 1, 0.15], [1, 0.12, 0.15, 0.4, 1.8, 0.4]], l: [[0.27, 0, 0.1, 0.3, 1, 0], [0.7, 0.1, 0.12, 0.4, 1.8, 0.4]],
  r: [[0.17, 0.06, 0.05, 0.2, 0.85, 0.1], [0.7, 0.12, 0.1, 0.3, 1.5, 0.3]], s: [[0.06, 0, 0.34, 0.8, 0.55, 0.3], [1.5, 0.15, 0.35, 0.9, 1.2, 0.5]],
  S: [[0.08, 0.58, 0, 0.95, 0.45, 0.6], [1.4, 1, 0.5, 0.9, 1.1, 0.8]], k: [[0.17, 0, 0.06, 0.18, 0, 1], [0.6, 0.08, 0.1, 0.3, 0.6, 1.5]],
  N: [[0.14, 0, 0.2, 0.24, 0.35, 1], [0.8, 0.1, 0.3, 0.4, 0.9, 1.5]], h: [[0.24, 0, 0.05, 0.15, 0, 0.1], [0.2, 0.05, 0.05, 0.1, 0.2, 0.2]],
}
Object.assign(B, { b: B.p, m: B.p, v: B.f, d: B.t, n: B.t, z: B.s, T: B.s, C: B.S, G: B.S, g: B.k, x: B.k, L: B.N })
const PRIMA = [0.085, 0.12, 0.09, 0.07, 0.06, 0.07], DOPO = [0.075, 0.075, 0.075, 0.06, 0.05, 0.06], LABIALI = new Set('pbm'), DENTALI = new Set('fv'), SOMMA = new Float64Array(6), PESI = new Float64Array(6)
const sale = (a, b, x) => { const t = x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a); return t * t * t * (t * (6 * t - 15) + 10) }
/** Quanto prima del suono si mettono le labbra. */
export const ANTICIPO = 0.018
/** La bocca all'istante t dei `suoni` (in secondi dall'inizio). Scrive in F e lo restituisce. */
export function forma(suoni, t, F = FORMA()) {
  const T = t + ANTICIPO; let chiuse = 0, morso = 0, voce = 0, accento = 0
  SOMMA.fill(0); PESI.fill(1e-4)
  let da = 0, hi = suoni.length - 1; while (da < hi) { const m = (da + hi) >> 1; suoni[m].b < T - 0.26 ? da = m + 1 : hi = m }
  for (let i = da; i < suoni.length; i++) {
    const q = suoni[i]; if (q.a > T + 0.34) break
    const [forma, conta] = B[q.s] ?? B._, prima = q.a - T, dopo = T - q.b, dura = q.b - q.a, breve = Math.min(1, 0.45 + dura / 0.13)
    for (let c = 0; c < 6; c++) { const d = prima > 0 ? prima / PRIMA[c] : dopo > 0 ? dopo / DOPO[c] : 0, w = conta[c] * Math.exp(-d * d) * (c ? 1 : breve); PESI[c] += w; SOMMA[c] += w * forma[c] * (c === 0 && q.forte ? 1.16 : c === 0 && VOCALI.has(q.s) ? 0.86 : 1) }
    // Labbra chiuse e denti sul labbro non si mediano coi vicini: arrivano in fondo sempre, prima dello scoppio e per tutta la tenuta.
    const bordo = Math.min(0.012, dura * 0.2)
    if (LABIALI.has(q.s)) chiuse = Math.max(chiuse, sale(q.a - 0.06, q.a + bordo, T) * (1 - sale(q.b - bordo, q.b + 0.062, T)))
    else if (DENTALI.has(q.s)) morso = Math.max(morso, sale(q.a - 0.065, q.a + bordo, T) * (1 - sale(q.b - bordo, q.b + 0.06, T)))
    if (q.s !== '_') { voce = Math.max(voce, sale(q.a - 0.12, q.a, T) * (1 - sale(q.b, q.b + 0.16, T))); if (q.forte) accento = Math.max(accento, sale(q.a - 0.09, q.a + 0.03, T) * (1 - sale(q.b, q.b + 0.2, T))) }
  }
  for (let c = 0; c < 6; c++) F[CANALI[c]] = SOMMA[c] / PESI[c]
  F.mascella *= voce; for (const c of ['tondo', 'largo', 'scopre']) F[c] *= voce // in silenzio la bocca torna chiusa e ferma
  F.chiuse = chiuse; F.morso = morso; F.voce = voce; F.accento = accento
  return F
}
/** Quanto sono aperte le labbra, da 0 a 1: per i visi più semplici, che hanno una mossa sola. */
export const apertura = (F) => F.mascella * (1 - F.chiuse) * (1 - 0.8 * F.morso)
