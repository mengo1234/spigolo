// L'atmosfera calcolata, non dipinta: la luce del sole attraversa l'aria e si sparpaglia (azzurro di Rayleigh, polvere di Mie,
// ozono, più rimbalzi). Da un solo conto escono il colore del sole, quello del cielo in ogni verso, la luce sulle facce e la
// foschia fra te e le montagne: per questo stanno insieme a ogni ora. Si guarda dai 2000 m di Racines.
const RT = 6360, ALTO = 60, OCCHIO = 2.0 // chilometri
const RAY = [5.802e-3, 13.558e-3, 33.1e-3], OZO = [0.65e-3, 1.881e-3, 0.085e-3], HR = 8, HM = 1.2 // per chilometro, al livello del mare
export const W = 32, H = 32 // la carta del cielo: distanza dal sole in giro × altezza sull'orizzonte
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export { liscio }

/** Quanta aria incontra un raggio che parte da quota h (km) con seno di elevazione mu: colonne di Rayleigh, Mie e ozono. */
const NH = 24, NM = 96, colonne = new Float32Array(NH * NM * 3)
function colonna(h, mu, out) {
  const r = RT + h, b = r * mu, c = r * r - (RT + ALTO) ** 2, L = -b + Math.sqrt(b * b - c), N = 40; let a0 = 0, a1 = 0, a2 = 0, prima = 0
  for (let i = 1; i <= N; i++) { const t = L * (i / N) ** 2, dt = t - prima, m = prima + dt / 2, q = Math.sqrt(r * r + m * m + 2 * r * m * mu) - RT; prima = t; if (q < -0.05) { out[0] = out[1] = out[2] = 1e4; return out } a0 += Math.exp(-q / HR) * dt; a1 += Math.exp(-q / HM) * dt; a2 += Math.max(0, 1 - Math.abs(q - 25) / 15) * dt }
  out[0] = a0; out[1] = a1; out[2] = a2; return out
}
const hDi = (i) => ALTO * (i / (NH - 1)) ** 2, muDi = (j) => { const t = j / (NM - 1) * 2 - 1; return Math.sign(t) * t * t }
let fatte = false
function prepara() { if (fatte) return; fatte = true; const o = [0, 0, 0]; for (let i = 0; i < NH; i++) for (let j = 0; j < NM; j++) { colonna(hDi(i), muDi(j), o); colonne.set(o, (i * NM + j) * 3) } }
/** Quanta luce passa da quota h verso mu, per i tre colori. polvere: quanta Mie (1 = aria limpida). */
function passa(h, mu, polvere, out) {
  const x = Math.sqrt(Math.min(1, Math.max(0, h / ALTO))) * (NH - 1), y = (Math.sign(mu) * Math.sqrt(Math.abs(mu)) + 1) / 2 * (NM - 1), i = Math.min(NH - 2, x | 0), j = Math.min(NM - 2, Math.max(0, y | 0)), a = x - i, b = y - j, k = (i * NM + j) * 3, D = NM * 3
  const q = (n) => (colonne[k + n] * (1 - b) + colonne[k + 3 + n] * b) * (1 - a) + (colonne[k + D + n] * (1 - b) + colonne[k + D + 3 + n] * b) * a, r = q(0), m = q(1) * 4.4e-3 * polvere, o = q(2)
  for (let c = 0; c < 3; c++) out[c] = Math.exp(-(r * RAY[c] + m + o * OZO[c])); return out
}
/** Il sole visto da terra: [r, g, b], 1 = fuori dall'atmosfera. */
export function solePieno(seno, polvere = 1) { prepara(); const f = liscio(-0.018, 0.012, seno); return passa(OCCHIO, Math.max(seno, -0.012), polvere, [0, 0, 0]).map((v) => v * f) }

/**
 * La carta del cielo per un sole a `seno` di elevazione: riempie `out` (W×H×4, colore per unità di sole). A fettine, una riga per volta.
 * Righe: altezza sull'orizzonte = (riga/H)²; colonne: 0 dalla parte del sole, 1 dall'altra, più fitte vicino al sole.
 */
