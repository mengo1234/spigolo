// A piedi sulle terrazze dei rifugi: si sale dai varchi, un gradino alla volta, e si cammina sulle assi o sulle lastre. Il parapetto ferma; i tavoli li conosce mobili.js.
// I numeri vengono da chi le costruisce (`terrazza` in edile.js): { x0, x1, z0, z1, y, varchi, quota, lati, recinto, velo }, nel sistema del rifugio.
const GRADINO = 0.5, VICINO = 34, FERMA = 0.24 // metri: quanto si sale in un passo · dove si cerca · quanto si sta lontani dal parapetto

/** La scala di un varco: quanti gradini, quanto profondi (gli stessi conti di scale-rifugi.js). */
export function scala(T) { const sale = T.quota > T.y, n = Math.max(1, Math.ceil(Math.abs(T.y - T.quota) / 0.19)), passo = n === 1 || sale ? 0.48 : n === 2 ? 0.39 : 0.33; return { sale, n, passo, lungo: passo * n, alzata: (T.quota - T.y) / n } }

export class Terrazze {
  constructor(ap) { this.ap = ap; this.su = false }
  /** La terrazza o il gradino in (x, z): { y, T, u, v } · y: la quota di chi arriva (null = va bene comunque). */
  trova(x, z, y = null) {
    let meglio = null
    for (const c of this.ap.case ?? []) {
      const L = c.terra?.terrazze; if (!L?.length || !c.o) continue; const dx = x - c.p[0], dz = z - c.p[1]; if (Math.abs(dx) > VICINO || Math.abs(dz) > VICINO) continue
      const k = Math.cos(c.rot), s = Math.sin(c.rot), u = dx * k - dz * s, v = dx * s + dz * k, base = c.o.children[0].position.y
      for (const T of L) {
        let h = null; if (u > T.x0 && u < T.x1 && v > T.z0 && v < T.z1) h = T.y
        else if (v >= T.z1 && T.varchi.some(([a, b]) => u > a && u < b)) { const S = T.scala ??= scala(T), i = Math.floor((v - T.z1) / S.passo); if (i < S.n) h = T.y + (i + (S.sale ? 1 : 0)) * S.alzata }
        if (h === null) continue; h += base; if (y !== null && (y < h - GRADINO || y > h + 2.2)) continue; if (!meglio || h > meglio.y) meglio = { y: h, T, u, v }
      }
    }
    return meglio
  }
  /** Il parapetto: vero se lì non ci si può stare. */
  parapetto({ T, u, v }) {
    if (!T.recinto) return false; const { lati, x0, x1, z0, z1 } = T
    if (lati.f && Math.abs(v - z1) < FERMA && !T.varchi.some(([a, b]) => u > a + 0.15 && u < b - 0.15)) return u > x0 && u < x1
    return v > z0 && v < z1 && ((lati.d && x1 - u < FERMA) || (lati.s && u - x0 < FERMA)) ? true : false
  }
}
