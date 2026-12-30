// La neve su sci, tavola, attacchi, scarponi e bastoncini: quanta ce n'è in ogni zona, piede per piede. Solo conti, niente three.
// Sale per una causa (spruzzo, affondo, derapata, caduta, nevicata, passi) e se ne va per una causa (vento, vibrazioni, colpi, scatto dell'attacco, caldo).
// Ogni grammo si conta: quello che c'è = preso − caduto − sciolto. Quello che cade esce da `cadute`, e chi disegna ne fa grumi e farina.
// La disegnano attrezzi-materia.js (colore e grana) e neve-manto.js (spessore).
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** Le zone. In tavola: spatola = nose, davanti = fra gli attacchi, puntale = cinghie, talloniera = highback, dietro = tail. */
export const ZONE = ['spatola', 'davanti', 'puntale', 'talloniera', 'dietro', 'sotto', 'fibbie', 'rotella'], N = ZONE.length
const [SPATOLA, DAVANTI, PUNTALE, TALLONIERA, DIETRO, SOTTO, FIBBIE, ROTELLA] = ZONE.map((_, i) => i)
//                 spat  dav   punt  tall  diet  sotto fibb  rot
const SPRUZZO = [0.16, 0.50, 0.62, 0.52, 0.36, 0.00, 0.34, 0.10] // la curva: arriva dove c'è un ostacolo che la ferma
const FRESCA =  [0.50, 0.80, 0.92, 0.86, 0.74, 0.15, 0.72, 0.60] // la spatola galleggia e resta più scoperta
const DERAPA =  [0.08, 0.34, 0.58, 0.44, 0.26, 0.00, 0.40, 0.05]
const CADUTA =  [0.52, 0.78, 0.98, 0.95, 0.84, 0.30, 0.95, 0.80]
const VENTO =   [1.00, 0.62, 0.10, 0.08, 0.40, 0.00, 0.30, 0.20] // il puntale e lo scarpone riparano quello che hanno dietro
const TREMA =   [1.00, 0.55, 0.14, 0.15, 0.75, 0.05, 0.12, 0.10] // punta e coda sbattono, sotto lo scarpone è fermo
const COLPO =   [0.70, 0.60, 0.34, 0.36, 0.60, 0.12, 0.26, 0.30]
/** L'ultima neve nelle conche dietro puntale e talloniera è pressata: vento e curve la consumano piano, la toglie lo scatto dell'attacco, un colpo di scarpone o il caldo. */
const pressata = (z, q) => z === PUNTALE || z === TALLONIERA ? 0.05 + 0.95 * liscio(0.12, 0.38, q) : 1
const SVELTA = 2.6 // quanto in fretta può cambiare una zona, al secondo: niente salti
export const FERRI = [SPATOLA, DAVANTI, PUNTALE, TALLONIERA, DIETRO] // restano sullo sci quando ci si slaccia

class Piede {
  constructor() { this.q = new Float32Array(N); this.molla = new Float32Array(N); this.lato = 0; this.crosta = 0; this.umido = 0; this.bagnato = 0 }
  get tanta() { let s = 0; for (const v of this.q) s += v; return s / N }
}

export class NeveAttrezzi {
  constructor() { this.piedi = [new Piede(), new Piede()]; this.cadute = []; this.conto = { presa: 0, caduta: 0, sciolta: 0 }; this.era = { lato: 0, aria: false, sci: true, giu: false, v: 0 } }
  get totale() { let s = 0; for (const P of this.piedi) for (const v of P.q) s += v; return s }

