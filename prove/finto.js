// Una persona sintetica con angoli noti: genera i 33 punti come farebbe il modello. Serve a verificare le misure.
const R = Math.PI / 180
export function persona(o = {}) {
  const { piegaS = 0, piegaD = 0, gambe = 0, busto = 0, bustoAvanti = 0, dietro = 0, giro = 0, manoAlta = 0.35, manoAvanti = 0.35, dist = 2.8, altezza = 1, f = 1.05, yaw = 0, base = 0.3, rumore = 0, pende = 0, torce = 0, aspetto = 16 / 9 } = o
  const L = 0.42, B = 0.5
  // bacino sopra i piedi, inclinato di lato; altezza dalla media delle due gambe
  const cavS = [-base / 2, 0.09, 0], cavD = [base / 2, 0.09, 0]
  const lung = (p) => 2 * L * Math.cos(p * R / 2)
  // posizione del bacino: cerca il punto che dà le due lunghezze chieste (inclinazione risultante) se diverse
  const dS = lung(piegaS), dD = lung(piegaD), w = 0.1
  let bx = 0, by = 0.9
  if (gambe === 'auto') { // risolve bx, by da dS e dD
    for (let i = 0; i < 200; i++) {
      const eS = Math.hypot(bx - w - cavS[0], by - 0.09, dietro) - dS, eD = Math.hypot(bx + w - cavD[0], by - 0.09, dietro) - dD
      by -= (eS + eD) * 0.4; bx -= (eS - eD) * 0.8
    }
  } else { const d = (dS + dD) / 2; bx = Math.sin(gambe * R) * d; by = 0.09 + Math.cos(gambe * R) * d }
  const ancS = [bx - w, by, -dietro], ancD = [bx + w, by, -dietro]
  const gin = (a, c) => { // ginocchio in avanti
    const v = c.map((q, i) => q - a[i]), d = Math.min(Math.hypot(...v), 2 * L - 1e-6), h = Math.sqrt(L * L - d * d / 4), u = v.map((q) => q / d)
    const n = [0, 0, 1].map((q, i) => q - u[2] * u[i]), nn = Math.hypot(...n)
    return a.map((q, i) => q + v[i] / 2 + n[i] / nn * h)
  }
  const asse = [Math.sin(busto * R) * Math.cos(bustoAvanti * R), Math.cos(busto * R) * Math.cos(bustoAvanti * R), Math.sin(bustoAvanti * R)]
  const c = [bx + asse[0] * B, by + asse[1] * B, -dietro + asse[2] * B]
  const sx = Math.cos(giro * R) * Math.cos(busto * R), sy = -Math.sin(busto * R), sz = Math.sin(giro * R)
  const spa = (l) => [c[0] + l * 0.18 * sx, c[1] + l * 0.18 * sy, c[2] + l * 0.18 * sz]
  const spS = spa(-1), spD = spa(1)
  const pol = (s, l) => [s[0] + l * 0.08 - Math.sin(giro * R) * manoAvanti, ancS[1] + manoAlta * (s[1] - ancS[1]), s[2] + Math.cos(giro * R) * manoAvanti]
  const poS = pol(spS, -1), poD = pol(spD, 1)
  const mez = (a, b, k = 0) => a.map((q, i) => (q + b[i]) / 2 - (i === 1 ? k : 0))
  const testa = [c[0] + asse[0] * 0.2, c[1] + 0.2, c[2] + asse[2] * 0.1]
  const p = Array.from({ length: 33 }, () => testa)
  p[0] = [testa[0], testa[1], testa[2] + 0.1]; p[7] = [testa[0] - 0.07, testa[1], testa[2]]; p[8] = [testa[0] + 0.07, testa[1], testa[2]]
  p[11] = spS; p[12] = spD; p[13] = mez(spS, poS, 0.08); p[14] = mez(spD, poD, 0.08); p[15] = poS; p[16] = poD
  for (const i of [17, 19, 21]) p[i] = poS; for (const i of [18, 20, 22]) p[i] = poD
  p[23] = ancS; p[24] = ancD; p[25] = gin(ancS, cavS); p[26] = gin(ancD, cavD); p[27] = cavS; p[28] = cavD
  p[29] = [cavS[0], 0.03, -0.05]; p[30] = [cavD[0], 0.03, -0.05]; p[31] = [cavS[0], 0.02, 0.18]; p[32] = [cavD[0], 0.02, 0.18]
  // per la tavola: tutto il corpo che pende avanti (+) o indietro sulle caviglie, e anche e spalle che ruotano sopra i piedi fermi (+ = verso sinistra)
  if (torce) { const a = torce * R; for (const i of [...Array(27).keys()]) if (i !== 25 && i !== 26) { const [x, y, z] = p[i], dx = x - bx, dz = z + dietro; p[i] = [bx + dx * Math.cos(a) - dz * Math.sin(a), y, -dietro + dx * Math.sin(a) + dz * Math.cos(a)] } }
  if (pende) { const a = pende * R; for (let i = 0; i < 27; i++) { const [x, y, z] = p[i], h = y - 0.09; p[i] = [x, 0.09 + h * Math.cos(a) - z * Math.sin(a), z * Math.cos(a) + h * Math.sin(a)] } }
  const cy = Math.cos(yaw * R), syw = Math.sin(yaw * R), camY = 0.85
  const n = () => (Math.random() + Math.random() + Math.random() - 1.5) * rumore
  const mondo = [], punti = []
  for (const q of p) {
    const x = (q[0] * cy + q[2] * syw) * altezza, y = q[1] * altezza, z = (-q[0] * syw + q[2] * cy) * altezza
    const prof = dist - z
    punti.push({ x: 0.5 + (-x * f / prof) / aspetto + n() / aspetto, y: 0.5 - (y - camY) * f / prof / 1.0 + n(), z: 0, visibility: 0.95 })
    mondo.push({ x: -x + n() * 2, y: -(y - 0.9) + n() * 2, z: -z + n() * 5, visibility: 0.95 })
  }
  return { punti, mondo, aspetto }
}
