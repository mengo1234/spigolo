// Un dialogo: battute, scelte da fare col corpo o col dito, e quello che ne segue. Qui c'è solo la logica: va avanti con `passo(dt)`,
// quindi le prove lo giocano da sole. Chi lo disegna è regia.js.
// 'bomba' è chi gioca: parla senza essere in scena, e la camera si volta verso di lui.
// Un copione è una lista: ['chi', 'testo' o (x) => testo, { g: gesto, u: umore, p: inquadratura, de: tedesco }] · '#segno' · '>segno' (o '>fine')
//   { scelte: [[figura, parole, segno], …], muto: segno, t: secondi } — la prima si sceglie a sinistra (no), la seconda a destra (sì), la terza salutando
//   { se: (x) => bool, va: segno } · { fa: nome, … } che esegue x.fa(nome, dati)
import { durata } from './comparse.js'
import { BOMBA } from './personaggi.js'
import { GESTI } from './risposte-bomba.js'

const UMORI = { felice: { sorriso: 1 }, sornione: { sorriso: 0.55, sopracciglia: 0.3 }, arrabbiato: { rabbia: 1 }, seccato: { rabbia: 0.5 }, triste: { triste: 1 }, stupito: { stupore: 1 }, serio: {}, preoccupato: { triste: 0.55, stupore: 0.35 } }
export const COMANDI = ['no', 'si', 'parla'] // a che comando risponde la scelta 0, 1, 2

