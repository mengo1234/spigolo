// La fiaccolata senza nessuno: all'imbrunire nove lanterne su slittini scendono in fila per la pista. Chi resta nella scia le accende una a una; in fondo salgono in cielo.
// Se le accendi tutte, lassù si mettono a stella. Se tiri dritto, scendono lo stesso e in cielo ne vanno tre. Fatto «fiaccolata»: { stato: 'parte'|'accesa'|'vola', n, x, y, z, premio }.
import * as THREE from 'three'
import { conCalma } from './scolpito.js'
import { asta, cuci, di, maglia, scatola } from './aereo-materia.js'
import * as F from './strane-forme.js'
import { limita, liscio } from './aereo-volo.js'
const { PI, sin, cos, hypot, min, max } = Math
export const LANTERNE = { quante: 9, accese: 3, passo: 4.6, ogni: 2.4, lunga: 430, scia: 20 }

export class Lanterne {
  constructor(R) { this.R = R; this.id = 'fiaccolata'; this.peso = 3; this.riposo = 1500; this.stato = 'no' }
  get attivo() { return this.stato !== 'no' }
  adatto(k) { return k.ora > 16.4 && k.ora < 20.5 && !['bufera', 'nebbia'].includes(k.tempo) && k.zona === 'pista' }
  inizia(k) {
    const { R } = this, q = R.vie.qui(k.d.x, k.d.z, 300); if (!q || q.s < 60) return false; const s = q.s - 45, fine = min(q.v.lunga - 6, q.s + LANTERNE.lunga); if (!R.vie.sgombra(q.v, s, fine)) return false
    Object.assign(this, { via: q.v, s, fine, mio: q.s, stato: 'scende', t: 0, n: LANTERNE.accese, scia: 0, v: 8, vicino: 0, P: Array.from({ length: LANTERNE.quante }, (_, i) => ({ x: 0, y: 0, z: 0, giro: 0, luce: i < LANTERNE.accese ? 1 : 0 })) }); this.disponi(0); this.dici('parte'); return true
  }
  dici(stato, altro = {}) { const p = this.P[0]; this.R.manda('fiaccolata', { stato, n: this.n, x: p.x, y: p.y, z: p.z, ...altro }) }
  disponi(dt) { const { R, via } = this, ampio = min(5, via.w * 0.22), o = this.o ??= {}; this.P.forEach((p, i) => { const s = max(0, this.s - i * LANTERNE.passo); R.vie.punto(via, s, ampio * sin(s * 0.055), o); const x = o.x, z = o.z; if (p.x || p.z) { const a = Math.atan2(x - p.x, z - p.z); if (hypot(x - p.x, z - p.z) > 0.01) p.giro += Math.atan2(sin(a - p.giro), cos(a - p.giro)) * min(1, dt * 8) } p.x = x; p.z = z; p.y = R.M.altezza(x, z); p.luce += ((i < this.n ? 1 : 0.06) - p.luce) * min(1, dt * 2) }) }
  passo(dt, k) {
    if (this.stato === 'no') return; const { R, via } = this, d = k.d; this.t += dt
    if (this.stato === 'scende') {
      this.mio = R.vie.segui(via, this.mio, d.x, d.z, 40); const fuori = R.vie.scarto, coda = this.s - (LANTERNE.quante - 1) * LANTERNE.passo, dietro = coda - this.mio
      // ti superano, poi tengono il tuo passo finché ci sei; se non vieni vanno per conto loro
      const segue = dietro > -45 && dietro < 90 && fuori < 25, v = dietro < 6 ? limita((d.v ?? 0) + 4, 9, 18) : segue ? limita((d.v ?? 0) * 0.9 + (12 - dietro) * 0.12, 4.5, 15) : 7.5; this.v += (v - this.v) * min(1, dt * 1.2); this.s += this.v * dt; this.disponi(dt)
      if (k.interagisce && dietro > 0 && dietro < LANTERNE.scia && fuori < via.w / 2 + 3 && d.v > 2.5) { if ((this.scia += dt) > LANTERNE.ogni && this.n < LANTERNE.quante) { this.scia = 0; this.n++; this.dici('accesa') } } else this.scia = max(0, this.scia - dt * 0.5)
      if (this.s > this.fine) { this.stato = 'vola'; this.t = 0; const p = this.P[0], D = hypot(p.x - d.x, p.z - d.z), a = this.P.length; this.da = this.P.map((q) => ({ ...q })); this.centro = [this.P[a >> 1].x, this.P[a >> 1].y, this.P[a >> 1].z]; this.dici('vola', { dist: D, premio: this.n > LANTERNE.accese && D < 160 ? (this.n - LANTERNE.accese) * 2 + (this.n === LANTERNE.quante ? 12 : 0) : 0 }) }
    } else if (this.stato === 'vola') {
      const w = R.soffio(this.centro[0], this.centro[2], 20), wx = w[0] * 0.3, wz = w[2] * 0.3, t = this.t, tutte = this.n === LANTERNE.quante, u = tutte ? liscio(5, 13, t) : 0, fx = d.x - this.centro[0], fz = d.z - this.centro[2], l = hypot(fx, fz) || 1; this.verso ??= [fz / l, -fx / l]
      this.P.forEach((p, i) => { if (i >= this.n) { p.luce *= 1 - min(1, dt); return } const q = this.da[i], e = max(0, t - i * 0.5), su = 1.15 * e * liscio(0, 3, e), a = i ? (i - 1) / 8 * 2 * PI : 0, r = i ? (i % 2 ? 6 : 2) : 0, L = r * sin(a) * 1.4, H = 24 + t * 0.55 + r * cos(a) * 1.4; p.x = q.x + wx * e * (1 - u) + (this.centro[0] + wx * t + this.verso[0] * L - q.x) * u; p.z = q.z + wz * e * (1 - u) + (this.centro[2] + wz * t + this.verso[1] * L - q.z) * u; p.y = q.y + su * (1 - u) + (this.centro[1] + H - q.y) * u; p.luce = 1 - liscio(34, 42, t) })
      if (t > 42) this.chiudi()
    }
  }
  crea() { const { R } = this; this.g = new THREE.Group(); this.g.name = 'fiaccolata'; this.g.userData.senzaPiede = true; this.L = Array.from({ length: LANTERNE.quante }, () => { const c = new THREE.Group(), l = new THREE.Mesh(F.lanterna(), F.materiale('liscia', { acceso: 1 })), s = maglia(slitta()), a = F.alone('#ffa24a', 4.2), t = F.alone('#ff9a40', 6); l.position.y = 0.26; a.position.y = 0.7; t.position.y = 0.1; t.scale.set(6, 1.6, 1); l.castShadow = true; c.add(l, s, a, t); this.g.add(c); return { c, l, s, a, t } }); R.scena.add(this.g) }
  disegna(dt, camera) {
    if (this.stato === 'no') { if (this.g) this.g.visible = false; return } if (!this.g) this.crea(); this.g.visible = true; const vola = this.stato === 'vola', t = this.R.t ?? this.t
    this.P.forEach((p, i) => { const { c, l, s, a, t: terra } = this.L[i]; c.position.set(p.x, p.y, p.z); c.rotation.y = p.giro; const su = vola && i < this.n, tremola = 1 + 0.10 * sin(this.t * 11 + i * 3) + 0.06 * sin(this.t * 23 + i); l.material.userData.U.uAcceso.value = p.luce * tremola; l.rotation.z = 0.07 * sin(this.t * 2.2 + i); s.visible = !su; if (su) l.position.y = 0.26; a.material.opacity = p.luce * tremola * 0.75; a.scale.setScalar(4.2 + (su ? 2 : 0)); terra.visible = !su; terra.material.opacity = 0.35 * p.luce; c.visible = !(su && p.luce < 0.02) })
    if (!vola && hypot(this.P[0].x - camera.position.x, this.P[0].z - camera.position.z) < 90) for (const p of this.P) if (this.R.caso() < dt * 12) this.R.polvere?.lancia(p.x, p.y + 0.05, p.z, 0, 0.6, 0, 0.16)
  }
  chiudi() { this.stato = 'no'; this.verso = null; if (this.g) this.g.visible = false }
}
/** Uno slittino di frassino: pattini curvati col ferro sotto, traverse, assicelle con un po' di neve, la corda per tirarlo. */
const slitta = conCalma(() => {
  const P = [], F2 = '#a8733f'; for (const l of [-1, 1]) {
    const Q = []; for (let i = 0; i <= 12; i++) { const u = i / 12; Q.push([l * (0.26 - 0.03 * max(0, u - 0.7)), 0.045 + 0.26 * max(0, u - 0.66) ** 1.7 / 0.16, -0.55 + 1.24 * u]) } di('legno'); for (let i = 0; i < 12; i++) P.push(asta(Q[i], Q[i + 1], 0.024, F2, 1, 8)); di('zinco'); for (let i = 0; i < 11; i++) P.push(asta([Q[i][0], Q[i][1] - 0.026, Q[i][2]], [Q[i + 1][0], Q[i + 1][1] - 0.026, Q[i + 1][2]], 0.008, '#aeb5ba', 1, 5))
    di('legno'); for (const z of [0.25, -0.35]) P.push(asta([l * 0.26, 0.05, z], [l * 0.23, 0.20, z], 0.018, F2, 1, 8)); di('corda'); P.push(asta([l * 0.25, 0.27, 0.68], [0, 0.17, 0.98], 0.008, '#c23a2e', 1, 6))
  }
  di('legno'); for (const z of [0.25, -0.35]) P.push(scatola(0.52, 0.03, 0.04, F2, [0, 0.185, z])); di('legno', 0.45); for (let i = 0; i < 5; i++) P.push(scatola(0.095, 0.018, 0.98, i % 2 ? '#c08f58' : '#cb9c66', [-0.23 + i * 0.115, 0.21, -0.05], [0, 0, 0], 0.006)); return cuci(P)
})
