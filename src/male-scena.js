// Il sangue di chi gioca, quando il male è vero (male.js): il naso, la stoffa dove si è battuto, poche gocce e una macchia sulla neve.
// Riusa quello di tutti: sangue.js (neve, gocce), ferite.js (stoffa e pelle). Con l'interruttore spento non esce niente. Un'istanza sola, la tiene azione.js.
import * as THREE from 'three'

const V = new THREE.Vector3(), tra = (a, b) => a + Math.random() * (b - a)
/** Dove si macchia la stoffa, nelle misure del corpo a riposo: [altezza, quanto di lato, davanti (1), dietro (−1), è una gamba]. */
const STOFFA = { testa: [1.4, 0.02, 1, 0], busto: [1.12, 0.15, 0.3, 0], schiena: [1.25, 0.05, -1, 0], braccio: [1.36, 0.24, 0.2, 0], gamba: [0.5, 0.1, 1, 1] }

export class SangueMio {
  constructor(sangue) { this.sangue = sangue; this.perde = null }
  /** Le due maglie che si macchiano: la tuta e il viso. Cambiano se ci si riveste. */
  trova(tu) { if (this.di === tu.gruppo.children.length && this.tuta?.parent) return; this.di = tu.gruppo.children.length; this.tuta = this.viso = null; tu.gruppo.traverse((o) => { const u = o.isMesh && o.material?.userData; if (!u?.sangue) return; if (u.tuta) this.tuta ??= o; else if (u.viso) this.viso ??= o }) }
  /** Il vertice del viso più vicino a un punto a riposo. */
  pelle(m, x, y, z) { const P = m.geometry.attributes.position; let k = 0, dd = 9; for (let i = 0; i < P.count; i++) { const e = (P.getX(i) - x) ** 2 + (P.getY(i) - y) ** 2 + (P.getZ(i) - z) ** 2; if (e < dd) { dd = e; k = i } } return { x: P.getX(k), y: P.getY(k), z: P.getZ(k) } }
  stoffa(q, raggio) {
    const m = this.tuta; if (!m) return; const [h, largo, avanti, gamba] = STOFFA[q.dove === 'schiena' ? 'schiena' : q.parte.replace(/[SD]$/, '')], D = m.geometry.attributes.disegno, N = m.geometry.attributes.normal, l = -(q.lato || 1), y = h + tra(-0.05, 0.05); let k = -1, voto = -1e9 // nel disegno la destra è −x
    for (let i = 0; i < D.count; i += 2) { const w = D.getW(i); if (gamba ? w > 0.5 : w < 0.5) continue; const v = N.getZ(i) * avanti * 0.6 + N.getX(i) * l * (1 - Math.abs(avanti)) - Math.abs(D.getY(i) - y) * 7 - Math.abs(D.getX(i) - l * largo) * 6; if (v > voto) { voto = v; k = i } }
    if (k >= 0) this.sangue.segna(m, { x: D.getX(k), y: D.getY(k), z: D.getZ(k) }, raggio, 0, raggio * 1.6)
  }
  colpo(q, d, tu, terra) {
    const S = this.sangue, u = Math.sin(d.corsa ?? d.rotta), w = -Math.cos(d.corsa ?? d.rotta), p = this.punto(q.parte, tu), f = q.quanto
    if (q.parte === 'testa' && this.viso) { // dal naso, o da un taglio sullo zigomo
      const naso = Math.random() < 0.65; S.segna(this.viso, naso ? this.pelle(this.viso, 0.007 * q.lato, 1.606, 0.12) : this.pelle(this.viso, -0.04 * q.lato, 1.612, 0.09), naso ? 0.013 : 0.016, naso ? 0 : 2, 0.045 + 0.03 * f)
      if (f > 0.6) this.stoffa(q, 0.03)
    } else this.stoffa(q, 0.035 + 0.05 * f)
    S.macchia(p.x, p.z, 3, 0.2 + 0.16 * f, undefined, undefined, 0.9); for (let i = 0; i < 1 + 4 * f; i++) S.gocciola(V.set(p.x, Math.max(p.y, terra + 0.1), p.z), u * d.v * tra(0.1, 0.5) + tra(-1, 1), w * d.v * tra(0.1, 0.5) + tra(-1, 1))
    if (d.v > 5 && f > 0.6) S.macchia(p.x + u * 0.3, p.z + w * 0.3, 1, 0.22 + 0.16 * f, 0.34 + 0.26 * f, Math.atan2(-u, w), 0.7)
    this.perde = { parte: q.parte, f, t: 0, pozza: false }
  }
  /** Dov'è adesso nel mondo quella parte del corpo. */
  punto(parte, tu) { const U = tu.punti ?? {}, i = parte.endsWith('D') ? 1 : 0, p = parte === 'testa' ? U.testa : parte === 'busto' ? U.petto : parte.startsWith('braccio') ? U.gomiti?.[i] : U.ginocchia?.[i]; this.p ??= new THREE.Vector3(); if (p?.isVector3) tu.gruppo.localToWorld(this.p.copy(p)); else this.p.copy(tu.gruppo.position).y += 0.7; return this.p }

  passo(d, tu, quota, dt) {
    const M = d.male; if (!M) { if (this.sporco) { this.sporco = false; this.lava() } this.perde = null; return }
    if (M.nuove.length) { this.trova(tu); for (const q of M.nuove.splice(0)) if (q.sangue && this.sangue.acceso && q.da === undefined) { this.colpo(q, d, tu, quota(d.x, d.z)); this.sporco = true } } // `da`: un colpo arrivato da fuori, il suo sangue lo mette chi l'ha tirato
    const G = this.perde; if (!G) return; if (!this.sangue.acceso) { this.perde = null; return }
    G.t += dt; const p = this.punto(G.parte, tu), terra = quota(p.x, p.z), giu = p.y - terra < 0.45
    if (d.caduta && giu && d.v > 1.2) { if (Math.random() < dt * 5 * G.f) this.sangue.macchia(p.x, p.z, 3, 0.1 + 0.14 * Math.random(), undefined, undefined, 0.8) } // scivolando ne resta qualche goccia, non una striscia: è una caduta, non uno sparo
    else if (d.caduta && giu && !G.pozza) { G.pozza = true; this.sangue.macchia(p.x, p.z, 0, 0.1 + 0.16 * G.f, undefined, undefined, 0.9, 5) } // fermo a terra: si allarga piano
    else if (Math.random() < dt * 2.6 * G.f * Math.exp(-G.t / 9)) this.sangue.gocciola(p, Math.sin(d.rotta) * d.v * 0.8, -Math.cos(d.rotta) * d.v * 0.8)
    if (G.t > 25) this.perde = null
  }
  lava() { for (const m of [this.tuta, this.viso]) if (m) this.sangue.pulisci(m) }
}
