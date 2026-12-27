// Sbatti contro una cosa innevata e la neve viene giù: a tutte le cose del gioco, senza che nessuna debba saperlo.
// Ogni colpo passa da `urti.suona` (src/urti.js): da lì arriva qui dove, quanto forte e quanto è alta la cosa. Succedono tre cose insieme:
//   · la neve si stacca davvero: src/luce.js legge le ultime scosse e lì la toglie, con l'orlo sbriciolato; ricresce nevicando;
//   · subito cadono zollette e grani, e per un secondo ne continua a scendere, sempre più fine;
//   · un velo di farina resta per aria e se ne va col vento.
// Se di neve lì non ce n'è (sereno, appena scrollata, al coperto) non cade niente. I rami hanno già la loro, più ricca: src/neve-rami.js.
import * as THREE from 'three'
import { LUCE } from './luce.js'
import { GRANELLO, NUVOLA } from './spruzzi.js'
import { VENTO } from './vento.js'
import { perLivello } from './qualita.js'

/** Quanta roba cade da un colpo forte su una cosa grande come una persona, con la neve al massimo. */
export const SCROLLA = { grani: 90, veli: 12, zolle: 14 }
perLivello(SCROLLA, { leggera: { grani: 26, veli: 4, zolle: 4 }, media: { grani: 55, veli: 8, zolle: 8 }, ultra: { grani: 170, veli: 20, zolle: 26 } })
export const RICORDA = LUCE.uSpoglie.value.length // le ultime scosse che si vedono; le più vecchie si riempiono da sole
const DURA = 1.15, tra = (a, b) => a + (b - a) * Math.random(), limita = (v, a, b) => Math.min(b, Math.max(a, v)), quante = (n) => Math.floor(n + Math.random())

