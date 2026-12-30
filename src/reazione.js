// Come reagisce chi prende un colpo. La parte colpita parte per prima e si tira dietro il resto (corpo-attivo.js), i passi di recupero li sceglie il Corpo da solo,
// e la testa di ciascuno decide il dopo: ci si tiene dove fa male, ci si aggrappa, ci si appoggia, si affronta, ci si scusa, si scappa, o si va giù.
// Qui non si sa se è uno sciatore, uno al rifugio o chi gioca: il mondo lo racconta `casa` (lotta.js).
import { ZONA } from './punti-corpo.js'
import { PUNTO, aggiungi, arto, daZona, fretta, lati, maliNuovi, passa, piega, siVede, smorfia } from './reazione-punti.js'
import { AZIONI, B, vivo as respira } from './movimenti.js'
import { rialzati } from './rialzarsi.js'
import { AD, AS, Attivo, KD, KS, MD, MS, SD, SS, TE, VI } from './corpo-attivo.js'

const PI = Math.PI, liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }, gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), stringi = (x, a, b) => Math.max(a, Math.min(b, x))
/** Quanto pesa ogni colpo: male (tolto alla tenuta), sposta (m/s dati a tutto il corpo), molla (quanto si allentano i muscoli). */
export const PESI = { jab: { male: 0.15, sposta: 0.6, molla: 0.4 }, diretto: { male: 0.27, sposta: 1.4, molla: 0.62 }, gancio: { male: 0.38, sposta: 1.2, molla: 0.72 }, corpo: { male: 0.25, sposta: 0.75, molla: 0.55 }, spinta: { male: 0.04, sposta: 2.1, molla: 0.3 }, calcio: { male: 0.3, sposta: 0.5, molla: 0.7 }, palla: { male: 0.08, sposta: 0.35, molla: 0.35 },
  verghe: { male: 0.2, sposta: 0.35, molla: 0.3 }, forcone: { male: 0.3, sposta: 2.4, molla: 0.55 }, mazza: { male: 0.5, sposta: 1.7, molla: 0.85 }, catena: { male: 0.35, sposta: 0.9, molla: 0.6 }, pala: { male: 0.42, sposta: 2, molla: 0.75 }, slittino: { male: 0.3, sposta: 2.2, molla: 0.6 }, fionda: { male: 0.15, sposta: 0.35, molla: 0.35 } }
/** Quanto toglie lo stesso colpo secondo dove arriva: le braccia assorbono, mandibola e fegato no. */
const TOGLIE = { tempia: 1.25, mandibola: 1.3, nuca: 1.2, gola: 1.1, plesso: 1.1, fegato: 1.35, petto: 0.8, schiena: 0.8, fianco: 0.85, pancia: 0.9, spalla: 0.55, braccio: 0.3, mano: 0.2, coscia: 0.5, ginocchio: 0.6, stinco: 0.4 }
/** I punti veri (punti-corpo.js) nelle tre zone che le pose sanno fare. */
const TRE = (d) => { const z = ZONA[d] ?? d; return z === 'testa' || z === 'pancia' ? z : 'petto' }

