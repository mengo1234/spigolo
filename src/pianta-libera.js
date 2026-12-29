// Dove non può stare una pianta: dentro la pianta di un edificio e nel passaggio davanti a una porta. Vale per tutti: case del paese, capannoni delle stazioni, casette nel bosco.
// Il rilievo laser non si tocca: chi semina il bosco (src/alberi.js) chiede qui prima di piantare. Attorno ai rifugi e alle stazioni il bosco sta già più lontano. Lo controlla prove/alberi-case.mjs.
import { LATI, nelMondo, sulLato, trovaPorta } from './casa.js'
/** Metri liberi attorno ai muri; quanto è lungo e largo (oltre la porta) il passaggio. */
export const LIBERO = { muro: 0.3, lungo: 5, fianco: 0.5 }
const LATO = 32

/** Una porta: dove sta, da che parte guarda, mezza larghezza. */
export const davanti = ([px, pz, nx, nz, m], x, z) => { const dx = x - px, dz = z - pz, v = dx * nx + dz * nz; return v > -0.5 && v < LIBERO.lungo && Math.abs(dx * nz - dz * nx) < Math.max(0.6, m) + LIBERO.fianco }
/** Un edificio: centro, giro, mezza larghezza e mezza profondità. */
export const dentro = ({ x, z, c, s, w, d }, X, Z) => { const dx = X - x, dz = Z - z; return Math.abs(dx * c - dz * s) < w + LIBERO.muro && Math.abs(dx * s + dz * c) < d + LIBERO.muro }
const porteCasa = (c) => c.parti.flatMap((p) => { const q = trovaPorta(c, p); if (!q) return []; const [x, z] = nelMondo(c, ...sulLato(p, q.l, q.x)), a = c.giro + p.g + LATI(p)[q.l][3]; return [[x, z, Math.sin(a), Math.cos(a), q.w / 2]] })

/** (x, z) → vero se lì una pianta non ci può stare. Si rifà quando arrivano il paese o le casette; le porte di una casa si cercano solo se c'è una pianta vicina. */
export function piantaLibera(M) {
  let celle = null, paese, casette
  const raccogli = () => {
    celle = new Map(); paese = M.paese; casette = M.casette
    const metti = (e, r) => { for (let i = Math.floor((e.x - r) / LATO); i <= Math.floor((e.x + r) / LATO); i++) for (let j = Math.floor((e.z - r) / LATO); j <= Math.floor((e.z + r) / LATO); j++) { const k = i * 8192 + j; (celle.get(k) ?? celle.set(k, []).get(k)).push(e) } }
    const muri = (e, porte) => metti({ ...e, porte }, Math.hypot(e.w, e.d) + LIBERO.lungo + 1)
    for (const e of paese?.edifici ?? []) muri(e)
    for (const c of paese?.auto ?? []) metti({ x: c.x, z: c.z, casa: c }, Math.max(...c.parti.map((p) => Math.hypot(p.u, p.v) + Math.hypot(p.w, p.d) / 2)) + LIBERO.lungo + 1)
    for (const i of M.impianti ?? []) for (const { capo, D, x, z } of i.annessi ?? []) { const v = capo === 'valle' ? -1 : 1, g = Math.atan2(i.ux * v, i.uz * v) + (D.giro ?? 0); muri({ x, z, c: Math.cos(g), s: Math.sin(g), w: D.w / 2, d: D.d / 2 }) }
    for (const { x, z, k, giro } of casette ?? []) { const c = Math.cos(giro), s = Math.sin(giro); muri({ x, z, c, s, w: 1.5 * k, d: 1.5 * k }, [[x + 1.2 * k * s, z + 1.2 * k * c, s, c, 0.5 * k]]) }
  }
  return (x, z) => {
    if (!celle || paese !== M.paese || casette !== M.casette) raccogli()
    return (celle.get(Math.floor(x / LATO) * 8192 + Math.floor(z / LATO)) ?? []).some((e) => (!e.casa && dentro(e, x, z)) || (e.porte ??= e.casa ? porteCasa(e.casa) : []).some((p) => davanti(p, x, z)))
  }
}
