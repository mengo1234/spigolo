// Salti sul posto, o ti accovacci, davanti a loro: uno ti guarda, e ti fa il verso. Tre salti tuoi, tre suoi (a volte uno di più, per farsi bello); tu giù, lui giù; ti rialzi, si rialza un attimo dopo. Capita che ci si metta anche un altro.
// Niente è a tempo: risponde quando hai finito, sta giù quanto stai giù tu, e se cambi idea a metà cambia anche lui. Quando smetti, o si è stufato, la chiude con una risata.
// Qui c'è chi decide, senza grafica (prove/krampus-verso.mjs). I gesti `saltello` e `accuccia` sono in krampus-vicino.js.
const { hypot, min, max, atan2, exp, sin, cos, abs } = Math

/** vista: metri; salti: quanti salti, in quanti secondi, perché sia un invito; giu: secondi che devi stare accovacciato; lento: oltre questa velocità stai andando da qualche parte; lascia: metri; ciclo: secondi di un saltello (krampus-vicino.js). */
export const VERSO = { vista: 9, salti: 2, entro: 4, giu: 1, lento: 1.6, lascia: 11, massimo: 5, ciclo: 1.02 }
/** Quanto è da lui, da 0 a 1. Il capo non fa il verso a nessuno. */
export const SCIMMIA = { murl: 0, vroni: .7, zottel: .4, zack: .95, perchta: .1, ploff: .9, lumpi: .85, gidi: .15, urschl: .2, hias: .95, hois: .9, burga: .6, vigil: .25, nandl: .95 }

