// Entri in casa loro. Chi ci abita se ne accorge, viene alla porta e guarda chi c'è: se siete amici ti fa accomodare, se no ti indica l'uscita, aspetta, si spazientisce. Quando esci si scosta, e ti guarda andare via.
// Non entra a prenderti, non ti chiude dentro e non è una lite. Se esci prima che arrivi si ferma dov'è. Chi dorme, dorme: viene un altro che abita lì, o nessuno.
// Qui c'è chi decide, senza grafica (prove/krampus-casa.mjs). I gesti sono quelli di krampus-vicino.js; il passo di lato è quello di krampus-sbarra.js.
import { versoLocale } from './krampus-posti.js'
const { hypot, min, max, atan2, exp } = Math

/** dopo: secondi prima che se ne accorga; lontano: metri; fuori: quanto sta oltre la soglia; lato: un po' di fianco, e quanto quando si scosta; esce: a quanti metri da lui si scosta; stufo: secondi dopo cui lascia perdere. */
export const CASA = { dopo: [1.5, 4], lontano: 45, fuori: .9, lato: [.35, 1.45], esce: 2.3, stufo: 55, bimbi: 14 }
/** Quanto ci tiene alla sua roba, da 0 a 1. */
export const GELOSO = { murl: 1, vroni: .7, zottel: .6, zack: .6, perchta: .9, ploff: .5, lumpi: .2, gidi: .8, urschl: .95, hias: .6, hois: .6, burga: .7, vigil: .5, nandl: .3 }

