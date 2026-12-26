// Come si muove l'aria a terra, e la neve con lei. Un reticolo di cento metri attorno alla macchina da presa, rifatto quando ci si sposta:
//   corsa    quanto l'aria corre rispetto al vento libero: di più sul ciglio di creste e dossi (il flusso si stringe), quasi niente nelle conche e sottovento
//   riparo   0..1 quanto si è nascosti dietro un dosso, un bosco, una casa: lì in basso l'aria torna indietro e gira
//   carico   quanta neve porta: si stacca dove l'aria corre e la neve è sciolta, resta su per qualche metro, ricade dove l'aria si calma
// Attorno a chi scia, ai tronchi vicini e ai piloni il flusso si apre e si richiude, con la scia di vortici dietro.
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), VX = 0.8, VZ = -0.6

export class Aria {
  constructor(mondo, lato, maglia) {
    const n = lato * lato; Object.assign(this, { mondo, L: lato, m: maglia, x0: 0, z0: 0, ora: 0, brezza: 0, folata: () => 0, ostacoli: [], vicini: [], creste: [], posa: [], pronta: false })
    this.corsa = new Float32Array(n).fill(1); this.riparo = new Float32Array(n); this.carico = new Float32Array(n); this.sale = new Float32Array(n); this.sciolta = new Float32Array(n); this.piana = new Float32Array(n)
    this.dati = new Float32Array(n * 3); this.u = [0, 0, 0]; this.eroe = null; this._p = {}
  }

