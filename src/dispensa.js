// La dispensa dei rifugi: cosa si beve, cosa si mangia, cosa si porta via nello zaino, quanto costa e quanto rimette in piedi.
// Solo numeri e nomi, niente grafica: così le prove fanno i conti di una giornata intera senza aprire il gioco.
// forza: quanta energia ridà (1 = tutta); caldo: quanto scalda; gradi: quanto dà alla testa; secondi: quanto dura a tavola.

import { inCucina, offerta } from './selvaggina.js'

export const CIBI = {
  te: { nome: 'Tè caldo', tipo: 'bere', prezzo: 3, forza: 0.12, caldo: 0.5, gradi: 0, secondi: 3.2, detto: 'Attento che scotta' },
  bombardino: { nome: 'Bombardino', tipo: 'bere', prezzo: 9, forza: 0.24, caldo: 0.9, gradi: 0.3, secondi: 3.6, detto: 'Occhio, è una bomba' },
  grappa: { nome: 'Grappa alla genziana', tipo: 'bere', prezzo: 7, forza: 0.14, caldo: 1, gradi: 0.42, secondi: 2.6, detto: 'Tutto d’un fiato!' },
  brule: { nome: 'Vin brulé', tipo: 'bere', prezzo: 8, forza: 0.2, caldo: 0.9, gradi: 0.24, secondi: 3.6, detto: 'Prosit!' },
  cioccolata: { nome: 'Cioccolata calda', tipo: 'bere', prezzo: 9, forza: 0.3, caldo: 0.8, gradi: 0, secondi: 3.6, detto: 'Con la panna, si capisce' },
  strudel: { nome: 'Strudel di mele', tipo: 'mangia', prezzo: 13, forza: 0.42, caldo: 0.2, gradi: 0, secondi: 4, detto: 'Fatto stamattina' },
  canederli: { nome: 'Canederli in brodo', tipo: 'mangia', prezzo: 20, forza: 0.7, caldo: 0.7, gradi: 0, secondi: 4.6, detto: 'Mahlzeit!' },
  tagliere: { nome: 'Tagliere di speck', tipo: 'mangia', prezzo: 24, forza: 0.85, caldo: 0.1, gradi: 0, secondi: 4.6, detto: 'Speck nostro, eh' },
  selvaggina: { nome: 'Spezzatino di selvaggina', tipo: 'mangia', prezzo: 22, forza: 0.9, caldo: 0.7, gradi: 0, secondi: 4.6, detto: 'Questa la conosci, eh?' }, // solo dove hai venduto la carne: selvaggina.js
  stecca: { nome: 'Tavoletta di cioccolato', tipo: 'zaino', prezzo: 6, forza: 0.16, caldo: 0, gradi: 0, secondi: 2.6 },
  barretta: { nome: 'Barretta energetica', tipo: 'zaino', prezzo: 9, forza: 0.24, caldo: 0, gradi: 0, secondi: 2.4 },
  panino: { nome: 'Panino con lo speck', tipo: 'zaino', prezzo: 14, forza: 0.4, caldo: 0, gradi: 0, secondi: 3.2 },
  thermos: { nome: 'Thermos di tè', tipo: 'zaino', prezzo: 11, forza: 0.22, caldo: 0.8, gradi: 0, secondi: 3 },
}
/** Quante cose stanno nello zaino. */
export const POSTI = 4
/** La specialità della casa rende un po' di più. */
export const DI_CASA = 1.25

// Ogni rifugio ha la sua cucina: la prima è la specialità. Il tè c'è dappertutto.
export const CARTE = {
  Flecknerhütte: ['tagliere', 'grappa', 'cioccolata', 'panino', 'thermos'],
  "Ratschingser Stub'n": ['bombardino', 'brule', 'canederli', 'strudel', 'barretta', 'panino'],
  Jaufenalm: ['canederli', 'brule', 'strudel', 'stecca', 'thermos'],
  Enzianhütte: ['grappa', 'bombardino', 'tagliere', 'strudel', 'panino', 'barretta'],
  Kalcheralm: ['strudel', 'bombardino', 'canederli', 'cioccolata', 'stecca', 'panino'],
  'Wasserfaller Alm': ['cioccolata', 'grappa', 'canederli', 'strudel', 'barretta', 'thermos'],
  Edelweisshütte: ['strudel', 'cioccolata', 'brule', 'tagliere', 'stecca', 'barretta'],
  'Panorama-Hütte': ['bombardino', 'cioccolata', 'strudel', 'panino', 'barretta'],
  Saxnerhütte: ['canederli', 'bombardino', 'grappa', 'tagliere', 'panino', 'stecca'],
  'Bergrestaurant Rinneralm': ['tagliere', 'bombardino', 'canederli', 'cioccolata', 'panino', 'thermos', 'barretta'],
  'Midls Kostn': ['brule', 'strudel', 'canederli', 'stecca', 'thermos'],
  'Pizzeria zum Sepp': ['canederli', 'cioccolata', 'brule', 'panino', 'stecca'],
  Waldhütte: ['brule', 'grappa', 'tagliere', 'strudel', 'stecca', 'thermos'],
  'Tenne Lodges': ['cioccolata', 'bombardino', 'strudel', 'barretta', 'panino'],
}
const COMUNE = ['strudel', 'bombardino', 'canederli', 'panino', 'barretta']
export const carta = (rifugio) => CARTE[rifugio] ?? COMUNE

