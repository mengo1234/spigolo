// Hai un'arma vera addosso nel villaggio dei Krampus. Prima che tu spari: uno ti dice col palmo di metterla giù; se la punti a qualcuno, lui alza le mani o resta lì a fissarti, e chi gli sta dietro si toglie dalla linea.
// Niente è a tempo fisso: conta se l'arma la vedono, su chi va la canna, per quanto. Abbassi, e le mani scendono; la metti via, e basta così. Lo sparo è di krampus-lite.js.
// Qui c'è chi decide, senza grafica (prove/krampus-armato.mjs). I gesti `mani` e `giu` sono in krampus-vicino.js. Coi bambini vicini solo questi due, mai un gesto cattivo.
const { hypot, min, max, atan2, sin, cos, abs } = Math, gira = (a) => atan2(sin(a), cos(a)), lim = (v, a, b) => min(b, max(a, v))

/** lontano: fin dove si sentono mirati; largo: quanto può passargli di fianco la canna; vede: metri a cui notano l'arma, in spalla o in mano; via: quanto si scosta chi è sulla linea; bimbi: metri dai protetti. */
export const ARMATO = { lontano: 22, largo: .55, vede: 10, linea: .8, via: 1.15, quanti: 2, bimbi: 14 }
/** Quanto gli pesa una canna addosso, da 0 a 1: chi sta sotto .35 non alza le mani. */
export const PAURA = { murl: .05, vroni: .6, zottel: .2, zack: .75, perchta: .15, ploff: .7, lumpi: 1, gidi: .4, urschl: .1, hias: .7, hois: .75, burga: .5, vigil: .55, nandl: .95 }

