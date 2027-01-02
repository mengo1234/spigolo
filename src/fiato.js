// Il fiato: quanta forza ti resta. Si consuma sciando (di più forte, a uovo, nella fresca, in salita, cadendo), un poco torna in
// seggiovia, e si vede addosso: respiro corto, braccia che cadono, bastoni che strisciano, inciampi, e alla fine non ci si muove più.
// Qui stanno anche il caldo di quello che hai bevuto e i giri di testa. Niente grafica e niente DOM: si prova anche da riga di comando.
import { limita } from './corpo.js'
import { CIBI, POSTI, posti, rende } from './dispensa.js'
import { invecchia, liberi, ordinaCarne } from './selvaggina.js'

const sfuma = (a, b, x) => { const t = limita((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Minuti da pieno a vuoto sciando normalmente. */
export const MINUTI = 12
const BASE = 1 / (MINUTI * 60)
export const LIVELLI = { piena: 0.6, media: 0.3, bassa: 0.0001 }
/** Sotto questa soglia si va avanti a riserva: secondo avviso, poi la caramella in tasca, poi la notte. */
export const RISERVA = 0.12, CARAMELLA = 0.17
export const livelloDi = (e) => (e >= LIVELLI.piena ? 'piena' : e >= LIVELLI.media ? 'media' : e >= LIVELLI.bassa ? 'bassa' : 'finita')
const STANCHE = { sopraS: [-0.16, -0.98, 0.06], sottoS: [-0.1, -0.95, 0.22], sopraD: [0.16, -0.98, 0.06], sottoD: [0.1, -0.95, 0.22] }

/** La vita salvata in `io.vita`, rimessa in ordine: i salvataggi vecchi non ce l'hanno, quelli rovinati non devono rompere niente. */
export function ordina(io) {
  const v = io.vita && typeof io.vita === 'object' ? io.vita : {}, n = (x, a, b, se) => (Number.isFinite(x) ? limita(x, a, b) : se), zaino = {}
  let q = 0
  for (const [id, k] of Object.entries(v.zaino && typeof v.zaino === 'object' ? v.zaino : {})) if (CIBI[id]?.tipo === 'zaino') { const m = Math.min(POSTI - q, Math.floor(n(k, 0, POSTI, 0))); if (m > 0) { zaino[id] = m; q += m } }
  io.vita = { ...v, energia: n(v.energia, 0, 1, 1), zaino, caldo: n(v.caldo, 0, 1, 0), ebbro: n(v.ebbro, 0, 1, 0), tasca: v.tasca !== false }
  return ordinaCarne(io.vita)
}

/** Gira chi scia di `a` radianti: in tavola il moto e la punta sono due cose, e girano insieme. */
export const svolta = (d, a) => { d.rotta += a; if (d.corsa !== undefined) d.corsa += a; if (d.moto !== undefined) d.moto += a }

export class Fiato {
  /** suCambio(livello): a ogni cambio di livello. */
  constructor(io, { suCambio = () => {}, salva = () => {} } = {}) {
    this.io = io; this.v = ordina(io); this.suCambio = suCambio; this.salva = salva
    this.livello = livelloDi(this.v.energia); this.t = 0; this.fase = 0; this.sfinito = 0; this.inciampo = 0; this.prossimo = 9; this.giu = false; this.y = null; this.ogni = 0; this.sbandata = 0; this.seduto = 0; this.detti = new Set()
  }
  get energia() { return this.v.energia }
  /** 0 = fresco, 1 = non ce la fai più. */
  get stanco() { return Math.max(1 - sfuma(0.02, 0.46, this.v.energia), 0.5 * (this.affanno ?? 0)) } // affanno: dopo una botta (male.js), sotto la soglia degli inciampi
  /** Quanto gira la testa: un bicchiere mette allegria, dal secondo si barcolla. */
  get giri() { return sfuma(0.34, 0.95, this.v.ebbro) }

  /** Quante volte il consumo normale, adesso. */
  sforzo(d, dt) {
    if (d.piedi?.attivo) return this.camminando(d.piedi, d, dt)
    const y = d.y ?? null, su = y !== null && this.y !== null && !d.aria && d.v > 0.8 ? limita((y - this.y) / Math.max(dt, 1e-3) / d.v, 0, 0.5) : 0; this.y = y
    if (d.v < 0.6) return 0.25
    const v = d.v / 11, q = 0.52 + 0.3 * Math.min(2.6, v * v) + 0.5 * (d.raccolto ?? 0) * Math.min(1, v) + 0.75 * (d.fresca ?? 0) + 5 * su + 0.22 * Math.min(1, Math.abs(d.spigolo ?? 0) / 45) + 0.25 * Math.min(1, d.sbando ?? 0) + 0.3 * (d.racchette?.forza ?? 0)
    return q * (1 - 0.28 * this.v.caldo) // chi ha qualcosa di caldo in corpo consuma meno
  }

  /** A piedi: al passo quasi niente, di corsa parecchio, e nella neve alta o in salita si pagano le gambe. Un salto costa come qualche metro di corsa. */
  camminando(P, d, dt) {
    const n = P.saltati ?? 0; P.saltati = 0; this.y = null; const salti = n * 0.9 / Math.max(dt, 1e-3) * 0.6; if (P.nastro && d.v < 0.4) return 0.25; if (d.v < 0.4 || d.caduta) return 0.25 + salti
    const v = d.v / 3.1, q = 0.35 + 0.62 * v * v, su = Math.max(0, limita(P.salita ?? 0, -1, 1)), fonda = (d.fresca ?? 0) * (0.5 + Math.min(1, (d.affondo ?? 0) / 0.35))
    return (q * (1 + 1.5 * fonda) + 3.4 * su * v) * (1 - 0.28 * this.v.caldo) + salti
  }

  dai(quanta) { this.v.energia = limita(this.v.energia + quanta, 0, 1); if (this.v.energia > 0) this.sfinito = 0; this.guarda() }
  guarda() { const l = livelloDi(this.v.energia); if (l !== this.livello) { const prima = this.livello; this.livello = l; this.suCambio(l, prima) } }

  /** Un istante di vita. fuori: in gara o in un percorso segreto si consuma, ma non si crolla. */
  passo(dt, d, { salita = false, fuori = false } = {}) {
    this.t += dt; const V = this.v; invecchia(V, dt, 2 - 0.0065 * ((d.y ?? 0) + 500)) // su in cima fa più freddo, e la carne dura di più
    V.caldo = Math.max(0, V.caldo - dt / 330); V.ebbro = Math.max(0, V.ebbro - dt / 260)
    if (salita) { this.y = null; const r = Math.min(dt * 0.0045, 0.07 - this.seduto); if (r > 0) { this.seduto += r; V.energia = Math.min(1, V.energia + r) } } // seduti si riprende fiato: una corsa vale quasi un minuto di sci
    else {
      this.seduto = 0; if (d.caduta && !this.giu) V.energia -= 0.032
      this.giu = !!d.caduta; this.affanno = Math.max(d.male?.affanno ?? 0, d.piedi?.attivo ? 0.9 * (d.piedi.corto ?? 0) : 0); if (d.male?.fatica) { V.energia -= d.male.fatica; d.male.fatica = 0 }
      V.energia = Math.max(fuori ? Math.min(V.energia, 0.03) : 0, V.energia - dt * BASE * this.sforzo(d, dt))
    }
    this.guarda(); if (V.energia <= 0 && !salita) this.sfinito += dt; else this.sfinito = 0
    this.fase += dt * (0.24 + 0.42 * this.stanco + 0.1 * limita(d.v / 20, 0, 1)) // giri di respiro al secondo
    if ((this.ogni += dt) > 10) { this.ogni = 0; this.salva() }
  }

  /** Cosa dire adesso, e mai due volte nella stessa stanchezza: 'stanco', 'riserva', 'tasca' (la caramella dimenticata, che dà ancora due minuti: la rimette l'oste). */
  avviso() {
    const V = this.v, e = V.energia, D = this.detti, una = (n) => !D.has(n) && !!D.add(n); if (e > 0.45) { D.clear(); return null }
    if (e <= 0 && V.tasca && !posti(V.zaino)) { V.tasca = false; D.add('stanco'); D.add('riserva'); this.dai(CARAMELLA); this.salva(); return una('tasca') ? 'tasca' : null }
    if (e <= RISERVA) { D.add('stanco'); return una('riserva') ? 'riserva' : null }
    return e < LIVELLI.media && una('stanco') ? 'stanco' : null
  }

  /** La velocità che le gambe reggono ancora, m/s. */
  get tetto() {
    const e = this.v.energia; if (e >= LIVELLI.media) return 99
    return e > 0 ? 4.6 + 15 * (e / LIVELLI.media) ** 0.8 : Math.max(1.1, 4.4 - this.sfinito * 0.16)
  }
  /** Dopo il passo della discesa: le gambe pesanti e la testa che gira. Restituisce 'inciampo' o 'crolla' quando succede. */
  frena(dt, d) {
    let fatto = null
    if (!d.aria && !d.caduta) {
      const T = this.tetto; if (d.v > T) d.v += (T - d.v) * (1 - Math.exp(-dt * (this.v.energia > 0 ? 1.1 : 3.4)))
      const s = this.stanco
      if (this.inciampo > 0) this.inciampo = Math.max(0, this.inciampo - dt / 0.95)
      else if (s > 0.55 && d.v > 3 && !(d.immune > 0) && (this.prossimo -= dt * (0.5 + s)) <= 0) { this.inciampo = 1; this.prossimo = 11 + 13 * Math.random(); d.v *= 0.72; fatto = 'inciampo' }
      const g = this.giri
      if (g > 0 && d.v > 1.5) {
        svolta(d, (0.34 * Math.sin(this.t * 0.83) + 0.2 * Math.sin(this.t * 1.71 + 1)) * g * dt) // gli sci vanno un po' dove vogliono
        this.sbandata = d.v > 6 && !(d.immune > 0) ? this.sbandata + dt * g * (0.012 + 0.05 * Math.min(1, Math.abs(d.spigolo ?? 0) / 40)) * Math.min(2, d.v / 9) : 0
        if (this.sbandata > (this.soglia ??= 0.25 + 0.6 * Math.random())) { this.sbandata = 0; this.soglia = null; fatto = 'crolla' }
      } else this.sbandata = 0
    }
    return fatto
  }

  /** Quello che si vede addosso: p è la posa pronta da disegnare, e si ritocca lì. libere: quanto le tue braccia restano tue. */
  posa(p, dt, libere = 0.6) {
    const s = this.stanco, e = Math.sin(this.fase * Math.PI * 2), k = (this.peso = 0) || this.inciampo > 0 ? Math.sin(Math.PI * (1 - this.inciampo)) : 0, uovo = p.uovo ?? 0, g = this.giri
    if (s > 0.01) {
      const q = s * (1 - uovo) * (1 - 0.35 * libere) * (1 - (p.spinge ?? 0)); this.peso = q; p.braccia = { ...p.braccia }
      for (const n in STANCHE) p.braccia[n] = p.braccia[n].map((v, i) => v + (STANCHE[n][i] - v) * q)
      p.piega = Math.min(105, p.piega + 9 * s + 2.5 * s * e); p.bustoAvanti = Math.min(84, p.bustoAvanti + 13 * s + 5.5 * s * e)
      p.testaS = (p.testaS ?? 0) - 15 * s + 5 * s * e; p.testaL = (p.testaL ?? 0) + 5 * s * Math.sin(this.t * 0.9); p.avanti = (p.avanti ?? 0) - 5 * s
      for (const [i, l] of ['S', 'D'].entries()) p.braccia['sopra' + l][1] += 0.06 * s * e * (i ? 1 : 0.9)
    }
    if (k > 0) { // l'inciampo: le ginocchia cedono, il busto va avanti, le braccia cercano l'equilibrio
      p.piega = Math.min(105, p.piega + 34 * k); p.bustoAvanti = Math.min(84, p.bustoAvanti + 24 * k); p.testaS = (p.testaS ?? 0) - 10 * k; p.rollio = (p.rollio ?? 0) + 7 * k * Math.sin(this.t * 9)
      p.braccia = { ...p.braccia, sopraS: [-0.8, -0.35, 0.5], sopraD: [0.8, -0.35, 0.5] }; this.peso = Math.max(this.peso, k)
    }
    if (g > 0) { p.rollio = (p.rollio ?? 0) + 6 * g * Math.sin(this.t * 1.3); p.angolazione = (p.angolazione ?? 0) + 8 * g * Math.sin(this.t * 1.9 + 1); p.testaL = (p.testaL ?? 0) + 10 * g * Math.sin(this.t * 1.1 + 2) }
    return p
  }

  /** Mangiato o bevuto. Torna quanta energia ha dato. */
  consuma(id, rifugio = null, quota = 1) { // quota: quanto ne hai finito davvero
    const C = CIBI[id], V = this.v, prima = V.energia; if (!C) return 0
    V.caldo = Math.min(1, V.caldo + C.caldo * quota); V.ebbro = Math.min(1, V.ebbro * (C.tipo === 'mangia' ? 0.7 : 1) + C.gradi * quota) // lo stomaco pieno aiuta
    if (rifugio) V.tasca = true // l'oste ti infila sempre una caramella in tasca
    this.dai(rende(id, rifugio) * quota); this.salva(); return V.energia - prima
  }
  /** Nello zaino: vero se ci sta. */
  metti(id) { if (liberi(this.v) < 1 || CIBI[id]?.tipo !== 'zaino') return false; this.v.zaino[id] = (this.v.zaino[id] ?? 0) + 1; this.salva(); return true }
  togli(id) { if (!(this.v.zaino[id] > 0)) return false; if (--this.v.zaino[id] <= 0) delete this.v.zaino[id]; this.salva(); return true }
}
