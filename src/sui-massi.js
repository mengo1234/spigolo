// Chi arriva per aria su un masso non ci resta: la pietra lo devia secondo la pendenza nel punto toccato, lui scivola o rotola giù e si rialza sulla neve.
//   d.sasso { vx, vz: la sua velocità finché non tocca la neve · t: da quanto striscia sulla pietra · via: da che parte si scende · tocca: è a contatto adesso }
import { BASSA } from './sagome.js'
import { limita } from './corpo.js'

const verso = (a) => Math.atan2(Math.sin(a), Math.cos(a)), g = 9.81
export const SASSO = { attrito: 0.22, pazienza: 0.55, rende: 0.72, spinge: 5, minima: 2.2, gradino: 0.6, gira: 3.2 } // attrito di giacca e solette sulla pietra · dopo quanti secondi si rotola via comunque · quanta velocità resta dopo la deviazione · m/s² verso il bordo quando è piatta · m/s che si vogliono almeno · oltre, è una parete · radianti al secondo per chi è in piedi

/** La pietra o la neve, quella più in alto. */
const suolo = (S, h, x, z) => Math.max(S.cima(x, z), h(x, z))
function pende(S, h, x, z, e = 0.2) { return [limita((suolo(S, h, x + e, z) - suolo(S, h, x - e, z)) / (2 * e), -3, 3), limita((suolo(S, h, x, z + e) - suolo(S, h, x, z - e)) / (2 * e), -3, 3)] }
/** Da che parte si scende prima, senza dover risalire. */
export function discesa(S, h, x, z) {
  const y = suolo(S, h, x, z); let m = Infinity, via = [0, -1]
  for (let k = 0; k < 16; k++) {
    const c = Math.cos(k * Math.PI / 8), s = Math.sin(k * Math.PI / 8); let sale = 0
    for (let r = 0.3; r < 8; r += 0.3) { const X = x + c * r, Z = z + s * r, n = h(X, Z), p = S.cima(X, Z); sale = Math.max(sale, p - y); if (r + sale * 8 >= m) break; if (p < n + BASSA && !S.dentro(X, Z, -0.25)) { const costo = r + sale * 8 + (n - y) * 0.5; if (costo < m) { m = costo; via = [c, s] } break } }
  }
  return via
}
/** La quota su cui si striscia: la pietra, o la neve in fondo a una conca circondata dalla pietra. −Infinity dove si è fuori. */
export function sopra(S, h, x, z) { const c = S.cima(x, z), n = h(x, z); return c > n + BASSA ? c : S.dentro(x, z, -0.25) ? Math.max(c, n + 0.06) : -Infinity }
/** Quale parte del corpo ha preso la pietra: conta quanto è alta davanti a lui, e se scende di testa. */
export const presa = (d, alta) => d.tuffo?.testa > 0.5 || alta > 1.35 ? 'testa' : alta > 0.75 ? 'spalla' : 'gambe'

/** Per aria dopo aver toccato la pietra, si va dove la pietra ha mandato. */
export function segue(d, x0, z0, dt) { const q = d.sasso; if (!q) return; if (!d.aria) { lascia(d); return } d.x = x0 + q.vx * dt; d.z = z0 + q.vz * dt; q.tocca = false }
/** Di nuovo sulla neve: in piedi resta la velocità lungo gli sci, a terra resta tutta. */
function lascia(d) { const q = d.sasso; d.sasso = null; if (d.caduta) return; const a = d.moto !== undefined && d.attrezzo === 'tavola' ? d.moto : d.rotta; d.v = Math.max(0, q.vx * Math.sin(a) - q.vz * Math.cos(a)) }

