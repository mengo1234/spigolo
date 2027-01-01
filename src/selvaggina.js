// La selvaggina: quanta carne dà ogni specie, quanto vale, quanto dura, chi la compra. Solo numeri e parole, niente grafica: le prove fanno i conti da sole.
// Un pacco è { s: specie, kg, q: quanto è buona 0..1, e: età in secondi di gioco }. Sta nello zaino accanto alle merende e occupa un posto.
import { POSTI, posti } from './dispensa.js'

const limita = (x, a, b) => (x < a ? a : x > b ? b : x)
/** L'elenco unico. pezzi: quanti pacchi; kg: quanto pesa un pacco; vale: monete al chilo, fresca e intera. Una specie nuova si aggiunge qui. */
export const SELVAGGINA = {
  cervo: { nome: 'cervo', di: 'di cervo', pezzi: 4, kg: 6, vale: 3 },
  stambecco: { nome: 'stambecco', di: 'di stambecco', pezzi: 3, kg: 5, vale: 2.8 },
  camoscio: { nome: 'camoscio', di: 'di camoscio', pezzi: 2, kg: 5, vale: 3 },
  capriolo: { nome: 'capriolo', di: 'di capriolo', pezzi: 2, kg: 4, vale: 3.4 },
  marmotta: { nome: 'marmotta', di: 'di marmotta', pezzi: 1, kg: 2, vale: 2.5 },
  lepre: { nome: 'lepre', di: 'di lepre', pezzi: 1, kg: 1.5, vale: 5 },
  pernice: { nome: 'pernice', di: 'di pernice', pezzi: 1, kg: 0.4, vale: 24 },
  forcello: { nome: 'forcello', di: 'di forcello', pezzi: 1, kg: 0.9, vale: 13 },
}
/** Questi non danno carne mai, nemmeno se un giorno finissero per sbaglio nell'elenco. */
export const MAI = new Set(['lupo', 'volpe', 'aquila', 'gipeto', 'gracchio', 'cane', 'yeti', 'mammut', 'cucciolo'])
/** Che carne dà questo animale (b di animali.js), o null. */
export const daCarne = (b) => (!b || b.vivo || b.magica || b.cucciolo || MAI.has(b.nome) ? null : SELVAGGINA[b.nome] ?? null)

/** Quanto se ne salva: { pezzi, q }. colpi: quanti ne ha presi; botto: è morto in uno scoppio; testa: un colpo solo e pulito. Pezzi 0: non c'è niente da prendere. */
export function resa(specie, { colpi = 1, botto = false, rosa = 0, testa = false } = {}) {
  const S = SELVAGGINA[specie]; if (!S || MAI.has(specie)) return { pezzi: 0, q: 0 }
  if (botto) return S.pezzi < 2 ? { pezzi: 0, q: 0 } : { pezzi: Math.max(1, Math.floor(S.pezzi / 3)), q: 0.35 }
  const troppi = Math.max(0, colpi - 1) * (S.pezzi < 2 ? 0.32 : 0.16) + rosa * (S.pezzi < 2 ? 0.3 : 0.1), q = limita((testa ? 1 : 0.92) - troppi, 0, 1)
  return q < 0.2 ? { pezzi: 0, q: 0 } : { pezzi: Math.max(1, Math.round(S.pezzi * (0.5 + 0.5 * q))), q }
}

/** Secondi di gioco in cui la carne passa da fresca a buttata, a zero gradi. */
export const DURA = 40 * 60
/** Quanto in fretta invecchia: col gelo molto più piano, al caldo di una stanza il doppio. */
export const ritmo = (gradi = -3) => limita(1 + gradi * 0.07, 0.25, 2.4)
/** 1 appena presa; i primi minuti non cambia niente, poi cala; a zero non la vuole nessuno. */
export const fresca = (p) => { const x = limita(((p.e ?? 0) / DURA - 0.12) / 0.88, 0, 1); return 1 - x ** 1.4 }
export const stato = (p) => { const f = fresca(p); return f > 0.85 ? 'Freschissima' : f > 0.55 ? 'Fresca' : f > 0.22 ? 'Da vendere subito' : f > 0 ? 'Quasi andata' : 'Andata a male' }

