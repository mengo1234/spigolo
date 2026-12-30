// Sparo e sangue anche per chi ha già il suo modo di vivere: la gente dei rifugi (persone.js cade da sola) e gli animali (animali.js pure).
// Qui si aggiungono solo le ferite sulla pelle vera, le gocce e la pozza, con lo stesso sangue di tutti.
import * as THREE from 'three'
import { limita } from './corpo.js'
import { Carne } from './ferite-ossa.js'
import { IMPRONTA } from './animali-tracce.js'

import { puoMozzare, puoSquarciare } from './mozzato.js'

const V = new THREE.Vector3(), I = new THREE.Matrix4()
export class FestaColpita {
  constructor({ mondo, sangue, segna }) { Object.assign(this, { M: mondo, sangue, segna, lista: [] }) }
  trova(rif) { for (const g of this.M.persone?.gruppi ?? []) if (g.pronto) for (const p of g.gente) if (p.rif === rif) return p; return null }
  /** Dove si posano sangue e gocce: anche la pedana e il palco di un rifugio, non solo la neve sotto. */
  quota(x, z, terra) {
    for (const g of this.M.persone?.gruppi ?? []) { if (!g.pronto) continue; const e = g.G.matrixWorld.elements; if (Math.hypot(e[12] - x, e[14] - z) > 17) continue; V.set(x, e[13], z).applyMatrix4(I.copy(g.G.matrixWorld).invert()); return Math.max(terra, e[13] + g.suolo(V.x, V.z, null)) } return terra
  }
  /** Da chiamare prima che cada: la ferita è dove passa il colpo adesso. */
  colpita(rif, e) {
    const p = this.trova(rif); if (!p || !this.sangue.acceso || !(e.come === 'sparo' || (e.come === 'botto' && e.k > 0.45))) return null
    if (p.carne?.riga !== p.riga || !p.carne.viva) p.carne = new Carne(p.riga, () => p.maglie[1] ?? p.gruppo.maglia[2] ?? p.maglie[0], () => p.maglie)
    const l = Math.hypot(e.vx, e.vz) || 1, d = e.dir ? V.clone().set(e.dir.x, e.dir.y, e.dir.z) : new THREE.Vector3(e.vx / l, 0.05, e.vz / l), o = new THREE.Vector3(), da = (dx, y) => o.set(e.dir ? e.x : rif.x, e.dir ? e.y : rif.y + y * rif.alto / 1.76, e.dir ? e.z : rif.z).addScaledVector(d, -1.2).add(new THREE.Vector3(-d.z * dx, e.dir ? y : 0, d.x * dx))
    const F = this.segna(this.sangue, p.carne, da, d, e); if (F) { const q = this.lista.find((x) => x.p === p) ?? {}; Object.assign(q, { p, f: F.f, parte: F.parte, t: 0, pozza: 0, sx: undefined, lunga: 0, poco: undefined }); if (!this.lista.includes(q)) this.lista.push(q); q.monco = null; if (!rif.bambino && puoMozzare(e, F.parte)) { const Z = this.mozzati, [k, t] = Z.quale(e, F.parte, F.f), m = p.carne.maglia(); q.monco = Z.stacca(rif, { maglia: m, riga: p.riga, spec: p.spec, k, t, vx: e.vx, vy: e.vy ?? 0, vz: e.vz, visto: () => m.visible }) } if (!rif.bambino && puoSquarciare(e, F.parte) && F.parte === 'busto') { const m = p.carne.maglia(); if (F.f.g === m.geometry && this.mozzati.squarcia(rif, { maglia: m, riga: p.riga, i: F.f.i, vx: e.vx, vy: e.vy ?? 0, vz: e.vz, visto: () => m.visible })) q.monco ??= { osso: 'busto' } } } return F
  }
  /** Una botta forte (uno scontro con gli sci): il naso o dove ha battuto, poche gocce. */
  graffia(p, U) {
    if (!this.sangue.acceso) return; if (p.carne?.riga !== p.riga || !p.carne.viva) p.carne = new Carne(p.riga, () => p.maglie[1] ?? p.gruppo.maglia[2] ?? p.maglie[0], () => p.maglie); const F = this.sangue.sbuccia(p.carne, this.sangue.alViso(p.corpo.posa, p.gruppo.G.matrixWorld, new THREE.Vector3())); if (!F) return; const q = this.lista.find((x) => x.p === p) ?? {}; Object.assign(q, { p, f: F.f, parte: F.parte, t: 0, pozza: 0, sx: undefined, lunga: 0, poco: 0.4 }); if (!this.lista.includes(q)) this.lista.push(q)
  }
  passo(dt) {
    if (this.M.persone && !this.M.persone.graffia) this.M.persone.graffia = (p, U) => this.graffia(p, U)
    this.unisciAnimali(); if (!this.lista.length) return
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const q = this.lista[i], p = q.p, giu = p.rif.stato === 'giu'; q.t += dt; if (q.monco && p.fis) p.fis.dura = 1e9 // da lì non si rialza
      if (!p.gruppo.pronto || !p.carne.viva || p.rif.stato === 'festa' || p.rif.stato === 'via' || !this.sangue.acceso) { p.carne.lava(); this.lista.splice(i, 1); continue }
      if (p.dist > 90) continue; const w = this.sangue.dove(q.f, this.w ??= new THREE.Vector3()), h = w.y - this.quota(w.x, w.z, this.M.altezza(w.x, w.z)), v = p.fis ? Math.hypot(p.fis.vx, p.fis.vz) : 0, poco = q.poco ?? (q.parte === 'braccio' ? 0.55 : 1)
      if (giu && h < 0.34 && h > -0.3) { if (v > 0.25) this.sangue.striscia(q, w.x, w.z, limita(v / 5, 0.12, 1) * poco); if (q.t > 1.6 && v < 0.25 && !q.pozza) { q.pozza = 1; this.sangue.macchia(w.x, w.z, 0, 0.85 * poco, 0.75 * poco, undefined, 1, 5) } }
      else if (q.t < 25 && Math.random() < dt * (giu ? 12 : 5) * poco) this.sangue.gocciola(w)
    }
  }
  /** Le gocce e le pozze degli animali diventano queste: un sangue solo in tutto il mondo. */
  unisciAnimali() {
    const A = this.M.animali, T = A?.tracce; if (!T || T.unite) return; T.unite = true; const metti = T.metti.bind(T)
    T.metti = (tipo, x, z, r, verso, fondo) => {
      if (tipo === IMPRONTA.goccia) { this.sangue.macchia(x, z, 3, 0.16 + r * 3.2, undefined, undefined, 0.95); return metti(tipo, x, z, 0.001, verso, 0) }
      if (tipo === IMPRONTA.pozza) { let b = null, d = 3; for (const q of A.vivi) { const l = Math.hypot(q.x - x, q.z - z); if (l < d) { d = l; b = q } } const h = b?.C ? b.C.O.anca * b.k : 0.6; this.sangue.macchia(x, z, 0, 0.3 + 1.15 * h, 0.26 + h, undefined, 1, 9); return metti(tipo, x, z, 0.001, verso, 0) }
      return metti(tipo, x, z, r, verso, fondo)
    }
    T.allarga = () => {} // cresce da sola
  }
  via() { for (const q of this.lista) q.p.carne.lava(); this.lista.length = 0 }
}
