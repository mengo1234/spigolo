// La storia in movimento: chi ha qualcosa da chiederti, la missione in corso con i suoi punti di ripresa, i tentativi, i finali, i lavoretti.
// Solo logica (la provano anche senza schermo): quello che si vede e si sente passa da `H`, l'ospite, che è copione.js.
import { MISSIONI, FINALI, LAVORETTI } from './trama.js'
import { PRESENZE, daThea } from './trama-valquieta.js'
import { EPILOGHI, DOPO } from './trama-firma.js'
import { PERSONE, PASSANTI } from './personaggi.js'
import { TRACCE } from './trama-storie.js'
import { creaTappa } from './imprese.js'
import './imprese-storie.js'
import { Comparsa, posto, lungo } from './comparse.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), numero = (v, a, b, se) => (Number.isFinite(v) ? limita(v, a, b) : se), oggetto = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {})
export const missione = (id) => MISSIONI.find((m) => m.id === id)
const TECNICHE = ['lama', 'calma', 'strette', 'freno', 'tonde', 'salti', 'uovo'], SCELTE = { fonduta: [0, 1], milo: [0, 1], registro: [0, 1], nastro: [0, 1], giacca: [0, 1], loris: [0, 1], occhi: [0, 1], gara: [0, 1], sbarra: [0, 1], corda: [0, 1], video: [0, 1] }, SEGNI = [...PRESENZE, ...DOPO, ...TRACCE], ARRIVI = ['corda', 'primo', 'secondo']

/** Rimette in sesto il salvataggio, qualunque cosa ci sia dentro: quello che non si capisce si butta, il resto resta. */
export function ripara(io) {
  const v = oggetto(io.trama), T = { v: 1, fatte: {}, ora: null, scelte: {}, tecnica: {}, fine: null, fini: {}, epilogo: null, epiloghi: {}, gente: {}, volte: {}, monete: 0 }
  for (const [k, n] of Object.entries(oggetto(v.fatte))) if (missione(k)) T.fatte[k] = Math.round(numero(n, 1, 3, 1))
  // una missione fatta senza quelle che la precedono non può esistere: si tiene solo la catena intera
  const catena = () => { for (let cambia = true; cambia;) { cambia = false; for (const k of Object.keys(T.fatte)) if (missione(k).dopo.some((q) => !T.fatte[q])) { delete T.fatte[k]; cambia = true } } }; catena()
  for (const [k, ok] of Object.entries(SCELTE)) if (ok.includes(oggetto(v.scelte)[k])) T.scelte[k] = v.scelte[k]
  for (const k of TECNICHE) if (Number.isFinite(oggetto(v.tecnica)[k])) T.tecnica[k] = limita(v.tecnica[k], 0, 1)
  for (const k of Object.keys(FINALI)) if (oggetto(v.fini)[k] && T.fatte.finale) T.fini[k] = 1
  if (Object.hasOwn(T.fini, String(v.fine))) T.fine = v.fine; else if (T.fatte.finale) { T.fine = Object.keys(T.fini)[0] ?? null; if (!T.fine) { delete T.fatte.finale; catena() } }
  for (const k of Object.keys(EPILOGHI)) if (oggetto(v.epiloghi)[k] && T.fatte.firma) T.epiloghi[k] = 1
  T.epilogo = Object.hasOwn(T.epiloghi, String(v.epilogo)) ? v.epilogo : Object.keys(T.epiloghi)[0] ?? null; if (!T.epilogo) delete T.fatte.firma
  const o = oggetto(v.ora), M = missione(o.id); if (M && M.dopo.every((q) => T.fatte[q])) { const arrivo = ARRIVI.includes(o.arrivo) ? o.arrivo : null; let i = Math.round(numero(o.tappa, 0, M.tappe.length - 1, 0)); while (i > 0 && M.tappe[i].se && !M.tappe[i].se({ scelte: T.scelte, fatte: T.fatte, arrivo })) i-- /* un punto del ramo che non hai scelto: si torna prima del bivio */; T.ora = { id: M.id, tappa: i, s: numero(o.s, 0, 5000, 0), arrivo } }
  for (const [k, g] of Object.entries(oggetto(v.gente)).slice(-40)) if (g && typeof g === 'object') T.gente[k.slice(0, 16)] = { b: numero(g.b, -3, 3, 0), t: numero(g.t, 0, 1e15, 0), perche: typeof g.perche === 'string' ? g.perche.slice(0, 20) : '' }
  for (const k of Object.keys(LAVORETTI)) if (Number.isFinite(oggetto(v.volte)[k])) T.volte[k] = Math.round(limita(v.volte[k], 0, 9999))
  if (v.invito) T.invito = 1 // Toni si è già presentato
  if (v.turno) T.turno = 1 // la Brandner ha già chiamato
  io.trama = T; return T
}