// Ogni oste ha i suoi gusti: che cosa paga di più, che cosa non vuole, quanti pacchi prende in un giorno.
const GUSTI = {
  Flecknerhütte: { ama: ['camoscio', 'stambecco'], prende: 2 },
  "Ratschingser Stub'n": { ama: ['cervo'], prende: 3 },
  Jaufenalm: { ama: ['capriolo'], evita: ['marmotta'], prende: 2 },
  Enzianhütte: { ama: ['marmotta', 'camoscio'], prende: 2 },
  Kalcheralm: { ama: ['lepre', 'pernice'], prende: 2 },
  'Wasserfaller Alm': { ama: ['lepre', 'forcello'], evita: ['stambecco'], prende: 2 },
  'Bergrestaurant Rinneralm': { ama: ['cervo', 'capriolo'], prende: 4 },
  Saxnerhütte: { ama: ['stambecco', 'cervo'], prende: 3 },
  Waldhütte: { ama: ['cervo', 'forcello'], prende: 3 },
  'Pizzeria zum Sepp': { ama: [], evita: ['marmotta', 'stambecco'], prende: 1 },
}
export const gusti = (rifugio) => ({ ama: [], evita: [], prende: 2, ...GUSTI[rifugio] })
/** Un giorno di gioco per gli osti: dopo venti minuti hanno di nuovo posto in dispensa. */
export const GIORNO = 20 * 60

/** Quante monete per un pacco in quel rifugio; 0 se non lo vuole. Il secondo e il terzo dello stesso giorno valgono un po' meno. */
export function prezzo(p, rifugio, gia = 0) {
  const S = SELVAGGINA[p?.s], G = gusti(rifugio), f = p ? fresca(p) : 0; if (!S || f <= 0 || gia >= G.prende || G.evita.includes(p.s)) return 0
  return Math.max(1, Math.round(S.vale * p.kg * p.q * f * (G.ama.includes(p.s) ? 1.35 : 1) * 0.88 ** gia))
}

