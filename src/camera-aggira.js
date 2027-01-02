// La camera che non si fa coprire, sugli impianti: partendo (salita.js) e aspettando in fila (verso-impianto.js).
/** Sugli impianti pali e gente passano fra te e la camera. Si guarda avanti un secondo e mezzo: fra i giri e le distanze possibili si prende quello in cui ti coprono meno, e ci si arriva piano.
 *  G: { pali } (e qui dentro resta il punto in cui è la camera); gente: [{ x, z, vx, vz }], chi sta attorno a te adesso e dove va. */
const GIRI = [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1], VICINO = [1, 0.8, 0.62, 0.48]
export function aggira(G, ap, p, pos, dt, gente = []) {
  if (!G.a) Object.assign(G, { g: 0, r: 1, vg: 0, vr: 0, a: [0, 1] }); const dx = pos.x - p.x, dz = pos.z - p.z
  const E = G.era, v = E && dt > 0 ? [p.x - E[0], p.z - E[1], dx - E[2], dz - E[3]].map((n) => n / dt) : [0, 0, 0, 0]; G.era = [p.x, p.z, dx, dz]
  const copre = (cx, cz, x, z, t) => { for (const q of G.pali) { const ex = q.bx - q.ax, ez = q.bz - q.az, ux = x - cx, uz = z - cz, D = ux * ez - uz * ex; if (!D) continue; const f = ((q.ax - cx) * ez - (q.az - cz) * ex) / D, g = ((q.ax - cx) * uz - (q.az - cz) * ux) / D; if (f > -0.1 && f < 1 && g >= 0 && g <= 1) return true } const ux = x - cx, uz = z - cz, L2 = ux * ux + uz * uz || 1; for (const q of gente) { const qx = q.x + (q.vx ?? 0) * t - cx, qz = q.z + (q.vz ?? 0) * t - cz, f = (qx * ux + qz * uz) / L2; if (qx * qx + qz * qz < 1) return true /* non gli si finisce addosso */; if (f > -0.25 && f < 0.88 && Math.abs(qx * uz - qz * ux) < 0.3 * Math.sqrt(L2)) return true } return false } // anche appena dietro la camera: non ci deve entrare
  let min = 1e9, meglio = G.a
  for (const r of VICINO) for (const g of GIRI) {
    let n = Math.abs(g) * 0.5 + (1 - r) * 0.9 + (g === G.a[0] && r === G.a[1] ? 0 : 0.35)
    for (let t = 0; t <= 1.5; t += 0.15) {
      const k = Math.min(1, t / 0.6), a = G.g + (g - G.g) * k, l = G.r + (r - G.r) * k, c = Math.cos(a) * l, s = Math.sin(a) * l, ox = dx + v[2] * t, oz = dz + v[3] * t, x = p.x + v[0] * t, z = p.z + v[1] * t, cx = x + ox * c - oz * s, cz = z + oz * c + ox * s, d = Math.hypot(cx - x, cz - z) || 1, ex = (cz - z) / d * 0.3, ez = -(cx - x) / d * 0.3
      for (const l of [-1, 0, 1]) if (copre(cx, cz, x + ex * l, z + ez * l, t)) n += l ? 0.5 : 1; if (ap.urto(cx, cz)) n += 2
    }
    if (n < min) { min = n; meglio = [g, r] }
  }
  G.a = meglio; const molla = (x, v, a) => { v += ((a - x) * 18 - v * 8.5) * dt; return [x + v * dt, v] }; [G.g, G.vg] = molla(G.g, G.vg, meglio[0]); [G.r, G.vr] = molla(G.r, G.vr, meglio[1])
  const c = Math.cos(G.g) * G.r, s = Math.sin(G.g) * G.r; pos.x = p.x + dx * c - dz * s; pos.z = p.z + dz * c + dx * s
}
/** Quello che ferma lo sguardo entro r metri: muri, pali e casotti, non le reti. */
export const paliAttorno = (ap, p, r) => (ap.barriere?.lista ?? []).filter((q) => !q.maglia && q.alto > 1.5 && Math.hypot(q.ax - p.x, q.az - p.z) < r)
