// Cadi davanti ai Krampus, o atterri da un salto: non fanno finta di niente. Chi ti ha visto fa una smorfia, chi ride, chi viene a tirarti su, chi batte le mani.
// Niente è a tempo fisso. Se hai preso una botta forte nessuno ride finché non ti rialzi; le risate durano finché resti per terra; chi viene ad aiutarti si ferma a metà strada se ti rialzi da solo; al quarto salto di fila si sono abituati.
// Qui c'è chi decide, senza grafica (prove/krampus-pubblico.mjs). I gesti sono in krampus-vicino.js. Vicino a bambini, allievi e maestri nessuno ride di te.
const { hypot, min, max, atan2, sin, cos, exp } = Math, lim = (v, a, b) => min(b, max(a, v))

/** vista: metri; salto: secondi in aria perché sia un salto; aiuta: da quanto lontano si viene a dare una mano; ridono, battono: quanti insieme; smorfie: quanti in tutto; botta: velocità che fa paura. */
export const PUBBLICO = { vista: 24, salto: .65, aiuta: 10, ridono: 4, battono: 5, smorfie: 4, botta: 14, arriva: 1.05, abitua: 80 }
/** ride, aiuta, batte: quanto è da lui, da 0 a 1. */
export const CUORE = {
  murl: { ride: .3, aiuta: .5, batte: .3 }, vroni: { ride: .95, aiuta: .1, batte: .5 }, zottel: { ride: .5, aiuta: .5, batte: .3 }, zack: { ride: .7, aiuta: .2, batte: .95 }, perchta: { ride: .1, aiuta: .95, batte: .3 },
  ploff: { ride: .8, aiuta: .3, batte: .85 }, lumpi: { ride: .3, aiuta: .85, batte: 1 }, gidi: { ride: .2, aiuta: .3, batte: .15 }, urschl: { ride: .3, aiuta: .5, batte: .4 }, hias: { ride: .9, aiuta: .15, batte: .8 },
  hois: { ride: .9, aiuta: .15, batte: .8 }, burga: { ride: .6, aiuta: .35, batte: .9 }, vigil: { ride: .15, aiuta: .6, batte: .5 }, nandl: { ride: .5, aiuta: .6, batte: 1 },
}
const NORMALE = { ride: .4, aiuta: .3, batte: .5 }