  /** Ne arriva verso `mira`, a `ritmo` al secondo; umida 0..1. */
  sale(P, z, mira, ritmo, dt, umida) {
    const q = P.q[z]; if (mira <= q) return 0
    const m = Math.min((mira - q) * (1 - Math.exp(-dt * ritmo)), SVELTA * dt); P.q[z] = q + m; this.conto.presa += m; P.umido += (umida - P.umido) * Math.min(1, m * 1.5); if (m > 0) P.crosta *= 1 - Math.min(1, m * 1.2); return m
  }
  /** Cade: come farina ('vento') o a pezzi. */
  perde(i, z, m, come) { const P = this.piedi[i]; m = Math.min(m, P.q[z]); if (m <= 0) return 0; P.q[z] -= m; this.conto.caduta += m; const u = this.cadute.at(-1); if (u && u.piede === i && u.zona === z && u.come === come) u.quanto += m; else if (this.cadute.length < 64) this.cadute.push({ piede: i, zona: z, quanto: m, come, umida: P.umido, crosta: P.crosta }); return m }
  /** Un colpo stacca un pezzo: si libera in un attimo, non sparisce. forza 0..1. La crosta tiene di più, la neve bagnata pure. */
  colpo(i, forza, pesi = COLPO) { const P = this.piedi[i], tiene = (1 - 0.75 * P.crosta) * (1 - 0.35 * P.umido); for (let z = 0; z < N; z++) { const m = P.q[z] * limita(forza * pesi[z] * tiene * (pesi === COLPO ? pressata(z, P.q[z]) : 1), 0, 0.92); if (m > 0.015) P.molla[z] = Math.max(P.molla[z], m) } }
  /** Lo scarpone entra o esce: la neve sotto si schiaccia, e quella attorno al puntale e alla talloniera cade. */
  scatto(i, dentro) { this.colpo(i, 1, dentro ? [0.1, 0.15, 0.5, 0.62, 0.12, 0.95, 0.2, 0] : [0.08, 0.1, 0.35, 0.42, 0.1, 0, 0.15, 0]) }
  /** Uno sci contro l'altro, o la suola grattata sull'attacco. */
  batte(i, forza = 0.8, suola = false) { this.colpo(i, forza, suola ? [0, 0, 0.1, 0.05, 0, 1, 0.4, 0] : undefined) }
  /** La mano che spazza la pedana della tavola: la neve va via mentre passa, non dopo. */
  spazza(i, dt) { const P = this.piedi[i], k = 1 - Math.exp(-dt * 9 * (1 - 0.6 * P.crosta)); for (const z of [PUNTALE, TALLONIERA]) this.perde(i, z, P.q[z] * k, 'pezzo') }
  /** Un passo nella neve: si pigia sotto la suola e dentro il tacco. soffice 0..1. */
  passoNeve(i, soffice, umida = 0) { this.passi ??= [0, 0]; this.passi[i] = Math.max(this.passi[i], (0.06 + 0.16 * umida) * limita(soffice, 0, 1)); this.umidaPassi = umida }

