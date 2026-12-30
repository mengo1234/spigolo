// Dopo il bagno: vestiti zuppi che scuriscono e gocciolano, poi la brina, il ghiaccio, il tremore. Passa muovendosi, al sole e soprattutto al caldo di un rifugio.
// Numeri 0..1: `bagno` quanta acqua c'è nei vestiti, `brina` quanta è già gelata, `freddo` quanto ne risente chi li porta. I comandi restano sempre tutti.
//   mondo.lago.gelo = { bagno, brina, freddo, tremore, lento }   lento: per quanto si moltiplica la velocità a piedi (mai sotto 0,75)
import * as THREE from 'three'
import { limita } from './corpo.js'
import { vivo } from './vivo.js'

const liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }, caso = (a, b) => a + Math.random() * (b - a), V = new THREE.Vector3(), D = new THREE.Vector3()
/** Quanto trema: un miscuglio di onde fra 7 e 12 al secondo, a scatti; k 0..1. */
export const brivido = (t, i = 0) => (Math.sin(t * 47 + i * 1.7) * 0.55 + Math.sin(t * 71 + i * 3.1) * 0.45) * (0.45 + 0.55 * Math.max(0, Math.sin(t * 1.9 + i * 0.4)))

/** Da dove cola l'acqua: polsini, orlo della giacca, gomiti, casco, orlo dei pantaloni. Ogni goccia ha il suo punto fisso e il suo ritmo: prima quasi un filo, poi una ogni tanto. peso: quanta ne arriva lì; tardi: quando finisce prima. */
export const FONTI = [...[0, 1].flatMap((i) => [['polso', i, 0, 1.5, 0.05], ['polso', i, 2.4, 1.1, 0.12], ['gomito', i, 0, 0.5, 0.4], ['caviglia', i, 0.6, 1.1, 0.08], ['caviglia', i, 2.5, 0.9, 0.1], ['caviglia', i, 4.4, 1.0, 0.1]]), ...[0.4, 1.3, 2.1, 3.0, 3.9, 4.7, 5.6].map((a, k) => ['orlo', 0, a, 0.7 + 0.5 * ((k * 0.37) % 1), 0.06]), ['casco', 0, 1.2, 0.5, 0.45], ['casco', 0, 4.9, 0.6, 0.4]]
/** Gocce al secondo di quella fonte: l'acqua c'è ancora (bagno) e non è gelata lì (brina). */
export const cola = (F, bagno, brina) => F[3] * 3.4 * liscio(F[4], 1, bagno) ** 1.4 * (1 - liscio(0.25, 0.75, brina)) + (bagno > F[4] ? 0.12 * F[3] * (1 - liscio(0.2, 0.6, brina)) : 0)
/** Quel punto, nel sistema del corpo. U: i punti di sciatore.js. */
export function fonte(F, U, p) {
  const [n, i, a] = F, s = Math.sin(a), c = Math.cos(a)
  if (n === 'polso') return p.copy(U.manine[i]).lerp(U.gomiti[i], 0.22).add(D.set(s * 0.025, -0.045, c * 0.025)); if (n === 'gomito') return p.copy(U.gomiti[i]).y -= 0.06, p
  if (n === 'caviglia') return p.copy(U.ank[i]).add(D.set(s * 0.085, 0.02, c * 0.1)); if (n === 'casco') return p.copy(U.testa).add(D.set(s * 0.12, -0.02, c * 0.13)); return p.copy(U.anche).add(D.set(s * 0.2, -0.13, c * 0.16))
}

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
    const tu = sc.tu, N = tu.neve, b = this.brina, q = liscio(0.04, 0.8, b); if (N && b > 0.02) { // si vede presto e dappertutto: anche giacca, maniche e guanti, non solo i pantaloni
      N.testa = Math.max(N.testa, 0.3 * q); N.mani = Math.max(N.mani, 0.3 * q) } if (N) N.brina = q /* sulla stoffa è un velo suo (atleta.js), non grumi di neve: sfuma, non fa macchie */; if (N) N.bagnato = Math.max(N.bagnato, this.bagno)
    if (N && this.sua !== N) { this.sua = N; const passo = N.passo; N.passo = (...o) => { const r = passo.apply(N, o); if (this.brina > 0.02 && N.persa < 0.004) N.persa = 0; return r } } // la brina è incollata: non cade a grumi come la neve, se non cadendo o scrollandosi
    this.colora(this.bagno, sc); if (!this.L.nuoto) this.gocciola(tu, d, dt, sc)
  }
  /** L'acqua che cola dai punti veri del corpo, con la corsa di chi la perde; la brina già presa si crepa sui gomiti e sulle ginocchia di chi si muove, e cade a scagliette. */
  gocciola(tu, d, dt, sc) {
    const U = tu.punti, sp = this.L.gocce; if (!U?.manine || !(dt > 0)) return; const v = d.v ?? 0, a = d.corsa ?? d.rotta ?? 0, vx = Math.sin(a) * v, vz = -Math.cos(a) * v, suolo = d.y ?? tu.gruppo.position.y, C = this.colme ??= FONTI.map(() => Math.random())
    if (this.bagno > 0.02) for (let k = 0; k < FONTI.length; k++) if ((C[k] += dt * cola(FONTI[k], this.bagno, this.brina)) >= 1) { C[k] = caso(0, 0.25); fonte(FONTI[k], U, V); tu.gruppo.localToWorld(V); sp?.goccia(V.x, V.y, V.z, vx * 0.9, -0.15, vz * 0.9, caso(0.0035, 0.0065), suolo - 0.02); this.cadute = (this.cadute ?? 0) + 1 }
    const fx = sc?.fxAp; if (this.bagno > 0.05 && d.piedi && (this.sosta = (this.sosta ?? 0) + dt) > 0.5) { this.sosta = 0; for (const P of tu.piedi) { P.getWorldPosition(V); fx?.scarponi?.bagna(V.x, V.z, this.bagno * (1 - 0.7 * this.brina)) } } // sotto chi sta fermo i buchi delle gocce crescono
    if (this.brina > 0.3 && v > 0.4 && (this.scaglie = (this.scaglie ?? 0) + dt * 7 * this.brina * liscio(0.4, 3, v)) > 1) { this.scaglie = 0; const k = Math.random() * 4 | 0; V.copy(k < 2 ? U.gomiti[k] : U.ginocchia[k - 2]); tu.gruppo.localToWorld(V); for (let n = 0; n < 2; n++) fx?.sp?.lancia(V.x + caso(-0.04, 0.04), V.y, V.z + caso(-0.04, 0.04), vx * 0.7 + caso(-0.2, 0.2), caso(-0.1, 0.2), vz * 0.7 + caso(-0.2, 0.2), caso(0.003, 0.006), 0, suolo, 0.85, 0.8) }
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
