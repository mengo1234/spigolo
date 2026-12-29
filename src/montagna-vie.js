// Le piste come le usano gli eventi della montagna: una discesa lunga quanto serve, a partire da dove sta chi gioca.
import { discese, percorso } from './gare-aperte.js'
const { hypot, min, max } = Math

export class Vie {
  constructor(M) { this.M = M }
  get tutte() { return this.lista ??= discese(this.M.M.piste, (x, z) => this.M.grezza(x, z)).filter((q) => q.lunga > 220).map((q) => ({ ...percorso(q.punti, q.w), nome: q.nome, punti: q.punti })) }
  /** La discesa sotto i piedi di (x, z) e a che metro siamo; null se non si è in pista o ne restano meno di `resta` metri. */
  qui(x, z, resta = 200, largo = 14) {
    let b = null, m = largo; for (const v of this.tutte) { let s0 = 0; for (let i = 1; i < v.punti.length; i++) { const [ax, az] = v.punti[i - 1], [bx, bz] = v.punti[i], L = hypot(bx - ax, bz - az) || 1e-6, t = min(1, max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (L * L))), d = hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z); if (d < m && v.lunga - s0 - L * t > resta) { m = d; b = { v, s: s0 + L * t, lat: d } } s0 += L } }
    return b
  }
  /** Dove si è lungo v, cercando solo vicino a s. */
  segui(v, s, x, z, da = 40) { let b = s, m = 1e9; for (let q = max(0, s - da); q <= min(v.lunga, s + da); q += 2) { const [a, c] = v.p(q), d = hypot(a - x, c - z); if (d < m) { m = d; b = q } } this.scarto = m; return b }
  /** Il punto s metri lungo v, spostato di lato (positivo a sinistra di chi scende). */
  punto(v, s, lat = 0, o = {}) { const [ax, az] = v.p(s - 2), [bx, bz] = v.p(s + 2), L = hypot(bx - ax, bz - az) || 1; o.tx = (bx - ax) / L; o.tz = (bz - az) / L; const [x, z] = v.p(s); o.x = x + o.tz * lat; o.z = z - o.tx * lat; return o }
  /** Un tratto libero da funi basse, piloni e ostacoli. */
  sgombra(v, da, a, lat = 0) { const o = {}; for (let s = da; s <= a; s += 8) { this.punto(v, s, lat, o); if (this.M.urto(o.x, o.z)) return false; for (const i of this.M.impianti) for (const p of i.piloni ?? []) if (hypot(p.x - o.x, p.z - o.z) < 4.5) return false } return true }
}