// ───────── Quello che si porta: dentro la vita salvata (fiato.js), in v.carne
/** La lista in ordine: quella di un salvataggio vecchio o rovinato non rompe niente, e insieme alle merende non passa mai i posti. */
export function ordinaCarne(v) {
  const L = [], liberi = Math.max(0, POSTI - posti(v.zaino)); for (const p of Array.isArray(v.carne) ? v.carne : []) { const S = SELVAGGINA[p?.s]; if (!S || L.length >= liberi) continue; const n = (x, a, b, se) => (Number.isFinite(x) ? limita(x, a, b) : se); L.push({ s: p.s, kg: n(p.kg, 0.1, S.kg, S.kg), q: n(p.q, 0, 1, 0.5), e: n(p.e, 0, DURA, 0) }) }
  v.carne = L; const O = {}; for (const [k, q] of Object.entries(v.osti && typeof v.osti === 'object' ? v.osti : {})) if (Number.isFinite(q?.n) && Number.isFinite(q?.fra)) O[k] = { n: limita(Math.floor(q.n), 0, 9), fra: limita(q.fra, 0, GIORNO), s: SELVAGGINA[q.s] ? q.s : null }; v.osti = O; return v
}
export const liberi = (v) => Math.max(0, POSTI - posti(v.zaino) - (v.carne?.length ?? 0))
/** Mette un pacco nello zaino. Vero se ci stava. */
export function infila(v, specie, q) { if (liberi(v) < 1 || !SELVAGGINA[specie] || MAI.has(specie)) return false; (v.carne ??= []).push({ s: specie, kg: SELVAGGINA[specie].kg, q, e: 0 }); return true }
/** Il tempo che passa: la carne invecchia, gli osti fanno posto. */
export function invecchia(v, dt, gradi) {
  if (v.carne?.length) { const k = dt * ritmo(gradi); for (const p of v.carne) p.e = Math.min(DURA, p.e + k) }
  for (const k in v.osti ?? {}) if ((v.osti[k].fra -= dt) <= 0) delete v.osti[k]
}
/** Che cosa ti offre l'oste: { pacchi: [quali, dal più caro], monete, resta: quanti non ne prende }. */
export function offerta(v, rifugio) {
  let gia = v.osti?.[rifugio]?.n ?? 0, monete = 0; const pacchi = []; for (const p of [...(v.carne ?? [])].sort((a, b) => prezzo(b, rifugio) - prezzo(a, rifugio))) { const m = prezzo(p, rifugio, gia); if (m > 0) { pacchi.push(p); monete += m; gia++ } }
  return { pacchi, monete, resta: (v.carne?.length ?? 0) - pacchi.length }
}
/** Venduta: toglie i pacchi, ricorda che per oggi ne ha presi, torna l'offerta fatta (o null). */
export function vendi(v, rifugio) {
  const O = offerta(v, rifugio); if (!O.pacchi.length) return null; v.carne = v.carne.filter((p) => !O.pacchi.includes(p)); const q = ((v.osti ??= {})[rifugio] ??= { n: 0, fra: GIORNO, s: null }); q.n += O.pacchi.length; q.s = O.pacchi[0].s; return O
}
/** La carne che l'oste ha in cucina oggi, comprata da te: col piatto di selvaggina nel menu. */
export const inCucina = (v, rifugio) => v?.osti?.[rifugio]?.s ?? null
/** Fermato: tutto sequestrato. Torna quanti pacchi. */
export function sequestra(v) { const n = v.carne?.length ?? 0; v.carne = []; return n }

const scegli = (L, k) => L[Math.floor(k * L.length) % L.length]
/** Le frasi dell'oste: hanno una voce per ogni banco (strumenti/frasi-vicine.mjs), una frase nuova va incisa. */
export const OSTE = {
  andata: ['Questa è andata. Buttala, dai.', 'Senti che odore. No, grazie.'], pieno: ['Per oggi sono pieno. Torna domani.', 'Ho la cella piena, provaci in un altro rifugio.'], evita: ['Questa da noi non la mangia nessuno.'],
  rovinata: ['Ma cosa le hai fatto? Ci esce giusto un ragù.', 'È tutta rovinata. Te la pago poco.'], vecchia: ['Ha già preso un po’ d’aria. La faccio in umido.', 'Un’ora fa valeva di più, lo sai?'], bella: ['Bella carne. La metto subito al fresco.', 'Va bene, la prendo. Da dove viene non te lo chiedo.'],
  ama: Object.fromEntries(Object.entries(SELVAGGINA).map(([s, S], i) => [s, i % 2 ? `Bella. Con la carne ${S.di} stasera faccio festa.` : `Carne ${S.di}! È quella che mi chiedono tutti.`])),
}
/** Che cosa dice l'oste davanti ai pacchi. */
export function commento(O, rifugio, v, k = Math.random()) {
  if (!O.pacchi.length) { const c = v.carne ?? []; return c.every((p) => fresca(p) <= 0) ? scegli(OSTE.andata, k) : (v.osti?.[rifugio]?.n ?? 0) >= gusti(rifugio).prende ? scegli(OSTE.pieno, k) : OSTE.evita[0] }
  const p = O.pacchi[0], f = fresca(p); if (p.q < 0.5) return scegli(OSTE.rovinata, k); if (f < 0.55) return scegli(OSTE.vecchia, k)
  return gusti(rifugio).ama.includes(p.s) ? OSTE.ama[p.s] : scegli(OSTE.bella, k)
}