// ───────── Le pose. x è «dalla sua parte»: + in fuori, − oltre il centro. z avanti, y dai piedi, per una persona di un metro e settantacinque
const POSE = {
  sta(c, L) { piega(c, 2, 2) },
  /** Vede arrivare il pugno: si ritrae e alza le mani, chi è svelto prima degli altri. */
  vede(c, L) { const k = L.sveglio; piega(c, -7 * k, 6 * k, L.lato * 6 * k); c.T[B.stupore] = 0.8 * k; c.T[B.ginocchia] = 0.05; for (const i of [0, 1]) arto(c, i, 0.75 * k, [0.10, 1.32, 0.27], [-0.2, 0.95, 0.15], [-0.2, 0.1, 1], 0.2, [0.7, -0.9, 0.1]) },
  /** Il primo attimo dopo la botta, e poi ci si tiene dove fa male: ogni punto ha il suo (reazione-punti.js). */
  preso(c, L) { PUNTO[L.qui].botta(c, L, L.f) },
  tiene(c, L) { PUNTO[L.qui].poi(c, L, L.f); if (L.f > 0.5) scuote(c, L.f, L) },
  /** Muro o amico alle spalle: ci si lascia andare contro, una mano dietro a sentire l'appoggio. */
  appoggia(c, L) { const s = L.muroLato; piega(c, -11, 17); c.T[B.ginocchia] = 0.12; c.T[B.bz] -= 0.05; smorfia(c, 0.8); arto(c, s, 1, [0.36, 1.02, -0.17], [0.4, -0.5, -0.7], [0.1, 0, -1], 0.15, [0.8, -0.1, -0.7]); arto(c, 1 - s, 0.9, L.dove === 'pancia' ? [-0.06, 1.06, 0.16] : [0.05, 1.47, 0.13], [-0.4, 0.8, 0], [-0.2, 0, -1], 0.4, [0.8, -0.9, 0.3]); fiato(c, L, 1) },
  /** Aggrappato a chi l'ha colpito: gli pesa addosso. */
  aggrappa(c, L, N) { piega(c, 30, 4); c.T[B.bz] -= 0.12; c.T[B.ginocchia] = 0.13; smorfia(c, 1); for (const i of [0, 1]) { const p = c.locale(QUI, N.x, N.y + 1.27, N.z), q = c.giro, s = i ? -1 : 1, l = Math.hypot(p.x, p.z) || 1, x = p.x - p.x / l * 0.13 + s * 0.17 * p.z / l, z = p.z - p.z / l * 0.13 - s * 0.17 * p.x / l; const o = i ? B.R : B.L; arto(c, i, 1, [s * x, p.y, z], [0, 0.35, 0.9], [-0.3, -0.5, 0.7], 0.75, [0.7, -0.8, -0.1]); c.T[i ? B.mR : B.mL] = 1 } },
  /** Piegato con le mani sulle ginocchia, a riprendere fiato. */
  fiato(c, L) { piega(c, 47, -14); c.T[B.bz] -= 0.15; c.T[B.by] -= 0.05; c.T[B.ginocchia] = 0.09; smorfia(c, 0.6); for (const i of [0, 1]) arto(c, i, 1, [0.15, 0.62, 0.205], [-0.1, -0.75, 0.6], [0, -0.65, -0.7], 0.25, [0.9, 0.25, -0.4]); fiato(c, L, 2.2) },
  /** Mani avanti: basta, basta. */
  scusa(c, L, N) { const v = Math.sin(L.t * 5.2); piega(c, -3, 3); for (const i of [0, 1]) arto(c, i, 1, [0.14 + 0.02 * v, 1.27 + 0.03 * v * (i ? 1 : -1), 0.40], [-0.05, 0.96, 0.18], [-0.08, 0.1, 1], 0.08, [0.75, -0.95, -0.1]); c.T[B.ginocchia] = 0.05; c.T[B.stupore] = 0.4; c.T[B.broncio] = 0.5; c.guarda(N.x, N.y + 1.6, N.z, 1) },
  /** La guardia, coi piedi uno avanti all'altro e il peso che va e viene. */
  affronta(c, L, N) {
    const v = Math.sin(L.t * 4.4 + L.seme), w = Math.sin(L.t * 3.1); piega(c, 11, 4, L.mancino ? 22 : -22); c.T[B.ginocchia] = 0.075 + 0.02 * v; c.T[B.largo] = 0.05; c.T[B.bx] += 0.025 * w; c.T[B.broncio] = 1; c.T[B.sorriso] = 0; c.guarda(N.x, N.y + 1.55, N.z, 1); const a = L.mancino ? 1 : 0
    arto(c, a, 1, [0.09, 1.38 + 0.02 * v, 0.37], [-0.2, 0.75, 0.6], [-1, 0, 0.1], 1, [0.55, -1, 0.1]); arto(c, 1 - a, 1, [0.10, 1.35 - 0.02 * v, 0.22], [-0.2, 0.85, 0.45], [-1, 0, 0.1], 1, [0.6, -1, 0]); if (L.colpo) L.mena(c, N)
  },
}
/** Il fiato grosso: petto e spalle. */
function fiato(c, L, k) { const b = Math.sin(L.t * 6.4 + L.seme); c.T[B.sx] -= 2.4 * b * k; c.T[B.spL] += 4 * b * k; c.T[B.spR] += 4 * b * k; c.T[B.bocca] = 0.35 + 0.2 * b }
/** Scuote la testa per schiarirsi. */
function scuote(c, u, L) { const k = liscio(0.5, 0.65, u) * (1 - liscio(1.0, 1.3, u)); if (L.intontito) c.T[B.ty] += 15 * k * Math.sin(u * 17) }
const QUI = { x: 0, y: 0, z: 0 }, NIENTE = {}

