// Le orme di chi cammina sulla neve: la gente dei rifugi che scappa, chi si azzuffa, chi corre via senza sci. E chi sta in piedi fermo: ci sarà pure
// arrivato. Il disegno è lo stesso di chi gioca (passi-neve.js), con la suola appena accennata. Sul legno ci pensa orme-legno.js.
// Ogni piede che si muove passa anche dai vetri per terra: li sposta e li schiaccia (Sfuse.piede in sfuse.js).
import * as THREE from 'three'
import { OrmeScarponi } from './passi-neve.js'
import { perLivello } from './qualita.js'

/** quante: le più vecchie lasciano il posto alle nuove · lontano: oltre, dalla camera, non si segnano */
export const ORME = { quante: 900, lontano: 45 }
perLivello(ORME, { leggera: { quante: 260, lontano: 22 }, media: { quante: 500, lontano: 32 }, ultra: { quante: 1500, lontano: 55 } })
const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, VICINA = {}, limita = (v, a, b) => Math.min(b, Math.max(a, v))

export class OrmeGente {
  constructor(mondo) { this.M = mondo; this.chi = new WeakMap(); this.occhio = null; this.fatte = 0; this.mosse = 0 }
  /** Un'orma nella neve. verso: 0 guarda +z; k: quanto è grande chi cammina; duro 0..1: la neve gelata tiene. Falsa se lì non c'è neve. */
  orma(x, z, y, verso, k = 1, fresca = null) {
    { const L = this.M?.lago; if (L?.livello !== undefined && Math.abs(y - L.livello) < 0.12 && Math.abs(x - (this.M.paesaggio?.centro?.[0] ?? 1e9)) < 110 && L.dentro?.(x, z) > 1.5) return } /* sul ghiaccio non restano pedate */
    const M = this.M, o = this.occhio; if (!o || Math.hypot(x - o.x, z - o.z) > ORME.lontano || M.nevicata?.legno?.assi(x, z, y) || M.paese?.asfalto?.has(Math.floor(x / 4) * 8192 + Math.floor(z / 4))) return false
    const m = M.piste?.vicina?.(x, z, VICINA)?.margine ?? 0, f = fresca ?? limita(0.16 - m * 0.09, 0.14, 0.75) // battuta in pista, più alta appena fuori
    this.T ??= new OrmeScarponi(M.scena, M.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(-0.56, 0.47, 0.68).normalize(), (a, b) => M.altezza(a, b), () => M.nevicata?.scesa ?? 0, ORME.quante); this.T.metti(x, z, Math.sin(verso), Math.cos(verso), 0.75 + 0.25 * f, { y, k, segno: 0.4 * (1 - f) }); /* attorno alle case la neve portata dal vento è più alta del pendio: vale la quota del piede */ this.fatte++; return true
  }
  /** Un corpo di movimenti.js coi suoi piedi veri. fuori(o): dal suo sistema al mondo. */
  piedi(c, fuori, dt) {
    if (c.siede || c.aria || !this.occhio) return; let s = this.chi.get(c); if (!s) this.chi.set(c, (s = [{ t: 1 }, { t: 1 }])); if (!s.nato) this.nasce(c, s, fuori)
    for (let i = 0; i < 2; i++) {
      const f = c.piedi[i], e = s[i], era = e.t; e.t = f.t; if (f.t >= 1 && era >= 1) { e.x = undefined; continue }
      A.x = f.x; A.y = f.y; A.z = f.z; fuori(A); if (Math.hypot(A.x - this.occhio.x, A.z - this.occhio.z) > ORME.lontano) continue
      B.x = f.x + Math.sin(f.g); B.y = f.y; B.z = f.z + Math.cos(f.g); fuori(B); const g = Math.atan2(B.x - A.x, B.z - A.z), giu = f.t >= 1, vx = e.x === undefined ? 0 : (A.x - e.x) / dt, vz = e.x === undefined ? 0 : (A.z - e.z) / dt; e.x = A.x; e.z = A.z
      this.M.persone?.sfuse?.piede(A.x, A.y, A.z, g, vx, vz, giu, c.k); if (giu) this.orma(A.x, A.z, A.y, g, c.k)
    }
  }
  /** Chi è già lì la prima volta che lo si vede: le orme sotto i piedi, due passi sul posto e la strada da cui è arrivato. */
  nasce(c, s, fuori) {
    const [a, b] = c.piedi; if (a.t < 1 || b.t < 1) { s.nato = true; return } const k = c.k, sg = Math.sin(c.giro), cg = Math.cos(c.giro), n = (v) => { const q = Math.sin((c.x * 13.7 + c.z * 7.3 + v) * 91.7) * 43758.5; return q - Math.floor(q) - 0.5 }
    A.x = c.x; A.y = c.y; A.z = c.z; fuori(A); const sopra = A.y - this.M.altezza(A.x, A.z), una = (x, z, g) => { A.x = x; A.y = c.y; A.z = z; fuori(A); A.y = this.M.altezza(A.x, A.z) + sopra; if (Math.hypot(A.x - this.occhio.x, A.z - this.occhio.z) > ORME.lontano) return false; B.x = x + Math.sin(g); B.y = c.y; B.z = z + Math.cos(g); fuori(B); return !this.M.urto?.(A.x, A.z) && this.orma(A.x, A.z, A.y, Math.atan2(B.x - A.x, B.z - A.z), k) }
    if (Math.hypot(A.x - this.occhio.x, A.z - this.occhio.z) > ORME.lontano * 0.95) return
    s.nato = true; for (const f of [a, b]) una(f.x, f.z, f.g); for (let i = 0; i < 2; i++) { const l = i ? 1 : -1, u = l * 0.2 + 0.12 * n(i), v = -0.24 + 0.2 * n(i + 5); una(c.x + (cg * u + sg * v) * k, c.z + (cg * v - sg * u) * k, c.giro + l * 0.3 + n(i + 9)) }
    let g = c.giro + 1.1 * n(20), x = c.x - Math.sin(g) * 0.7 * k, z = c.z - Math.cos(g) * 0.7 * k; for (let i = 0; i < 5; i++) { const l = i & 1 ? 0.1 : -0.1; if (!una(x + Math.cos(g) * l * k, z - Math.sin(g) * l * k, g + l)) break; g += 0.25 * n(i + 30); x -= Math.sin(g) * 0.6 * k; z -= Math.cos(g) * 0.6 * k }
  }
  /** Chi cammina o corre ma non ha piedi da seguire: un passo ogni tanto, destro e sinistro. */
  cammina(chi, x, z, v, k = 1) {
    let s = this.chi.get(chi); if (!s) return void this.chi.set(chi, { x, z, i: 0 }); const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz), passo = (0.62 + 0.09 * Math.min(v, 6)) * k; if (l < passo) return
    s.x = x; s.z = z; if (l > passo * 2.5) return; s.i ^= 1; const q = (s.i ? 0.095 : -0.095) * k, px = x + dz / l * q, pz = z - dx / l * q, g = Math.atan2(dx, dz) + q, y = this.M.altezza(px, pz)
    this.M.persone?.sfuse?.piede(px, y, pz, g, dx / l * v, dz / l * v, true, k); this.orma(px, pz, y, g, k)
  }
  passo(occhio) { this.occhio = occhio }
}
