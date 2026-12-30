// Quando le botte vanno avanti: il naso che sanguina, lo zigomo che si apre, le gocce sulla neve, i polsini sporchi. E chi a terra ne prende ancora non si rialza più.
// Il sangue è quello di tutti (sangue.js, ferite-ossa.js) e segue lo stesso interruttore; qui c'è solo quanto ne esce da un pugno: poco, e mai come da uno sparo.
// Bambini e scuola di sci non arrivano mai qui (`protetto`, lotta.js); un carabiniere resta giù e poi si rialza.
import * as THREE from 'three'
import { Carne } from './ferite-ossa.js'
import { INDICE as I } from './persone-corpo.js'

const a = new THREE.Vector3(), b = new THREE.Vector3(), fra = (x, y) => x + Math.random() * (y - x)
const MALE = { jab: 0.5, diretto: 1, gancio: 1.25, corpo: 0.4, spinta: 0, calcio: 1.35 }
/** Le ferite del viso, una dopo l'altra: [da quanto male, x (+ dalla sua sinistra), y, quanto larga, quanto cola]. */
const VISO = [[0.8, 0.005, 0.045, 0.024, 0.075], [1.9, 0.05, 0.07, 0.022, 0.05], [3.2, -0.012, 0.02, 0.034, 0.10]]

export class Pestaggio {
  constructor(v, az) { this.v = v; this.az = az; this.S = az?.sangue; this.danno = this.viso = this.ferite = 0; this.perde = 0; this.t = 0; this.soglia = 4 + 2.2 * v.R.I.robusto; this.pozza = null; const o = v.o ?? v.p; this.pelle = v.p ? (v.p.carne?.riga === v.p.riga ? v.p.carne : (v.p.carne = new Carne(v.p.riga, () => v.p.maglie[1] ?? v.p.gruppo.maglia[2] ?? v.p.maglie[0]))) : o.carne ?? new Carne(o.riga, () => o.maglie[o.L] ?? o.maglie[1]) }
  /** Un punto del viso nel mondo, a `z` metri davanti al centro della testa. */
  faccia(x, y, z, o) { const q = this.q ??= { x: 0, y: 0, z: 0 }; this.v.c.posa.punto(q, I.Head, x, y, z); this.v.fuori(q); return o.set(q.x, q.y, q.z) }
  /** Un colpo arrivato. x, z: il verso; torna vero se è stato l'ultimo. */
  colpo(che, dove, x, z) {
    const S = this.S, R = this.v.R, k = MALE[che] ?? 0.5, testa = dove === 'testa'; if (this.morto) { if (testa && this.viso > 1) this.gocce(3, x, z, 0.6); return false }
    this.danno += k * fra(0.85, 1.15) * (testa ? 1.15 : dove === 'braccio' || dove === 'gamba' ? 0.35 : 0.9); if (testa) this.viso += k; else if (R.giu && che === 'calcio' && this.danno > 0.55 * this.soglia) this.viso += 0.45 // a forza di calci il sangue viene alla bocca
    if (!R.giu) this.danno = Math.min(this.danno, this.soglia - 1.9) // in piedi si va a terra, non si muore: conta quello che fai dopo
    if (S?.acceso) {
      while (this.ferite < VISO.length && this.viso >= VISO[this.ferite][0]) { const [, fx, y, r, cola] = VISO[this.ferite++], s = fx > 0.02 ? Math.sign(R.lato || 1) : 1; this.faccia(fx * s, y, 0.4, a); this.faccia(fx * s, y, 0, b); b.sub(a).normalize(); S.ferisci(this.pelle, a, b, { raggio: r / 0.7, esce: false, cola }) }
      if (this.viso > 0.75 && (testa || (R.giu && this.danno > 0.55 * this.soglia))) { this.perde = Math.min(1, this.perde + 0.3 * k); this.gocce(2 + 5 * k * Math.min(1, this.viso / 3), x, z, k); this.t = 0; if (testa && k >= 1 && this.viso > 1.8) { this.faccia(0, 0.05, 0.1, a); S.macchia(a.x + x * fra(0.45, 0.8), a.z + z * fra(0.45, 0.8), 1, fra(0.16, 0.26), fra(0.3, 0.5), Math.atan2(-x, z), 0.75) } }
    }
    return !this.v.n?.servizio && this.danno >= this.soglia && R.giu
  }
  /** Le gocce saltano dalla bocca nel verso del colpo, larghe e basse. */
  gocce(n, x, z, k) { const S = this.S; if (!S?.acceso) return; this.faccia(0, 0.04, 0.12, a); for (let i = 0; i < n && S.volo.length < 90; i++) { const v = fra(0.5, 2.6) * (0.6 + 0.4 * k); S.volo.push({ x: a.x, y: a.y, z: a.z, vx: x * v + fra(-0.5, 0.5), vy: fra(0, 1.3), vz: z * v + fra(-0.5, 0.5), r: 0.35 + 0.75 * Math.random() ** 2, segna: i % 2 === 0, piccola: true }) } }
  muore() { this.morto = true; this.perde = Math.max(this.perde, 0.35) }

  passo(dt) {
    this.t += dt; if (!this.morto) this.danno = Math.max(0, this.danno - dt * 0.035); const S = this.S, R = this.v.R, A = R.A; if (!S?.acceso || this.perde < 0.02) return
    if (!this.morto) this.perde *= Math.exp(-dt / 16); const giu = R.giu && A?.a
    if (!giu) { this.pozza = null; if (Math.random() < dt * 3.4 * this.perde) { this.faccia(0, 0.03, 0.115, a); S.gocciola(a, R.vx * 0.7, R.vz * 0.7) } return }
    // fermo a terra: la neve sotto il viso si imbeve piano; se il corpo si sposta, resta il segno
    this.faccia(0, 0.03, 0.09, a); const q = this.pozza; if (A.t < A.a + 0.7) return
    if (!q || Math.hypot(q.x - a.x, q.z - a.z) > 0.28) { if (q) S.striscia(q.s, a.x, a.z, 0.12); this.pozza = { x: a.x, z: a.z, s: { sx: a.x, sz: a.z }, morto: this.morto }; const r = 0.13 + 0.16 * Math.min(1, this.viso / 4); S.macchia(a.x, a.z, 0, r, undefined, undefined, 0.95, 5); this.pozza.morto = false }
    else if (this.morto && !q.morto) { q.morto = true; S.macchia(a.x, a.z, 0, 0.36 + 0.14 * Math.min(1, this.viso / 5), undefined, undefined, 1, 24) } // qui non si ferma: si allarga per mezzo minuto
  }
  /** Se il corpo torna a chi lo muoveva, le macchie se ne vanno con lui. */
  via() { this.pelle?.lava?.() }
}

/** I tuoi polsini: si sporcano una volta sola per mano. tu: lo sciatore della scena. */
export function polsino(az, tu, mano, sporche) {
  const S = az?.sangue, m = az && (az.tuta ??= az.cerca()); if (!S?.acceso || !m) return; if (m.material.userData.sangue.posti.every((q) => !q.w)) sporche.clear(); if (sporche.has(mano)) return; sporche.add(mano); const D = m.geometry.attributes.disegno; if (!D) return; const s = mano ? -1 : 1; let k = -1, voto = -1e9 // nel disegno la destra è −x
  for (let i = 0; i < D.count; i += 2) { if (D.getW(i) < 0.5) continue; const v = D.getX(i) * s; if (v > voto) { voto = v; k = i } } if (k >= 0) S.segna(m, { x: D.getX(k), y: D.getY(k), z: D.getZ(k) }, 0.055, 0, 0.03)
}