export class Reazione {
  /** c: il Corpo; casa: come si parla col mondo; indole: { coraggio 0..1, robusto 0..1, nervi 0..1 }.
   *  casa.guida, se c'è: decide chi chiama. È una funzione che a ogni passo torna { x, z, giro? }: il corpo sta lì, e la spinta del colpo resta da leggere in vx, vz per chi la vuole sommare.
   *  Così guidata la Reazione muove solo il corpo: non toglie vita, non fa cadere, non mena e non scappa. passo() torna true quando la reazione è finita. Per buttarlo giù c'è cadi(); da terra comanda il corpo
   *  (la posizione è c.x, c.z) finché casa.resta() lo tiene giù. */
  constructor(c, casa, indole) {
    this.c = c; this.casa = casa; this.I = indole; this.seme = c.seme; this.massa = 0.82 + 0.42 * indole.robusto; this.vita = 0.42 + 0.34 * indole.robusto + 0.34 * indole.coraggio; this.pieno = this.vita; this.vx = this.vz = 0; this.t = 3 * indole.nervi; this.f = 0; this.fase = 'sta'; this.dove = 'testa'; this.lato = 1; this.mano0 = 1; this.barcolla = 0; this.fermo = 0; this.presi = 0; this.giu = false; this.volte = 0; this.sveglio = 0; this.attesa = 1; this.mancino = this.caso() < 0.18; this.intontito = false; this.qui = 'naso'; this.parte = this.davanti = this.cade = 1; this.fianco = this.vario = this.zoppo = 0; this.molla = 0.5; this.i = 0; this.dt = 1 / 60; this.dopo = null; this.mali = maliNuovi(); lati(this)
  }
  caso(a = 0, b = 1) { return a + (b - a) * Math.random() }
  va(fase, dura = 1) { this.fase = fase; this.f = 0; this.dura = dura; this.casa.umore?.(fase) }
  corpo() { const c = this.c; if (!this.A) { this.A = c.cade = new Attivo(c, { ostacoli: this.casa.ostacoli }); this.A.peso = 1 } return this.A }

  /** Il pugno è partito e lo vede: chi è pronto si ritrae prima. */
  avvisa(lato) { if (this.giu || this.fase === 'cede') return; this.lato = lato; if (this.fase === 'sta') { this.sveglio = this.presi ? 0.9 : 0.25 + 0.6 * this.I.nervi * this.caso(0.4, 1); this.va('vede', 0.5) } else this.colpo = this.colpo?.dato ? this.colpo : null }

