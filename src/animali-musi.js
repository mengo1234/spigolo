// I musi, ritoccati all'arrivo del modello: un muso vero non è un cono, tiene spessore fino al naso, ha il mento e una sella sotto gli occhi.
// È una deformazione continua dello spazio attorno alla testa, quindi niente cuciture e niente file nuovi da scaricare.
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** su, giù, largo: di quanto cresce il muso verso il naso; corto: di quanto si accorcia; sella: quanto si incava sotto la fronte (parti di lunghezza occhio-naso). */
const MUSI = {
  cervo: { occhio: [1.530, 0.869], su: 0.10, giu: 0.62, largo: 0.26, corto: 0.07, sella: 0.030 },
  capriolo: { occhio: [0.936, 0.498], su: 0.12, giu: 0.66, largo: 0.24, corto: 0.13, sella: 0.035 },
  camoscio: { occhio: [0.987, 0.555], su: 0.08, giu: 0.62, largo: 0.24, corto: 0.09, sella: 0.020 },
  stambecco: { occhio: [1.055, 0.648], su: 0.10, giu: 0.52, largo: 0.24, corto: 0.08, sella: 0.040 },
  volpe: { occhio: [0.393, 0.302], su: 0.10, giu: 0.36, largo: 0.24, corto: 0.06, sella: 0.045 },
  lupo: { occhio: [0.817, 0.581], su: 0.24, giu: 0.20, largo: 0.30, corto: 0.13, sella: 0.030, labbro: [[0.2, -0.067], [0.5, -0.049], [0.95, -0.026]] },
}
export const LABBRO = 31 // l'osso libero della tabella: il labbro di sopra del lupo

/** T: misure del modello; pos (Uint16), nor (Int8 ×4), osso e peso (Uint8 ×4), mat: come arrivano dal file. Li cambia sul posto. */
export function modellaMuso(T, pos, nor, osso, peso, mat) {
  const M = MUSI[T.nome]; if (!M) return
  const N = T.giunti.muso, ey = M.occhio[0], ez = M.occhio[1], L = Math.hypot(N[1] - ey, N[2] - ez), ay = (N[1] - ey) / L, az = (N[2] - ez) / L, uy = az, uz = -ay, k = T.scala / 65535, [x0, y0, z0] = T.da
  const piega = (x, y, z, o) => { // lungo il muso (s: 0 agli occhi, 1 al naso), in alto (h), di lato (x)
    const s = ((y - ey) * ay + (z - ez) * az) / L, h = (y - ey) * uy + (z - ez) * uz; if (s < 0.05 || s > 1.5 || h < -0.8 * L || h > 0.35 * L) { o[0] = x; o[1] = y; o[2] = z; return s }
    const q = liscio(0.15, 0.72, s), via = liscio(-0.8, -0.65, h / L), alto = Math.min(1, Math.max(0, h / (0.10 * L)))
    const H = h * (1 + (h > 0 ? M.su : M.giu) * q * via) - M.sella * L * Math.exp(-(((s - 0.36) / 0.17) ** 2)) * alto, S = s - M.corto * liscio(0.1, 1.1, s) * s * via
    o[0] = x * (1 + M.largo * q * via); o[1] = ey + S * L * ay + H * uy; o[2] = ez + S * L * az + H * uz; return s
  }
  const a = [0, 0, 0], b = [0, 0, 0], J = new Float64Array(9), e = 1e-4, n = pos.length / 3, u16 = (v, d) => Math.min(65535, Math.max(0, Math.round((v - d) / k)))
  for (let i = 0; i < n; i++) {
    let testa = 0; for (let j = 0; j < 4; j++) if (peso[i * 4 + j] && (osso[i * 4 + j] === 5 || osso[i * 4 + j] === 6)) testa += peso[i * 4 + j]; if (!testa) continue
    const x = pos[i * 3] * k + x0, y = pos[i * 3 + 1] * k + y0, z = pos[i * 3 + 2] * k + z0, s = piega(x, y, z, a); if (s < 0.05) continue
    // la normale segue la deformazione: cofattori della derivata
    for (let c = 0; c < 3; c++) { piega(x + (c === 0 ? e : 0), y + (c === 1 ? e : 0), z + (c === 2 ? e : 0), b); for (let r = 0; r < 3; r++) J[c * 3 + r] = (b[r] - a[r]) / e }
    const nx = nor[i * 4], ny = nor[i * 4 + 1], nz = nor[i * 4 + 2], c0 = [J[4] * J[8] - J[5] * J[7], J[5] * J[6] - J[3] * J[8], J[3] * J[7] - J[4] * J[6]], c1 = [J[7] * J[2] - J[8] * J[1], J[8] * J[0] - J[6] * J[2], J[6] * J[1] - J[7] * J[0]], c2 = [J[1] * J[5] - J[2] * J[4], J[2] * J[3] - J[0] * J[5], J[0] * J[4] - J[1] * J[3]]
    const v = [0, 1, 2].map((r) => c0[r] * nx + c1[r] * ny + c2[r] * nz), l = 127 / (Math.hypot(...v) || 1); for (let r = 0; r < 3; r++) nor[i * 4 + r] = Math.round(v[r] * l)
    if (M.labbro && mat[i] === 0) { // il bordo del labbro passa all'osso libero, sfumando verso il dorso del muso
      const h = (y - ey) * uy + (z - ez) * uz, P = M.labbro, p = s < P[1][0] ? 0 : 1, t = Math.min(1, Math.max(0, (s - P[p][0]) / (P[p + 1][0] - P[p][0]))), orlo = P[p][1] + (P[p + 1][1] - P[p][1]) * t
      const w = (1 - liscio(orlo + 0.004, orlo + 0.036, h)) * liscio(0.12, 0.34, s) * (1 - liscio(0.98, 1.10, s))
      for (let j = 0; j < 4; j++) if (w > 0.02 && osso[i * 4 + j] === 5 && peso[i * 4 + j]) { let c = 0; for (let g = 1; g < 4; g++) if (peso[i * 4 + g] < peso[i * 4 + c]) c = g; if (c === j) break; const d = Math.round(peso[i * 4 + j] * w); peso[i * 4 + j] += peso[i * 4 + c] - d; peso[i * 4 + c] = d; osso[i * 4 + c] = LABBRO; break }
    }
    pos[i * 3] = u16(a[0], x0); pos[i * 3 + 1] = u16(a[1], y0); pos[i * 3 + 2] = u16(a[2], z0)
  }
  piega(...N, a); T.giunti.muso = [...a]; T.muso = [ay, az, uy, uz]
}
