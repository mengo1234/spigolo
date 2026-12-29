// Il fermo: che cosa succede quando i carabinieri ti hanno raggiunto. Qui ci sono solo le decisioni, senza grafica: quanto pesa quello che hai fatto,
// che cosa sanno davvero, come cambia con la tua risposta, che cosa si ricordano. Le parole sono in fermo-dialoghi.js, i gesti in fermo-scena.js.
const limita = (x, a, b) => Math.min(b, Math.max(a, x)), num = (x, m = 0, M = 1e6) => (Number.isFinite(x) ? limita(x, m, M) : m)

/** peso: da solo quanto vale · grave: se è provato si va in arresto, comunque si risponda · serio: arresto solo se anche il resto va male · prova: la cosa che hai addosso e che lo dimostra */
export const REATI = {
  sospetto: { peso: 0.2 }, insulti: { peso: 1 }, pericoloso: { peso: 1.1 }, erbaPoca: { peso: 1.3, prova: 'erba' }, danni: { peso: 1.4 }, urto: { peso: 1.6 }, fuga: { peso: 1.6 },
  animale: { peso: 2.2 }, attrezzi: { peso: 2.5, prova: 'roba' }, rissa: { peso: 2.9, serio: true }, arma: { peso: 3.3, prova: 'arma', serio: true }, erbaTanta: { peso: 4.7, prova: 'erba', serio: true },
  resistenza: { peso: 6, grave: true }, auto: { peso: 6, grave: true }, sparo: { peso: 7, grave: true, prova: 'arma' }, ferito: { peso: 8, grave: true },
}
/** Quanto sanno: 2 l'hanno visto loro · 1 l'ha raccontato chi c'era · 0 è solo un sospetto. */
export const VISTO = { loro: 2, testimoni: 1, sospetto: 0 }
export const RISPOSTE = ['collabora', 'scusa', 'spiega', 'mente', 'battuta', 'restituisce', 'tace', 'rifiuta', 'scappa', 'reagisce']
/** Dal più leggero al più pesante. Da ognuno si riparte a giocare. */
export const ESITI = ['lascia', 'ramanzina', 'multaPiccola', 'multaGrande', 'valle', 'skipass', 'arresto']
/** Oltre questi grammi non è più per sé. */
export const TANTA = 5

/** I fatti di vivo.js ('reato') con i nomi di qui. mezzo: chi gioca sta prendendo o guidando un mezzo. */
export function daFatto(e, { mezzo = false } = {}) {
  const g = e.gravita ?? 1
  if (REATI[e.tipo]) return e.tipo === 'ferito' && g < 1.5 ? 'urto' : e.tipo
  if (e.tipo === 'furto') return e.cosa === 'auto' || (!e.cosa && mezzo) ? 'auto' : 'attrezzi'
  if (e.tipo === 'investito') return g >= 2 ? 'ferito' : 'urto'
  if (e.tipo === 'erba' || e.tipo === 'canna') return (e.quanta ?? 1) > TANTA ? 'erbaTanta' : 'erbaPoca'
  return e.tipo === 'sepolto' ? 'pericoloso' : 'sospetto'
}

// ───────── Le persone in divisa
/** calma: quanto sopporta · battuta, silenzio: come prende la risposta (+ peggio) */
export const CARATTERI = {
  paziente: { calma: 0.35, battuta: -0.05, silenzio: 0, scusa: -0.65, tempo: 8 },
  rigido: { calma: -0.3, battuta: 0.65, silenzio: 0.3, scusa: -0.35, tempo: 6.5 },
  ironico: { calma: 0.05, battuta: -0.5, silenzio: 0.15, scusa: -0.5, tempo: 7.2 },
}
export const AGENTI = [
  { id: 'fermo-moroder', nome: 'Moroder', carattere: 'paziente', voce: { tono: 0.92, ritmo: 0.94 } },
  { id: 'fermo-pichler', nome: 'Pichler', carattere: 'rigido', voce: { tono: 0.86, ritmo: 1.06 } },
  { id: 'fermo-sanna', nome: 'Sanna', carattere: 'ironico', voce: { tono: 1.02, ritmo: 0.98 } },
  { id: 'fermo-costa', nome: 'Costa', carattere: 'paziente', voce: { tono: 1.12, ritmo: 1 } },
  { id: 'fermo-rinaldi', nome: 'Rinaldi', carattere: 'ironico', voce: { tono: 0.96, ritmo: 1.04 } },
]