/** Un passo a contatto con la pietra. Torna la velocità persa contro di lei e da che parte spinge, o null se non la si tocca. */
export function scivola(d, S, h, x0, z0, dt) {
  const c = sopra(S, h, d.x, d.z); if (c === -Infinity) return null
  const q = d.sasso; if (d.y >= c + (q?.t ? 0.03 : 0)) return null
  const s = d.sasso ??= { vx: (d.x - x0) / dt, vz: (d.z - z0) / dt, t: 0, via: null, rifa: 0 }; let persa = 0, nx = 0, nz = 0
  if (s.t > SASSO.pazienza && c > d.y) { if (c - d.y > 0.3) { d.x = x0; d.z = z0 } d.y = Math.min(c, d.y + 3.5 * dt); d.vy = Math.max(0, d.vy); s.t += dt; s.tocca = true } // la gobba davanti si scavalca rotolando
  else if (c - d.y > SASSO.gradino) { // una parete: non ci si sale, si torna indietro e si striscia lungo lei
    const [gx, gz] = pende(S, h, d.x, d.z), l = Math.hypot(gx, gz), v = Math.hypot(s.vx, s.vz) || 1; nx = l > 0.1 ? -gx / l : -s.vx / v; nz = l > 0.1 ? -gz / l : -s.vz / v
    const vn = -(s.vx * nx + s.vz * nz); if (vn > 0) { s.vx += nx * vn * 1.15; s.vz += nz * vn * 1.15; persa = vn } d.x = x0; d.z = z0
    if (d.y < S.cima(x0, z0) - SASSO.gradino) { const v = S.dentro(x0, z0, 0); if (v) { d.x += v.nx * 0.05; d.z += v.nz * 0.05 } } // già dentro: verso fuori, un poco per volta
  }
  const y = sopra(S, h, d.x, d.z), qui = y > -1e5 && d.y < y + 0.03 && y - d.y <= SASSO.gradino
  if (qui) {
    const [gx, gz] = pende(S, h, d.x, d.z), L = Math.hypot(gx, 1, gz), vn = -(-s.vx * gx + (d.vy ?? 0) - s.vz * gz) / L // quanto si va contro la pietra
    let vy = d.vy ?? 0; if (vn > 0) { s.vx -= gx / L * vn; s.vz -= gz / L * vn; vy += vn / L; if (vn > 1.5) { s.vx *= SASSO.rende; s.vz *= SASSO.rende; vy *= SASSO.rende } if (vn > persa) { persa = vn; const l = Math.hypot(gx, gz); if (l > 0.05) { nx = -gx / l; nz = -gz / l } } }
    const v = Math.hypot(s.vx, s.vz), k = Math.max(0, 1 - SASSO.attrito * g * dt / L / Math.max(v, 0.2)); s.vx *= k; s.vz *= k; if (vn > 0) vy = s.vx * gx + s.vz * gz
    d.y = Math.max(d.y, y + 0.005); d.vy = Math.min(vy, 5); s.tocca = true; s.t += dt
  }
  // piatta, in una conca o contro un'altra pietra: il peso va dalla parte dove si scende. Chi ci sta già da un po' ruzzola oltre l'orlo, senza cambiare idea
  const esce = s.t > SASSO.pazienza; if (!s.via || (!esce && (s.rifa -= dt) <= 0)) { s.via = discesa(S, h, d.x, d.z); s.rifa = 0.35 }
  const lungo = s.vx * s.via[0] + s.vz * s.via[1]
  if (esce) { const k = 1 - Math.exp(-9 * dt), v = Math.max(lungo, SASSO.minima + 1.5 * (s.t - SASSO.pazienza)); s.vx += (s.via[0] * v - s.vx) * k; s.vz += (s.via[1] * v - s.vz) * k } else if (lungo < SASSO.minima) { s.vx += s.via[0] * SASSO.spinge * dt; s.vz += s.via[1] * SASSO.spinge * dt }
  d.v = Math.hypot(s.vx, s.vz); const a = Math.atan2(s.vx, -s.vz); d.corsa = undefined
  if (d.caduta) d.caduta.direzione = a; else if (d.v > 0.4) { const r = limita(verso(a - d.rotta), -SASSO.gira * dt, SASSO.gira * dt); d.rotta += r; if (d.moto !== undefined) d.moto = d.rotta }
  return { persa, nx: nx || s.via[0], nz: nz || s.via[1] }
}
