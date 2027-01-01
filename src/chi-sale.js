// Chi sale sugli impianti: quasi sempre pochi, seggiole e cabine arrivano per lo più libere. Ogni tanto, dove c'è un rifugio vicino, arriva una compagnia
// e per mezzo minuto c'è la fila. Il veicolo numero k (contati da sempre, uno ogni `corsa.ogni` secondi) porta sempre le stesse persone: la fila (figuranti.js),
// chi si vede seduto lungo la linea (impianti.js) e chi scende in cima leggono tutti da qui. Il veicolo di chi gioca è sempre vuoto.
import { gruppoDiGente } from './folla.js'
import { occupati, seduto, POSTI_CABINA } from './veicoli.js'

const caso = (k, s) => { const x = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x) }
/** quanta: parte dei veicoli con qualcuno sopra; punta: probabilità di una fila lunga in ogni giro di `giro` veicoli, con un rifugio lì vicino o senza; fila: quanti veicoli pieni di seguito. */
export const CHI_SALE = { quanta: 0.24, punta: [0.12, 0.34], giro: 46, fila: [3, 4], attesa: 8.6, raggio: 160 }
const seme = (imp) => imp.nome.length * 7 + imp.posti

export const NASTRO = 1.05 // la velocità del tappeto
export const CANCELLO = { 'Malga Calice': 7.9, Blosegg: 2.4 } // dove aspetta la prima fila (z di stazione)
/** 0 = nessuno · 1 uno solo · 2 una coppia · 3 tre amici · 4 pieno. In cabina: 2 = due, 4 = quattro. */
export function equipaggio(imp, k) {
  if (imp.sempre) return 4 // le prove della maglia vogliono tutti
  if (k >= (imp.fermaDa ?? Infinity) && k < (imp.riapreDa ?? Infinity)) return 0 // chiusa per vento (src/impianti-vento.js)
  if (imp.tue?.has(k)) return 0 // l'aspetta chi gioca (verso-impianto.js)
  if (k > -3 && k < 3) return 0 // qui sale chi gioca (impianti.js mette il convoglio in fase): davanti e dietro nessuno
  const n = seme(imp), p = punta(imp, k); if (p >= 0) return 4
  const h = caso(k, n); if (h > CHI_SALE.quanta) return 0; const u = h / CHI_SALE.quanta
  return imp.tipo === 'cabinovia' ? (u < 0.75 ? 2 : 4) : u < 0.2 ? 1 : u < 0.75 ? 2 : 3
}
/** Se il veicolo k è dentro una fila lunga: il suo posto nella fila (0 = il primo), se no −1. */
export function punta(imp, k) {
  const G = CHI_SALE.giro, b = Math.floor(k / G), n = seme(imp); if (b === 0 || b === -1 || caso(b, n + 31) > CHI_SALE.punta[imp.puntaRifugio ? 1 : 0]) return -1
  const da = b * G + 5 + Math.floor(caso(b, n + 57) * (G - 14)), q = CHI_SALE.fila[0] + Math.floor(caso(b, n + 83) * (CHI_SALE.fila[1] - CHI_SALE.fila[0] + 1)); return k >= da && k < da + q ? k - da : -1
}
/** Quanti secondi prima che si apra il cancelletto arriva la squadra k: da sola arriva giusta, in una compagnia arrivano quasi tutti insieme. */
export const attesa = (imp, k, ogni) => { const p = punta(imp, k); return p > 0 ? CHI_SALE.attesa + p * (ogni - 2.4) : CHI_SALE.attesa + 1.6 * caso(k, 5) }
/** Il numero del veicolo i in questo istante. */
export const numero = (K, i, t) => Math.floor((t + i * K.ogni) / K.T) * K.n - i

/** Quali dei posti occupabili prende una squadra: numeri d'ordine dentro occupati(posti). */
export function chiC(squadra, n) { return squadra >= 4 || n <= squadra ? Array.from({ length: n }, (_, k) => k) : squadra === 3 ? [0, 1, 2] : squadra === 2 ? (n > 3 ? [1, 2] : [0, 1]) : squadra === 1 ? [n > 2 ? 1 : 0] : [] }
/** Le persone sedute sulla seggiola per una squadra: le stesse, agli stessi posti, che si vedevano in fila. */
export function seduti(F, posti, squadra) {
  const O = occupati(posti), qui = chiC(squadra, O.length).map((k) => O[k])
  return gruppoDiGente(F, qui.map((i) => ({ posa: 'sospeso', giacca: i * 7 + posti, x: seduto(posti, i), y: -3.38, z: -0.08, giro: (i % 3 - 1) * 0.08, scala: posti > 6 ? 0.93 : 0.97 })))
}
export const ORDINE_CABINA = [3, 1, 2, 0] // prima i due accanto alla porta
export const inCabina = (F, squadra) => gruppoDiGente(F, ORDINE_CABINA.slice(0, squadra).sort().map((k) => POSTI_CABINA[k]))

/** Quante squadre (persone) si sono sedute o alzate fra due istanti del convoglio: chi arriva in cima diventa gente in pista (affollamento.js). */
export function arrivati(imp, da, a, strada) {
  const K = imp.corsa; if (!(a > da) || a - da > 3 * K.ogni) return []
  const t0 = K.quando(strada - K.da), out = []; for (let k = Math.ceil((da - t0) / K.ogni); k <= (a - t0) / K.ogni; k++) { const s = equipaggio(imp, k); if (s) out.push(s) } return out
}