// ───────── La memoria (sta in io.fermo)
export function memoriaNuova(m) {
  const q = m && typeof m === 'object' ? m : {}, A = {}
  for (const { id } of AGENTI) { const a = q.agenti?.[id]; if (a && typeof a === 'object') A[id] = { volte: num(a.volte, 0, 999), bugie: num(a.bugie, 0, 99), battute: num(a.battute, 0, 99), ultimo: typeof a.ultimo === 'string' ? a.ultimo : '' } }
  return { v: 1, fermi: num(q.fermi, 0, 9999), precedenti: num(q.precedenti, 0, 12), fughe: num(q.fughe, 0, 99), pulito: num(q.pulito), occhio: num(q.occhio, 0, 600), skipass: num(q.skipass, 0, 600), ultimo: typeof q.ultimo === 'string' ? q.ultimo : '', agenti: A, dette: Array.isArray(q.dette) ? q.dette.filter((x) => typeof x === 'string').slice(-60) : [] }
}
/** Il tempo passa giocando: l'occhio si stanca, lo skipass torna, i precedenti sbiadiscono. */
export function passaTempo(M, dt) { M.occhio = Math.max(0, M.occhio - dt); M.skipass = Math.max(0, M.skipass - dt); if ((M.pulito += dt) > 900) { M.pulito = 0; M.precedenti = Math.max(0, M.precedenti - 1) } }
/** Chi parla e chi guarda: mai due caratteri uguali, e di rado la stessa persona di prima. voluti: id di chi c'è già. */
export function coppia(M, caso = Math.random, voluti = []) {
  const pesca = (L) => L[Math.min(L.length - 1, caso() * L.length | 0)], a = AGENTI.find((q) => q.id === voluti[0]) ?? pesca(AGENTI.filter((q) => q.id !== M.ultimo || caso() < 0.35))
  return [a, AGENTI.find((q) => q.id === voluti[1] && q !== a) ?? pesca(AGENTI.filter((q) => q.carattere !== a.carattere))]
}

