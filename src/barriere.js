// Quello che ferma chi scia: le reti rosse a bordo pista, i paramassi, il guardrail, le staccionate e i basamenti delle stazioni.
// Chi le costruisce lascia scritto nel gruppo dove passano (userData.muri: { p: [[x, z], …], tipo, alto, chiuso }); qui si raccolgono
// una volta sola e si guarda soltanto nella casella dove ti trovi. Rete: cede, si gonfia e ti tiene. Ferro e legno: se arrivi forte cadi, se no rimbalzi.
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { sogliaUrto } from './aiuto.js'

const CASELLA = 12, RAGGIO = 0.38, limita = (v, a, b) => Math.min(b, Math.max(a, v)), chiave = (i, j) => i * 8192 + j

export class Barriere {
  /** `libero(x, z)`: dove si deve passare comunque (percorsi segreti). */
  constructor(scena, altezza, libero = () => false) {
    Object.assign(this, { altezza, celle: new Map(), tese: new Set(), lista: [], fermo: 0, lascia: 0, tPrima: 0 })
    const v = new THREE.Vector3(); scena.updateMatrixWorld()
    scena.traverse((o) => {
      for (const m of o.userData.muri ?? []) {
        const P = m.p.map(([x, z]) => { v.set(x, 0, z).applyMatrix4(o.matrixWorld); return [v.x, v.z] }), n = P.length
        for (let i = 0; i + 1 < n + (m.chiuso ? 1 : 0); i++) {
          const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), pezzi = Math.max(1, Math.ceil(L / CASELLA))
          for (let k = 0; k < pezzi; k++) {
            const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = q(k / pezzi), B = q((k + 1) / pezzi)
            if (libero(...A) || libero(...B) || libero((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) continue
            const s = { ax: A[0], az: A[1], bx: B[0], bz: B[1], tipo: m.tipo, alto: m.alto ?? 1.2, maglia: m.maglia, dentro: o }; this.lista.push(s)
            for (let I = Math.floor((Math.min(A[0], B[0]) - 1) / CASELLA); I <= Math.floor((Math.max(A[0], B[0]) + 1) / CASELLA); I++) for (let J = Math.floor((Math.min(A[1], B[1]) - 1) / CASELLA); J <= Math.floor((Math.max(A[1], B[1]) + 1) / CASELLA); J++) { const c = chiave(I, J); (this.celle.get(c) ?? this.celle.set(c, []).get(c)).push(s) }
          }
        }
      }
    })
  }
  /** Andando da (x0, z0) a (x, z) si tocca qualcosa? `y` è la quota degli sci: saltando si passa sopra. */
  tocca(x0, z0, x, z, y = -1e9) {
    const V = this.celle.get(chiave(Math.floor(x / CASELLA), Math.floor(z / CASELLA))); if (!V) return null
    let meglio = null, min = RAGGIO
    for (const s of V) {
      const dx = s.bx - s.ax, dz = s.bz - s.az, D = dx * dx + dz * dz || 1e-6, L = Math.sqrt(D), t = limita(((x - s.ax) * dx + (z - s.az) * dz) / D, 0, 1), px = s.ax + dx * t, pz = s.az + dz * t
      const prima = ((x0 - s.ax) * dz - (z0 - s.az) * dx) / L, ora = ((x - s.ax) * dz - (z - s.az) * dx) / L, passa = prima * ora < 0 && ((k) => k > -0.02 && k < 1.02)(((x0 + (x - x0) * prima / (prima - ora) - s.ax) * dx + (z0 + (z - z0) * prima / (prima - ora) - s.az) * dz) / D)
      const d = passa ? -Math.abs(ora) : Math.hypot(x - px, z - pz); if (d >= min || y > this.altezza(px, pz) + s.alto || s.varchi?.some(([a, b]) => Math.hypot(a - px, b - pz) < 0.95)) continue
      let nx = x0 - px, nz = z0 - pz, m = Math.hypot(nx, nz); if (passa || m < 0.02) { const l = Math.sign(prima) || 1; nx = dz / L * l; nz = -dx / L * l } else { nx /= m; nz /= m }
      if (!passa && (x - x0) * nx + (z - z0) * nz > 0) continue // te ne stai già andando
      min = d; meglio = { s, px, pz, nx, nz }
    }
    return meglio
  }
  /** Ferma la discesa `d` che era in (x0, z0). Restituisce true se ha toccato. */
  ferma(d, x0, z0, dt, massima = null) {
    if (this.lascia > 0) { this.lascia -= dt; return false } // incastrato fra due pezzi: dopo un po' ti lascia andare
    if (Math.hypot(d.x - x0, d.z - z0) > 4) return false // ti hanno appena spostato
    let toccata = false
    for (let giro = 0; giro < 2; giro++) {
      const b = this.tocca(x0, z0, d.x, d.z, d.y ?? undefined); if (!b) break
      toccata = true; const dove = d.corsa ?? d.rotta, vx = Math.sin(dove) * d.v, vz = -Math.cos(dove) * d.v, vn = Math.max(0, -(vx * b.nx + vz * b.nz)), tx = -b.nz, tz = b.nx, vt = vx * tx + vz * tz, rete = b.s.tipo === 'rete'
      d.x = b.px + b.nx * (RAGGIO + 0.02); d.z = b.pz + b.nz * (RAGGIO + 0.02)
      if (rete && vn > 1.2 && b.s.maglia) this.gonfia(b, Math.min(1, vn * 0.085))
      if (this.urti?.barriera(d, b, vn, vx / (d.v || 1), vz / (d.v || 1))) { d.v *= 0.62; this.urti.suChi(d, vn * 0.38, b.nx, b.nz); break } // sfondata: src/urti.js
      const forte = vn > (rete ? 1.7 : 1) * sogliaUrto(d); if (vn > 1.5) this.colpo = { v: vn, tipo: b.s.tipo }
      if (d.caduta) { d.v = rete ? Math.min(d.v, 0.6) : Math.abs(vt) * 0.7; if (d.v > 0.3) d.rotta = Math.atan2(tx * vt, -tz * vt); break }
      let lungo = Math.abs(vt) > 0.4 ? Math.sign(vt) : massima === null ? 1 : Math.sign(Math.sin(massima) * tx - Math.cos(massima) * tz) || 1, via = rete ? 0.12 : vn * 0.4 / Math.max(1.5, Math.abs(vt))
      const ux = tx * lungo + b.nx * Math.min(1.2, via), uz = tz * lungo + b.nz * Math.min(1.2, via)
      if (forte && cadi(d, 'urto')) { d.v = rete ? Math.min(3, d.v * 0.25) : Math.min(5, d.v * 0.45) } else { if (forte) d.eventi?.push({ tipo: 'urto' }); d.v = Math.max(1.6, rete ? Math.abs(vt) * (1 - Math.min(0.5, vn * 0.06)) : Math.hypot(vt * 0.9, vn * 0.4)) }
      d.rotta = Math.atan2(ux, -uz); d.corsa = undefined; d.derapata = 0
    }
    this.fermo = toccata ? this.fermo + dt : Math.max(0, this.fermo - dt * 0.5); if (this.fermo > 3.5) { this.fermo = 0; this.lascia = 1.2 }
    return toccata
  }

  // ───────── La maglia che cede dove la prendi e poi torna tesa
  gonfia(b, quanto) {
    const o = b.s.maglia, P = o.geometry.attributes.position; o.userData.tesa ??= P.array.slice()
    const c = new THREE.Vector3(b.px, 0, b.pz), n = new THREE.Vector3(b.px - b.nx, 0, b.pz - b.nz); o.worldToLocal(c); o.worldToLocal(n); n.sub(c).setY(0).normalize()
    o.userData.colpo = { x: c.x, z: c.z, nx: n.x, nz: n.z, a: o.userData.colpo?.a ?? 0, w: quanto * 9 }; this.tese.add(o)
  }
  muovi(t) {
    const dt = Math.min(0.05, t - this.tPrima); this.tPrima = t; if (dt <= 0 || !this.tese.size) return
    for (const o of this.tese) {
      const c = o.userData.colpo, B = o.userData.tesa, P = o.geometry.attributes.position; c.w += (-c.a * 60 - c.w * 6.5) * dt; c.a += c.w * dt
      const fine = Math.abs(c.a) < 0.004 && Math.abs(c.w) < 0.05; if (fine) c.a = 0
      const R = o.userData.righe ?? 2 // ordini di punti dal piede alla cima
      for (let i = 0; i < P.count; i++) { const d = (B[i * 3] - c.x) ** 2 + (B[i * 3 + 2] - c.z) ** 2; if (d > 14) continue; const v = (i % R) / (R - 1), q = R === 2 ? 0.8 - 0.25 * v : 0.3 + 0.7 * Math.sin(v * Math.PI), k = c.a * Math.exp(-d / 2.6); P.setXYZ(i, B[i * 3] + c.nx * k * q, B[i * 3 + 1] - Math.abs(k) * 0.35 * v, B[i * 3 + 2] + c.nz * k * q) }
      P.needsUpdate = true; if (fine) { o.userData.colpo = null; this.tese.delete(o) }
    }
  }
}