/** Chi si incontra in una missione, dalla tappa i in poi, nell'ordine in cui compare. */
export const persone = (M, i = 0) => [...new Set([i ? null : M.chi, ...M.tappe.slice(i).flatMap((q) => [q.chi ?? (q.scena ? M.chi : null), q.guardie, q.da]).flat()].filter((n) => typeof n === 'string' && n !== 'qui'))]
export class Storia {
  constructor(H) { this.H = H; this.T = ripara(H.io); this.ora = null; this.datori = []; this.lavoretti = []; this.t = 0; this.giro = 0; this.no = new Map(); this.aggiorna() }

  // ───────── chi ha qualcosa da chiederti
  aperte() { const T = this.T; return MISSIONI.filter((m) => (!T.fatte[m.id] || m.ripeti) && m.dopo.every((q) => T.fatte[q])) }
  dove(q, lato) { // un posto a bordo pista senza niente in mezzo
    const { H } = this; if (q.posto === 'parco') { const r = H.parco; return r ? { x: r.x - r.tx * 46 - r.tz * 6, z: r.z - r.tz * 46 + r.tx * 6, tx: r.tx, tz: r.tz } : this.dove({ pista: 'Rinneralm I', s: 60, lato: 6 }) }
    const via = H.vie[q.pista]; if (!via) return null; const w = via.w / 2 - 2.5
    for (let k = 0; k < 12; k++) { const s = Math.min(q.s + k * 4, via.lunga - 20), l = limita(lato ?? q.lato ?? 5, -w, w) * (k % 2 ? -1 : 1), P = posto(via, s, l); if (!H.occupato(P.x, P.z)) return { ...P, s, via } }
    return { ...posto(via, q.s, 0), s: q.s, via }
  }
  aggiorna() {
    for (const g of this.datori) this.H.torna(g) // chi ha recitato torna al suo posto
    const vecchi = new Map(this.datori.map((g) => [g.chiave, g])); this.datori = []
    for (const M of this.aperte()) {
      const chiave = `m:${M.id}`; let g = vecchi.get(chiave)
      if (!g) { const P = this.dove(M.dove); if (!P) continue; g = { chiave, M, ...P, storia: true, C: new Comparsa(PERSONE[M.chi], { x: P.x, z: P.z, rotta: Math.atan2(-P.tx, P.tz), abito: M.abiti?.[M.chi] }) } }
      this.datori.push(g)
    }
    this.rinfresca(vecchi)
  }
  /** Tre lavoretti per volta, mai due uguali, mai addosso a chi fa la storia. */
  rinfresca(vecchi = new Map(this.datori.map((g) => [g.chiave, g]))) {
    const { H, T } = this, tipi = Object.keys(LAVORETTI).filter((k) => T.fatte[LAVORETTI[k].da]); this.datori = this.datori.filter((g) => g.storia); this.lavoretti = this.lavoretti.filter((l) => !l.fatto && this.t < l.scade)
    for (let prova = 0; prova < 24 && this.lavoretti.length < Math.min(3, tipi.length); prova++) {
      const tipo = tipi[H.caso() * tipi.length | 0], L = LAVORETTI[tipo]; if (this.lavoretti.some((l) => l.tipo === tipo)) continue
      const pista = L.parco ? null : L.piste[H.caso() * L.piste.length | 0], lunga = L.fai(0).lunga ?? 0, via = pista && H.vie[pista]; if (pista && (!via || via.lunga < 200)) continue
      const s = via ? 40 + H.caso() * Math.max(0, via.lunga - lunga - 120) : 0, P = this.dove(L.parco ? { posto: 'parco' } : { pista, s, lato: (H.caso() < 0.5 ? -1 : 1) * 6 }); if (!P || [...this.datori, ...this.lavoretti].some((g) => Math.hypot(g.x - P.x, g.z - P.z) < 90)) continue
      const chi = PASSANTI[H.caso() * PASSANTI.length | 0], n = T.volte[tipo] ?? 0, frase = (f) => f[H.caso() * f.length | 0]; if (this.lavoretti.some((l) => l.C.chi === chi)) continue
      const q = L.fai(n), M = { id: `l:${tipo}`, lavoro: tipo, titolo: L.titolo, chi: chi.id, figura: L.figura, dove: { pista, s: P.s ?? 0 }, dopo: [], proposta: [[chi.id, frase(L.chiede), { g: ['aiuto', 'saluta', 'spiega'][H.caso() * 3 | 0] }], { scelte: [['no', 'No', 'no'], [L.figura, 'Va bene', 'si']], muto: 'no' }, '#si', { fa: 'accetta' }, '>fine', '#no', [chi.id, frase(['Va bene, non importa.', 'Ok. Chiedo a qualcun altro.', 'Capisco. Buona discesa.']), { g: 'spalle' }]],
        tappe: [{ ...q, da: (P.s ?? 0) + 8, a: (P.s ?? 0) + 8 + (q.lunga ?? 0), chi: q.chi ?? chi.id }, { scena: [[chi.id, frase(L.grazie), { g: ['applaude', 'saluta', 'pugno'][H.caso() * 3 | 0], u: 'felice' }]] }], premio: { monete: 25 + Math.min(20, n * 3) } }
      this.lavoretti.push({ chiave: `l:${tipo}:${this.giro++}`, tipo, M, ...P, scade: this.t + 900 + H.caso() * 300, C: new Comparsa(chi, { x: P.x, z: P.z, rotta: Math.atan2(-P.tx, P.tz), abito: H.vestito?.(H.caso() * 40 | 0) }) })
    }
    for (const l of this.lavoretti) this.datori.push(vecchi.get(l.chiave) ?? l)
  }
  /** Dove portano la freccia e la cartina. */
  meta() {
    if (this.ora) { const t = this.ora.t, q = t?.meta(); return q && { ...q, nome: this.ora.M.titolo, figura: 'gara', chiave: `ora:${this.ora.M.id}:${this.ora.i}:${Math.round(q.x / 80)}:${Math.round(q.z / 80)}` } }
    const g = this.scelto && this.datori.find((q) => q.chiave === this.scelto) || (this.T.ora && this.datori.find((q) => q.M.id === this.T.ora.id)) || this.datori.find((q) => q.storia && !this.T.fatte[q.M.id])
    return g ? { x: g.x, z: g.z, nome: g.M.titolo, figura: 'persona', chiave: `chi:${g.chiave}` } : null
  }