// ───────── Un fermo
export class Caso {
  /** reati: [{ tipo, visto }] · addosso: { erba: grammi, roba: quanti attrezzi rubati, arma: bool } · visti: { comprare, fumare } e buttata, dal tema sballo · rilegge(): che cosa hai addosso adesso · agente: uno di AGENTI */
  constructor({ reati = [], addosso = {}, agente = AGENTI[0], memoria = memoriaNuova(), caso = Math.random, resa = false, stelle = 0, visti = null, buttata = false, rilegge = null } = {}) {
    Object.assign(this, { agente, C: CARATTERI[agente.carattere], M: memoria, caso, stelle, delta: resa ? -0.6 : 0, dette: [], sequestro: new Set(), cercato: false, bugia: false, scappato: false })
    this.addosso = { erba: num(addosso.erba), roba: num(addosso.roba, 0, 99), arma: !!addosso.arma }; this.reati = []
    for (const r of reati) this.aggiungi(r.tipo, r.visto ?? 0)
    this.visti = { comprare: !!visti?.comprare, fumare: !!visti?.fumare }; this.buttata = !!buttata; this.rilegge = rilegge
    const e = this.erba; if (e && (visti?.comprare || visti?.fumare)) e.visto = 2
    if (e && e.visto === 2) this.delta += (this.visti.comprare && this.visti.fumare ? 0.35 : this.visti.comprare ? 0.2 : 0) + (this.buttata ? 0.6 : 0) // buttarla sotto i loro occhi la fa pesare di più
    if (!this.reati.length) this.aggiungi('sospetto', 2)
    const a = memoria.agenti[agente.id]; this.conosce = a?.volte ?? 0; this.ricordaBugia = !!a?.bugie; this.ricordaBattute = a?.battute ?? 0
    this.principale = this.ordina()[0]
  }
  aggiungi(tipo, visto = 2, trovato = false) {
    if (!REATI[tipo]) tipo = 'sospetto'
    if (tipo === 'erbaPoca' && this.reati.some((r) => r.tipo === 'erbaTanta')) tipo = 'erbaTanta'
    let r = this.reati.find((q) => q.tipo === tipo); if (!r) this.reati.push(r = { tipo, visto: 0, volte: 0 })
    r.visto = Math.max(r.visto, limita(Math.round(num(visto, 0, 2)), 0, 2)); r.volte++; r.trovato ||= trovato; return r
  }
  get erba() { return this.reati.find((r) => r.tipo === 'erbaPoca' || r.tipo === 'erbaTanta') }
  /** Buttata senza che nessuno la vedesse: non resta la prova. */
  get sparita() { return this.buttata && !!this.erba && this.erba.visto === 0 && !this.addosso.erba }
  /** Quello che hai in tasca può cambiare mentre si parla. Se l'erba sparisce davanti a loro, l'hanno vista cadere. */
  guardaAddosso() {
    const q = this.cercato ? null : this.rilegge?.(); if (!q) return; const era = this.addosso.erba; this.addosso = { erba: num(q.erba), roba: num(q.roba, 0, 99), arma: !!q.arma }
    if (this.addosso.erba < era) { this.buttata = true; this.delta += 0.6; this.aggiungi(era > TANTA ? 'erbaTanta' : 'erbaPoca', 2); if (this.bugia === 'regge') { this.bugia = 'smascherata'; this.delta += 1.1 } }
  }
  ordina() { return [...this.reati].sort((a, b) => (b.visto > 0 ? 100 : 0) - (a.visto > 0 ? 100 : 0) || REATI[b.tipo].peso - REATI[a.tipo].peso) }
  /** Un reato si può contestare se l'hanno visto, raccontato, trovato, o se l'hai ammesso tu. */
  provato(r) { return r.visto > 0 || !!r.trovato || !!r.ammesso }
  get provati() { return this.reati.filter((r) => this.provato(r)) }
  get grave() { return this.provati.some((r) => REATI[r.tipo].grave) }
  get peso() { const L = this.provati.map((r) => REATI[r.tipo].peso * (r.restituito ? 0.62 : 1)).sort((a, b) => b - a); return (L[0] ?? 0) + 0.35 * L.slice(1).reduce((s, x) => s + x, 0) }
  /** Hanno un motivo vero per guardare nello zaino? */
  get motivo() { return this.grave || !!this.erba && this.addosso.erba > 0 /* l'odore c'è ancora */ || this.reati.some((r) => REATI[r.tipo].prova && r.visto > 0) }
  vuoleCercare() { return !this.cercato && (this.motivo || this.reati.some((r) => REATI[r.tipo].prova) || this.M.precedenti >= 3 && this.caso() < 0.5) }

  /** Lo zaino aperto: quello che c'è, si trova. */
  cerca() {
    if (this.cercato) return []; this.guardaAddosso(); this.cercato = true; const T = [], A = this.addosso
    if (A.erba > 0) { this.aggiungi(A.erba > TANTA ? 'erbaTanta' : 'erbaPoca', 0, true); T.push('erba') }
    if (A.roba > 0) { this.aggiungi('attrezzi', 0, true); T.push('roba') }
    if (A.arma) { this.aggiungi('arma', 0, true); T.push('arma') }
    for (const c of T) this.sequestro.add(c)
    // la bugia che reggeva cade se la prova era nello zaino
    if (this.bugia === 'regge' && this.reati.some((r) => r.negato && r.trovato)) { this.bugia = 'smascherata'; this.delta += 1.1 }
    return T
  }

