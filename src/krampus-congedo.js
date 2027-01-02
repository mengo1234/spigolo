// Te ne vai dopo essere stato un po' con i Krampus: qualcuno se ne accorge e ti saluta. Chi passa e basta non lo saluta nessuno.
// Niente è a tempo fisso: conta quanto sei rimasto, se ti allontani davvero, se ti vedono. Uno comincia, gli altri gli vanno dietro, o no. Se torni indietro smettono; se ti fermi e ti volti, ti rispondono.
// Qui c'è chi decide, senza grafica (prove/krampus-congedo.mjs). Il gesto `saluta` è in krampus-vicino.js. Dopo una lite nessuno saluta: un duro ti fa segno di sparire, mai coi bambini vicini.
const { hypot, min, max, atan2, sin, cos, abs } = Math, gira = (a) => atan2(sin(a), cos(a))

/** qui: entro quanti metri sei in visita; visita: secondi perché valga un saluto; via: velocità con cui ti allontani; da, fino: metri a cui si saluta; quanti: al massimo; volta: per quanto, dopo, si risponde a chi si volta. */
export const CONGEDO = { qui: 9, visita: 12, via: .8, da: 5, fino: 20, quanti: 3, volta: 12 }
/** Quanto è da lui salutare, da 0 a 1. */
export const SALUTO = { murl: .25, vroni: .5, zottel: .45, zack: .8, perchta: .7, ploff: .9, lumpi: 1, gidi: .2, urschl: .35, hias: .75, hois: .75, burga: .6, vigil: .55, nandl: 1 }
const DURI = new Set(['murl', 'zottel', 'urschl', 'perchta'])