  /** e: { che: PESI, dove: testa|pancia|petto, x, z (verso, unitario), lato (±1: da che parte arriva, + dalla sua sinistra), corsa } */
  prende(e) {
    const guidata = !!this.casa.guida; this.punto = e.dove; this.finita = false; if (e.dove !== TRE(e.dove)) e = { ...e, dove: TRE(e.dove) }
    const c = this.c, A = this.corpo(), P = PESI[e.che] ?? PESI.jab, r = (e.forza ?? 1) * (0.9 + this.caso(0, 0.2)), M = this.massa, { x, z } = e, D = (i, k, su = 0) => A.spinge(i, x * k * r / M, su * r, z * k * r / M); this.presi++; this.dove = e.dove; this.lato = e.lato || 1; this.colpo = null; this.fermo = e.fermo ?? 0; this.attesa = this.caso(0.5, 1.1)
    if (guidata && c.leva) { this.A = c.cade = null; return true } // si sta rialzando: non ricade da solo
    if (A.giu || c.leva) return this.ancora(e)
    // dove, da che parte e in che verso: tutto dal corpo com'è girato adesso
    const gx = Math.cos(c.giro), gz = -Math.sin(c.giro); this.fianco = x * gx + z * gz; this.cade = Math.sign(this.fianco) || 1; const faccia = -(x * Math.sin(c.giro) + z * Math.cos(c.giro)); this.davanti = faccia < 0 ? -1 : 1
    this.qui = PUNTO[this.punto] ? this.punto : daZona(e.dove, faccia, this.fianco, this.lato); if (e.che === 'spinta' && !PUNTO[this.punto]) this.qui = faccia < -0.5 ? 'schiena' : 'petto'; const Q = PUNTO[this.qui]; this.parte = this.qui === 'fegato' ? -1 : Math.sign(e.parte ?? 0) || this.lato; lati(this); this.molla = P.molla; this.vario = this.caso(-1, 1)
    // quanto frusta quel punto rispetto a un diretto: uno jab poco, una mazza tanto
    const botta = stringi(0.45 + 0.9 * P.molla, 0.6, 1.25), W = (i, k, su = 0) => D(i, k * botta, su * botta); Q.onda(A, W, this, r * botta); this.dopo = Q.dopo ? { t: Q.dopo[0], fa: Q.dopo[1], r: r * botta } : null; this.mano0 = this.i
    A.tono = Math.min(A.tono, 1 - 0.75 * P.molla * Math.min(1.2, r) * (this.qui === 'fegato' ? 0.3 : 1)); const s = P.sposta * Q.sposta * r / M * (e.corsa ? 2.1 : 1); this.vx = this.vx * 0.5 + x * s; this.vz = this.vz * 0.5 + z * s; this.barcolla = Math.min(1, this.barcolla * 0.6 + P.molla * r); if (Q.male) aggiungi(this.mali, Q.male[0], this.i, Q.male[1] * Math.min(1.3, r * P.male / 0.27)); if (!guidata) this.vita -= P.male * (TOGLIE[this.qui] ?? 1) * r / (0.75 + 0.5 * this.I.robusto) * (e.corsa ? 2.4 : 1); this.intontito = e.dove === 'testa' && P.male > 0.2; this.sostegno = this.caso() < 0.45
    this.casa.scatta?.(e); const perso = e.che === 'spinta' && (this.barcolla > 0.6 || this.fase === 'aggrappa') && this.caso() < 0.55
    if (!guidata && (this.vita <= 0 || e.corsa || perso)) { this.va('preso', 9); this.cede = { fra: e.corsa ? 0.03 : this.caso(...Q.fra), come: this.scegli(e), x, z, forza: e.corsa ? 2.3 : e.che === 'spinta' ? 1.7 : e.dove === 'pancia' || ZONA[this.qui] === 'gamba' ? 0.1 : 0.9 }; return true }
    this.va('preso', Q.preso * this.caso(0.9, 1.15) * (0.72 + 0.45 * this.barcolla)); return false
  }
  scegli(e) {
    const r = this.caso(); let L = e.corsa ? ['tronco', 'gira', 'tronco'] : e.che === 'gancio' ? ['gira', 'floscio', 'ginocchia', 'gira'] : ZONA[this.qui] === 'gamba' ? ['ginocchia', 'seduto', 'gira'] : this.qui === 'mandibola' ? ['gira', 'floscio', 'ginocchia'] : e.dove === 'pancia' ? ['ginocchia', 'ginocchia', 'seduto'] : e.che === 'spinta' ? ['seduto', 'tronco'] : ['tronco', 'ginocchia', 'floscio', 'seduto']
    L = L.filter((x) => x !== Reazione.era); return Reazione.era = L[r * L.length | 0] // mai due volte la stessa di fila, nemmeno fra persone diverse
  }
  /** Colpito mentre è già giù o si sta rialzando: torna giù. */
  ancora(e) {
    const c = this.c, A = this.A, k = (e.che === 'calcio' ? 2.6 : 1.2) / this.massa; if (A?.giu && !c.leva) { const P = e.dove === 'testa' ? [TE, 1.25] : e.dove === 'petto' ? [SS, 0.9, SD, 0.9, TE, 0.3] : [VI, 1, AS, 0.75, AD, 0.75, SS, -0.25, SD, -0.25]; for (let i = 0; i < P.length; i += 2) A.spinge(P[i], e.x * k * P[i + 1], 0.35 * Math.abs(P[i + 1]) * k * 0.5, e.z * k * P[i + 1]); A.dorme = false; A.fermo = 0; if (A.a) A.a = Math.max(A.a, A.t - 0.4); this.resta = Math.min(9, this.resta + 0.9); if (!this.casa.guida) this.vita -= 0.1 }
    if (c.leva) { c.leva = null; c.posa.piega = 0; this.A = null; const A = this.corpo(); this.giu = false; this.crolla({ come: 'floscio', x: e.x, z: e.z, forza: 1 }); A.spinge(TE, e.x * 3, 0.4, e.z * 3) } return true
  }
  /** Basta così: i muscoli si spengono e non si riaccendono. */
  muore(x, z) { this.morto = true; this.colpo = null; const c = this.c; if (c.leva) this.ancora({ x, z, che: 'jab' }); if (!this.giu) { this.cede = null; this.crolla({ come: 'floscio', x, z, forza: 0.8 }) } this.come = 'floscio'; if (this.A) { this.A.come = 'floscio'; this.A.dorme = false } this.resta = 1e9 }
  /** Chi chiama ha deciso che va giù. x, z: il verso; come: tronco, gira, floscio, ginocchia, seduto (se manca sceglie il corpo). */
  cadi({ x = 0, z = 1, che = 'diretto', come, forza = 0.9 } = {}) { if (this.giu) return; this.finita = false; this.colpo = null; if (this.c.leva) { this.c.leva = null; this.c.posa.piega = 0; this.A = null } this.crolla({ come: come ?? this.scegli({ che, dove: this.dove }), x, z, forza }) }
  crolla({ come, x, z, forza }) {
    const c = this.c, A = this.corpo(); this.cede = null; this.giu = true; this.volte++; for (let i = 0; i < 12; i++) A.spinge(i, this.vx * 0.55, 0, this.vz * 0.55); if (come === 'ginocchia') { x = Math.sin(c.giro); z = Math.cos(c.giro); if (this.dove !== 'pancia' && this.caso() < 0.35) { x = -x * 0.6; z = -z * 0.6 } }
    A.crolla(c, { come, dx: x, dz: z, spinta: forza / this.massa }); c.fermi = true; this.va('cede', 99); this.come = come; this.resta = come === 'floscio' ? this.caso(3.5, 7) : this.caso(1.1, 2.6) + 1.6 * Math.max(0, -this.vita) + (1 - this.I.robusto); this.casa.crollato?.({ come, x, z, forza })
  }

