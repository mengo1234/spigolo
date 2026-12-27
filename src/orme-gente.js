// Le orme di chi cammina sulla neve: la gente dei rifugi che scappa, chi si azzuffa, chi corre via senza sci. Suola coi tasselli e tacco staccato,
// scavata nella luce come le tracce degli animali (animali-tracce.js). Sul legno ci pensa orme-legno.js; quelle di chi gioca le scava impronta.js.
// Ogni piede che si muove passa anche dai vetri per terra: li sposta e li schiaccia (Sfuse.piede in sfuse.js).
import * as THREE from 'three'
import { IMPRONTA, Tracce } from './animali-tracce.js'
import { perLivello } from './qualita.js'

/** quante: le più vecchie lasciano il posto alle nuove · lontano: oltre, dalla camera, non si segnano */
export const ORME = { quante: 900, lontano: 45, mie: false }
perLivello(ORME, { leggera: { quante: 260, lontano: 22, mie: true }, media: { quante: 500, lontano: 32 }, ultra: { quante: 1500, lontano: 55 } })
const A = { x: 0, y: 0, z: 0 }, B = { x: 0, y: 0, z: 0 }, VICINA = {}, limita = (v, a, b) => Math.min(b, Math.max(a, v))

export class OrmeGente {
  constructor(mondo) { this.M = mondo; this.chi = new WeakMap(); this.occhio = null; this.fatte = 0; this.mosse = 0 }
  /** Un'orma nella neve. verso: 0 guarda +z; k: quanto è grande chi cammina; duro 0..1: la neve gelata tiene. Falsa se lì non c'è neve. */
  orma(x, z, y, verso, k = 1, fresca = null) {
    const M = this.M, o = this.occhio; if (!o || Math.hypot(x - o.x, z - o.z) > ORME.lontano || M.nevicata?.legno?.assi(x, z, y)) return false
    const m = M.piste?.vicina?.(x, z, VICINA)?.margine ?? 0, f = fresca ?? limita(0.16 - m * 0.09, 0.14, 0.75) // battuta in pista, più alta appena fuori
    this.T ??= new Tracce(M.scena, M.volta?.material.uniforms?.uSole?.value ?? new THREE.Vector3(-0.56, 0.47, 0.68).normalize(), (a, b) => M.altezza(a, b), ORME.quante); { const i = this.T.metti(IMPRONTA.scarpone, x, z, 0.158 * k, verso, f), g = this.T.A.getY(i); this.T.A.setY(i, (y > g && y < g + 1.5 ? y : g) + 0.014) } /* attorno alle case la neve portata dal vento è più alta del pendio: vale la quota del piede */ this.fatte++; return true
  }
  /** Un corpo di movimenti.js coi suoi piedi veri. fuori(o): dal suo sistema al mondo. */
  piedi(c, fuori, dt) {
    if (c.siede || c.aria || !this.occhio) return; let s = this.chi.get(c); if (!s) this.chi.set(c, (s = [{ t: 1 }, { t: 1 }]))
    for (let i = 0; i < 2; i++) {
      const f = c.piedi[i], e = s[i], era = e.t; e.t = f.t; if (f.t >= 1 && era >= 1) { e.x = undefined; continue }
      A.x = f.x; A.y = f.y; A.z = f.z; fuori(A); if (Math.hypot(A.x - this.occhio.x, A.z - this.occhio.z) > ORME.lontano) continue
      B.x = f.x + Math.sin(f.g); B.y = f.y; B.z = f.z + Math.cos(f.g); fuori(B); const g = Math.atan2(B.x - A.x, B.z - A.z), giu = f.t >= 1, vx = e.x === undefined ? 0 : (A.x - e.x) / dt, vz = e.x === undefined ? 0 : (A.z - e.z) / dt; e.x = A.x; e.z = A.z
      this.M.persone?.sfuse?.piede(A.x, A.y, A.z, g, vx, vz, giu, c.k); if (giu) this.orma(A.x, A.z, A.y, g, c.k)
    }
  }
  /** Chi cammina o corre ma non ha piedi da seguire: un passo ogni tanto, destro e sinistro. */
  cammina(chi, x, z, v, k = 1) {
    let s = this.chi.get(chi); if (!s) return void this.chi.set(chi, { x, z, i: 0 }); const dx = x - s.x, dz = z - s.z, l = Math.hypot(dx, dz), passo = (0.62 + 0.09 * Math.min(v, 6)) * k; if (l < passo) return
    s.x = x; s.z = z; if (l > passo * 2.5) return; s.i ^= 1; const q = (s.i ? 0.095 : -0.095) * k, px = x + dz / l * q, pz = z - dx / l * q, g = Math.atan2(dx, dz) + q, y = this.M.altezza(px, pz)
    this.M.persone?.sfuse?.piede(px, y, pz, g, dx / l * v, dz / l * v, true, k); this.orma(px, pz, y, g, k)
  }
  passo(occhio) { this.occhio = occhio; this.T?.aggiorna() }
}