  /** La tua risposta. Torna { come, trovato } : come la prende chi hai davanti. */
  rispondi(che) {
    if (!this.cercato) this.guardaAddosso(); const C = this.C, gia = this.dette.filter((q) => q === che).length, k = gia ? 0.4 : 1, serio = this.peso >= 4; this.dette.push(che); let come = 'ok', trovato = []
    if (che === 'collabora') this.delta -= 0.6 * k
    else if (che === 'scusa') { this.delta += C.scusa * k; if (this.principale.visto === 0 && this.principale.tipo !== 'sospetto') this.principale.ammesso = true }
    else if (che === 'spiega') { this.delta -= 0.3 * k; come = serio ? 'freddo' : 'ok' }
    else if (che === 'battuta') { const x = serio ? 0.5 : C.battuta + 0.25 * Math.min(3, this.ricordaBattute) * (C.battuta < 0 ? 1 : 0.4); this.delta += (gia ? Math.max(0.3, x) : x); come = this.grave ? 'freddo' : x < 0 && !gia ? 'ride' : 'freddo' }
    else if (che === 'mente') {
      const r = this.principale, sa = this.provato(r)
      if (sa) { this.bugia = 'smascherata'; this.delta += (r.visto === 2 || r.trovato ? 1.2 : 0.8) * k; come = 'smascherata' } else { r.negato = true; if (this.bugia !== 'smascherata') this.bugia = 'regge'; this.delta += this.ricordaBugia ? 0.4 : 0.05; come = this.ricordaBugia ? 'dubbio' : r === this.erba && this.addosso.erba > 0 ? 'odore' : 'regge' }
    } else if (che === 'restituisce') {
      this.guardaAddosso(); const A = this.addosso, c = ['roba', 'erba', 'arma'].filter((q) => A[q]); if (!c.length) { this.delta -= 0.2; come = 'niente' } else { trovato = this.cerca(); for (const r of this.reati) if (r.trovato) r.restituito = true; this.delta -= 0.5 * k; come = 'reso' }
    } else if (che === 'tace') { this.delta += C.silenzio * k; come = 'silenzio' }
    else if (che === 'rifiuta') { this.delta += 0.5 * k; come = this.motivo ? 'cercano' : 'rispettano' }
    else if (che === 'scappa') { this.scappato = true; this.aggiungi('fuga', 2); come = 'fuga' }
    else if (che === 'reagisce') { this.aggiungi('resistenza', 2); come = 'reagisce' }
    return { come, trovato }
  }

  /** Com'è andata a finire: { tipo, livello, multa, sequestra, occhio, skipass, bugia }. I casi gravi provati finiscono sempre in arresto. */
  esito() {
    if (this.fine) return this.fine
    const M = this.M, L = this.provati, dubbi = this.reati.filter((r) => !this.provato(r) && r.tipo !== 'sospetto'), veri = L.filter((r) => r.tipo !== 'sospetto')
    let p = this.peso + this.delta - this.C.calma + Math.min(1.6, 0.35 * M.precedenti) + (M.occhio > 0 ? 0.25 : 0) + (this.stelle >= 3 && veri.length ? 0.5 : 0) + (this.caso() - 0.5) * 0.5, tipo
    if (this.grave) tipo = 'arresto'
    else if (!veri.length) tipo = dubbi.some((r) => REATI[r.tipo].grave) ? 'valle' : p < 0.7 ? 'lascia' : 'ramanzina'
    else {
      const serio = L.some((r) => REATI[r.tipo].serio)
      tipo = p < 0.6 ? 'lascia' : p < 1.55 ? 'ramanzina' : p < 2.75 ? 'multaPiccola' : p < 4.1 ? 'multaGrande' : p < 5.1 ? 'valle' : serio && p > 6.6 ? 'arresto' : 'skipass'
      if (this.sequestro.size && ESITI.indexOf(tipo) < 1) tipo = 'ramanzina' // con la roba in mano non finisce con un saluto
    }
    const livello = ESITI.indexOf(tipo), multa = { multaPiccola: 8, multaGrande: 28, valle: veri.length ? 15 : 0, skipass: 20 }[tipo] ?? 0
    return (this.fine = { tipo, livello, peso: +p.toFixed(2), multa: multa ? Math.round(multa * (0.85 + 0.3 * this.caso()) + 2 * M.precedenti) : 0, sequestra: [...this.sequestro], occhio: tipo === 'arresto' ? 0 : dubbi.length || this.bugia ? 150 : livello >= 3 ? 90 : 0, skipass: tipo === 'skipass' ? 180 : 0, bugia: this.bugia })
  }
  /** Finita (o interrotta scappando): se lo ricordano. */
  ricorda() {
    if (this.ricordato) return; this.ricordato = true; const M = this.M, a = (M.agenti[this.agente.id] ??= { volte: 0, bugie: 0, battute: 0, ultimo: '' }), E = this.scappato ? null : this.esito()
    M.fermi++; M.ultimo = this.agente.id; a.volte++; a.ultimo = this.scappato ? 'fuga' : E.tipo; if (this.bugia === 'smascherata') a.bugie++; if (this.dette.includes('battuta')) a.battute++
    if (this.scappato) { M.fughe++; M.precedenti = Math.min(12, M.precedenti + 1); M.pulito = 0 } else { if (E.livello >= 2) { M.precedenti = Math.min(12, M.precedenti + (E.tipo === 'arresto' ? 2 : 1)); M.pulito = 0 } M.occhio = Math.max(M.occhio, E.occhio); M.skipass = Math.max(M.skipass, E.skipass) }
  }
}