  // ───────── quello che le tue scelte hanno lasciato sulla montagna
  /** Chi trovi per quello che hai deciso, con le sue cose: { C, x, z, cose }. */
  presenze() {
    const T = this.T, P = this.posate ??= new Map(), out = []
    SEGNI.forEach((Q, k) => {
      if (!Q.quando(T)) return; if (P.has(k)) return out.push(P.get(k))
      const via = this.H.vie[Q.pista]; if (!via) return
      const l = Math.min(Q.lato, via.w / 2 - 2), p = posto(via, Q.s, l), rotta = Math.atan2(p.tz, p.tx) // guarda la pista, di fianco
      const cose = Q.cose.map((c, n) => { const q = posto(via, Q.s + c.ds, l + c.dl), r = Math.atan2(q.tx, -q.tz); return { n, s: 0, largo: 1.6, ...c, x: q.x, z: q.z, tx: q.tx, tz: q.tz, rotta: r + (c.gira ?? (['baracchino', 'bottega', 'panca'].includes(c.tipo) ? -1.57 : 0)), resta: true } })
      const q = { Q, x: p.x, z: p.z, rotta, cose, C: new Comparsa(PERSONE[Q.chi], { x: p.x, z: p.z, rotta, abito: Q.abito }) }; P.set(k, q); out.push(q)
    }); return out
  }
  /** Lo saluti: due parole, diverse la volta dopo. */
  parlaPresenza(p, poi = () => {}) { if (!p || this.ora) return false; const x = this.ricordi(null); x.detto = p.detto; p.detto = true; this.H.apri(p.Q.dice, { [p.Q.chi]: p.C }, x, () => { Object.assign(p.C, { x: p.x, z: p.z, rotta: p.rotta, gira: null, gesto: null, y: null, via: null, fa: 'fermo' }); poi() }); return true }

