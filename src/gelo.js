// Dopo il bagno: vestiti zuppi che scuriscono e gocciolano, poi la brina, il ghiaccio, il tremore. Passa muovendosi, al sole e soprattutto al caldo di un rifugio.
// Numeri 0..1: `bagno` quanta acqua c'è nei vestiti, `brina` quanta è già gelata, `freddo` quanto ne risente chi li porta. I comandi restano sempre tutti.
//   mondo.lago.gelo = { bagno, brina, freddo, tremore, lento }   lento: per quanto si moltiplica la velocità a piedi (mai sotto 0,75)
import * as THREE from 'three'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, caso = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3()
/** Quanto trema: un miscuglio di onde fra 7 e 12 al secondo, a scatti; k 0..1. */
export const brivido = (t, i = 0) => (Math.sin(t * 47 + i * 1.7) * 0.55 + Math.sin(t * 71 + i * 3.1) * 0.45) * (0.45 + 0.55 * Math.max(0, Math.sin(t * 1.9 + i * 0.4)))

export class Gelo {
  constructor(L) { this.L = L; this.azzera(); vivo.su('rifugio', (e) => { this.alCaldo = !!e.dentro; if (!e.dentro) this.scalda(60) }) }
  azzera() { this.stretto = 0; this.bagno = this.brina = this.freddo = this.tremore = this.att = 0; this.t = 0; this.alCaldo = false; this.gocce = 0; this.detto = '' }
  get lento() { return 1 - 0.25 * liscio(0.1, 0.9, Math.max(this.freddo, this.brina * 0.8)) }
  get attivo() { return this.bagno + this.brina + this.freddo > 0.004 }
  bagna(k) { const era = this.bagno; this.bagno = Math.max(this.bagno, k); this.freddo = Math.max(this.freddo, 0.3); if (era < 0.2 && k >= 0.2) { this.detto = 'zuppo'; vivo.manda('gelo', { che: 'zuppo', quanto: this.bagno }) } }
  /** Tanti secondi di stufa tutti insieme (il tempo dentro al rifugio non scorre come fuori). */
  scalda(s) { for (; s > 0; s--) this.conti(1, { att: 0, sole: 0, caldo: 1 }) }
  /** Solo numeri. o: { acqua, att (quanto ci si muove 0..1), sole 0..1, caldo 0..1 } */
  conti(dt, { acqua = false, att = 0, sole = 0, caldo = 0 }) {
    if (acqua) { this.bagno = Math.min(1, this.bagno + dt * 0.8); this.brina = Math.max(0, this.brina - dt * 0.6); this.freddo = Math.min(1, this.freddo + dt / 50) } else {
      const gela = Math.min(this.bagno, dt * this.bagno / 16 * (1 - caldo) * (1 - 0.5 * sole)), asciuga = dt / 130 * (0.5 + 0.8 * att + sole + 7 * caldo)
      this.bagno = Math.max(0, this.bagno - gela - asciuga * (0.4 + 0.6 * this.bagno)); this.brina = Math.min(1, this.brina + gela * 0.95); if (this.bagno < 0.004) this.bagno = 0
      this.brina = Math.max(0, this.brina - dt / 150 * (0.4 + 0.75 * att + 0.6 * sole + 5 * caldo)); this.freddo = limita(this.freddo + dt * (this.bagno / 90 - (0.35 + 0.75 * att + 0.5 * sole + 5 * caldo) / 130), 0, 1)
    }
    this.tremore = liscio(0.12, 0.65, this.freddo) * (acqua ? 0.55 : 1) * (1 - 0.35 * att)
  }
  passo(dt, d, S) {
    this.t += dt; const N = this.L.nuoto; if (!this.attivo && !N) { if (this.tinte) this.colora(0); return }
    const C = this.L.M.cielo, sole = C ? (1 - (C.notte ?? 0)) * (C.nome === 'sereno' ? 0.8 : 0.2) : 0.5, att = this.att += (limita(d.v / (d.piedi ? 2.6 : 9), 0, 1) - this.att) * Math.min(1, dt)
    this.conti(dt, { acqua: !!N && N.fase !== 'esce', att: d.mezzo ? 0.2 : att, sole, caldo: this.alCaldo || vivo.padrone === 'rifugio' ? 1 : 0 })
    const che = this.brina > 0.25 ? 'brina' : this.attivo ? this.detto : 'passato'; if (che !== this.detto) { this.detto = che; vivo.manda('gelo', { che, quanto: this.brina }) }
    const sc = S?.R?.extra?.inGiro?.scena; if (sc && !d.mezzo) this.addosso(sc, d, dt)
    if (d.piedi && !N) d.piedi.corto = Math.max(d.piedi.corto ?? 0, 0.2 * this.freddo) // il respiro corto: la nuvoletta e il petto li fa già chi cammina (fiato.js)
    if (d.vesti && d.vesti.gelo !== this) { const prima = d.vesti; d.vesti = Object.assign((p) => { prima(p); this.posa(p, d) }, prima, { gelo: this }) } // i segni degli altri si copiano: se no freddo e montagna-mani.js si avvolgono a vicenda a ogni quadro, e in una bufera il gioco si rompe
  }
  /** Sulla stoffa: la brina è la stessa neve di neve-addosso.js, il bagnato scurisce le tinte della tuta e gocciola. */
  addosso(sc, d, dt) {
    const tu = sc.tu, N = tu.neve, b = this.brina, q = liscio(0, 0.4, b); if (N && b > 0.02) { // si vede presto e dappertutto: anche giacca, maniche e guanti, non solo i pantaloni
      N.testa = Math.max(N.testa, 0.3 * q); N.mani = Math.max(N.mani, 0.3 * q) } if (N) N.brina = q /* sulla stoffa è un velo suo (atleta.js), non grumi di neve: sfuma, non fa macchie */; if (N) N.bagnato = Math.max(N.bagnato, this.bagno)
    if (N && this.sua !== N) { this.sua = N; const passo = N.passo; N.passo = (...o) => { const r = passo.apply(N, o); if (this.brina > 0.02 && N.persa < 0.004) N.persa = 0; return r } } // la brina è incollata: non cade a grumi come la neve, se non cadendo o scrollandosi
    this.colora(this.bagno, sc); const sp = this.L.gocce; this.gocce += dt * 26 * liscio(0.12, 0.8, this.bagno) * (this.L.nuoto ? 0 : 1)
    for (; this.gocce > 1; this.gocce--) { const q = V.set(caso(-0.24, 0.24), caso(0.35, 1.3), caso(-0.16, 0.16)); tu.gruppo.localToWorld(q); sp.goccia(q.x, q.y, q.z, 0, -0.4, 0, caso(0.004, 0.008), (d.y ?? q.y - 1) - 0.02) }
  }
  /** Le quattro tinte della tuta, più scure quanto più sono zuppe; se l'armadio le cambia si riparte da quelle nuove. */
  colora(k, sc = this.sc) {
    this.sc = sc; const tu = sc?.tu; if (!tu) return; if (this.tuta?.di !== tu.atleta) { this.tuta = { di: tu.atleta, m: null }; this.tinte = null; tu.gruppo.traverse((o) => { for (const m of [o.material].flat()) if (m?.userData?.tuta) this.tuta.m = m }) }
    const u = this.tuta.m && sc.r?.properties?.get?.(this.tuta.m)?.uniforms; if (!u?.cG) return
    if (!this.tinte) { if (!k) return; this.tinte = ['cG', 'cS', 'cP', 'cL'].filter((n) => u[n]?.value?.isColor).map((n) => ({ n, base: u[n].value.clone(), ora: u[n].value.clone() })) }
    for (const q of this.tinte) { const c = u[q.n].value; if (!c.equals(q.ora)) q.base.copy(c); q.ora.copy(q.base).multiplyScalar(1 - 0.5 * k); c.copy(q.ora) } if (!k) this.tinte = null
  }
  /** Con gli sci ai piedi: seduti indietro sull'acqua, e il tremito nel busto. Tocca solo il corpo, mai la camera. */
  posa(p, d) {
    const P = d.plana; if (P && !d.caduta) { const k = 1 - liscio(0.2, 0.8, P.z); p.bustoAvanti = (p.bustoAvanti ?? 28) - 9 * k; p.piega = Math.max(p.piega ?? 40, 46) + 3 * Math.sin(this.L.t * 11) * k; p.avanti = (p.avanti ?? 0) - 7 * k }
    if (d.piedi) return; const k = this.tremore; if (k > 0.02) { p.bustoAvanti = (p.bustoAvanti ?? 28) + 5 * k + 0.9 * k * brivido(this.t); p.busto = (p.busto ?? 0) + 0.7 * k * brivido(this.t, 2); p.piega = (p.piega ?? 40) + 1.1 * k * brivido(this.t, 4) }
  }
  /** A piedi: il fotogramma di a-piedi.js con le braccia strette, le spalle su e il tremito. fermo 0..1, libere: nessuno sta usando le mani. */
  trema(F, fermo, libere = true, dt = 1 / 60) {
    const k = this.tremore, t = this.t; if (k < 0.02) return; const s = this.stretto = (this.stretto ?? 0) + ((libere ? 0.85 * k * (0.35 + 0.65 * fermo) : 0) - (this.stretto ?? 0)) * Math.min(1, dt * (libere ? 2.2 : 9))
    for (const i of [0, 1]) { const l = i ? 1 : -1, m = F.m[i], q = [-l * 0.1, F.a[1] + 0.3 + i * 0.05, -0.27]; for (let j = 0; j < 3; j++) { m[j] += (q[j] - m[j]) * s + 0.009 * k * brivido(t, i * 3 + j) } const e = [l * 0.7, -0.75, 0.05]; for (let j = 0; j < 3; j++) F.g[i][j] += (e[j] - F.g[i][j]) * s }
    F.su[2] -= 0.09 * k; F.su[0] += 0.006 * k * brivido(t, 5); F.te[0] += -5 * k + 1.3 * k * brivido(t, 7); F.a[1] -= 0.012 * k; F.a[0] += 0.002 * k * brivido(t, 9)
  }
}