  /** Quanto un posto è battuto dal vento, 0..1.1: tanto su creste e pendii aperti in quota, quasi niente in paese, nel bosco e nelle conche. */
  esposto(x, z, quota) {
    const h = quota(x, z), s = limita((h + (this.mondo.M?.h0 ?? 0) - 1600) / 480, 0, 1), alto = s * s * (3 - 2 * s); let giro = 0, alberi = 0
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 60 : 130; giro += (h - quota(x + Math.cos(a) * r, z + Math.sin(a) * r)) / r / 8 } // sopra i dintorni: dosso; sotto: conca
    for (const o of this.ostacoli) if (o[3] > 2.5 && Math.abs(o[0] - x) < 32 && Math.abs(o[1] - z) < 32) alberi++
    return (0.04 + 0.96 * alto) * limita(0.88 + giro * 2.6, 0.2, 1.1) * (1 - 0.88 * limita(alberi / 26, 0, 1))
  }

  /** Tronchi, case e piloni dentro il reticolo: [x, z, raggio, altezza]. */
  raccogli(x, z, r) {
    const M = this.mondo, O = this.ostacoli; O.length = 0
    if (M.foreste && !M.senzaAlberi) { const T = 160, I = (v, q) => Math.floor((v - M.min[q]) / T); for (let j = I(z - r, 1); j <= I(z + r, 1); j++) for (let i = I(x - r, 0); i <= I(x + r, 0); i++) { const f = M.foreste.get(j * 100 + i); if (!f) continue // le caselle di aperto.js
      for (let k = 0; k < f.length; k += 5) if (Math.abs(f[k] - x) < r && Math.abs(f[k + 2] - z) < r) O.push([f[k], f[k + 2], 0.9, Math.min(9, f[k + 3] ?? 6)]) } }
    for (const { p } of M.case ?? []) if (Math.abs(p[0] - x) < r && Math.abs(p[1] - z) < r) O.push([p[0], p[1], 6, 7])
    for (const i of M.impianti ?? []) for (const p of i.piloni ?? []) if (Math.abs(p.x - x) < r && Math.abs(p.z - z) < r) O.push([p.x, p.z, 0.6, 5])
  }

  /** P: i punti del reticolo (x, y, z), riga per riga. */
  rifai(P) {
    const { L, m, corsa: V, riparo: S, carico: C, sale, sciolta, piana: Y } = this, n = L * L; this.x0 = P[0]; this.z0 = P[2]; this.P = P
    const i = (a, b) => Math.min(L - 1, Math.max(0, b)) * L + Math.min(L - 1, Math.max(0, a))
    // il versante intero non conta: si toglie la pendenza media, resta quello che sporge
    let gx = 0, gz = 0; for (let k = 0; k < L; k++) { gx += P[(k * L + L - 1) * 3 + 1] - P[k * L * 3 + 1]; gz += P[((L - 1) * L + k) * 3 + 1] - P[k * 3 + 1] } gx /= L * (L - 1); gz /= L * (L - 1)
    for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) Y[b * L + a] = P[(b * L + a) * 3 + 1] - gx * a - gz * b
    const M = this.mondo, prato = (x, z) => { const q = M.piste?.vicina(x, z, this._p); return q ? 0.66 + 0.34 * limita(-q.margine / 3, 0, 1) : 1 } // la pista battuta ne cede meno
    for (let b = 0; b < L; b += 2) for (let a = 0; a < L; a += 2) { const q = (b * L + a) * 3, s = prato(P[q], P[q + 2]); for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) sciolta[i(a + u, b + v)] = s }
    this.raccogli(P[(n >> 1) * 3], P[(n >> 1) * 3 + 2], L * m / 2)
    for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) {
      const k = b * L + a, y = Y[k]; let nasconde = 0
      for (let d = 1; d <= 7; d++) { const u = a - 0.8 * d, w = b + 0.6 * d; if (u < 0 || w > L - 1) break; nasconde = Math.max(nasconde, (Y[i(Math.round(u), Math.round(w))] - y - 0.12) / (d * m)) }
      const stretto = (y - (Y[i(a - 2, b + 1)] + Y[i(a + 2, b - 1)]) / 2) * 0.7 + (y - (Y[i(a - 5, b + 4)] + Y[i(a + 5, b - 4)]) / 2) * 0.16
      S[k] = limita((nasconde - 0.06) * 5, 0, 1); V[k] = limita(1 + limita(stretto, -0.5, 0.95), 0.4, 1.95) * (1 - 0.8 * S[k])
      sale[k] = (P[i(a + 1, b - 1) * 3 + 1] - P[i(a - 1, b + 1) * 3 + 1]) / (2 * m * 1.4)
    }
    for (const [x, z, r, h] of this.ostacoli) { // dietro a ogni ostacolo l'aria resta lenta per qualche altezza
      const lungo = Math.min(20, h * 2.2 + r); for (let d = r * 0.5; d < lungo; d += m * 0.8) { const a = Math.round((x + VX * d - this.x0) / m), b = Math.round((z + VZ * d - this.z0) / m); if (a < 0 || b < 0 || a >= L || b >= L) continue
        const k = b * L + a, f = (1 - d / lungo) * Math.min(1, r / m + 0.25) * 0.75; S[k] = Math.max(S[k], f * 0.8); V[k] *= 1 - f * 0.55 } }
    // la neve portata: si carica in pochi metri, si scarica più piano; da sopravento verso sottovento
    this.creste.length = this.posa.length = 0
    for (let a = 0; a < L; a++) for (let b = 0; b < L; b++) {
      const k = b * L + a, regge = sciolta[k] * limita((V[k] * V[k] - 0.3) * 0.85, 0, 1.8), su = a ? C[k - 1] * 0.25 + C[i(a - 1, b + 1)] * 0.75 : regge
      C[k] = su + (regge - su) * (regge > su ? 0.4 : 0.26)
      const q = { x: P[k * 3], z: P[k * 3 + 2], c: 0 }; if (a > 2 && b > 2 && a < L - 3 && b < L - 3) { if (V[k] > 1.22) { q.c = limita((V[k] - 1.15) * 1.6 * sciolta[k], 0, 1); if (q.c > 0.08) this.creste.push(q) } else if (su - regge > 0.16) { q.c = limita((su - regge) * 1.8, 0, 1); this.posa.push(q) } }
      this.dati[k * 3] = V[k]; this.dati[k * 3 + 1] = C[k]; this.dati[k * 3 + 2] = S[k]
    }
    this.pronta = true
  }

  /** Ogni fotogramma: gli ostacoli abbastanza vicini da vedere la neve girarci attorno. chi: la posizione dello sciatore. */
  passo(dt, t, brezza, folata, occhio) {
    this.ora = t; this.brezza = brezza; this.folata = folata; const v = this.vicini; v.length = 0
    if (this.eroe && Math.abs(this.eroe.x - occhio.x) + Math.abs(this.eroe.z - occhio.z) < 30) v.push([this.eroe.x, this.eroe.z, 0.34])
    for (const o of this.ostacoli) { if (v.length > 6) break; if (o[2] < 3 && Math.abs(o[0] - occhio.x) < 16 && Math.abs(o[1] - occhio.z) < 16) v.push([o[0], o[1], Math.min(o[2], 0.7)]) }
  }
  dove(x, z) { const a = Math.round((x - this.x0) / this.m), b = Math.round((z - this.z0) / this.m); return a < 0 || b < 0 || a >= this.L || b >= this.L ? -1 : b * this.L + a }

  /** Quanti metri sopra la neve è un punto; niente se è fuori dal reticolo. */
  sopra(x, y, z) {
    const u = (x - this.x0) / this.m, v = (z - this.z0) / this.m, a = Math.floor(u), b = Math.floor(v), L = this.L, P = this.P; if (!P || a < 0 || b < 0 || a >= L - 1 || b >= L - 1) return null
    const k = (b * L + a) * 3 + 1, f = u - a, g = v - b; return y - ((P[k] * (1 - f) + P[k + 3] * f) * (1 - g) + (P[k + L * 3] * (1 - f) + P[k + L * 3 + 3] * f) * g)
  }

  /** La velocità dell'aria (m/s) in un punto, h metri sopra la neve. Torna sempre lo stesso vettore. */
  soffio(x, z, h) {
    const o = this.u, k = this.dove(x, z), libero = 2.4 * this.brezza + 9 * this.folata(x, z), alto = limita(0.42 + 0.24 * Math.log(1 + 9 * Math.max(0, h)), 0, 1.15) // rasoterra frena, poi cresce in fretta
    let w = libero * alto, vy = 0, g = 0
    if (k >= 0) { const S = this.riparo[k], basso = limita(1 - h / 1.6, 0, 1); w *= this.corsa[k]; vy = w * this.sale[k] * limita(1.2 - h * 0.3, 0.2, 1)
      if (S > 0.05) { const s = libero * S; w -= s * 0.42 * basso; vy += s * 0.16 * Math.sin(this.ora * 2.1 + x * 0.9 + z * 0.7); g = s * 0.3 * Math.sin(this.ora * 1.7 + x * 0.6 - z * 0.8) } } // il rotore sottovento
    let ax = VX * w - VZ * g, az = VZ * w + VX * g
    if (h < 3) for (const [ox, oz, R] of this.vicini) { // attorno a un palo tondo: davanti si apre, ai fianchi corre, dietro restano i vortici
      const dx = x - ox, dz = z - oz, rr = dx * dx + dz * dz; if (rr > 40 * R * R + 6) continue
      const a = dx * VX + dz * VZ, b = -dx * VZ + dz * VX, q = Math.min(1, R * R / Math.max(rr, 1e-3)), l = Math.max(rr, 1e-3)
      let du = -w * q * (a * a - b * b) / l, dv = -w * q * 2 * a * b / l
      if (a > 0 && a < 9 * R && Math.abs(b) < R * 1.3 + 0.12 * a) { const f = 1 - a / (9 * R); du -= w * 0.65 * f; dv += w * 0.55 * f * Math.sin(this.ora * 1.3 * Math.max(1, w) / (R * 6) - a / R * 1.1) }
      ax += VX * du - VZ * dv; az += VZ * du + VX * dv
    }
    o[0] = ax; o[1] = vy; o[2] = az; return o
  }
}
