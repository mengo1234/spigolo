// Lasci gli sci (o la tavola) nella neve vicino ai Krampus e ti allontani: uno va a vedere. Ci gira attorno, si china, li guarda da una punta all'altra, magari dà un colpetto. Se torni, lo becchi.
// Niente è a tempo fisso: ci va quando non gli stai sopra, guarda finché non ha visto, smette quando ti avvicini, o se gli sci non ci sono più. Non li porta via.
// Qui c'è chi decide, senza grafica (prove/krampus-curiosa.mjs). I gesti `sbircia` e `tocca` sono in krampus-vicino.js.
const { hypot, min, max, atan2, sin, cos, abs, exp } = Math, gira = (a) => atan2(sin(a), cos(a))

/** da: quanto lontano sta al massimo chi ci va; tuo: metri fra te e gli sci perché si fidi; accanto: dove si mette; becca: a quanti metri, se gli vai incontro, se ne accorge; volte: per ogni volta che li lasci. */
export const CURIOSA = { da: 15, tuo: 4.5, accanto: .50, becca: 6, volte: 2, passo: 1.25 }
/** Quanto è da lui, da 0 a 1. */
export const NASO = { murl: .1, vroni: .9, zottel: .5, zack: .7, perchta: .25, ploff: .75, lumpi: .85, gidi: .2, urschl: .2, hias: .85, hois: .85, burga: .6, vigil: .45, nandl: .95 }

/** I punti per arrivare dal lato s degli sci q (+1: alla loro destra) venendo da k: si passa oltre le punte, o dietro le code, mai sopra. */
export function attorno(q, s, k) {
  const su = (a, l) => ({ x: q.x + cos(q.r) * a + sin(q.r) * l, z: q.z + sin(q.r) * a - cos(q.r) * l }), lato = (k.x - q.x) * cos(q.r) + (k.z - q.z) * sin(q.r), lungo = (k.x - q.x) * sin(q.r) - (k.z - q.z) * cos(q.r), e = lungo < 0 ? -2.3 : 2.3
  return lato * s > .45 ? [] : [...(abs(lungo) < 2 ? [su(lato < 0 ? -.85 : .85, e)] : []), su(.6 * s, e)]
}