/** Quanto rende una cosa in quel rifugio. */
export const rende = (id, rifugio) => CIBI[id].forza * (rifugio && carta(rifugio)[0] === id ? DI_CASA : 1)

/** Quello che l'oste ti mette davanti, già in ordine: prima quello che ti serve adesso. `giro` ricorda cosa hai già avuto in questa sosta. */
export function menu(rifugio, { monete = 0, energia = 1, zaino = {}, giro = {}, vita = null } = {}) {
  const cucina = vita && inCucina(vita, rifugio), C = cucina ? [...carta(rifugio), 'selvaggina'] : carta(rifugio), pieno = posti(zaino) + (vita?.carne?.length ?? 0) >= POSTI, voce = (id) => ({ id, ...CIBI[id], casa: C[0] === id, caro: CIBI[id].prezzo > monete, pieno: CIBI[id].tipo === 'zaino' && pieno })
  const voci = [...C, 'te'].map(voce), verde = Math.min(...voci.map((q) => q.prezzo)) > monete || monete < 6
  // al verde: il tè lo offre la casa, e per il resto c'è da portare i piatti
  if (verde && !giro.offerto) Object.assign(voci.find((q) => q.id === 'te'), { prezzo: 0, caro: false, offerto: true })
  const lavoro = monete < 14 && !giro.lavorato ? [{ id: 'lavoro', nome: 'Porta i piatti', tipo: 'lavoro', prezzo: 0 }] : []
  if (vita?.carne?.length) lavoro.unshift({ id: 'carne', nome: 'Vendi la carne', tipo: 'vendi', prezzo: 0, incassa: offerta(vita, rifugio).monete })
  const serve = (q) => {
    if (q.caro || q.pieno) return -10 - q.prezzo
    if (q.tipo === 'zaino') return 0.05 - q.prezzo / 1000
    const manca = 1 - energia, buona = Math.min(q.forza * (q.casa ? DI_CASA : 1), manca + 0.12) - q.prezzo / 90 // riempie quel che manca, senza buttare soldi
    return 0.2 + buona + (q.casa ? 0.08 : 0) + (q.offerto ? 0.5 : 0)
  }
  voci.sort((a, b) => serve(b) - serve(a))
  const esci = { id: 'esci', nome: 'Si riparte', tipo: 'esci', prezzo: 0 }
  return energia > 0.93 && giro.preso ? [esci, ...voci, ...lavoro] : voci[0].caro || voci[0].offerto ? [...voci.slice(0, 1).filter((q) => q.offerto), ...lavoro, esci, ...voci.slice(voci[0].offerto ? 1 : 0)] : [voci[0], ...lavoro, ...voci.slice(1), esci]
}

export const posti = (zaino) => Object.values(zaino ?? {}).reduce((q, n) => q + n, 0)
/** Quale boccone tirare fuori: quello che riempie il buco senza sprecarsi. */
export function boccone(zaino, energia) {
  const l = Object.keys(zaino ?? {}).filter((id) => zaino[id] > 0 && CIBI[id]); if (!l.length) return null
  const manca = Math.max(0.05, 1 - energia); return l.sort((a, b) => Math.abs(CIBI[a].forza - manca) - Math.abs(CIBI[b].forza - manca))[0]
}

/** Il lavoretto: quanto paga l'oste per i piatti arrivati interi. */
export const PIATTI = 5
export const paga = (interi) => 5 + interi * 4
/** Quanto perdi quando ti trovano nella neve: un quinto, mai più di quaranta. */
export const riscatto = (monete) => Math.min(40, Math.ceil((monete ?? 0) * 0.2))
