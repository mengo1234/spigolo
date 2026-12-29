// Gli sci in spalla di chi cammina in paese: dove stanno, in metri, nel verso di chi li porta. Solo conti: li usano prossimita.js (chi li porta) e contatti-pedone.js (chi gioca).
const lim = (v, a, b) => Math.min(b, Math.max(a, v))
/** Sempre a destra (gente-paese.js). Davanti sporgono più di un metro. */
export const SCI = { x: -0.24, z0: -0.46, z1: 1.19, gira: 2.1, libero: 0.42 }
export const conSci = (p) => p.m?.sci === 'spalla' && !!p.d?.sci
/** Quanto passa, in piano, fra gli sci di p (se fosse voltata di `giro`) e il punto x, z. */
export function sciDa(c, giro, x, z) { const s = Math.sin(giro), h = Math.cos(giro), k = c.k ?? 1, dx = x - c.x, dz = z - c.z, u = dx * h - dz * s, v = dx * s + dz * h; return Math.hypot(u - SCI.x * k, v - lim(v, SCI.z0 * k, SCI.z1 * k)) }
/** Chi gioca va da (x0, z0) a (x, z): il punto degli sci che incontra, se ci finisce contro da fuori. Chi li ha già addosso (li hanno girati loro) può sempre andarsene. */
export function contro(c, giro, x0, z0, x, z, r = SCI.libero) {
  const era = sciDa(c, giro, x0, z0), ora = sciDa(c, giro, x, z); if (ora >= r || ora >= era - 1e-7) return null
  const s = Math.sin(giro), h = Math.cos(giro), k = c.k ?? 1, dx = x - c.x, dz = z - c.z, v = lim(dx * s + dz * h, SCI.z0 * k, SCI.z1 * k), px = c.x + SCI.x * k * h + v * s, pz = c.z - SCI.x * k * s + v * h; return { x: px, z: pz, r: Math.min(r, era) }
}