export class Verso {
  constructor(K) { this.K = K; let n = 2203; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.S = null; this.t = 0; this.salti = []; this.su = false; this.giuDa = 0; this.poi = 0; this.gia = null }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** tu: in più { volo: sei staccato da terra, basso: 0 in piedi, 1 accovacciato, 2 sdraiato }. */
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.t += dt; const u = this.A.v, volo = !!tu.volo, giu = (tu.basso ?? 0) > .6, no = occupato || tu.giu || !tu.piedi || K.lite.freddo > 0 || !!tu.arma
    const salta = volo && !this.su; this.su = volo; this.salti = this.salti.filter((t) => this.t - t < VERSO.entro); if (salta) this.salti.push(this.t); this.giuDa = giu ? this.giuDa + dt : 0
    if (this.S) { if (no) return this.lascia(); return this.scena(dt, salta, volo, giu) }
    if ((this.poi -= dt) > 0 || no || u.v > VERSO.lento || volo || this.salti.length < VERSO.salti && this.giuDa < VERSO.giu) return; this.parte(tu)
  }
  vede(k, tu) { return hypot(k.x - tu.x, k.z - tu.z) < VERSO.vista && SCIMMIA[k.id] > 0 && this.A.libero(k) && !k.fermo && k.stato !== 'siede' && k.stato !== 'mangia' && !this.A.scavalca(k) && this.K.pubblico.visto(k) }
  /** Bomba lo copre, visto dalla camera (3,7 metri dietro, mezzo metro a destra)? */
  coperto(k, tu) { const s = sin(tu.rotta ?? 0), c = -cos(tu.rotta ?? 0), x = tu.x - s * 3.7 - c * .46, z = tu.z - c * 3.7 + s * .46, a = atan2(k.x - x, k.z - z) - atan2(tu.x - x, tu.z - z); return abs(atan2(sin(a), cos(a))) < .11 }
  parte(tu) {
    const L = this.K.L.filter((k) => this.vede(k, tu)).map((k) => ({ k, v: SCIMMIA[k.id] + .6 * this.caso() - (k === this.gia ? .5 : 0) - .04 * hypot(k.x - tu.x, k.z - tu.z) - (this.coperto(k, tu) ? .7 : 0) })).sort((a, b) => b.v - a.v), k = L[0]?.k; if (!k) { this.poi = .5; return }
    if (this.caso() > .2 + .7 * SCIMMIA[k.id]) { this.salti = []; this.giuDa = 0; this.poi = this.tra(4, 12); return } // oggi no: riprovaci
    this.gia = k; this.S = { L: [], tot: 0, terra: 0, quiete: 0, basta: this.tra(2.4, 4.6), turni: 2 + (this.caso() < .7 ? 1 : 0) + (this.caso() < .4 ? 1 : 0) + (this.caso() < .25 ? 2 : 0), altro: this.caso() < .45, fine: 0 }; this.entra(k, this.salti.length); this.salti = []
  }
  /** Uno si mette a farti il verso. conta: i salti a cui deve rispondere. */
  entra(k, conta = 0) { k.fermo = 'aiuto'; k.via_ = null; this.S.L.push({ k, conta, fino: null, ri: 0, ritardo: this.tra(.25, .75), fa: 0, turni: 0 }); this.K.manda('verso', k, { quanti: this.S.L.length }) }
  scena(dt, salta, volo, giu) {
    const S = this.S, K = this.K, B = K.banda, tu = K.tu, u = this.A.v; S.L = S.L.filter((w) => { const ok = w.k.fermo === 'aiuto' && !w.k.fase && !w.k.lite; if (!ok && w.fino) w.fino.via = true; return ok }); if (!S.L.length) return this.lascia(); S.tot += dt
    S.va = u.v > VERSO.lento ? (S.va ?? 0) + dt : 0; if (S.va > 1.2 || S.L.every((w) => hypot(w.k.x - tu.x, w.k.z - tu.z) > VERSO.lascia)) return this.lascia() // te ne stai andando
    if (S.fine) { for (const w of S.L) this.guarda(w.k, dt); if ((S.fine -= dt) <= 0) this.lascia(); return }
    S.terra = volo ? 0 : S.terra + dt; let fermi = true; const stufo = S.L[0].turni >= S.turni
    for (const w of S.L) {
      const k = w.k; this.guarda(k, dt); if (salta) w.conta++; w.fa = max(0, w.fa - dt); if (w.fa > 0 || w.fino || w.conta) fermi = false
      const vuole = w.fino ? !giu : giu && !w.fa && !stufo || w.conta > 0 && !w.fa && S.terra > .4 && !giu /* prima finisci tu */; w.ri = vuole ? w.ri + dt : 0; if (w.ri < w.ritardo) continue; w.ri = 0; w.ritardo = this.tra(.2, .8)
      if (w.fino) { w.fino.via = true; w.fino = null; w.fa = .7; w.turni++ }
      else if (giu) { w.conta = 0; w.fino = { via: false }; this.A.fa(k, 'accuccia', { fino: w.fino }, true) }
      else if (stufo) w.conta = 0
      else { const n = min(VERSO.massimo, w.conta + (this.caso() < .3 ? 1 : 0)); w.conta = 0; w.turni++; w.fa = n * VERSO.ciclo + .5; this.A.fa(k, 'saltello', { n, alto: this.tra(.85, 1.1) }, true) }
    }
    if (S.altro && S.L.length === 1 && S.L[0].turni > 0 && !giu) { S.altro = false; const L = K.L.filter((k) => k !== S.L[0].k && this.vede(k, tu) && this.caso() < .3 + .7 * SCIMMIA[k.id]); if (L.length) this.entra(L.sort((a, b) => SCIMMIA[b.id] - SCIMMIA[a.id])[0], 1 + Math.floor(2 * this.caso())) } // si aggiunge un compare
    S.quiete = fermi && !giu && !volo ? S.quiete + dt : 0; if (S.quiete > (stufo ? .5 : S.basta) || S.tot > 60) this.chiude()
  }
  guarda(k, dt) { const B = this.K.banda, tu = this.K.tu; B.frena(k, dt); B.volta(k, atan2(tu.x - k.x, -(tu.z - k.z)), dt, 2); k.cura += (1 - k.cura) * (1 - exp(-dt * 6)) }
  /** Basta così: ridono, o ti salutano col mento. */
  chiude() { const S = this.S; S.fine = this.tra(2.4, 3.4); S.L.forEach((w, i) => { if (w.fino) { w.fino.via = true; w.fino = null } const d = this.caso(); this.A.fa(w.k, i ? (d < .6 ? 'gomito' : 'ride') : d < .6 ? 'ride' : d < .85 ? 'prego' : 'corna', i ? { lato: this.caso() < .5 ? 1 : -1 } : {}, true) }); this.K.manda('versoFine', S.L[0].k, {}) }
  lascia() { const S = this.S; this.poi = this.tra(25, 70); this.S = null; this.salti = []; if (!S) return; for (const w of S.L) { const k = w.k; if (w.fino) w.fino.via = true; if (k.fermo !== 'aiuto') continue; k.nota.att = .3; k.nota.poi = max(k.nota.poi, 3); this.A.torna(k) } }
}
