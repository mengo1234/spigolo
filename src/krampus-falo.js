// Ti fermi al fuoco con i Krampus: se resti un po' uno batte la mano accanto a sé e ti fa posto; se ti pianti fra lui e le fiamme si sporge per vederle e ti fa segno di levarti.
// Niente è a tempo fisso: conta dove ti metti e se ti fermi davvero. Uno solo ti invita, una volta per visita. Chi non è accogliente fa finta di niente, e dopo una lite nessuno ti fa posto.
// Qui c'è chi decide, senza grafica (prove/krampus-falo.mjs). I gesti `posto` e `scansati` sono in krampus-vicino.js.
const { hypot, max, atan2, sin, cos, abs } = Math, gira = (a) => atan2(sin(a), cos(a))

/** vicino: oltre il giro delle sedute, quanti metri contano ancora; largo: quanto sei largo davanti alle fiamme; pausa: secondi fra due proteste; scorda: dopo quanto che sei via sei di nuovo un ospite. */
export const FALO = { vicino: .6, largo: .42, pausa: 13, scorda: 40, tocca: 3.4 }
/** Quanto è da lui farti posto, da 0 a 1. */
export const ACCOGLIE = { murl: .2, vroni: .45, zottel: .5, zack: .6, perchta: .9, ploff: .85, lumpi: 1, gidi: .35, urschl: .25, hias: .65, hois: .65, burga: .7, vigil: .8, nandl: .9 }

export class Falo {
  /** K: il Krampus di krampus.js. Un dado suo, come krampus-accorge.js. */
  constructor(K) { this.K = K; let n = 811; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.t = 0; this.via = 1e9; this.poi = 0; this.nuova() }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  nuova() { this.sta = 0; this.basta = this.tra(3, 6.5); this.invitato = false; this.chi = null; this.volte = 0; this.detto = new Map() }
  /** Seduti attorno a quel fuoco, liberi, che non stanno né arrivando né alzandosi. */
  seduti(a) { return this.K.L.filter((k) => (k.stato === 'siede' || k.stato === 'parla') && !k.meta && !k.fermo && !k.sta?.piedi && this.A.libero(k) && hypot(k.x - a.x, k.z - a.z) < a.R) }
  /** Da che parte sei, per chi è seduto: +1 alla sua sinistra, come `gomito`. */
  lato(k, tu) { return gira(atan2(tu.x - k.x, -(tu.z - k.z)) - k.rotta) > 0 ? -1 : 1 }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.t += dt; const a = tu.giu ? null : K.banda.anelli.find((a) => hypot(tu.x - a.x, tu.z - a.z) < a.R + FALO.vicino)
    if (!a) { this.chi = null; this.sta = 0; this.via += dt; return } if (this.via > FALO.scorda) this.nuova(); this.via = 0; if (occupato) { this.chi = null; return }
    const v = this.A.v.v; this.sta = v < .4 ? this.sta + dt : max(0, this.sta - 3 * dt); const L = this.seduti(a), c = this.copre(L, a, tu)
    // gli stai davanti al fuoco
    if (c !== this.chi?.k) this.chi = c ? { k: c, t: 0, basta: .8 + 1.2 * (c.nota.indole.lento ?? .6) + this.tra(0, 1.2) } : null
    if (this.chi) { const C = this.chi; if (v < .5) C.t += dt; this.attento(C.k); if (C.t > C.basta && this.t > this.poi) this.protesta(C.k, tu); return }
    if (!this.invitato && this.sta > this.basta) this.invita(L, tu)
  }
  /** Una seduta libera di fianco a lui, la più vicina a te. */
  accanto(k, tu) { const S = this.K.siediti; return S?.su ? null : S?.B.P.fuoco.filter((s) => hypot(s.x - k.x, s.z - k.z) < 2.2 && hypot(s.x - tu.x, s.z - tu.z) < 2.6 && S.libera(s)).sort((a, b) => hypot(a.x - tu.x, a.z - tu.z) - hypot(b.x - tu.x, b.z - tu.z))[0] ?? null }
  attento(k) { const q = k.nota; q.att = max(q.att, .7); q.su = true; q.guarda = max(q.guarda, .5); q.poi = max(q.poi, 1.2) }
  /** Chi non vede più le fiamme per colpa tua: gli sei sulla linea, non gli sei seduto accanto. */
  copre(L, a, tu) {
    let m = null, d = 9; for (const k of L) { const fx = a.x - k.x, fz = a.z - k.z, l = hypot(fx, fz) || 1, x = tu.x - k.x, z = tu.z - k.z, lungo = (x * fx + z * fz) / l, fuori = abs(x * fz - z * fx) / l; if (lungo > .45 && lungo < l && fuori < FALO.largo && lungo < d) { d = lungo; m = k } } return m
  }
  protesta(k, tu) {
    const K = this.K; this.poi = this.t + FALO.pausa * this.tra(.8, 1.4) * (1 + .6 * this.volte); const bimbi = K.M.bimbi(k.x, k.z, 14), duro = k.nota.indole.duro ?? .5; if (++this.volte > 2 && !bimbi && this.caso() < duro) { this.A.fa(k, 'via', {}, true); return } // te l'ha già detto due volte
    this.A.fa(k, 'scansati', { lato: -this.lato(k, tu), garbo: bimbi || K.b(k) >= 2 }, true)
  }
  invita(L, tu) {
    const K = this.K; this.basta = this.sta + this.tra(5, 11); if (K.lite.freddo > 0) return // se nessuno se la sente, magari più tardi
    const V = L.filter((k) => hypot(tu.x - k.x, tu.z - k.z) < FALO.tocca && (k.nota.sente || hypot(tu.x - k.x, tu.z - k.z) < 2.2 /* di fianco, un po’ dietro: sa che sei lì */)).map((k) => ({ k, s: this.accanto(k, tu), v: hypot(tu.x - k.x, tu.z - k.z) / 4 - (this.accanto(k, tu) ? .5 : 0) /* accanto a lui c’è un posto vero */ - (ACCOGLIE[k.id] ?? .5) + .8 * this.caso() })).sort((a, b) => a.v - b.v), si = (k) => { if (!this.detto.has(k)) this.detto.set(k, this.caso() < .85 * (ACCOGLIE[k.id] ?? .5) + .12 * K.b(k)); return this.detto.get(k) } /* chi non ne ha voglia stasera non cambia idea ogni dieci secondi */, w = V.find(({ k }) => si(k)); if (!w) return
    this.attento(w.k); if (this.A.fa(w.k, 'posto', { lato: this.lato(w.k, w.s ?? tu) }, true)) { this.invitato = true; K.manda('posto', w.k, {}) }
  }
}