export class Casa {
  constructor(K) { this.K = K; let n = 3301; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.in = null; this.da = 0; this.poi = 0; this.aspetta = 2 }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** In quale casa sei? margine: quanto oltre il muro vale ancora. */
  dove(x, z, margine = -.15) { const P = this.K.banda.P; for (const m of P.muri) if (m.id && P.porte[m.id] && hypot(m.x - x, m.z - z) < 7) { const [a, b] = versoLocale(m, x, z); if (Math.abs(a) < m.w / 2 + margine && Math.abs(b) < m.d / 2 + margine) return m.id } return null }
  /** Chi gioca lo sta inquadrando? Chi rovista in casa gli dà le spalle. */
  visto(k) { const o = this.K.occhio; if (!o || !Number.isFinite(o.dx)) return true; const x = k.x - o.x, z = k.z - o.z, l = hypot(x, z) || 1, m = hypot(o.dx, o.dz) || 1; return (x * o.dx + z * o.dz) / l / m > .78 }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const no = occupato || tu.giu || !tu.piedi || K.lite.freddo > 0, qui = tu.piedi ? this.dove(tu.x, tu.z) : null
    if (qui !== this.in) { this.in = qui; this.da = 0; this.aspetta = this.tra(...CASA.dopo) } else this.da += dt
    if (this.S) { if (no) return this.lascia(); return this.scena(dt, qui) }
    if ((this.poi -= dt) > 0 || no || !qui || this.da < this.aspetta) return; this.parte(qui)
  }
  parte(casa) {
    const K = this.K, B = K.banda, L = K.L.filter((k) => B.P.letti[k.i]?.capanna === casa && this.A.libero(k) && !k.fermo && !this.A.scavalca(k) && hypot(k.x - K.tu.x, k.z - K.tu.z) < CASA.lontano).map((k) => ({ k, v: hypot(k.x - K.tu.x, k.z - K.tu.z) * (1.3 - .6 * GELOSO[k.id]) + 4 * this.caso() })).sort((a, b) => a.v - b.v), k = L[0]?.k; if (!k) { this.poi = 3; return }
    const q = B.P.porte[casa], l = hypot(q.fuori.x - q.dentro.x, q.fuori.z - q.dentro.z) || 1, x = (q.fuori.x - q.dentro.x) / l, z = (q.fuori.z - q.dentro.z) / l, lato = [1, -1].find((s) => { const p = { x: q.fuori.x + x * CASA.fuori + z * s * CASA.lato[1], z: q.fuori.z + z * CASA.fuori - x * s * CASA.lato[1] }; return B.libero(p.x, p.z, .3) }) ?? 1
    k.fermo = 'aiuto'; k.via_ = null; this.S = { k, casa, lato, o: { x: q.fuori.x + x * CASA.fuori, z: q.fuori.z + z * CASA.fuori }, vx: x, vz: z, nx: z * lato, nz: -x * lato, fase: 'va', t: 0, tot: 0, fa: this.tra(.3, .8), volte: 0, stufo: CASA.stufo * this.tra(.7, 1.3) }; K.manda('casa', k, { casa })
  }
  posto(w) { const S = this.S; return { x: S.o.x + S.nx * w, z: S.o.z + S.nz * w } }
  scena(dt, qui) {
    const S = this.S, K = this.K, B = K.banda, tu = K.tu, k = S.k; if (k.fermo !== 'aiuto' || k.fase || k.lite) return this.lascia(); S.t += dt; S.tot += dt
    const l = hypot(tu.x - k.x, tu.z - k.z), guarda = (v = 2) => B.volta(k, atan2(tu.x - k.x, -(tu.z - k.z)), dt, v), amico = K.b(k) >= 2, dolce = amico || K.M.bimbi(k.x, k.z, CASA.bimbi), dentro = qui === S.casa; k.cura += ((S.fase === 'va' ? .5 : 1) - k.cura) * (1 - exp(-dt * 6))
    if (S.fase === 'va') {
      if (!dentro && (S.via = (S.via ?? 0) + dt) > .8) { S.fase = 'fuori'; S.t = 0; S.resta = l < 14 ? this.tra(2, 3.2) : 0; if (l < 14) this.A.fa(k, dolce ? 'mento' : this.caso() < .6 ? 'braccia' : 'mento', {}, true); return } // sei già uscito
      if (dentro) S.via = 0; const p = this.posto(CASA.lato[0]); if (S.tot > 40) return this.lascia(); if (hypot(p.x - k.x, p.z - k.z) < .35) { S.fase = 'guarda'; S.t = 0; return } B.verso(k, p, dt, (amico ? 1 : 1.15 + .4 * GELOSO[k.id]) / max(.5, k.fatica ?? 1)); return
    }
    if (S.fase === 'guarda') {
      K.sbarra.lato(k, this.posto(CASA.lato[0]), dt, .6); guarda(); const visto = this.visto(k); if (visto && !S.visto && S.t > .2) { S.visto = true; if (S.chiama) { S.fa = min(S.fa, this.tra(.25, .6)); K.manda('basta', k, { che: 'scampana' }) } /* ti sei voltato */ } if ((S.fa -= dt) < 0) {
        const n = S.volte, c = this.caso(); let che = !visto && !S.visto && (S.chiama ?? 0) < 3 ? 'scampana' : dolce ? (n ? (c < .5 ? 'mento' : 'annusa') : 'prego') : !n ? (c < .55 ? 'via' : 'mento') : c < .5 || n === 1 ? 'via' : c < .8 ? 'braccia' : 'corna'; if (S.pari && che === S.era && che !== 'scampana') { const L = (dolce ? ['mento', 'annusa', 'prego'] : ['via', 'mento', 'braccia', 'corna']).filter((g) => g !== che); che = L[this.caso() * L.length | 0] } /* mai tre volte lo stesso */ if (!dolce && S.era === 'braccia') K.manda('basta', k, { che: 'braccia' }); if (!this.A.fa(k, che, che === 'braccia' ? { tieni: true } : {}, true)) { S.fa = .4; return } /* non può adesso: fra un attimo */ S.pari = che === S.era; S.era = che; if (che === 'scampana') S.chiama = (S.chiama ?? 0) + 1; else S.volte++; S.fa = this.tra(3.4, 7) * (dolce ? 1.8 : 1.15 - .3 * GELOSO[k.id]) }
      if (!dentro || l < CASA.esce) { S.fase = 'scosta'; S.t = 0; K.manda('basta', k, { che: 'braccia' }); return } if (S.t > S.stufo) { this.A.fa(k, 'mento', {}, true); return this.lascia() } return
    }
    if (S.fase === 'scosta') { // ti fa uscire, e sta lì finché non sei fuori davvero
      K.sbarra.lato(k, this.posto(CASA.lato[1]), dt, 1.1); guarda(2.4); if (dentro && l > CASA.esce + .9) { S.fase = 'guarda'; S.t = 0; S.fa = this.tra(.4, 1.2); return }
      const dx = tu.x - S.o.x, dz = tu.z - S.o.z; if (S.t > 30) return this.lascia(); if (!dentro && (dx * S.vx + dz * S.vz > .9 || Math.abs(dx * S.nx + dz * S.nz) > 2.5) /* l'hai passato davvero: non hai solo messo il naso fuori, e dalla palafitta si scende una scala lunga */) { S.fase = 'fuori'; S.t = 0; S.resta = this.tra(2.2, 3.6); this.A.fa(k, dolce ? (S.era === 'prego' ? 'mento' : 'prego') : S.era !== 'via' && this.caso() < .6 ? 'via' : S.era === 'mento' ? 'corna' : 'mento', {}, true); K.manda('uscito', k, {}) } return
    }
    B.frena(k, dt); guarda(1.6); if (S.t > S.resta || dentro && S.t > .5) this.lascia(dentro ? 1 : null) // ci sei rientrato: si ricomincia subito
  }
  lascia(poi = null) { const S = this.S; this.S = null; this.poi = poi ?? this.tra(8, 25); if (!S) return; const k = S.k; if (S.era === 'braccia') this.K.manda('basta', k, { che: 'braccia' }); k.passetto = null; if (k.fermo !== 'aiuto') return; k.v = min(k.v, .5); k.via_ = null; k.nota.att = .3; k.nota.poi = max(k.nota.poi, 3); this.A.torna(k) }
}
