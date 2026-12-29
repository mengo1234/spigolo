// I birilli tirolesi: solo conti. Una piastra di quattro chili e mezzo che scivola per venti metri, si gira piano, e quando arriva addosso a un'altra le passa la corsa.
// Si tira a turno verso la Daube, il dado di legno: chi è più vicino prende 3 punti, e 2 per ogni altro birillo più vicino del migliore degli avversari.
import { CORSIE } from './lago-ghiaccio.js'
import { STOCK, DAUBE } from './lago-cose.js'

export const TIRO = { attrito: 0.052, dado: 0.09, resta: 0.72, da: 12.2, minimo: 2.4, massimo: 6.4 }
const G = 9.81
export const velocitaPer = (metri) => Math.sqrt(2 * TIRO.attrito * G * Math.max(0, metri))
export const metriPer = (v) => v * v / (2 * TIRO.attrito * G)

export class Pista {
  /** i: quale corsia. Coordinate del mondo; `verso` 1 = si tira verso +z. */
  constructor(i = 0) { this.x = CORSIE.x[i]; this.verso = 1; this.L = []; this.azzera() }
  azzera() { this.L = [{ dado: true, x: this.x, z: this.casa(), vx: 0, vz: 0, r: DAUBE.r, m: 0.45, giro: 0, w: 0, squadra: -1 }] }
  casa() { return CORSIE.z + this.verso * CORSIE.casa }
  linea() { return CORSIE.z - this.verso * TIRO.da }
  get dado() { return this.L[0] }
  /** scarto: radianti dalla linea verso il centro della casa. */
  lancia(squadra, v, scarto = 0, giro = 0.8, x = this.x, chi = null) { const a = scarto, b = { squadra, chi, x, z: this.linea(), vx: Math.sin(a) * v, vz: Math.cos(a) * v * this.verso, r: STOCK.r, m: STOCK.massa, giro: 0, w: giro, vivo: true }; this.L.push(b); return b }
  get fermi() { return this.L.every((b) => b.vx === 0 && b.vz === 0) }
  passo(dt, suona) {
    const L = this.L; let v = 0; for (const b of L) v = Math.max(v, Math.hypot(b.vx, b.vz)); if (!v) return
    for (let n = Math.max(1, Math.ceil(v * dt / 0.03)), h = dt / n; n > 0; n--) {
      for (const b of L) { const u = Math.hypot(b.vx, b.vz); if (!u) continue; const k = Math.max(0, u - (b.dado ? TIRO.dado : TIRO.attrito) * G * h) / u, c = b.dado ? 0 : b.w * 0.012 * h; b.vx = b.vx * k - b.vz * c; b.vz = b.vz * k + b.vx * c; b.x += b.vx * h; b.z += b.vz * h; b.giro += b.w * h; b.w *= 1 - 0.25 * h
        const X = b.x - this.x, m = CORSIE.a + 0.06 - b.r; if (Math.abs(X) > m) { b.x = this.x + Math.sign(X) * m; if (X * b.vx > 0) { suona?.('cordolo', b.x, b.z, Math.min(1, Math.abs(b.vx))); b.vx *= -0.15; b.vz *= 0.8 } } const Z = (b.z - CORSIE.z) * this.verso; if (Z > CORSIE.b - b.r) { b.z = CORSIE.z + this.verso * (CORSIE.b - b.r); if (b.vz * this.verso > 0) { b.vz *= -0.05; b.vx *= 0.3 } } }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1e-6, R = a.r + b.r; if (l >= R) continue; const nx = dx / l, nz = dz / l, s = R - l, M = a.m + b.m; a.x -= nx * s * b.m / M; a.z -= nz * s * b.m / M; b.x += nx * s * a.m / M; b.z += nz * s * a.m / M; const q = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (q <= 0) continue; const J = (1 + TIRO.resta) * q * a.m * b.m / M; a.vx -= J / a.m * nx; a.vz -= J / a.m * nz; b.vx += J / b.m * nx; b.vz += J / b.m * nz; const t = (a.vx - b.vx) * -nz + (a.vz - b.vz) * nx; a.w -= t * 1.2; b.w -= t * 1.2; suona?.(a.dado || b.dado ? 'dado' : 'urto', (a.x + b.x) / 2, (a.z + b.z) / 2, Math.min(1, q / 4)) }
    }
  }
  /** Chi ha preso i punti di questa mano: { squadra, punti, dist } */
  conta() { const D = this.dado, q = this.L.filter((b) => !b.dado).map((b) => ({ s: b.squadra, d: Math.hypot(b.x - D.x, b.z - D.z) })).sort((a, b) => a.d - b.d); if (!q.length) return { squadra: -1, punti: 0 }; let n = 0; while (n < q.length && q[n].s === q[0].s) n++; return { squadra: q[0].s, punti: 3 + 2 * (n - 1), dist: q[0].d } }
  /** Un tiro ragionato: al dado, o addosso a chi sta meglio. bravo 0..1 quanto è preciso. */
  mira(squadra, bravo, caso = Math.random) {
    const D = this.dado, dz = (D.z - this.linea()) * this.verso, best = this.L.filter((b) => !b.dado).sort((a, b) => Math.hypot(a.x - D.x, a.z - D.z) - Math.hypot(b.x - D.x, b.z - D.z))[0], boccia = best && best.squadra !== squadra && Math.hypot(best.x - D.x, best.z - D.z) < 0.7, T = boccia ? best : D, z = (T.z - this.linea()) * this.verso, g = () => (caso() + caso() + caso() - 1.5) / 1.5
    return { v: velocitaPer(z + (boccia ? 2.2 : -0.12) + g() * 2.2 * (1.25 - bravo)), scarto: Math.atan2(T.x - this.x + g() * 0.5 * (1.25 - bravo), Math.max(5, z)), dz }
  }
}