export class Curiosa {
  constructor(K) { this.K = K; let n = 577; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.q = null; this.fatte = 0; this.poi = 0; this.gia = null }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** tu.sci: { x, z, r, tavola } quelli tuoi lasciati a terra, o null. */
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu, q = tu?.sci; if (!tu || !(dt > 0)) return
    if (!q) { this.q = null; this.fatte = 0; if (this.S) this.stupito(); return this.S && this.scena(dt) }
    if (!this.q || hypot(this.q.x - q.x, this.q.z - q.z) > 3) { this.q = { x: q.x, z: q.z }; this.fatte = 0; this.poi = this.tra(5, 16) }
    if (this.S) { if (occupato || tu.giu) return this.lascia(); return this.scena(dt) }
    if (occupato || tu.giu || K.lite.freddo > 0 || tu.arma?.mira || this.fatte >= CURIOSA.volte) return
    if (hypot(tu.x - q.x, tu.z - q.z) < CURIOSA.tuo) { this.poi = max(this.poi, 2); return } if ((this.poi -= dt) > 0) return; this.poi = this.tra(2, 5); this.parte(q)
  }
  seduto(k) { return (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !k.sta?.piedi }
  parte(q) {
    const K = this.K, L = K.L.filter((k) => k !== this.gia && this.A.libero(k) && !k.fermo && k.stato !== 'mangia' && !this.A.scavalca(k) && hypot(k.x - q.x, k.z - q.z) < CURIOSA.da && K.M.libera(k.x, k.z, q.x, q.z)).map((k) => ({ k, v: (NASO[k.id] ?? .5) + .5 * this.caso() - hypot(k.x - q.x, k.z - q.z) / 30 - (this.seduto(k) ? .15 : 0) })).sort((a, b) => b.v - a.v)
    const w = L[0]; if (!w || this.caso() > .35 + .6 * (NASO[w.k.id] ?? .5)) return; const k = w.k
    // da che parte: di norma alla destra degli sci, perché a sinistra, dietro, c'è la bandierina
    const P = [1, -1].map((s) => ({ s, x: q.x + cos(q.r) * CURIOSA.accanto * s + sin(q.r) * .15, z: q.z + sin(q.r) * CURIOSA.accanto * s - cos(q.r) * .15 })).filter((p) => this.A.B.libero(p.x, p.z)); if (!P.length) return
    const p = P[0]
    const giro = attorno(q, p.s, k)
    k.fermo = 'aiuto'; k.via_ = null; this.fatte++; this.gia = k; this.S = { k, q: { ...q }, p, giro, fase: 'va', t: 0, tot: 0, tocchi: this.caso() < .35 + .5 * (NASO[k.id] ?? .5) ? 1 + (this.caso() < .35 ? 1 : 0) : 0 }; K.manda('curiosa', k, { x: q.x, z: q.z })
  }
  /** Gli sci non ci sono più, o te li sei ripresi mentre guardava. */
  stupito() { const S = this.S; if (S.fase === 'va') { this.lascia(); return } if (S.fase !== 'visto' && S.fase !== 'via') { S.fase = 'visto'; S.t = 0; S.resta = this.tra(.7, 1.5); this.A.fa(S.k, 'mento', {}, true) } }
  scena(dt) {
    const S = this.S, K = this.K, k = S.k, B = K.banda, tu = K.tu, q = S.q; if (k.fermo !== 'aiuto' || k.fase || k.lite) { this.S = null; return } S.t += dt; S.tot += dt
    const l = hypot(tu.x - k.x, tu.z - k.z), u = this.A.v, viene = -(u.x * (tu.x - k.x) + u.z * (tu.z - k.z)) / (l || 1), dove = atan2(tu.x - k.x, -(tu.z - k.z)), sci = atan2(q.x - k.x, -(q.z - k.z))
    if (S.fase !== 'visto' && S.fase !== 'via' && tu.sci && hypot(tu.sci.x - q.x, tu.sci.z - q.z) > 1.2) return this.stupito()
    // ti senti osservato? Ogni tanto alza la testa e controlla dove sei
    S.occhi = (S.occhi ?? this.tra(1.5, 3)) - dt; if (S.occhi < -.9) S.occhi = this.tra(2, 4.5); const guarda = S.fase === 'visto' || S.fase === 'va' && S.occhi < 0 ? 1 : 0; k.cura += (guarda - k.cura) * (1 - exp(-dt * 6))
    if (S.fase !== 'visto' && S.fase !== 'via' && S.tot > .6 && (l < CURIOSA.becca && viene > .6 || l < 2)) { S.visto = (S.visto ?? 0) + dt; if (S.visto > (S.capisce ??= this.tra(.25, .8))) return this.beccato(l) } else S.visto = 0
    if (S.fase === 'va') { const m = S.giro[0] ?? S.p, d = hypot(m.x - k.x, m.z - k.z); if (S.tot > 26) return this.lascia(); if (S.giro.length && d < .3) { S.giro.shift(); k.via_ = null; return } if (d > .14) { B.verso(k, m, dt, S.giro.length || d > 1.5 ? CURIOSA.passo : .8); return } S.fase = 'volta'; S.t = 0; k.via_ = null }
    if (S.fase === 'visto') { B.frena(k, dt); B.volta(k, dove, dt, 2.6); if (S.t > S.resta || l < 1.1 && S.t > .5) this.via(); return }
    if (S.fase === 'via') { B.frena(k, dt); if (B.volta(k, S.verso, dt, 2.6) < .35 || S.t > 2.5) this.lascia(); return }
    B.frena(k, dt); const storto = B.volta(k, sci, dt, 2); if (S.fase === 'volta' && storto < .15 && k.v < .08) { S.fase = 'guarda'; S.t = 0; S.resta = this.tra(2.6, 5); this.A.fa(k, 'sbircia', { q: { x: q.x, z: q.z, r: q.r }, resta: S.resta }, true) }
    if (S.fase === 'guarda' && S.t > S.resta + .5) { if (S.tocchi > 0) { S.tocchi--; S.fase = 'tocca'; S.t = 0; this.A.fa(k, 'tocca', {}, true) } else this.basta(k) }
    if (S.fase === 'tocca' && S.t > 2.5) { if (S.tocchi > 0) { S.fase = 'guarda'; S.t = 0; S.resta = this.tra(.4, 1.3) } else this.basta(k) }
  }
  /** Ha visto quello che voleva: un cenno fra sé, o niente, e torna alle sue cose. */
  basta(k) { if (this.caso() < .4) this.A.fa(k, 'mento', {}, true); this.via() }
  /** Prima si volta, poi cammina: partendo girato verso gli sci li pesterebbe. */
  via() { const S = this.S, k = S.k, m = k.sta ?? k, g = attorno(S.q, S.p.s, m).at(-1) ?? m; S.fase = 'via'; S.t = 0; S.verso = atan2(g.x - k.x, -(g.z - k.z)) }
  /** Ti ha visto arrivare. Chi è duro resta lì un momento come se fossero suoi; gli altri fanno finta di niente, prego, prego. */
  beccato(l) {
    const S = this.S, k = S.k, duro = k.nota.indole.duro, bimbi = this.K.M.bimbi(k.x, k.z, 14), amico = this.K.b(k) >= 2, solo = S.fase === 'va' && hypot(k.x - S.q.x, k.z - S.q.z) > 2.5; if (solo) return this.lascia() // non c'era ancora arrivato: cambia strada e basta
    S.fase = 'visto'; S.t = 0; const che = duro >= .65 && !bimbi && !amico ? 'braccia' : l < 2.6 && this.caso() < .6 ? 'sussulto' : 'prego'; S.resta = che === 'braccia' ? this.tra(2.2, 4) : this.tra(1.4, 2.4); this.A.fa(k, che, che === 'sussulto' ? { amp: .6 } : {}, true); this.K.manda('beccato', k, { come: che })
  }
  lascia() { const S = this.S, k = S?.k; this.S = null; this.poi = this.tra(45, 110); if (!k || k.fermo !== 'aiuto') return; k.v = min(k.v, .5); k.via_ = null; k.nota.att = .3; k.nota.poi = max(k.nota.poi, 2); this.A.torna(k); if (k.meta && S.fase !== 'va') { const G = attorno(S.q, S.p.s, k.meta).reverse(); if (G.length) { k.strada = [...G.slice(1), k.meta, ...(k.strada ?? [])]; k.meta = G[0] } } }
}
