// Quello che ferma chi scia: le reti rosse a bordo pista, i paramassi, il guardrail, le staccionate e i basamenti delle stazioni.
// Chi le costruisce lascia scritto nel gruppo dove passano (userData.muri: { p: [[x, z], …], tipo, alto, chiuso }); qui si raccolgono
// una volta sola e si guarda soltanto nella casella dove ti trovi. Rete: si tende e ti frena; se arrivi forte va giù coi suoi pali, fortissimo si strappa. Corda: cede quasi subito. Ferro e legno: se arrivi forte cadi, se no rimbalzi.
import * as THREE from 'three'
import { cadi } from './caduta.js'
import { sogliaUrto } from './aiuto.js'
import { ReteViva } from './rete-viva.js'

const CASELLA = 12, RAGGIO = 0.38, limita = (v, a, b) => Math.min(b, Math.max(a, v)), chiave = (i, j) => i * 8192 + j

export class Barriere {
  /** `libero(x, z)`: dove si deve passare comunque (percorsi segreti). */
  constructor(scena, altezza, libero = () => false) {
    Object.assign(this, { altezza, celle: new Map(), reti: new Map(), presa: null, lista: [], fermo: 0, lascia: 0, tPrima: 0 })
    const v = new THREE.Vector3(); scena.updateMatrixWorld()
    scena.traverse((o) => {
      for (const m of o.userData.muri ?? []) {
        const P = m.p.map(([x, z]) => { v.set(x, 0, z).applyMatrix4(o.matrixWorld); return [v.x, v.z] }), n = P.length
        for (let i = 0; i + 1 < n + (m.chiuso ? 1 : 0); i++) {
          const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), pezzi = Math.max(1, Math.ceil(L / CASELLA))
          for (let k = 0; k < pezzi; k++) {
            const q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], A = q(k / pezzi), B = q((k + 1) / pezzi)
            if (libero(...A) || libero(...B) || libero((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)) continue
            const s = { ax: A[0], az: A[1], bx: B[0], bz: B[1], tipo: m.tipo, alto: m.alto ?? 1.2, maglia: m.maglia, dentro: o, casa: !!o.userData.stazione }; this.lista.push(s)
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
      if (this.aPiedi && s.casa) continue // chi cammina tocca i muri veri della stazione: calpestio.js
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
    if (this.presa) { if (this.presa.d === d && Math.hypot(d.x - x0, d.z - z0) < 4) return this.tieni(d, x0, z0, dt); this.presa.c.tenuto = false; this.presa = null }
    if (this.lascia > 0) { this.lascia -= dt; return false } // incastrato fra due pezzi: dopo un po' ti lascia andare
    if (Math.hypot(d.x - x0, d.z - z0) > 4) return false // ti hanno appena spostato
    let toccata = false
    for (let giro = 0; giro < 2; giro++) {
      const b = this.tocca(x0, z0, d.x, d.z, d.y ?? undefined); if (!b) break
      toccata = true; const dove = d.corsa ?? d.rotta, vx = Math.sin(dove) * d.v, vz = -Math.cos(dove) * d.v, vn = Math.max(0, -(vx * b.nx + vz * b.nz)), tx = -b.nz, tz = b.nx, vt = vx * tx + vz * tz, rete = b.s.tipo === 'rete' || b.s.tipo === 'corda'
      d.x = b.px + b.nx * (RAGGIO + 0.02); d.z = b.pz + b.nz * (RAGGIO + 0.02)
      if (rete && vn > 1.2 && (b.s.maglia || b.s.tipo === 'corda')) { this.prendi(d, b, vn, vt); return true }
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

  // ───────── La rete che ti prende: si tende, ti frena in un metro, e se è troppo va giù o si strappa (src/rete-viva.js)
  prendi(d, b, vn, vt) {
    const s = b.s, corda = s.tipo === 'corda', R = this.reti.get(s.dentro) ?? this.reti.set(s.dentro, new ReteViva(s.dentro, s.maglia, s.alto, this.altezza)).get(s.dentro)
    this.urti?.barriera(d, b, vn, -b.nx, -b.nz); this.colpo = { v: vn, tipo: s.tipo }; const forte = vn > (corda ? 5 : 1.7) * sogliaUrto(d); if (forte && !d.caduta && cadi(d, corda ? 'scontro' : 'urto')) d.caduta.secco = 0.5
    this.presa = { d, s, R, c: R.colpo(b.px, b.pz, -b.nx, -b.nz), nx: b.nx, nz: b.nz, vn, vt, v0: vn, pen: 0, t: 0, corda, sfilati: false }
    d.derapata = 0; d.corsa = undefined
  }
  /** Un passo dentro la rete. Forze per chilo di sciatore: la maglia tira come una molla e si mangia l'energia, i pali che si sfilano tengono con forza quasi costante. */
  tieni(d, x0, z0, dt) {
    const p = this.presa, { c, corda } = p, n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n, tx = -p.nz, tz = p.nx; p.t += dt; let x = x0, z = z0
    for (let i = 0; i < n; i++) {
      const giu = c.giu, K = corda ? 11 : 58 * (1 - 0.75 * giu), D = corda ? 0.5 : 2.6, f = Math.min(K * Math.max(0, p.pen), corda ? 9 : 48) + (p.vn > 0 ? D * p.vn : p.pen > 0 ? 7 * p.vn : 0)
      p.vn -= f * h; if (p.vn < -0.9) p.vn = -0.9; p.vt *= Math.exp(-h * (corda ? 0.4 : 1.7)); p.pen += p.vn * h; x += (-p.nx * p.vn + tx * p.vt) * h; z += (-p.nz * p.vn + tz * p.vt) * h; c.x += tx * p.vt * h; c.z += tz * p.vt * h
      if (p.vn > 0 && p.pen > (corda ? 0.45 : 0.85)) c.giu = Math.min(1, c.giu + p.vn * h * (corda ? 1.4 : 0.85)) // i pali escono dalla neve
      if (!c.squarcio && p.vn > (corda ? 0.8 : 7.5) && p.pen > (corda ? 0.75 : 1.25)) { this.strappa(p, x, z); p.vn *= corda ? 0.92 : 0.6; break }
    }
    d.x = x; d.z = z; c.a = Math.max(0, p.pen - 0.16); c.w = p.vn; if (c.giu > 0.12 && !p.sfilati) { p.sfilati = true; this.apre(p); this.urti?.suona('legno', 0.35, c.x, c.z); for (const l of [-2.1, 0, 2.1]) { const X = c.x + tx * l, Z = c.z + tz * l; this.urti?.strappo(X, this.altezza(X, Z), Z, -p.nx * 2, -p.nz * 2, corda ? 2 : 5) } }
    d.v = Math.hypot(p.vn, p.vt); const via = c.squarcio || (p.vn <= 0 && (p.pen < 0.06 || c.giu > 0.45)) || p.t > 2.6; if (!via) { if (!d.caduta) d.rotta += Math.atan2(Math.sin(this.lungo(d, p) - d.rotta), Math.cos(this.lungo(d, p) - d.rotta)) * (1 - Math.exp(-dt * 5)); return true }
    this.presa = null; if (c.giu > 0.12) { c.giu = Math.max(c.giu, c.giu > 0.5 ? 1 : c.giu) } c.tenuto = false; c.w = 0
    if (c.squarcio) { d.rotta = Math.atan2(-p.nx * p.vn + tx * p.vt, -(-p.nz * p.vn + tz * p.vt)); d.v = Math.hypot(p.vn, p.vt); return true }
    if (c.giu > 0.45) { this.lascia = 0.4; if (!d.caduta) d.v = Math.max(1.4, d.v); return true } // sdraiato sulla rete: da lì si esce come si vuole
    const fuori = RAGGIO + 0.03 - ((d.x - p.s.ax) * p.nx + (d.z - p.s.az) * p.nz); if (fuori > 0 && fuori < 1.5) { d.x += p.nx * fuori; d.z += p.nz * fuori } if (!d.caduta) { d.rotta = this.lungo(d, p); d.v = Math.max(1.6, Math.abs(p.vt)) } else d.v = Math.min(d.v, 0.6)
    return true
  }
  /** Lungo la rete, dalla parte dove andavi (o in discesa), appena voltato verso la pista. */
  lungo(d, p) { const tx = -p.nz, tz = p.nx, l = Math.abs(p.vt) > 0.4 ? Math.sign(p.vt) : this.altezza(d.x + tx, d.z + tz) < this.altezza(d.x - tx, d.z - tz) ? 1 : -1; return Math.atan2(tx * l + p.nx * 0.15, -(tz * l + p.nz * 0.15)) }
  strappa(p, x, z) {
    const { c, s, R } = p; c.squarcio = 1; R.taglia(c); this.apre(p); p.sfilati = true; const U = this.urti; if (!U) return; U.suona(p.corda ? 'legno' : 'stoffa', 1, x, z, true); U.conti.rotti++
    const y = this.altezza(x, z), vx = -p.nx * p.vn, vz = -p.nz * p.vn; if (!p.corda) for (let i = 0; i < 2; i++) U.schegge.lancia('tubo', x + (i - 0.5) * -p.nz, y + 0.9, z + (i - 0.5) * p.nx, vx * 0.6, 1.2, vz * 0.6, { colore: '#d9a21c', scala: [1, 1, 1], gira: 0.6 }); U.strappo(x, y, z, vx * 0.4, vz * 0.4, 8)
  }
  /** Da qui si passa, finché non la rimettono su. */
  apre(p) {
    if (p.aperta) return; p.aperta = true; const { c, R } = p, V = [-2, -1, 0, 1, 2].map((l) => [c.x - p.nz * l * 0.95, c.z + p.nx * l * 0.95]), S = this.lista.filter((s) => s.dentro === p.s.dentro && Math.min(Math.hypot(s.ax - c.x, s.az - c.z), Math.hypot(s.bx - c.x, s.bz - c.z)) < 14)
    for (const s of S) (s.varchi ??= []).push(...V); this.urti?.storia.push({ x: c.x, z: c.z, t: this.urti.t, spenti: [], copie: [], ost: [], pezzi: [], torna: () => { for (const s of S) { s.varchi = s.varchi?.filter((v) => !V.includes(v)); if (!s.varchi?.length) s.varchi = null } R.rialza(c) } })
  }
  muovi(t) { const dt = Math.min(0.05, t - this.tPrima); this.tPrima = t; if (dt > 0) for (const R of this.reti.values()) if (R.colpi.length) R.passo(dt) }
}