export class Scrollata {
  constructor(N) { this.N = N; this.ap = N.ap; this.scosse = []; this.cadono = [] }
  /** Quanta neve manca ancora in quel punto, 0..1. */
  spoglio(x, y, z) { let m = 0; for (const s of this.scosse) { if (y < s.y + 0.1 || y > s.y + 2.8 * s.r) continue; const l = Math.hypot(x - s.x, z - s.z); m = Math.max(m, limita((s.r * s.k - l) / (0.35 * s.r), 0, 1)) } return m }
  /** x, z: dove · base: la quota da cui parte la cosa · alto, largo: metri · forza 0..1 · (vx, vz): da che parte va il colpo. Torna quanta ne è caduta. */
  scuoti(x, z, { base = this.ap.altezza(x, z), alto = 1.1, largo = 0.45, forza = 0.5, vx = 0, vz = 0 } = {}) {
    const N = this.N; if (N.posata < 0.03 || !(forza >= 0.04) || !Number.isFinite(x + z + base)) return 0
    const y = base + alto * 0.6, n = N.posata * Math.sqrt(limita(forza, 0, 1)) * (1 - this.spoglio(x, y, z)); if (n < 0.03) return 0
    this.scosse.push({ x, y: base, z, // per terra no: lì la neve ci cade
      r: Math.max(0.5, largo + 0.35, alto * 0.42) * (0.65 + 0.5 * forza), k: 1, da: N.scesa }); if (this.scosse.length > RICORDA) this.scosse.shift(); this.manda()
    const q = { x, z, base, alto, largo, vx, vz, n: n * limita(0.35 + alto * largo * 0.9, 0.4, 2.2), t: 0 }; this.lascia(q, 0.45, true); this.cadono.push(q); if (this.cadono.length > 6) this.cadono.shift(); return n
  }
  /** Una parte della neve che si stacca: `quota` di quella che c'è; subito = il colpo, dopo = quella che continua a scivolare giù. */
  lascia(q, quota, subito) {
    const fx = this.ap.fx, sp = fx?.sp; if (!sp) return; const u = this.N.umida, k = q.n * quota, tira = 0.5 + 2 * VENTO.qui
    const dove = () => { const a = Math.random() * 6.283, r = q.largo * Math.sqrt(Math.random()), h = Math.random(); return [q.x + Math.cos(a) * r, q.base + q.alto * (1 - 0.6 * h * h), q.z + Math.sin(a) * r, Math.cos(a), Math.sin(a)] } // quasi tutta sta in cima
    const terra = q.base - 0.04, via = subito ? 0.5 : 0.12
    for (let i = quante(SCROLLA.grani * k); i > 0; i--) { const [x, y, z, a, b] = dove(); sp.lancia(x, y, z, a * tra(0.1, 0.9) * via * 2 + q.vx * via * tra(0.1, 0.6), tra(-0.5, subito ? 0.9 : 0), b * tra(0.1, 0.9) * via * 2 + q.vz * via * tra(0.1, 0.6), tra(0.007, 0.024), GRANELLO, terra, 1, 0.7) }
    for (let i = quante(SCROLLA.veli * k * (1 - 0.7 * u)); i > 0; i--) { const [x, y, z, a, b] = dove(); sp.lancia(x + a * 0.16, y, z + b * 0.16, a * 0.35 + VENTO.x * tira * 0.5 + q.vx * via * 0.35, tra(-0.6, 0.15), b * 0.35 + VENTO.z * tira * 0.5 + q.vz * via * 0.35, tra(0.09, 0.2), NUVOLA, terra, 0.6, tra(0.35, 0.6)) }
    if (subito) for (let i = quante(SCROLLA.zolle * q.n * (0.8 + 0.6 * u)); i > 0; i--) { const [x, y, z, a, b] = dove(); fx.zolle?.lancia(x, y, z, a * tra(0.1, 0.8) + q.vx * tra(0.05, 0.3), tra(-0.3, 0.5), b * tra(0.1, 0.8) + q.vz * tra(0.05, 0.3), 0.009 + 0.05 * Math.random() ** 3 * (1 + 0.5 * u), 7) }
  }
  /** Un botto scrolla anche chi lo prende: la neve che aveva su spalle e casco gli cade di dosso. d: chi scia, k 0..1. */
  daDosso(d, k) {
    const C = this.ap.fx?.corpo; if (!(C?.posata > 0.04) || k < 0.1) return 0
    const n = C.posata * limita(k, 0, 1) * 0.8, a = d.corsa ?? d.rotta ?? 0; C.posata -= n; const y = C.gruppo?.position.y ?? this.ap.altezza(d.x, d.z)
    const q = { x: d.x, z: d.z, base: y, alto: 1.65, largo: 0.3, vx: Math.sin(a) * Math.min(8, d.v), vz: -Math.cos(a) * Math.min(8, d.v), n: n * 0.8, t: 0 }; this.lascia(q, 0.6, true); this.cadono.push(q); if (this.cadono.length > 6) this.cadono.shift(); return n
  }
  passo(dt) {
    for (let i = this.cadono.length - 1; i >= 0; i--) { const q = this.cadono[i], a = q.t; q.t += dt; const f = (t) => { const u = Math.min(1, t / DURA); return 1 - (1 - u) * (1 - u) }; this.lascia(q, 0.55 * (f(q.t) - f(a)), false); if (q.t >= DURA) this.cadono.splice(i, 1) }
    if (this.fuoco && (this.fuoco.t -= dt) < 0) { this.fuoco = null; this.manda() }
    if (!this.scosse.length) return
    const scesa = this.N.scesa; for (const s of this.scosse) s.k = Math.max(0, 1 - (scesa - s.da) / 0.35); if (this.N.posata < 0.01) this.scosse.length = 0; else this.scosse = this.scosse.filter((s) => s.k > 0); this.manda()
  }
  /** Un fuoco acceso lì: attorno la neve non si posa. Va ridetto almeno ogni due secondi, e ne vale uno per volta: quello che si ha vicino. */
  calore(x, y, z, r = 1) { const nuovo = !this.fuoco || Math.hypot(this.fuoco.x - x, this.fuoco.z - z) > 0.2; this.fuoco = { x, y, z, r, k: 1, t: 2 }; if (nuovo) this.manda() }
  manda() { const V = LUCE.uSpoglie.value, f = this.fuoco ? 1 : 0; for (let i = 0; i < V.length; i++) { const s = i < f ? this.fuoco : this.scosse[this.scosse.length - 1 - i + f]; if (s) V[i].set(s.x, s.y, s.z, s.r * s.k); else V[i].w = 0 } }
}
