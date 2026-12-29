// Dove si cammina in paese: una griglia di un metro attorno alla stazione dice quanto costa ogni passo (marciapiede e piazzale poco, neve di
// più, corsia tantissimo, muri mai), e per ogni meta un campo dice da che parte scendere. Così la gente gira attorno a case, macchine e mucchi
// di neve, e la strada la passa dove ci sono le strisce. Niente grafica: la geometria è di marciapiedi.js, chi cammina è di gente-paese.js.
/** La zona dove il paese vive a piedi. */
export const ZONA = { x0: 196, z0: -1404, w: 142, h: 86 }
/** Le strisce sulla strada della valle: [x, z] di mezzeria, mezza larghezza lungo la strada. Stanno dove arriva il ponte delle casse. */
export const STRISCE = [[245.9, -1371.7, 1.9]]
/** Il marciapiede, solo dal lato della fermata e dei parcheggi (di là c'è il torrente): quanto è largo, da che punto a che punto della strada della valle. */
export const MARCIAPIEDE = { largo: 1.7, x0: 236, x1: 331, lato: -1 }
/** Quanto è alto il cordolo lì: davanti al parcheggio si abbassa, ci passano le macchine. */
export const cordolo = (x) => { const t = Math.min(1, Math.max(0, Math.min((x - 238) / 3, (281 - x) / 3))); return 0.03 + 0.11 * t * t * (3 - 2 * t) }
/** Il sentiero pulito fra le strisce e il ponte. */
export const VIOTTOLO = [[245.5, -1368.3], [244.9, -1364.4], [244.15, -1359]]
/** Che cosa c'è di fianco alla strada della valle (`lato` 1 = verso il torrente): lo chiede strade.js. */
export const fianco = (x, lato) => (lato === MARCIAPIEDE.lato ? (x > MARCIAPIEDE.x0 && x < MARCIAPIEDE.x1 ? 'marciapiede' : null) : Math.abs(x - 245.5) < 2.6 ? 'varco' : null)

const V8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]
export const TIPO = { muro: 0, neve: 1, strada: 2, strisce: 3, marciapiede: 4, piazza: 5 }
const COSTO = [Infinity, 3.4, 14, 1.4, 1, 1.15]