export class Armato {
  constructor(K) { this.K = K; let n = 911; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.t = 0; this.S = null; this.L = []; this.fuori = 0; this.chiesto = 0; this.chi = null }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  lontano(k) { const tu = this.K.tu; return hypot(tu.x - k.x, tu.z - k.z) }
  dove(k) { const tu = this.K.tu; return atan2(tu.x - k.x, -(tu.z - k.z)) }
  lato(k) { return abs(gira(this.dove(k) - k.rotta)) }
  seduto(k) { return (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !k.sta?.piedi }
  /** Chi è sotto la canna: l'id, o null. Lo leggono i gesti che durano finché miri. */
  get sotto() { return this.S?.k.id ?? null }
  /** Quanto è avanti lungo la canna e di quanto gli passa di fianco. */
  canna(k) { const tu = this.K.tu, a = tu.arma, f = hypot(a.dx, a.dz) || 1, x = k.x - tu.x, z = k.z - tu.z; return { l: (x * a.dx + z * a.dz) / f, s: (x * -a.dz + z * a.dx) / f } }
  /** La canna alta sopra la testa o giù nella neve non è addosso a nessuno. */
  altezza(k, l) { const { K } = this, a = K.tu.arma, q = K.M.quota; return 1.42 + (q ? q(K.tu.x, K.tu.z) - q(k.x, k.z) : 0) + (a.dy ?? 0) / (hypot(a.dx, a.dz) || 1) * l }
  mirato() {
    let m = null, l = ARMATO.lontano; for (const k of this.K.L) { if (!this.A.libero(k)) continue; const c = this.canna(k); if (c.l < .4 || c.l > l || abs(c.s) > ARMATO.largo) continue; const h = this.altezza(k, c.l); if (h < .1 || h > 2.25 || !this.K.M.libera(k.x, k.z, this.K.tu.x, this.K.tu.z)) continue; l = c.l; m = k } return m
  }
  /** Lo tiene attento: occhi su di te, e per un po' nessun altro gesto. */
  attento(k) { const q = k.nota; q.att = 1; q.su = true; q.guarda = max(q.guarda, .6); q.poi = max(q.poi, 1.6); if (!this.seduto(k) && !k.meta && !this.A.scavalca(k) && this.lato(k) > .35) k.verso_ = this.dove(k) }
  /** Fermo dov'è, girato verso di te; oppure di lato, via dalla linea. Finché dura, non torna al suo posto. */
  tiene(k, p = null) { if (k.fermo || this.seduto(k) || this.A.scavalca(k)) return false; k.fermo = 'passa'; k.largo_ = { ...(p ?? { x: k.x, z: k.z, fatto: true }), tiene: true }; k.largoT = 1; return true }
  molla(w, dopo = .6) { const p = w.k.largo_; if (p?.tiene) { p.tiene = false; w.k.largoT = dopo } }
  smette() { if (this.S) this.molla(this.S, 0); for (const w of this.L) this.molla(w, 0); this.S = null; this.L = []; this.chi = null }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.t += dt; if (occupato || tu.giu) { this.smette(); return }
    const a = tu.arma; if (!a) { this.posata(); this.fuori = 0; this.fine(); return } this.fuori += dt
    const k = a.mira ? this.mirato() : null; if (k !== (this.S?.k ?? null)) { this.fine(); if (k) this.S = this.riprende(k) ?? { k, t: 0, n: 0, da: this.t, presto: this.tra(.18, .4) + .3 * k.nota.indole.lento, calmo: this.tra(1.8, 3.4) } }
    if (this.S) this.sottoMira(dt); else if (!a.mira) this.inMano(dt); this.scostati()
  }
  /** La canna gli era già addosso un momento fa: riprende da dove era. Le mani però, se sono già scese, le rialza. */
  riprende(k) { const e = k.nota.mirato, da = this.t - (e?.fino ?? -9); if (!e || da > 2.5) return null; const p = PAURA[k.id] ?? .5; if (da > .5) { if (p >= .35) e.n = 0; else if (e.n) this.urta(k, .3 * (1 - p)) } e.fermo = false; return e }
  urta(k, n) { this.K.lite.offende(k, n); if (k.rabbia > 2) k.rabbia = 2 }
  /** Hai abbassato, o la canna è andata altrove. Chi ti fissava senza muoversi te lo dice adesso. */
  fine() {
    const S = this.S; if (S) { this.molla(S, this.tra(.5, 1.4)); this.S = null; const k = S.k; S.fino = this.t; k.nota.mirato = S; if (S.visto && this.A.libero(k) && this.lontano(k) < ARMATO.vede && this.K.tu.arma && !this.chiesto) this.chi = { k, poi: this.tra(.7, 1.5), t: 0 } }
    for (const w of this.L) this.molla(w, this.tra(.4, 1.6)); this.L = []
  }
  sottoMira(dt) {
    const K = this.K, S = this.S, k = S.k, q = k.nota, p = PAURA[k.id] ?? .5, bimbi = K.M.bimbi(k.x, k.z, ARMATO.bimbi)
    if (!S.visto) { if (!q.vede || this.lato(k) > 1.5) return; S.visto = true } /* chi ha la schiena voltata non lo sa */ S.t += dt; this.attento(k); if (k.meta && !S.fermo) S.fermo = this.tiene(k); if (k.largo_?.tiene) k.largoT = 1
    if (S.t < S.presto || (S.riprova ?? 0) > this.t) return
    if (!S.n) { // il primo gesto: le mani, o niente mani
      const ok = p >= .35 ? this.A.fa(k, 'mani', { id: k.id, forza: lim(p + .25 * (this.caso() - .5) + (this.lontano(k) < 2.5 ? .15 : 0), .3, 1) }, true) : bimbi || this.seduto(k) ? this.A.fa(k, 'giu', { forza: .5 }, true) : this.A.fa(k, 'braccia', {}, true)
      if (!ok) { S.riprova = this.t + .3; return } S.n = 1; K.manda('minaccia', k, { mani: p >= .35 }); this.urta(k, .45 * (1 - p)); return }
    if (S.n === 1 && p < .35 && S.t > S.calmo) { if (this.A.fa(k, 'giu', { forza: 1 }, true)) { S.n = 2; this.chiesto = this.t } else S.riprova = this.t + .5 }
  }
  /** Chi è in piedi dietro, o appena di fianco, fa un passo fuori dalla linea. Uno dopo l'altro, e solo chi se n'è accorto. */
  scostati() {
    const K = this.K, S = this.S; for (const w of this.L) if (w.k.largo_?.tiene) { w.k.largoT = 1; this.attento(w.k) }
    if (!S?.visto || S.t < S.presto + .3 || this.L.length >= ARMATO.quanti || (this.prossimo ?? 0) > this.t) return; this.prossimo = this.t + this.tra(.25, .7); const qui = this.canna(S.k).l
    for (const k of K.L) { if (k === S.k || this.L.some((w) => w.k === k) || !this.A.libero(k) || k.fermo || this.seduto(k) || !k.nota.vede) continue; const c = this.canna(k); if (c.l < qui - .5 || c.l > qui + 7 || abs(c.s) > ARMATO.linea) continue
      const a = K.tu.arma, f = hypot(a.dx, a.dz) || 1, nx = -a.dz / f, nz = a.dx / f; for (const s of c.s >= 0 ? [1, -1] : [-1, 1]) { const d = s * ARMATO.via - c.s, p = { x: k.x + nx * d, z: k.z + nz * d }; if (!this.A.B.libero(p.x, p.z) || K.L.some((o) => o !== k && hypot(o.x - p.x, o.z - p.z) < .8)) continue; if (this.tiene(k, p)) { this.L.push({ k }); this.attento(k); return } break } }
  }
  /** L'arma c'è, in spalla o in mano, ma non è puntata (chi non mira se la ritrova sulla schiena): uno che la vede ti dice di tenerla giù. Uno solo, una volta; se resti lì, un altro te lo ripete. */
  inMano(dt) {
    const K = this.K; if (!this.chi) { if (this.chiesto > 1 ? this.ridetto || this.t < (this.ancora ?? 0) : this.fuori < .5) return
        const P = K.L.filter((k) => this.A.libero(k) && k.nota.vede && this.lontano(k) < ARMATO.vede && this.lato(k) < 1.5 && !(k.stato === 'mangia') && k !== this.disse).map((k) => ({ k, v: this.lontano(k) / 8 + .8 * (PAURA[k.id] ?? .5) + this.caso() })).sort((a, b) => a.v - b.v); if (P.length) this.chi = { k: P[0].k, poi: this.tra(.5, 1.6), t: 0 }; return }
    const c = this.chi, k = c.k; c.t += dt; if (!this.A.libero(k) || this.lontano(k) > ARMATO.vede + 3 || c.t > 7) { this.chi = null; return } this.attento(k); if ((c.poi -= dt) > 0 || k.cura < .35 || this.lato(k) > 1.25) return
    const bimbi = K.M.bimbi(k.x, k.z, ARMATO.bimbi), ripete = !!this.chiesto; if (!this.A.fa(k, ripete && !bimbi && (PAURA[k.id] ?? 1) < .5 && K.b(k) < 2 ? 'via' : 'giu', { forza: ripete ? 1 : this.tra(.45, .8) }, true)) { c.poi = .4; return }
    if (ripete) this.ridetto = true; this.chiesto = this.t; this.ancora = this.t + this.tra(9, 15); this.disse = k; this.chi = null
  }
  /** L'hai messa via: chi te l'aveva chiesto fa un cenno, se è passato poco e ti guarda ancora. */
  posata() { const k = this.disse; if (k && this.fuori && this.t - this.chiesto < 14 && this.A.libero(k) && k.nota.vede && this.lato(k) < 1.5 && this.lontano(k) < ARMATO.vede) { this.grazie = { k, poi: this.tra(.4, 1.1) } } if (this.fuori) { this.chiesto = 0; this.ridetto = false; this.disse = this.chi = null } const g = this.grazie; if (g && this.t > (g.a ??= this.t + g.poi)) { this.grazie = null; if (this.A.libero(g.k)) this.A.fa(g.k, 'mento', {}, true) } }
}
