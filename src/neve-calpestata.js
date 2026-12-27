// Davanti ai rifugi e alle stazioni la neve la battono gli scarponi: attorno alle rastrelliere e lungo la strada che porta in pista si scivola,
// anche dove la pista vera passa più in là. Solo quanto è soffice sotto i piedi: il terreno non cambia forma.
const LATO = 1.5, CHIAVE = (x, z) => Math.floor(x / LATO) * 65536 + Math.floor(z / LATO)
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** posti: [{ x, z }] le rastrelliere. margine(x, z): metri dentro la pista (negativi fuori). Torna (x, z) → 0 neve com'è, 1 battuta. */
export function neveCalpestata(posti, { margine, altezza, chiuso = () => false }) {
  const M = new Map(), batti = (x, z, r) => { const n = Math.ceil((r + 2.5) / LATO); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const X = x + i * LATO, Z = z + j * LATO, k = CHIAVE(X, Z), a = (Math.floor(X / LATO) + 0.5) * LATO, b = (Math.floor(Z / LATO) + 0.5) * LATO, v = 1 - liscio(r, r + 2.5, Math.hypot(a - x, b - z)); if (v > (M.get(k) ?? 0)) M.set(k, v) } }
  for (const q of posti ?? []) {
    batti(q.x, q.z, 7); let x = q.x, z = q.z, da = null
    for (let k = 0; k < 60 && margine(x, z) < 0.5; k++) { // la via più comoda: verso la pista, meglio se in discesa, senza passare nei muri e senza tornare indietro
      let meglio = -1e9, b = 0; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, u = x + Math.sin(a) * 1.4, w = z - Math.cos(a) * 1.4; if (chiuso(u, w)) continue; const v = margine(u, w) - margine(x, z) + 1.1 * (altezza(x, z) - altezza(u, w)) + (da == null ? 0 : 0.9 * Math.cos(a - da)); if (v > meglio) { meglio = v; b = a } }
      if (meglio === -1e9) break; da = b; x += Math.sin(b) * 1.4; z -= Math.cos(b) * 1.4; batti(x, z, 2.6)
    }
  }
  return (x, z) => M.get(CHIAVE(x, z)) ?? 0
}