export function* cieloDi(seno, polvere, out) {
  prepara()
  const N = 16, cosSole = Math.sqrt(1 - seno * seno), T = [0, 0, 0], g = 0.56 // l'alone stretto attorno al sole lo aggiunge la volta (src/cielo.js): qui i punti sono pochi
  for (let j = 0; j < H; j++) {
    const y = Math.max(0.004, (j / (H - 1)) ** 2), piano = Math.sqrt(1 - y * y), r = RT + OCCHIO, b = r * y, L = Math.min(260, -b + Math.sqrt(b * b - r * r + (RT + ALTO) ** 2))
    for (let i = 0; i < W; i++) {
      const c = 1 - 2 * (i / (W - 1)) ** 2, nu = Math.min(1, c * piano * cosSole + y * seno), fr = 0.0596831 * (1 + nu * nu), fm = 0.0795775 * (1 - g * g) / Math.pow(1 + g * g - 2 * g * nu, 1.5)
      let R = 0, G = 0, B = 0, sr = 0, sm = 0, so = 0, prima = 0
      for (let k = 1; k <= N; k++) {
        const t = L * (k / N) ** 2.2, dt = t - prima, m = prima + dt / 2; prima = t
        const rr = Math.sqrt(r * r + m * m + 2 * r * m * y), q = rr - RT, dr = Math.exp(-q / HR), dm = Math.exp(-q / HM) * polvere, doz = Math.max(0, 1 - Math.abs(q - 25) / 15)
        const mus = (r * seno + m * nu) / rr, oriz = -Math.sqrt(Math.max(0, 1 - (RT / rr) ** 2)), giorno = liscio(oriz - 0.02, oriz + 0.02, mus); passa(q, mus, polvere, T)
        // la luce già sparpagliata che torna a sparpagliarsi: quasi uguale in ogni verso, resta un poco anche dopo il tramonto
        const altri = 0.052 * liscio(-0.17, 0.25, mus) * (1 + 0.6 * Math.max(0, mus))
        for (let q2 = 0; q2 < 3; q2++) {
          const v = Math.exp(-((sr + dr * dt / 2) * RAY[q2] + (sm + dm * dt / 2) * 4.4e-3 + (so + doz * dt / 2) * OZO[q2])) * dt
          const l = v * (giorno * T[q2] * (dr * RAY[q2] * fr + dm * 3.996e-3 * fm) + altri * (dr * RAY[q2] + dm * 3.996e-3) * (q2 === 0 ? 0.8 : q2 === 1 ? 0.95 : 1))
          if (q2 === 0) R += l; else if (q2 === 1) G += l; else B += l
        }
        sr += dr * dt; sm += dm * dt; so += doz * dt
      }
      const o = (j * W + i) * 4; out[o] = R; out[o + 1] = G; out[o + 2] = B; out[o + 3] = 1
    }
    yield
  }
  return out
}
/** Legge la carta nel verso (x, y, z), con il sole verso (sx, sz) in pianta. */
export function leggiCielo(q, x, y, z, sx, sz, out) {
  const p = Math.hypot(x, z) * Math.hypot(sx, sz), c = p > 1e-5 ? (x * sx + z * sz) / p : 0, u = Math.sqrt(Math.max(0, 0.5 - 0.5 * c)) * (W - 1), v = Math.sqrt(Math.max(0, y)) * (H - 1), i = Math.min(W - 2, u | 0), j = Math.min(H - 2, v | 0), a = u - i, b = v - j, k = (j * W + i) * 4
  for (let n = 0; n < 3; n++) out[n] = (q[k + n] * (1 - a) + q[k + 4 + n] * a) * (1 - b) + (q[k + W * 4 + n] * (1 - a) + q[k + W * 4 + 4 + n] * a) * b
  return out
}
/** La luce del cielo sulle sei facce di un cubo (+x −x +y −y +z −z); quella di sotto non vede cielo. */
const VERSI = Array.from({ length: 96 }, (_, i) => { const y = (i + 0.5) / 96, r = Math.sqrt(1 - y * y), a = i * 2.399963; return [Math.cos(a) * r, y, Math.sin(a) * r] })
export function cuboDi(q, sx, sz) {
  const C = Array.from({ length: 6 }, () => [0, 0, 0]), l = [0, 0, 0], d = 2 * Math.PI / VERSI.length
  for (const [x, y, z] of VERSI) { leggiCielo(q, x, y, z, sx, sz, l); [x, -x, y, -y, z, -z].forEach((w, f) => { if (w > 0) for (let n = 0; n < 3; n++) C[f][n] += l[n] * w * d }) }
  return C
}

const RAD = Math.PI / 180, LAT = 46.85, DECL = -8 // fine febbraio
/** Dove sta il sole all'ora data (ora solare più un quarto): verso con x = est, y = su, z = sud. */
export function soleAlle(ora, out) {
  const h = (ora - 12.25) * 15 * RAD, f = LAT * RAD, d = DECL * RAD, y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h)
  return out.set(-Math.cos(d) * Math.sin(h), y, Math.sin(f) * Math.cos(d) * Math.cos(h) - Math.cos(f) * Math.sin(d))
}
/** La luna quasi piena: sorge al tramonto e gira opposta al sole, alta. */
export function lunaAlle(ora, out) {
  const h = (ora - 23.4) * 15 * RAD, f = LAT * RAD, d = 14 * RAD, y = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h)
  return out.set(-Math.cos(d) * Math.sin(h), y, Math.sin(f) * Math.cos(d) * Math.cos(h) - Math.cos(f) * Math.sin(d))
}