export class Congedo {
  /** K: il Krampus di krampus.js. Un dado suo, come krampus-accorge.js. */
  constructor(K) { this.K = K; let n = 433; this.caso = K.caso === Math.random ? Math.random : () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296; this.visita = 0; this.va = 0; this.L = null; this.dopo = null; this.t = 0 }
  get A() { return this.K.accorge }
  tra(a, b) { return a + (b - a) * this.caso() }
  /** Quanto in fretta ti allontani da k, in metri al secondo. */
  scappa(k) { const tu = this.K.tu, u = this.A.v, dx = tu.x - k.x, dz = tu.z - k.z, l = hypot(dx, dz) || 1; return (u.x * dx + u.z * dz) / l }
  lontano(k) { const tu = this.K.tu; return hypot(tu.x - k.x, tu.z - k.z) }
  dove(k) { const tu = this.K.tu; return atan2(tu.x - k.x, -(tu.z - k.z)) }
  libero(k) { return this.A.libero(k) && !k.fermo && k.stato !== 'mangia' }
  smette() { this.L = null; this.dopo = null; this.va = 0 }
  passo(dt, occupato = false) {
    const K = this.K, tu = K.tu; if (!tu || !(dt > 0)) return; this.t += dt; if (occupato || tu.giu) { this.smette(); return } // un dialogo, una lite, una caduta: la parte è di altri
    let m = null, l = 1e9; for (const k of K.L) if (this.A.libero(k)) { const d = this.lontano(k); if (d < l) { l = d; m = k } }
    if (m && l < CONGEDO.qui && this.A.v.v < 5) { if (m.nota.att > .05 || m.nota.uso > .05) this.visita = min(60, this.visita + dt) } else this.visita = max(0, this.visita - dt / 2)
    if (this.L) this.scena(dt); else if (this.dopo) this.risponde(dt)
    if (this.L || !m) return
    this.va = this.scappa(m) > CONGEDO.via ? this.va + dt : max(0, this.va - 2 * dt)
    if (this.va > .9 && l > CONGEDO.da && l < CONGEDO.fino && this.visita > CONGEDO.visita) this.parte()
  }
  parte() {
    const K = this.K, freddo = K.lite.freddo > 0, a = min(1, this.visita / 35), P = K.L.filter((k) => this.libero(k) && this.lontano(k) < CONGEDO.fino && K.M.libera(k.x, k.z, K.tu.x, K.tu.z)).map((k) => ({ k, l: this.lontano(k), v: this.lontano(k) / 14 - (SALUTO[k.id] ?? .5) + 1.1 * this.caso() })).sort((x, y) => x.v - y.v); this.va = 0; this.visita = 0; const L = [], quanti = Math.floor(.55 + (CONGEDO.quanti - .2) * (.5 + .5 * a) * this.caso()) /* a volte nessuno, a volte tutti e tre */, manda = this.caso() < .6
    for (const { k, l } of P) { const bimbi = K.M.bimbi(k.x, k.z, 14)
      if (freddo) { if (manda && !L.length && !bimbi && DURI.has(k.id)) L.push({ k, che: 'via' }); continue }
      if (L.length >= quanti || this.caso() > (SALUTO[k.id] ?? .5) * (.45 + .55 * a) + .12 * K.b(k)) continue
      L.push({ k, che: this.caso() < (SALUTO[k.id] ?? .5) + .15 ? 'saluta' : 'mento', forza: min(1, .3 + .3 * a + l / 50 + .25 * this.caso()) }) }
    if (!L.length) return; const primo = L.splice(Math.floor(this.caso() * L.length), 1)[0]; primo.poi = this.tra(.1, .9); this.L = [primo, ...L]; this.torni = 0; this.primo = false; K.manda('congedo', primo.k, { quanti: this.L.length })
  }
  /** Prima ti cerca con gli occhi e si volta; il gesto lo fa quando ti ha davanti. Gli altri aspettano il primo, non un orologio. */
  scena(dt) {
    const K = this.K; this.torni = this.L.some((w) => this.scappa(w.k) < -.5) ? this.torni + dt : 0
    for (const w of this.L) { const k = w.k, q = k.nota; w.t = (w.t ?? 0) + dt; if (w.via) continue; if (!this.libero(k) || this.lontano(k) > CONGEDO.fino + 8 || this.torni > .4 || w.t > 9) { w.via = true; continue } if (w.poi === undefined) { if (!this.primo) continue; w.poi = this.tra(.35, 1.7) } if ((w.poi -= dt) > 0) continue
      q.att = max(q.att, .9); q.su = true; q.guarda = max(q.guarda, .8); q.poi = max(q.poi, 1.5); if (!k.meta && !this.A.scavalca(k) && abs(gira(this.dove(k) - k.rotta)) > .6) k.verso_ = this.dove(k); if (k.cura < .35 || abs(gira(this.dove(k) - k.rotta)) > 1.25 || (this.ora ?? -1) > this.t) continue
      if (this.A.fa(k, w.che, { forza: w.forza }, true)) { w.fatto = true; w.via = true; this.primo = true; this.ora = this.t + .12; this.fine = this.t + 1.6 } }
    if (!this.L.every((w) => w.via)) { if (!this.primo && this.L[0].via) this.L = null; return }
    const S = this.L.filter((w) => w.fatto && w.che === 'saluta').map((w) => w.k); this.L = null; if (S.length && this.torni <= .4) this.dopo = { S, t: 0, visto: 0 }
  }
  /** Ti sei fermato e ti sei voltato verso di loro: uno ti risponde, più largo di prima. Una volta sola. */
  risponde(dt) {
    const D = this.dopo, tu = this.K.tu; D.t += dt; D.S = D.S.filter((k) => this.libero(k) && this.lontano(k) < CONGEDO.fino + 8); if (D.t > CONGEDO.volta || !D.S.length) { this.dopo = null; return }
    for (const k of D.S) if (this.A.v.v < .6) { k.nota.att = max(k.nota.att, .5); k.nota.su = true } const k = D.S.find((k) => abs(gira(atan2(k.x - tu.x, -(k.z - tu.z)) - (tu.rotta ?? 1e3))) < .7)
    D.visto = this.A.v.v < .6 && k && this.t > (this.fine ?? 0) ? D.visto + dt : 0; if (D.visto > (D.basta ??= this.tra(.35, .9)) && abs(gira(this.dove(k) - k.rotta)) < 1.25) { this.A.fa(k, 'saluta', { forza: 1 }, true); this.dopo = null }
  }
}