  // ───────── la missione
  propone(g) {
    const { H, T } = this, M = g.M, riprende = T.ora?.id === M.id && T.ora.tappa > 0; this.x = this.ricordi(M); this.x.accetta = false
    const copione = riprende ? [[M.chi, 'Riprendiamo da dove eravamo?', { g: 'annuisce' }], { scelte: [['no', 'Dopo', 'no'], ['via', 'Riprendo', 'si']], muto: 'no' }, '#si', { fa: 'accetta' }, '>fine', '#no', [M.chi, 'Quando vuoi. Sono qui.', { g: 'spalle' }]] : M.proposta
    H.convoca?.(persone(M)); if (M.notte) H.aria.notte = 1 // chi fa il turno di notte te lo racconta di notte
    H.apri(copione, { [M.chi]: g.C }, this.x, () => { if (M.notte) H.aria.notte = 0; if (this.x.accetta) this.parte(g, riprende ? T.ora.tappa : 0); else this.no.set(g.chiave, { via: false }) }, { giraTi: g })
  }
  ricordi(M) { const T = this.T, S = this; return { scelte: T.scelte, fatte: T.fatte, tecnica: T.tecnica, fine: T.fine, epilogo: T.epilogo, errori: 0, volte: T.volte, tu: this.H.tu, arrivo: T.ora?.arrivo ?? null, fa(che, q) { if (che === 'accetta') this.accetta = true; else if (che === 'ricorda') { T.scelte[q.cosa] = q.vale; S.H.salva() } else if (che === 'finisci') this.finisci = q.come } } }
  parte(g, i = 0) {
    if (this.ora || !this.H.occupa()) return false
    const M = g.M; if (i === 0) { this.T.ora = null } this.ora = { g, M, i, errori: 0, cadute: 0, voti: [], x: this.ricordi(M) }; if (i === 0) this.ora.x.arrivo = null
    this.H.convoca?.(persone(M, i)); this.H.manda('missione', { id: M.id, stato: 'parte' }); this.tappa(i, true); return true
  }
  /** Comincia la tappa i. `prima`: ci si arriva da fermi (proposta o nuovo tentativo), non sciando. */
  tappa(i, prima = false) {
    const { H, T } = this, O = this.ora, M = O.M; O.t?.finisci(); O.t = null; O.i = i; H.sgombra()
    const q = M.tappe[i]; if (!q) return this.completa()
    if (q.se && !q.se(O.x)) return this.tappa(i + 1, prima); if (q.finale) return this.finale(q.finale); H.tempo(q.tempo ?? null); if (q.buio) H.aria.notte = 1
    if (!M.lavoro) { T.ora = { id: M.id, tappa: i, s: Math.round(O.s ?? T.ora?.s ?? 0), arrivo: O.x.arrivo ?? null }; H.salva() }
    if (q.scena) {
      if (prima && i > 0) { const via = H.vie[M.dove.pista], qui = via && M.tappe.slice(0, i).reverse().find((t) => t.tipo && t.a); if (qui) H.sposta({ ...posto(via, Math.min(qui.a, via.lunga - 6)) }) }
      return H.apri(q.scena, this.cast(q.chi ?? [M.chi], q.posa), O.x, () => { if (this.ora !== O) return; if (O.x.finisci) return this.finale(O.x.finisci); this.tappa(i + 1, true) })
    }
    const via = H.vie[q.pista ?? M.dove.pista] ?? null, X = H.contesto(O), dove = via ? lungo(via, H.d.x, H.d.z).s : 0; let { da = 0, a } = q
    if (da === 'qui') { da = prima && T.ora?.s ? T.ora.s : dove; da = Math.min(da, via.lunga - q.per - 30); a = da + q.per; O.s = T.ora.s = Math.round(da) }
    // più sbagli, più la montagna ti viene incontro: poco, ma abbastanza da non restare mai incastrati
    const k = 1 + Math.min(0.3, 0.06 * O.errori), f = O.errori ? { calma: (q.calma ?? 2.6) * k, urti: (q.urti ?? 4) + (O.errori >> 1), largo: (q.largo ?? 5.5) * k, vmax: q.vmax && q.vmax * (1 + (k - 1) * 0.5), secondi: q.secondi && q.secondi * k, dietro: q.dietro && q.dietro * k, bravura: q.bravura && q.bravura * (1 - Math.min(0.045, 0.012 * Math.max(0, O.errori - 1))) } : {}
    if (O.errori) { if (q.tipo === 'perdi') { delete f.bravura; f.severo = (q.severo ?? 1) / k } if (q.tipo === 'riprendi') f.serve = Math.round(q.serve / k); if (q.tipo === 'bufera') { f.salta = 3 + O.errori; f.vento = 1 / k } if (q.tipo === 'fari') f.colpi = (q.colpi ?? 2) + (O.errori >> 1) }
    if (q.tipo === 'valanga' && T.fatte.nastro && daThea(T)) f.dietro = (f.dietro ?? q.dietro) + 12 // le bandiere di Thea: ti accorgi prima
    if (q.tipo === 'passaggio' && T.scelte.giacca === 1) f.pausa = (q.pausa ?? 4.6) + 1.2 // con la giacca della Valquieta le guardie si girano prima
    if (q.tipo === 'fianco' && T.scelte.registro === 1) f.sospetto = 0.2 // chi ha detto sette è già sulla lista
    if (q.molle && T.scelte.fonduta) f.bravura = (f.bravura ?? q.bravura) * q.molle / 0.98 // con la fonduta sotto, Volpe è più lento
    if (via && prima) { const P = posto(via, da - (q.tipo === 'gara' ? 1 : 3), q.tipo === 'gara' ? -2 : 0); H.sposta(P) } else if (!via && prima && O.inizio) H.sposta(O.inizio)
    O.inizio ??= { x: H.d.x, z: H.d.z, tx: Math.sin(H.d.rotta), tz: -Math.cos(H.d.rotta) }
    O.t = creaTappa({ ...q, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v !== undefined)), da, a, via }, X); O.t.inizia()
  }
  cast(nomi, posa) { const out = {}; for (const id of nomi) out[id] = this.H.persona(id); if (posa) Object.assign(out[nomi[0]], { fa: posa }); return out }

  passo(dt) {
    const O = this.ora; this.t += dt
    if (!O) { if ((this.occhiata = (this.occhiata ?? 0) - dt) < 0) { this.occhiata = 1; const { d } = this.H; this.H.convoca?.(this.datori.map((g) => [Math.hypot(g.x - d.x, g.z - d.z), g.M.chi]).filter(([r]) => r < 420).sort((a, b) => a[0] - b[0]).slice(0, 2).map(([, id]) => id)) } if ((this.ogni = (this.ogni ?? 5) - dt) < 0) { this.ogni = 5; this.rinfresca() } return }
    if (!O.t) return
    const r = O.t.passo(dt); if (!r || this.ora !== O) return
    if (r === 'fatta') { O.s = O.t.s; O.x.visto = O.t.fallo && true; O.x.arrivo = null; this.H.manda('missione', { id: O.M.id, stato: 'passo' }); this.H.suona('traguardo'); this.tappa(O.i + 1) }
    else if (r.scelta) { O.x.arrivo = r.scelta; this.H.suona('bene'); this.tappa(O.i + 1) }
    else if (r.persa) this.persa(r.persa)
  }
  persa(perche) {
    const O = this.ora, M = O.M, ultima = M.id === 'finale'; O.errori++; O.x.errori = O.errori; O.t?.finisci(); O.t = null; this.H.sgombra(); this.H.manda('missione', { id: M.id, stato: 'persa' }); this.H.suona('perso')
    this.H.apri([[null, perche], { scelte: [['via', 'Lascio', 'lascia'], ['rifai', 'Riprovo', 'rifai'], ...(ultima ? [['calma', 'Ha vinto', 'conto']] : [])], muto: 'lascia', t: 16 }, '#lascia'], {}, O.x, (D) => { if (this.ora !== O) return; const s = D.ultima?.segno; if (s === 'rifai') this.tappa(O.i, true); else if (s === 'conto') this.finale('conto'); else this.lascia() })
  }
  /** Si può sempre smettere: il punto raggiunto resta lì, da chi te l'ha chiesto. */
  lascia(perche = 'Missione lasciata') { const O = this.ora; if (!O) return; O.t?.finisci(); this.ora = null; this.H.sgombra(); this.H.tempo(null); this.H.libera(); for (const g of new Set([O.g, ...this.datori])) this.H.torna(g) /* anche chi era stato chiamato in scena */; this.H.avviso(perche, 'info', 1900); this.no.set(O.g.chiave, { via: false }); if (O.M.lavoro) this.via(O.g); this.H.salva() }
  /** Fermo in mezzo a una missione, saluti con la mano: lasci o continui. Intanto tutto aspetta. */
  chiede() { const O = this.ora; if (!O?.t) return; this.H.apri([{ scelte: [['via', 'Lascio', 'lascia'], ['si', 'Continuo', 'segue']], muto: 'segue', t: 9 }, '#lascia', { fa: 'lascia' }, '>fine', '#segue'], {}, { fa: () => { O.smette = true } }, () => { if (this.ora === O && O.smette) this.lascia() }) }
  via(g) { const l = this.lavoretti.find((q) => q.chiave === g.chiave); if (l) l.fatto = true; this.rinfresca() }
  finale(come) {
    const O = this.ora, suo = !FINALI[come], F = FINALI[come] ?? EPILOGHI[come]; O.x.arrivo = null; O.t?.finisci(); O.t = null; this.H.sgombra()
    this.H.apri(F.scena, this.cast(F.chi), O.x, () => { if (this.ora !== O) return; const T = this.T, gia = suo ? T.epiloghi : T.fini, nuovo = !gia[come]; gia[come] = 1; if (suo) T.epilogo = come; else T.fine = come; this.completa(nuovo ? F.premio : { monete: 15 }, F.titolo) })
  }
  completa(premio, titolo) {
    const { H, T } = this, O = this.ora, M = O.M, media = O.voti.length ? O.voti.reduce((a, v) => a + v, 0) / O.voti.length : 0.6
    const stelle = limita((O.errori === 0 ? 3 : O.errori < 3 ? 2 : 1) - (media < 0.35 ? 1 : 0), 1, 3), primo = !M.lavoro && !T.fatte[M.id], P = premio ?? M.premio, monete = M.lavoro ? P.monete + stelle * 5 : (primo || premio ? P.monete + (P.piu?.(O.x) ?? 0) + (primo ? stelle * 10 : 0) : 15), capi = []
    for (const fila of ['tuta', 'sci']) if (P[fila] && H.capo(fila, P[fila])) capi.push(fila)
    if (M.lavoro) T.volte[M.lavoro] = (T.volte[M.lavoro] ?? 0) + 1; else { T.fatte[M.id] = Math.max(T.fatte[M.id] ?? 0, stelle); T.ora = null }
    H.moneta(monete); this.ora = null; H.sgombra(); H.tempo(null); H.libera(); this.scelto = null; if (M.lavoro) this.via(O.g); else this.aggiorna(); H.salva()
    H.manda('missione', { id: M.id, stato: 'fatta' }); H.fatta({ M, stelle, monete, capi, titolo: titolo ?? M.titolo, primo, capitolo: primo && M.capitolo && !MISSIONI.some((m) => m.capitolo === M.capitolo && !T.fatte[m.id]) ? M.capitolo : 0, atto: primo && M.atto && !MISSIONI.some((m) => m.atto === M.atto && !T.fatte[m.id]) ? M.atto : 0 })
  }
}