export class Passeggio {
  /** `vie` come le stende strade.js; `suolo(x, z)`, `muro(x, z)` → c'è, `piazza(x, z)` → piazzale o parcheggio, `ferma(x, z)` → c'è una macchina posteggiata. */
  constructor({ vie, suolo, muro, piazza, ferma = () => false }) {
    Object.assign(this, { suolo, muro, piazza, ferma }); this.campi = new Map(); this.pronto = false
    const { x0, z0, w, h } = ZONA; this.celle = new Uint8Array(w * h); this.costo = new Float32Array(w * h)
    this.assi = []; for (const [n, { p, largo, y, ok }] of vie.entries()) for (let k = 0; k + 1 < p.length; k++) if (ok[k] && ok[k + 1]) { const [ax, az] = p[k], [bx, bz] = p[k + 1]; if (Math.max(ax, bx) > x0 - 9 && Math.min(ax, bx) < x0 + w + 9 && Math.max(az, bz) > z0 - 9 && Math.min(az, bz) < z0 + h + 9) this.assi.push({ n, ax, az, ex: bx - ax, ez: bz - az, l2: (bx - ax) ** 2 + (bz - az) ** 2, m: largo / 2, y0: y[k], y1: y[k + 1] }) }
  }
  /** La strada più vicina: d metri dalla mezzeria, y la sua quota lì, m mezza larghezza, lato (+1 a destra di chi va avanti). */
  strada(x, z, o = {}) {
    // gli assi vicini si cercano una volta per cella di 8 metri: la quota si chiede a ogni passo di ognuno
    const k = Math.floor(x / 8) * 8192 + Math.floor(z / 8); let L = (this.presso ??= new Map()).get(k); if (!L) { const X = Math.floor(x / 8) * 8 + 4, Z = Math.floor(z / 8) * 8 + 4; L = this.assi.filter((a) => { const t = Math.max(0, Math.min(1, ((X - a.ax) * a.ex + (Z - a.az) * a.ez) / a.l2)); return Math.hypot(X - a.ax - a.ex * t, Z - a.az - a.ez * t) < a.m + 12 }); this.presso.set(k, L) }
    o.d = 1e9; o.m = 0; o.n = -1; for (const a of L) { const t = Math.max(0, Math.min(1, ((x - a.ax) * a.ex + (z - a.az) * a.ez) / a.l2)), dx = x - a.ax - a.ex * t, dz = z - a.az - a.ez * t, d = Math.hypot(dx, dz); if (d - a.m < o.d - (o.m ?? 0) || o.d === 1e9) { o.d = d; o.m = a.m; o.n = a.n; o.y = a.y0 + (a.y1 - a.y0) * t; o.lato = Math.sign(a.ex * dz - a.ez * dx) || 1; o.gx = a.ex / Math.sqrt(a.l2); o.gz = a.ez / Math.sqrt(a.l2) } }
    return o
  }
  tipoDi(x, z) {
    const q = this.strada(x, z, Q), M = MARCIAPIEDE
    if (this.muro(x, z) || this.ferma(x, z)) return 0
    if (q.d < q.m + 0.1) { if (this.piazza(x, z) && q.n !== 0) return 5; for (const [a, b, r] of STRISCE) if (Math.abs((x - a) * q.gx + (z - b) * q.gz) < r && q.n === 0) return 3; return q.n === 0 ? 2 : 5 } // le stradine sono di tutti
    if (q.n === 0 && q.lato === M.lato && q.d < q.m + M.largo && x > M.x0 && x < M.x1) return 4
    if (this.piazza(x, z)) return 5
    for (let k = 1; k < VIOTTOLO.length; k++) { const [ax, az] = VIOTTOLO[k - 1], ex = VIOTTOLO[k][0] - ax, ez = VIOTTOLO[k][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); if (Math.hypot(x - ax - ex * t, z - az - ez * t) < 1.2) return 4 }
    return 1
  }
  /** Che cosa c'è sotto i piedi in (x, z), dalla griglia. */
  tipo(x, z) { const i = this.i(x, z); return i < 0 ? 1 : this.celle[i] }
  i(x, z) { const u = Math.round(x - ZONA.x0), v = Math.round(z - ZONA.z0); return u < 0 || v < 0 || u >= ZONA.w || v >= ZONA.h ? -1 : v * ZONA.w + u }
  /** La quota dove si posa la suola. */
  quota(x, z) {
    const q = this.strada(x, z, Q), M = MARCIAPIEDE, s = this.suolo(x, z)
    if (q.d < q.m) return this.piazza(x, z) ? s + 0.12 : q.y + 0.05 * (1 - q.d / q.m)
    if (q.n === 0 && q.lato === M.lato && q.d < q.m + M.largo && x > M.x0 && x < M.x1) return q.y + cordolo(x) + 0.012
    if (q.d < q.m + 0.6) return q.y + (s - q.y) * (q.d - q.m) / 0.6
    return s + (this.piazza(x, z) ? 0.12 : 0.02)
  }
  /** Si prepara a fette (generatore). */
  * prepara() {
    const { x0, z0, w, h } = ZONA, Y = new Float32Array(w * h)
    for (let v = 0; v < h; v++) { for (let u = 0; u < w; u++) { const i = v * w + u; this.celle[i] = this.tipoDi(x0 + u, z0 + v); Y[i] = this.quota(x0 + u, z0 + v) } yield }
    for (let v = 0; v < h; v++) { for (let u = 0; u < w; u++) {
      const i = v * w + u; let c = COSTO[this.celle[i]], g = 0, stretto = 0
      for (const [a, b] of V8.slice(0, 4)) { const p = u + a, q = v + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const j = q * w + p; g = Math.max(g, Math.abs(Y[j] - Y[i])); if (!this.celle[j]) stretto = 1 }
      this.costo[i] = g > 0.8 && this.celle[i] < 3 ? Infinity : c + 7 * Math.max(0, g - 0.12) + 1.5 * stretto // rasente i muri si va solo se serve
    } if (v % 8 === 0) yield }
    this.pronto = true
  }
  /** Il campo di una meta: per ogni cella la distanza (pesata) da lì. A fette; `campo(nome)` lo dà quando c'è. */
  * calcola(nome, x, z) {
    const { w, h } = ZONA, D = new Float32Array(w * h).fill(Infinity), C = this.costo, secchi = [], PASSO = 0.5
    let i0 = this.i(x, z); if (i0 < 0) return null
    if (!isFinite(C[i0])) { let m = 9; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { const j = this.i(x + a, z + b); if (j >= 0 && isFinite(C[j]) && Math.hypot(a, b) < m) { m = Math.hypot(a, b); i0 = j } } }
    D[i0] = 0; secchi[0] = [i0]; let fatti = 0
    for (let s = 0; s < secchi.length; s++) { const B = secchi[s]; if (!B) continue; for (let n = 0; n < B.length; n++) {
      const i = B[n]; if (Math.floor(D[i] / PASSO) !== s) continue; const u = i % w, v = (i - u) / w
      for (const [a, b, l] of V8) { const p = u + a, q = v + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const j = q * w + p; if (!isFinite(C[j]) || (a && b && (!isFinite(C[v * w + p]) || !isFinite(C[q * w + u])))) continue; const d = D[i] + l * (C[i] + C[j]) / 2; if (d < D[j] - 1e-4) { D[j] = d; (secchi[Math.floor(d / PASSO)] ??= []).push(j) } }
      if (++fatti % 1500 === 0) yield
    } }
    const o = { nome, x, z, D }; this.campi.set(nome, o); return o
  }
  campo(nome) { return this.campi.get(nome) }
  /** Quanto costa andare dritti da a a b: Infinity se c'è un muro in mezzo. */
  dritto(a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l * 2)); let s = 0; for (let k = 0; k <= n; k++) { const i = this.i(a[0] + dx * k / n, a[1] + dz * k / n), c = i < 0 ? Infinity : this.costo[i]; if (!isFinite(c)) return Infinity; s += c } return s / (n + 1) * l
  }
  /** Tira il filo: dalla scaletta della griglia ai tratti dritti che costano uguale, poi un punto ogni 80 centimetri. Le strisce e i marciapiedi restano, perché di lì costa meno. */
  tira(P) {
    const C = [0]; for (let k = 1; k < P.length; k++) { const d = this.dritto(P[k - 1], P[k]); C.push(C[k - 1] + (isFinite(d) ? d : 9)) }
    const T = [0]; for (let i = 0; i < P.length - 1;) { let j = i + 1; for (let s = Math.min(48, P.length - 1 - i); s > 1; s = s > 8 ? s - 4 : s - 1) if (this.dritto(P[i], P[i + s]) <= (C[i + s] - C[i]) * 1.03 + .05) { j = i + s; break } T.push(i = j) }
    const R = [P[0]]; for (let k = 1; k < T.length; k++) { const a = P[T[k - 1]], b = P[T[k]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .8)); for (let q = 1; q <= n; q++) R.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]) } return R
  }
  /** La strada a piedi da (x, z) alla meta: punti ogni mezzo metro circa, lisciati; null se di lì non ci si arriva. `lato` la sposta un filo, così due persone non fanno la stessa riga. */
  via(nome, x, z, lato = 0) {
    const F = this.campi.get(nome); if (!F) return null; const { w, h, x0, z0 } = ZONA; let i = this.i(x, z); if (i < 0) return null
    if (!isFinite(F.D[i])) { let m = Infinity, n = -1; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const j = this.i(x + a, z + b); if (j >= 0 && F.D[j] + 6 * Math.hypot(a, b) < m) { m = F.D[j] + 6 * Math.hypot(a, b); n = j } } if (n < 0) return null; i = n }
    let P = [[x, z]]; for (let k = 0; k < 600 && F.D[i] > 0; k++) { const u = i % w, v = (i - u) / w; let m = 0, n = -1; for (const [a, b, l] of V8) { const p = u + a, q = v + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const j = q * w + p, giu = (F.D[i] - F.D[j]) / l; if (giu > m && isFinite(F.D[j])) { if (a && b && (!isFinite(F.D[v * w + p]) || !isFinite(F.D[q * w + u]))) continue; m = giu; n = j } } if (n < 0) break; i = n; P.push([x0 + i % w, z0 + Math.floor(i / w)]) }
    P.push([F.x, F.z]); P = this.tira(P); const n = P.length
    for (let g = 0; g < 14; g++) P = P.map((p, k) => (k && k < n - 1 ? [(P[k - 1][0] + 2 * p[0] + P[k + 1][0]) / 4, (P[k - 1][1] + 2 * p[1] + P[k + 1][1]) / 4] : p))
    if (lato) P = P.map((p, k) => { if (!k || k === n - 1) return p; const [ax, az] = P[k - 1], [bx, bz] = P[k + 1], l = Math.hypot(bx - ax, bz - az) || 1, o = [p[0] - (bz - az) / l * lato, p[1] + (bx - ax) / l * lato], t = this.tipo(...o); return t === 0 || (t === 2 && this.tipo(...p) !== 2) ? p : o })
    return P
  }
}
const Q = {}