export class Pubblico {
  /** K: il Krampus di krampus.js. Un dado suo, come krampus-accorge.js. */
  constructor(K) { this.K = K; let n = 191; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.volo = 0; this.forte = 0; this.visti = 0; this.era = false; this.dopo = null; this.mano = null }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** tu: in più { giu: sei per terra, aria: secondi da quando hai lasciato la neve }. */
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; const v = this.A.v.v, giu = !!tu.giu, aria = tu.aria ?? 0; this.forte = max(v, this.forte - 9 * dt); this.visti = max(0, this.visti - dt / PUBBLICO.abitua)
    if (occupato) { this.smette(); this.era = giu; this.volo = 0; this.dopo = null; return }
    if (aria > 0) { this.volo = max(this.volo, aria); if (this.volo > .3) for (const k of K.L) if (this.visto(k)) { k.nota.att = max(k.nota.att, .8); k.nota.su = true; k.nota.guarda = max(k.nota.guarda, .8) } /* ti seguono con gli occhi mentre sei in aria */ } else if (this.volo) { if (this.volo >= PUBBLICO.salto && !giu) this.dopo = { t: .45, volo: this.volo }; this.volo = 0 }
    if (giu && !this.era) { this.dopo = null; this.cade() } this.era = giu
    if (this.dopo && (this.dopo.t -= dt) <= 0) { const q = this.dopo.volo; this.dopo = null; this.atterra(q) } // prima si vede se resti in piedi
    if (this.S) this.scena(dt, giu, v); if (this.mano) this.porge(dt, giu, v)
  }
  /** Chi ti vede: niente muri in mezzo, e non sta facendo altro. */
  visto(k) { const tu = this.K.tu, l = hypot(tu.x - k.x, tu.z - k.z); return l < PUBBLICO.vista && this.A.libero(k) && (k.nota.vede || (l < 12 /* il tonfo si sente, e ci si volta */ || Math.abs(atan2(sin(atan2(tu.x - k.x, -(tu.z - k.z)) - k.rotta), cos(atan2(tu.x - k.x, -(tu.z - k.z)) - k.rotta))) < 1.5) && this.K.M.libera(k.x, k.z, tu.x, tu.z)) }
  seduto(k) { return (k.stato === 'siede' || k.stato === 'mangia' || k.stato === 'parla') && !k.meta && !k.sta?.piedi }
  attento(k, quanto = 2) { const q = k.nota; q.att = 1; q.su = true; q.guarda = max(q.guarda, quanto); q.poi = max(q.poi, 1.5) }
  platea() { const tu = this.K.tu; return this.K.L.filter((k) => this.visto(k)).map((k) => ({ k, l: hypot(tu.x - k.x, tu.z - k.z), cuore: CUORE[k.id] ?? NORMALE })).sort((a, b) => a.l - b.l) }
  cade() {
    const forza = lim((this.forte - 3) / (PUBBLICO.botta - 3), 0, 1), L = this.platea(); this.smette()
    for (const w of L) this.nota(w)
    this.S = { t: 0, forza, ferma: 0, su: 0, L, conta: .25 }; if (L.length) this.K.manda('pubblico', L[0].k, { che: 'caduta', quanti: L.length, forza })
  }
  nota(w) { w.poi = .12 + .35 * (w.k.nota.indole.lento ?? .6) * this.tra(.5, 1.4) + w.l / 60; w.fase = 'vede'; w.ride = !this.K.M.bimbi(w.k.x, w.k.z, 14) && this.caso() < w.cuore.ride; this.attento(w.k, 2.5); return w }
  /** Un salto: conta quanto è stato lungo, e quanti ne hanno già visti. */
  atterra(volo) {
    const forza = lim((volo - PUBBLICO.salto) / 1.2, 0, 1), stufi = 1 - .75 * min(1, this.visti); this.visti = min(1.6, this.visti + .3); if (this.K.lite.freddo > 0) return; let n = 0; const L = this.platea(), fa = []
    for (const w of L) { const p = w.cuore.batte * (.3 + .7 * forza) * stufi; if (n < PUBBLICO.battono && this.caso() < p) { n++; fa.push({ ...w, fase: 'batte', poi: this.tra(.1, .9) + w.l / 60, che: 'applaude', forza: lim(.35 + .65 * forza * stufi + .2 * this.caso(), 0, 1) }) } else if (this.caso() < .2 + .3 * forza) fa.push({ ...w, fase: 'batte', poi: this.tra(.5, 2), che: 'mento' }) }
    if (fa.length) { this.S = { t: 0, salto: true, forza, ferma: 0, su: 0, L: fa }; this.K.manda('pubblico', fa[0].k, { che: 'salto', quanti: fa.length, forza }) }
  }
  scena(dt, giu, v) {
    const S = this.S, K = this.K, tu = K.tu; S.t += dt; if (giu) S.ferma = v < .8 ? S.ferma + dt : 0; else S.su += dt
    if (!S.salto && giu && (S.conta -= dt) < 0) { S.conta = .25; for (const q of this.platea()) { const w = S.L.find((o) => o.k === q.k); if (w) w.l = q.l; else S.L.push(this.nota(q)) } S.L.sort((a, b) => a.l - b.l) } // scivolando arrivi sotto gli occhi di altri
    for (const w of S.L) { const k = w.k; if (w.fase === 'via') continue; if (!this.A.libero(k) && this.mano?.k !== k) { w.fase = 'via'; continue } if (!S.salto && S.su < 1.5) this.attento(k, .6); if ((w.poi -= dt) > 0) continue; if ((S.ora ?? -1) > S.t) { w.poi = this.tra(.03, .2); continue } S.ora = S.t + .09 // mai due nello stesso istante
      if (w.fase === 'batte') { this.A.fa(k, w.che, { forza: w.forza }, true); w.fase = 'via'; continue }
      if (w.fase === 'vede') { w.fase = 'aspetta'; w.poi = this.tra(.15, 1.1); if (S.forza > .25 && (S.smorfie ?? 0) < PUBBLICO.smorfie && this.caso() < .25 + .4 * S.forza) { S.smorfie = (S.smorfie ?? 0) + 1; this.A.fa(k, 'smorfia', { forza: S.forza }, true); w.poi = this.tra(1.1, 1.9) } continue }
      if (w.fase !== 'aspetta' || this.mano?.k === k) continue
      // si ride solo quando hai finito di rotolare; se la botta era forte, solo quando ti rimetti in piedi
      const sicuro = S.forza < .55 ? S.ferma > .1 || S.su > 0 : S.su > .3; if (w.ride && sicuro && w.tra === undefined) { w.tra = 1; w.poi = this.tra(0, 1.3); continue } /* uno comincia, gli altri gli vanno dietro */ if (w.ride && sicuro && S.L.filter((q) => q.fase === 'ride').length < PUBBLICO.ridono) { w.fase = 'ride'; w.poi = 1; this.A.fa(k, 'sganascia', { coda: this.tra(.5, 2.2) }, true); continue }
      if (S.su > .5 && !w.saluta) { w.saluta = true; w.poi = this.tra(0, 1.4) } else if (S.su > .5) { w.fase = 'via'; if (S.forza > .55 && K.lite.freddo <= 0 && this.caso() < w.cuore.batte * .5) this.A.fa(k, 'applaude', { forza: .3 }, true) /* sei ancora intero: due colpi, lenti */; else if (this.caso() < .35) this.A.fa(k, 'mento', {}, true) } else w.poi = .2 }
    // uno solo viene a darti una mano: il più vicino fra quelli che lo farebbero, e che non ha una panca davanti
    if (!S.salto && !S.chiesto && giu && S.ferma > .25) { S.chiesto = true; if (K.lite.freddo <= 0) { const w = S.L.find((q) => q.l < PUBBLICO.aiuta && q.fase !== 'ride' && !q.ride && !this.seduto(q.k) && !q.k.fermo && !(q.k.sci && q.k.v > 1.9) && !this.A.scavalca(q.k) && this.caso() < q.cuore.aiuta); if (w) this.parte(w.k) } }
    if (S.su > 4 || S.t > 40 || !giu && S.L.every((w) => w.fase === 'via')) this.S = null
  }
  parte(k) { this.mano = { k, t: 0, fase: 'va', attesa: 0, sta: k.sta }; k.fermo = 'aiuto'; k.via_ = null; this.K.manda('soccorre', k, {}) }
  /** Viene da te, si ferma a un passo, allunga la mano. Se ti rialzi prima, ci rimane un attimo e torna indietro. */
  porge(dt, giu, v) {
    const M = this.mano, k = M.k, K = this.K, B = K.banda, tu = K.tu, l = hypot(tu.x - k.x, tu.z - k.z), a = atan2(k.x - tu.x, k.z - tu.z), dove = atan2(tu.x - k.x, -(tu.z - k.z)); if (k.fermo !== 'aiuto' || k.fase || k.lite) { this.mano = null; if (k.fermo === 'aiuto') k.fermo = null; return }
    M.t += dt; k.cura += (1 - k.cura) * (1 - exp(-dt * 6)); if (M.fase !== 'saluta' && (!giu || l > 15 || M.t > 14)) { M.fase = 'saluta'; M.attesa = this.tra(1.0, 1.9); if (l < 6) { const n = M.data || l < 2.2 ? 'mento' : this.caso() < .5 ? 'spalle' : 'mento'; this.A.fa(k, n, {}, true) } }
    if (M.fase === 'va') { if (l > PUBBLICO.arriva + .12) B.verso(k, { x: tu.x + PUBBLICO.arriva * sin(a), z: tu.z + PUBBLICO.arriva * cos(a) }, dt, 2.5); else { M.fase = 'mano'; k.via_ = null } return }
    B.frena(k, dt); B.volta(k, dove, dt, 2.4); if (M.fase === 'mano' && !M.data && k.v < .1) { M.data = true; this.A.fa(k, 'porge', {}, true) } if (M.fase === 'mano' && l > PUBBLICO.arriva + .7) { M.fase = 'va'; M.data = false }
    if (M.fase === 'saluta' && (M.attesa -= dt) < 0) this.lascia()
  }
  lascia() { const M = this.mano; if (!M) return; this.mano = null; if (M.k.fermo !== 'aiuto') return; M.k.v = 0; M.k.via_ = null; this.A.torna(M.k) }
  smette() { this.S = null; this.lascia() }
}