  /**
   * o: { v (m/s), spigolo (gradi, + = destra), fresca 0..1, affondo (m), sbando 0..1 (lato: segno), aria, impatto (m/s, solo quando atterra), caduto,
   *      duro 0..1 (ghiaccio e battuta gelata), gradi (°C), sole 0..1, nevica 0..1, dentro 0..1 (rifugio), acqua 0..1, sci: ai piedi, tavola }
   */
  passo(dt, o) {
    if (!(dt > 0)) return this; dt = Math.min(dt, 0.2)
    const E = this.era, v = o.v ?? 0, fr = limita(o.fresca ?? 0, 0, 1), sotto = o.affondo ?? 0, duro = limita(o.duro ?? 0, 0, 1), gradi = o.gradi ?? -5, sole = o.sole ?? 0, dentro = o.dentro ?? 0, sci = o.sci !== false, aria = !!o.aria
    const umida = limita(liscio(-3, 2, gradi) * 0.8 + 0.35 * sole * liscio(-6, 0, gradi), 0, 1), e = limita(Math.abs(o.spigolo ?? 0) / 55, 0, 1), lato = Math.abs(o.spigolo ?? 0) > 4 ? Math.sign(o.spigolo) : 0
    const cambio = sci && lato && E.lato && lato !== E.lato && !aria && v > 3; if (lato) E.lato = lato
    const tonfo = E.aria && !aria ? limita((o.impatto ?? 2) / 7, 0.15, 1) : 0; E.aria = aria
    const curva = sci && !aria && !o.caduto ? liscio(0.14, 0.85, e) * liscio(3, 12, v) * (0.3 + 0.7 * (1 - duro)) : 0, sb = sci && !aria && !o.caduto ? liscio(0.2, 0.9, Math.abs(o.sbando ?? 0)) * liscio(1.5, 9, v) * (0.35 + 0.65 * (1 - duro)) : 0
    const affonda = aria || o.caduto ? 0 : fr * (0.30 + 0.70 * liscio(0.02, 0.22, sotto + 0.05 * fr)) * (sci ? liscio(0.4, 5, v) : 0)
    const terra = o.caduto ? 0.35 + 0.65 * Math.max(fr, 1 - duro) : 0, posa = v < 1.2 && !dentro ? limita(o.nevica ?? 0, 0, 1) : 0
    const soffia = (v / 20) ** 2, trema = duro * liscio(4, 18, v) * (aria || !sci ? 0 : 1), caldo = Math.max(0, gradi) * 0.006 + 0.045 * sole * liscio(-8, 2, gradi) + 0.06 * dentro, acqua = o.acqua ?? 0
    if (E.sci !== sci) { E.sci = sci; this.scatto(0, sci); this.scatto(1, sci) }
    for (let i = 0; i < 2; i++) {
      const P = this.piedi[i], fuori = lato ? (lato > 0 ? i === 0 : i === 1) : false, mio = o.tavola ? 1 : fuori ? 1 : 0.5 // girando a destra lo sci esterno è il sinistro
      if (cambio) this.colpo(i, 0.30 + 0.45 * e * liscio(4, 16, v)); if (tonfo) this.colpo(i, tonfo)
      for (let z = 0; z < N; z++) {
        if (!sci && FERRI.includes(z)) continue // lo sci è rimasto là: la sua neve non si muove
        const s = curva * SPRUZZO[z] * mio, a = affonda * FRESCA[z], d = sb * DERAPA[z] * (0.6 + 0.4 * mio), c = terra * CADUTA[z]
        if (s > 0) this.sale(P, z, s, 0.25 + 0.5 * curva, dt, umida); if (a > 0) this.sale(P, z, a, 0.5 + 0.10 * v, dt, umida); if (d > 0) this.sale(P, z, d, 0.7, dt, umida); if (c > 0) this.sale(P, z, c, 2.4, dt, umida)
        if (posa && z !== SOTTO) this.sale(P, z, 1, 0.022 * posa, dt, umida * 0.6)
        // ── se ne va
        const q = P.q[z]; if (q <= 0) continue
        const tiene = (1 - 0.93 * P.crosta) * (1 - 0.7 * P.umido), arriva = s + a + d + c > q ? 0 : 1 // finché ne arriva altrettanta non cala
        const riparo = z === DAVANTI ? 1 - 0.75 * liscio(0.05, 0.4, P.q[SPATOLA]) : z === DIETRO ? 1 - 0.5 * liscio(0.05, 0.4, P.q[DAVANTI]) : 1 // si pulisce dalla spatola all'indietro
        const w = o.caduto ? 0 : arriva * tiene * VENTO[z] * riparo * (0.012 * liscio(1, 6, v) + 0.30 * soffia) * (0.12 * VENTO[z] ** 2 + q) * pressata(z, q); if (w > 0) this.perde(i, z, w * dt, 'vento')
        const t = arriva * tiene * TREMA[z] * trema * 0.10 * q * pressata(z, q); if (t > 0) this.perde(i, z, t * dt, 'trema')
        const lava = acqua ? 0.5 * acqua * liscio(0.16, 0.6, P.q[z]) : 0 // l'acqua porta via la farina e inzuppa il resto: è quello che poi gela
        if (caldo + lava > 0 && P.q[z] > 0) { const m = Math.min(P.q[z], dt * (caldo + lava) * (0.5 + 0.8 * P.q[z]) * (1 - 0.6 * P.crosta)); P.q[z] -= m; this.conto.sciolta += m; P.bagnato = Math.min(1, P.bagnato + m * 1.6) }
        if (P.molla[z] > 0) { const m = Math.min(P.molla[z], dt * SVELTA); P.molla[z] = Math.max(0, P.molla[z] - m); if (P.molla[z] < 1e-4) P.molla[z] = 0; this.perde(i, z, m, 'pezzo') }
      }
      const pa = this.passi?.[i] ?? 0; if (pa > 0) { const m = Math.min(pa, dt * SVELTA); this.passi[i] -= m; this.sale(P, SOTTO, 1, m / dt * 1.4, dt, this.umidaPassi ?? umida); this.sale(P, ROTELLA, 0.5, m / dt * 0.4, dt, umida) }
      if (lato && (curva > 0.05 || sb > 0.05)) P.lato += (lato * Math.max(curva, sb) - P.lato) * (1 - Math.exp(-dt * 0.8)); else P.lato *= Math.exp(-dt * 0.03)
      if (o.acqua) { P.bagnato = Math.min(1, P.bagnato + dt * 2 * o.acqua); P.umido = Math.min(1, P.umido + dt * 1.5 * o.acqua) }
      // ── gela o asciuga: bagnato sotto zero fa crosta; al caldo la crosta torna neve bagnata, poi acqua
      const gela = liscio(-0.5, -8, gradi) * (1 - dentro) * (1 - 0.7 * sole)
      if (gela > 0 && !o.acqua) { const m = dt / 26 * gela * Math.max(P.bagnato, P.umido * liscio(0.02, 0.2, P.tanta)); P.crosta = Math.min(1, P.crosta + m); P.umido = Math.max(0, P.umido - m * 0.8); P.bagnato = Math.max(0, P.bagnato - m * 1.4) }
      if (caldo > 0) { P.umido = Math.min(1, P.umido + dt * caldo * 1.5); P.crosta = Math.max(0, P.crosta - dt * caldo * 1.6) }
      P.bagnato = Math.max(0, P.bagnato - dt * (0.012 + 0.0015 * v + 0.01 * dentro) * (1 - 0.8 * gela)); if (P.tanta < 0.004 && !P.bagnato) P.umido = Math.max(0, P.umido - dt * 0.05)
    }
    return this
  }
  /** I pezzi caduti dall'ultima volta. */
  prendi() { const c = this.cadute; this.cadute = []; return c }
  /** Tutto pulito, o un valore fisso (ritratti, armadio, prove). */
  metti(q = 0, o = {}) { for (const P of this.piedi) { P.q.fill(0); if (typeof q === 'number') P.q.fill(q); else for (const k in q) P.q[ZONE.indexOf(k)] = q[k]; P.molla.fill(0); P.lato = o.lato ?? 0; P.crosta = o.crosta ?? 0; P.umido = o.umido ?? 0; P.bagnato = o.bagnato ?? 0 } this.cadute.length = 0; this.conto = { presa: this.totale, caduta: 0, sciolta: 0 }; return this }
}
/** Quattro vec4 per la scheda: per ogni piede [spatola, davanti, puntale, talloniera] [dietro, sotto, fibbie, rotella], e due di stato [lato, crosta, umido, bagnato]. */
export function perScheda(nv, U) { nv.piedi.forEach((P, i) => { const q = P.q; U.uZone.value[i * 2].set(q[0], q[1], q[2], q[3]); U.uZone.value[i * 2 + 1].set(q[4], q[5], q[6], q[7]); U.uStatoN.value[i].set(P.lato, P.crosta, P.umido, P.bagnato) }) }