  /** Cosa fa adesso, secondo com'è fatto e quanto ne ha prese. */
  decide() {
    if (this.casa.guida) { this.finita = true; return }
    const N = this.casa.nemico(), l = Math.hypot(N.x - this.c.x, N.z - this.c.z), k = this.vita / this.pieno, q = this.I.coraggio * (0.45 + 0.55 * k) + this.caso(-0.18, 0.18) - 0.12 * this.volte; if (this.casa.fine?.(this)) return
    if (l > 14 && this.fase !== 'scappa') return this.va('vattene', 99); if (q > 0.44) { this.va('affronta', this.caso(7, 13)); this.casa.voce?.('affronta') } else if (q > 0.24 || (k > 0.5 && this.caso() < 0.35)) { this.va('scusa', this.caso(1.8, 3.4)); this.casa.voce?.('scusa') } else { this.va('scappa', 99); this.casa.voce?.('scappa') }
  }

  passo(dt) {
    if (this.fermo > 0) { this.fermo -= dt; dt *= 0.06 } const c = this.c, A = this.A, T = this.T_ ??= {}; this.t += dt; this.f += dt; this.dt = dt; passa(this.mali, dt); c.fretta = 1; c.punte = 0; c.siede = 0
    if (this.giu) { this.dopo = null; return this.terra(dt, A) }
    if (this.dopo && (this.dopo.t -= dt) <= 0) { const o = this.dopo; this.dopo = null; if (A) o.fa(A, this, o.r) } // l'onda che arriva dopo: le gambe molli, il fegato
    const G = this.casa.guida?.(); if (G && (this.finita || !['preso', 'tiene', 'vede', 'fiato'].includes(this.fase))) { this.finita = true; return true }
    if (this.cede && (this.cede.fra -= dt) <= 0) { this.crolla(this.cede); return this.terra(dt, this.A) }
    const N = this.casa.nemico(), dx = N.x - c.x, dz = N.z - c.z, l = Math.hypot(dx, dz) || 1, via = Math.atan2(dx, dz); let vx = 0, vz = 0, guarda = null, svelto = 4
    // ───── cosa vuole fare
    switch (this.fase) {
      case 'sta': guarda = via; if (this.f > 1.6) this.decide(); break
      case 'vede': guarda = via; if (this.f > this.dura) { this.presi ? this.decide() : this.va('sta') } break
      case 'preso': if (this.f > this.dura && this.casa.breve) { this.decide(); break } if (this.f > this.dura) { this.barcolla *= 0.5; if (this.dove === 'pancia' && !G && l < 0.95 && !this.preso1 && this.caso() < 0.45) { this.preso1 = true; this.va('aggrappa', this.caso(0.9, 1.5)) } else this.va('tiene', PUNTO[this.qui].tiene * this.caso(0.8, 1.25) * (1.3 - 0.6 * this.I.coraggio)) } break
      case 'tiene': guarda = this.f > 0.6 * PUNTO[this.qui].tiene ? via : null; svelto = 2; if (this.f > this.dura) this.decide(); break
      case 'appoggia': if (this.f > this.dura) { if (this.caso() < 0.3 && this.vita < 0.45 * this.pieno) { this.cede = { fra: 0, come: 'seduto', x: -Math.sin(c.giro), z: -Math.cos(c.giro), forza: 0.1 } } else this.decide() } break
      case 'aggrappa': { guarda = via; svelto = 6; const w = stringi((l - 0.62) * 5, -1, 1.2); vx = dx / l * w; vz = dz / l * w; this.casa.trattiene?.(dt); if (this.f > this.dura || l > 1.25) { if (this.vita < 0.3 * this.pieno) this.cede = { fra: 0, come: 'ginocchia', x: 0, z: 1, forza: 0 }; else this.va('tiene', this.caso(0.4, 0.9)) } break }
      case 'fiato': if (this.f > this.dura && !(this.tenuto > this.t)) this.decide(); break // tenuto: gli stai sfilando il casco (refurtiva.js)
      case 'scusa': guarda = via; svelto = 6; if (this.tenuto > this.t) break; if (l < 3.2) { vx = -dx / l * 0.95; vz = -dz / l * 0.95 } if (this.f > this.dura) { if (l > 2.4 && this.caso() < 0.35) this.va('scusa', 1.5); else this.va(this.caso() < 0.6 ? 'scappa' : 'vattene', 99) } break
      case 'affronta': guarda = via; svelto = 9; if (N.giu && !this.colpo && this.caso() < dt * 0.5) { this.casa.voce?.('basta'); this.va('vattene', 99); break } this.affronta(dt, l, dx / l, dz / l, T, N); vx = T.vx; vz = T.vz; if (l > 9 || (this.f > this.dura && !this.colpo)) { this.casa.voce?.('basta'); this.va('vattene', 99) } break
      case 'scappa': case 'vattene': { const corre = this.fase === 'scappa', a = this.scansa(corre ? via + PI + 0.5 * Math.sin(this.seme * 9) : via + PI + Math.sin(this.seme * 9)), v = corre ? Math.min(3.5, 1 + this.f * 2.6) * (0.72 + 0.28 * this.vita / this.pieno) * (1 - 0.55 * Math.max(...this.mali.gamba)) : 1.25 * (1 - 0.4 * Math.max(...this.mali.gamba)); guarda = a; svelto = 5; const g = Math.max(0, Math.cos(gira(a - c.giro))); vx = Math.sin(c.giro) * v * g; vz = Math.cos(c.giro) * v * g; if (this.casa.lontano?.(l, this)) return true }
    }
    // ───── dove va davvero: la botta si smorza coi passi, il busto fuori dai piedi tira
    const voluto = this.fase === 'preso' || this.fase === 'tiene' ? 0 : 1; let k = Math.hypot(this.vx, this.vz); if (voluto) { const e = 1 - Math.exp(-dt * (k > 1.2 ? 3 : 7)); this.vx += (vx - this.vx) * e; this.vz += (vz - this.vz) * e } else { const e = Math.max(0, k - dt * (2.3 + 0.8 * k)) / (k || 1); this.vx *= e; this.vz *= e }
    let sx = 0, sz = 0; if (A && !voluto && this.barcolla > 0.12) { const p = A.p; sx = ((p[9] + p[12]) / 2 - c.x) * 2.6 * this.barcolla; sz = ((p[11] + p[14]) / 2 - c.z) * 2.6 * this.barcolla; const u = Math.hypot(sx, sz); if (u > 0.9) { sx *= 0.9 / u; sz *= 0.9 / u } } this.barcolla *= Math.exp(-dt * 0.9)
    const X = c.x + (this.vx + sx) * dt, Z = c.z + (this.vz + sz) * dt, q = G ? null : this.casa.muro?.(X, Z), x0 = c.x, z0 = c.z; if (G) { c.x = G.x; c.z = G.z } else if (q) this.sbatte(q, A); else { c.x = X; c.z = Z } if (!G && this.casa.amico && this.fase === 'preso' && this.f > 0.12) { const a = this.casa.amico(c.x, c.z, this.vx, this.vz); if (a) this.sbatte(a, A) }
    c.vx = G ? (c.x - x0) / Math.max(dt, 1e-3) : this.vx + sx; c.vz = G ? (c.z - z0) / Math.max(dt, 1e-3) : this.vz + sz; if (G?.giro != null) { c.giro = G.giro; guarda = null } c.y = c.suolo(c.x, c.z); c.fermi = false; c.fretta = this.fase === 'preso' ? 1.75 : this.fase === 'affronta' ? (this.colpo ? 2.6 : 1.5) : 1.15; if (guarda != null) { const d = gira(guarda - c.giro); c.giro += stringi(d * (1 - Math.exp(-dt * svelto)), -7 * dt, 7 * dt) }
    // ───── la posa
    const corre = this.fase === 'scappa' || this.fase === 'vattene'; if (corre) { (this.fase === 'scappa' ? AZIONI.corre : AZIONI.cammina)(c, this.t, this.m ??= { da: { x: N.x, y: 1.5, z: N.z } }); if (this.dove === 'pancia' && this.vita < 0.6 * this.pieno) arto(c, 0, 0.9, [-0.05, 1.07, 0.17], [-0.9, 0, 0], [0, 0, -1], 0.4, [0.9, -0.5, 0.3]); smorfia(c, 0.7); siVede(c, this, true); c.fretta *= fretta(c, this.mali) } else { c.riposo(); respira(c, this.t); POSE[this.fase]?.(c, this, N); if (this.fase === 'affronta' || this.fase === 'scusa' || this.fase === 'sta') siVede(c, this, false) }
    if (A) { A.tono = Math.min(1, A.tono + dt * (this.fase === 'preso' ? 1.1 : 2.2)); A.peso = stringi(A.peso + (corre && this.f > 0.3 ? -dt * 3 : dt * 8), 0, 1); if (A.peso <= 0) { this.A = null; c.cade = null } else A.avanti(c, dt, c.suolo) } return false
  }
  sbatte([mx, mz, amico], A) {
    const c = this.c, x = c.x - mx, z = c.z - mz, l = Math.hypot(x, z) || 1, v = Math.max(0, -(this.vx * x + this.vz * z) / l); this.vx = x / l * 0.25 * v; this.vz = z / l * 0.25 * v; if (this.fase === 'scappa' || this.fase === 'vattene' || v < 0.35) return
    if (A) { for (const i of [SS, SD]) A.spinge(i, -x / l * v * 0.8, 0, -z / l * v * 0.8); A.spinge(TE, -x / l * v * 1.7, 0, -z / l * v * 1.7); A.allenta(0.5, TE, SS, SD) } this.casa.botto?.(v, amico); const a = Math.atan2(-x, -z), dietro = Math.abs(gira(a - c.giro)) > 1.9; this.muroLato = Math.sin(gira(a - c.giro)) > 0 ? 0 : 1; if (this.fase === 'preso' && (dietro || amico) && !this.cede) this.va('appoggia', this.caso(0.8, 1.9)); else this.barcolla = Math.min(1, this.barcolla + 0.2)
  }
  scansa(a) { const c = this.c; if (!this.casa.muro) return a; for (const d of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) if (!this.casa.muro(c.x + Math.sin(a + d) * 1.5, c.z + Math.cos(a + d) * 1.5)) return a + d; return a + PI }