export class Dialogo {
  /** persone: { nome: Comparsa }; x: quello che il copione può leggere e fare; tu: { x, z }. */
  constructor(copione, { persone, x = {}, tu }) { Object.assign(this, { copione, persone, x, tu, i: 0, riga: null, scelta: null, finito: false, esito: null, passi: 0, chi: Object.keys(persone)[0], piano: 'primo', cambi: 0 }); x.dialogo = this; this.avanti() }
  vai(segno) { if (segno === 'fine') return this.chiudi(); const i = this.copione.indexOf('#' + segno); this.i = i < 0 ? this.copione.length : i + 1; if (i < 0) this.perso = segno }
  chiudi(esito = this.esito) { this.finito = true; this.esito = esito; this.riga = this.scelta = null; for (const c of Object.values(this.persone)) c.detto = null }
  avanti() {
    this.riga = null
    while (!this.finito) {
      if (++this.passi > 400 || this.i >= this.copione.length) return this.chiudi() // un copione sbagliato non può incastrare il gioco
      const b = this.copione[this.i++]
      if (typeof b === 'string') { if (b[0] === '>') this.vai(b.slice(1)); continue }
      if (Array.isArray(b)) return this.battuta(b)
      if (b.se) { if (b.se(this.x)) this.vai(b.va); continue }
      if (b.fa) { this.x.fa?.(b.fa, b); if (this.finito) return; if (b.pausa) { this.riga = { chi: null, testo: '', t: 0, dura: b.pausa }; return } continue }
      if (b.scelte) { this.scelta = { opzioni: b.scelte.filter((s) => !s[3] || s[3](this.x)).map(([figura, parole, segno], k) => ({ figura, parole: typeof parole === 'function' ? parole(this.x) : parole, segno, che: COMANDI[k] })), t: 0, dura: b.t ?? 11, muto: b.muto }; this.cambi++; return }
    }
  }
  battuta([chi, testo, o = {}]) {
    const C = this.persone[chi], frase = typeof testo === 'function' ? testo(this.x) : testo
    if (!frase) return this.avanti()
    const io = chi === BOMBA.id ? BOMBA : null, lingua = o.de ? 'de' : 'it', dura = C || io ? durata(frase, (io ?? C.chi).voce?.ritmo ?? 1) : 0.9; this.riga = { chi, nome: C?.nome ?? C?.chi.nome ?? io?.nome ?? '', testo: frase, suona: o.de ?? frase, t: 0, dura, voce: null }
    if (C) {
      this.chi = chi; C.dice(frase, dura, lingua); C.guarda ??= 'tu'; if (o.u) C.senti(UMORI[o.u] ?? o.u); if (o.g) C.fai(o.g, Math.max(1.5, Math.min(dura, 3.2)), o.v ?? 0)
      this.riga.voce = { tono: 1, ritmo: 1, timbro: 0, ...C.chi.voce, lingua }
      if (o.u === 'arrabbiato') { this.riga.voce.ritmo *= 1.12; this.riga.voce.tono *= 1.1 }
    }
    if (io) this.riga.voce = { ...io.voce, lingua }
    this.piano = o.p ?? (io ? 'tu' : null) ?? (this.cambi % 4 === 2 || /accusa|spinta|lancio/.test(o.g) ? 'spalla' : 'primo'); this.cambi++
    if (this.coperto(io)) this.piano = io ? 'due' : 'spalla'
  }
  /** In tre o più, da vicino e di lato un altro può finire davanti a chi parla: si guarda da dietro la tua spalla, o si inquadrano i due insieme. I conti sono gli stessi dell'operatore (src/regia.js). */
  coperto(io) {
    const C = this.persone[this.chi], T = this.tu; if (!C || !T || this.piano !== (io ? 'tu' : 'primo')) return false
    const [f, g] = io ? [T, C] : [C, T], l = Math.hypot(g.x - f.x, g.z - f.z) || 1, dx = (g.x - f.x) / l, dz = (g.z - f.z) / l, lato = (this.cambi % 3 ? 1 : -1) * (io ? -1 : 1)
    for (const [u, v] of [[0.8, 0.6], [0.6, 0.8]]) { const cx = dx * u - dz * lato * v, cz = dz * u + dx * lato * v; for (const q of Object.values(this.persone)) { if (q === C && !io) continue; const x = q.x - f.x, z = q.z - f.z, k = x * cx + z * cz; if (k > 0.3 && k < 5.6 && Math.abs(x * cz - z * cx) < 0.42) return true } }
    return false
  }
  /** Il giocatore ha scelto, o ha fretta e salta la battuta. */
  comando(che) {
    if (this.finito) return false
    if (this.scelta) { const q = this.scelta.opzioni.find((o) => o.che === che); if (!q || this.scelta.t < 0.25) return false; this.scelte(q, true); return true }
    if (che === 'parla' && this.riga && this.riga.t > 0.6) { this.avanti(); return true }
    return false
  }
  scelte(q, detta = false) {
    this.ultima = q; (this.fatte ??= []).push(q.segno); this.scelta = null; this.vai(q.segno); if (this.finito) return
    const poi = this.copione[this.i], suo = Array.isArray(poi) && poi[0] === BOMBA.id // Bomba dice la risposta scelta, se è fatta di parole e se il copione non lo fa già parlare
    detta && q.parole && !suo && !GESTI.has(q.parole) ? this.battuta([BOMBA.id, q.parole]) : this.avanti()
  }
  /** aspetta: la voce sta ancora parlando (al massimo due secondi e mezzo oltre il previsto). */
  passo(dt, aspetta = false) {
    if (this.finito) return
    if (this.riga) {
      const r = this.riga, poi = this.copione[this.i]; r.t += dt; if (aspetta && r.t > 0.2) r.detta = true // nei primi istanti può essere la coda della voce di prima
      const lega = Array.isArray(poi) && /…$/.test(r.testo) && /^…/.test(poi[1]) // una frase detta in due: chi la finisce attacca appena l'altro tace
      if (r.t > r.dura + (aspetta ? 2.5 : 0.25) || (lega && r.detta && !aspetta && r.t > Math.max(0.5, r.dura * 0.4))) this.avanti(); return
    }
    const S = this.scelta; if (S && (S.t += dt) > S.dura) { this.scelta = null; this.muto = true; if (S.muto) { this.vai(S.muto); if (!this.finito) this.avanti() } else this.scelte(S.opzioni[0]) }
  }
}