  // ───────── Rende il colpo
  affronta(dt, l, x, z, o, N) {
    // sul pendio: più tu stai in alto, più lui si fa sotto, perché il braccio è quello; se la testa non la prende, mena al corpo
    const k = this.c.posa.scala ?? 1, su = Math.max(0.25, ((N?.testa?.y ?? NaN) - this.c.y) / k - 1.38 || 0), arriva = (d) => k * Math.sqrt(Math.max(0.32, d * d + 0.0625 - su * su))
    const C = this.colpo, mio = this.casa.tocca?.() ?? true, para = N?.guardia ? 0.17 : 0 /* contro la guardia sta un palmo più indietro: il pugno finisce sulle braccia e le teste non si toccano */, giusta = mio ? 0.86 + para : 1.9; if (C && !C.dato) C.para = para; let w = stringi((l - giusta) * 2.6, -1.1, 1.5); if (C && C.t < 0.44) w = stringi((l - (C.che === 'corpo' ? 0.74 : arriva(C.che === 'gancio' ? 0.74 : 0.88)) - para) * 4, -0.9, 1.9); else if (C) w = 0; const g = 0.35 * Math.sin(this.t * 0.9 + this.seme) * (C ? 0 : 1); o.vx = x * w - z * g; o.vz = z * w + x * g; this.attesa -= dt
    if (C) { C.t += dt; if (!C.dato && C.t >= 0.46 /* quando la mano è arrivata, non prima */) { C.dato = true; if (l < 1.2) this.fermo = this.casa.colpisce({ che: C.che, dove: C.dove, x, z, mano: C.mano, forza: 0.8 + 0.4 * this.I.robusto }) || 0 } if (C.t > 0.85) { this.colpo = null; this.attesa = this.caso(0.9, 2.3) * (1.5 - this.I.coraggio); if (this.caso() < 0.3) this.attesa = 0.12 } }
    else if (mio && this.attesa <= 0 && l < 1.45) { const r = this.caso(); this.colpo = { t: 0, alza: su - 0.25, mano: r < 0.35 ? (this.mancino ? 1 : 0) : this.mancino ? 0 : 1, che: su > 0.68 ? 'corpo' : r < 0.35 ? 'jab' : r < 0.6 ? 'diretto' : r < 0.85 ? 'gancio' : 'corpo', dove: r < 0.85 && su <= 0.68 ? 'testa' : 'pancia', su: this.caso(-0.09, 0.05), fuori: this.caso(-0.07, 0.07), dato: false }; this.casa.carica?.(this.colpo) }
  }
  /** Il suo pugno: carica che si legge, poi il fianco, la spalla, la mano ferma sulla pelle. */
  mena(c, N) {
    const C = this.colpo, t = C.t, i = C.mano, s = i ? -1 : 1, carica = liscio(0, 0.24, t) * (1 - liscio(0.27, 0.36, t)), via = liscio(0.27, 0.41, t) * (1 - liscio(0.5, 0.78, t)), h = N.schiva ? C.dove0 ?? N[C.dove] ?? N.testa : N[C.dove] ?? N.testa, p = c.locale(QUI, h.x + (C.fuori ?? 0) * Math.cos(c.giro), h.y + (C.su ?? 0), h.z - (C.fuori ?? 0) * Math.sin(c.giro)), l = Math.hypot(p.x, p.z) || 1, f = C.dove === 'testa' ? 0.125 + (C.para ?? 0) : 0.185 - Math.min(0.06, 0.18 * (C.alza ?? 0)) /* in salita la spalla resta indietro */ + (C.para ?? 0) /* il polso si ferma a un pugno dalla pelle */, o = i ? B.R : B.L; let x = p.x * (1 - f / l), z = p.z * (1 - f / l); if (C.che === 'gancio') { x += s * 0.1 }
    if (!N.schiva && !C.dato) { const d = C.dove0 ??= {}; d.x = h.x; d.y = h.y; d.z = h.z } // chi schiva lascia lì il pugno, dov'era la testa
    const T = c.T; T[B.sy] += s * (24 * carica - 46 * via); T[B.bry] += s * (8 * carica - 20 * via); T[B.sx] += -5 * carica + 9 * via; T[B.bz] += 0.10 * via - 0.05 * carica; T[B.ginocchia] += 0.03 * carica
    arto(c, i, carica, [0.27, 1.26, -0.04], [0.1, 0.5, 0.8], [-1, 0, 0], 1, [0.6, -0.6, -0.9]); if (via > 0.01) { arto(c, i, via, [s * x, p.y, z], C.che === 'gancio' ? [-0.8, 0.1, 0.6] : [0, 0, 1], [-0.2, -1, 0], 1, C.che === 'gancio' ? [1, -0.1, -0.3] : [0.6, -0.8, -0.3]); T[i ? B.mR : B.mL] = 1 }
  }

  // ───────── A terra e di nuovo su
  terra(dt, A) {
    const c = this.c; c.vx = c.vz = 0
    if (c.leva) { const L = c.leva, u = L.t / L.T; if (this.pausa > 0 && u > this.pausaA) { this.pausa -= dt; L.t -= dt * (0.94 + 0.1 * Math.sin(this.t * 6)) } else L.t += dt * (this.ritmo - 1); c.fermi = false; c.riposo(); respira(c, this.t); smorfia(c, 0.9); c.T[B.sx] += 9; this.lev = true; return false }
    if (this.lev) { this.lev = false; this.giu = false; this.barcolla = 0.55; this.vita = Math.max(this.vita, 0.14 + 0.22 * this.I.robusto); const a = c.giro + PI + this.caso(-1, 1); this.vx = Math.sin(a) * 0.5; this.vz = Math.cos(a) * 0.5; if (this.casa.fine?.(this)) return true; if (this.caso() < 0.45) this.va('fiato', this.caso(0.9, 2)); else this.decide(); return false }
    c.fermi = true; c.riposo(); smorfia(c, this.morto ? 0.25 : 1); if (this.morto) { c.T[B.occhi] = 0.8; c.T[B.bocca] = 0.3 } A.gambe = this.casa.breve ? null : this.casa.nemico(); const fermo = A.avanti(c, dt, c.suolo); if (A.a && !this.toccato) { this.toccato = true; this.casa.terra?.(A.botta ?? 2) }
    // chi è sveglio non sta immobile: si tiene dove fa male, muove una gamba
    if (A.a && this.come !== 'floscio' && !A.dorme && A.t > A.a + 0.7) { const p = A.p, i = this.dove === 'pancia' ? VI : TE, m = this.mano0 ? MD : MS, j = i * 3; A.tira(m, p[j], p[j + 1] + 0.05, p[j + 2], 55); if (this.dove === 'pancia') for (const [a, b] of [[AS, KS], [AD, KD]]) A.lega(b, SS + (a === AD ? 1 : 0), 0, 0.62 * c.k, 0.03) }
    if (!this.morto && A.a && fermo && A.t > A.a + this.resta && !this.casa.resta?.()) { const m = A.finita(c); c.cade = null; this.A = null; this.toccato = false; rialzati(c, m); c.fermi = false; this.ritmo = this.caso(0.78, 1.18) * (0.85 + 0.25 * this.I.robusto); this.pausaA = this.caso(0.42, 0.62); this.pausa = this.caso() < 0.5 ? this.caso(0.35, 1.3) : 0; this.casa.siAlza?.() } return false
  }
}
