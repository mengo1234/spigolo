// Il volo dell'aereo di montagna e la discesa del pacco, solo numeri: si provano da riga di comando (prove/aereo.mjs).
//   rotta()    la strada nell'aria: arrivo in virata, tratto dritto sopra il lancio, uscita dall'altra parte. Quota sempre sopra i dossi, rollio e muso dalla curva vera.
//   Pacco      caduta, apertura del telo, oscillazione, deriva nel vento, planata corretta dalle funi, contatto e assestamento.
//   prevedi()  lo stesso Pacco fatto scendere in anticipo: dice dove tocca, prima di sganciare.
const { sin, cos, abs, hypot, min, max, atan, PI } = Math
export const limita = (v, a, b) => min(b, max(a, v)), liscio = (a, b, v) => { const t = limita((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Un dado col seme: stesse prove, stessi numeri. */
export const dado = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

export const VOLO = { v: 36, sopra: 46, lancio: 68, raggio: 330, sale: 0.15, dritto: 300, prima: 1500, dopo: 1700 } // m/s · metri sopra i dossi · metri sopra la radura al lancio · raggio della virata · pendenza massima · tratto dritto prima del lancio · da dove si arriva e fin dove si va
const G = 9.81, PASSO = 12
/** Quanto si curva a s metri dal lancio: si entra e si esce dalla virata in 110 m, come fa chi rolla. */
function curva(s, lato) {
  const tratto = (a, b) => liscio(a, a + 110, s) * (1 - liscio(b - 110, b, s))
  return (tratto(-VOLO.dritto - 520, -VOLO.dritto) * lato - 0.8 * tratto(170, 720) * lato) / VOLO.raggio
}
/** dir: dove punta il muso al lancio (0 = +z, come rotation.y). Torna { a(s), da, fino, minimo }: a(s) dà posizione, muso, rollio, beccheggio. */
export function rotta(quota, x0, z0, dir, lato = 1, base = quota(x0, z0)) {
  const nDa = Math.ceil(VOLO.prima / PASSO), n = nDa + Math.ceil(VOLO.dopo / PASSO) + 1, X = new Float32Array(n), Z = new Float32Array(n), Y = new Float32Array(n), A = new Float32Array(n), T = new Float32Array(n), W = 7
  X[nDa] = x0; Z[nDa] = z0; A[nDa] = dir
  for (const v of [1, -1]) for (let i = nDa; v > 0 ? i < n - 1 : i > 0; i += v) { const s = (i - nDa) * PASSO, a = A[i] + v * PASSO / 2 * curva(s + v * PASSO / 4, lato); X[i + v] = X[i] + v * PASSO * sin(a); Z[i + v] = Z[i] + v * PASSO * cos(a); A[i + v] = A[i] + v * PASSO * curva(s + v * PASSO / 2, lato) }
  for (let i = 0; i < n; i++) { const c = cos(A[i]) * 28, d = sin(A[i]) * 28; T[i] = max(quota(X[i], Z[i]), quota(X[i] + c, Z[i] - d), quota(X[i] - c, Z[i] + d)); Y[i] = T[i] + VOLO.sopra + 12; if (abs(i - nDa) * PASSO < 190) Y[i] = max(Y[i], base + VOLO.lancio) }
  // sopra ogni dosso ci si arriva già alti: il profilo sale e scende al massimo di VOLO.sale, poi si ammorbidisce
  for (let i = 1; i < n; i++) Y[i] = max(Y[i], Y[i - 1] - VOLO.sale * PASSO); for (let i = n - 2; i >= 0; i--) Y[i] = max(Y[i], Y[i + 1] - VOLO.sale * PASSO)
  const H = new Float32Array(n); let minimo = 1e9
  for (let i = 0; i < n; i++) { let q = 0, p = 0; for (let k = -W; k <= W; k++) { const j = limita(i + k, 0, n - 1), w = 1 + cos(k * PI / (W + 1)); q += Y[j] * w; p += w } H[i] = q / p; minimo = min(minimo, H[i] - T[i]) }
  const E = (V, u) => { const i = limita(Math.floor(u), 1, n - 3), t = limita(u, 0, n - 1) - i, a = V[i - 1], b = V[i], c = V[i + 1], d = V[i + 2]; return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))) }
  const o = {}
  return { da: -nDa * PASSO, fino: (n - 1 - nDa) * PASSO, minimo, lancio: H[nDa] - base, x0, z0, dir, lato, X, Z,
    a(s, q = o) { const u = s / PASSO + nDa, k = curva(s, lato), p = (E(H, u + 0.5) - E(H, u - 0.5)) / PASSO; q.x = E(X, u); q.z = E(Z, u); q.y = E(H, u); q.muso = E(A, u); q.rollio = -atan(VOLO.v * VOLO.v * k / G); q.becco = atan(p); q.vx = VOLO.v * sin(q.muso); q.vz = VOLO.v * cos(q.muso); q.vy = VOLO.v * p; return q } }
}

export const TELO = { cade: 46, scende: 4.5, plana: 3.2, forza: 7, apre: 0.75, gonfia: 1.5, funi: 6.4 } // velocità limite a telo chiuso e aperto · planata normale e a funi tirate · quando si apre e in quanto · lunghezza delle funi
const H = 1 / 60
export class Pacco {
  constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ax: 0, az: 0, wx: 0, wz: 0, t: 0, telo: 0, terra: 0, resto: 0, colpo: 0, gx: 0, gz: 0, meta: null, h: 99, giro: 0, tirate: 0 }, o); this.px = this.x; this.pz = this.z }
  /** soffio(x, z, h) dà [vx, vy, vz] dell'aria; quota(x, z) la neve. Torna 'apre' e 'tocca' quando succedono. */
  passo(dt, soffio, quota, h = H) {
    let e = null; this.resto += min(dt, 0.25); while (this.resto >= h - 1e-9) { this.resto -= h; e = this.uno(h, soffio, quota) ?? e } return e
  }
  uno(dt, soffio, quota) {
    this.t += dt; if (this.terra) return this.posa(dt, quota)
    const suolo = quota(this.x, this.z); this.h = this.y - suolo; const w = soffio(this.x, this.z, max(0, this.h)), wx = w[0], wy = w[1] * 0.25, wz = w[2], prima = this.telo
    // il telo: prima la calotta tirata fuori, poi si gonfia, passa un poco oltre e respira
    const u = (this.t - TELO.apre) / TELO.gonfia; this.telo = u <= 0 ? 0 : u < 1 ? u * u * (3 - 2 * u) : 1 + 0.10 * Math.exp(-(u - 1) * 1.4) * sin((u - 1) * 7) + 0.012 * sin(this.t * 2.3)
    if (this.meta && this.telo > 0.9) this.guida(wx, wz, quota)
    const V = TELO.cade, k0 = G / (V * V), k1 = G / (TELO.scende * TELO.scende), K = k0 + (k1 - k0) * max(0, this.telo) ** 2, ux = this.vx - wx - this.gx, uy = this.vy - wy, uz = this.vz - wz - this.gz, U = hypot(ux, uy, uz), f = 1 / (1 + K * U * dt) // implicito: lo strappo dell'apertura non fa esplodere i conti
    const nx = wx + this.gx + ux * f, nz = wz + this.gz + uz * f, ny = wy + (uy - G * dt) * f, ax = (nx - this.vx) / dt, az = (nz - this.vz) / dt; this.vx = nx; this.vy = ny; this.vz = nz; this.x += nx * dt; this.y += ny * dt; this.z += nz * dt
    // il peso appeso oscilla: lo spingono lo strappo e le raffiche, l'aria lo smorza
    const L = TELO.funi; this.wx += (-G / L * sin(this.ax) - 0.34 * this.wx - limita(ax, -14, 14) / L) * dt; this.wz += (-G / L * sin(this.az) - 0.34 * this.wz - limita(az, -14, 14) / L) * dt; this.ax = limita(this.ax + this.wx * dt, -0.75, 0.75); this.az = limita(this.az + this.wz * dt, -0.75, 0.75); this.giro += dt * 0.35 * sin(this.t * 0.31 + 1)
    const q = quota(this.x, this.z); if (this.y <= q) { this.y = q; this.terra = 1e-6; this.colpo = hypot(this.vx, this.vy, this.vz); this.toccaX = this.x; this.toccaZ = this.z; this.h = 0; return 'tocca' }
    return prima <= 0 && this.telo > 0 ? 'apre' : null
  }
  /** Le funi tirate: il telo plana verso il punto scelto, quanto basta e non di più. Vicino a terra, se serve, si tira più forte. */
  guida(wx, wz, quota) {
    if (this.pm !== this.meta) { this.pm = this.meta; this.ym = quota(this.meta.x, this.meta.z) } // il tempo che resta si conta dalla quota della meta: sul pendio la neve sotto i piedi inganna
    const resta = max(0.6, (this.y - this.ym) / TELO.scende), ex = (this.meta.x - this.x) / resta - wx * 0.92, ez = (this.meta.z - this.z) / resta - wz * 0.92, l = hypot(ex, ez), errore = l * resta, M = TELO.plana + (TELO.forza - TELO.plana) * liscio(0.8, 5, errore), k = l > M ? M / l : 1; if (l > TELO.plana && M > TELO.plana + 0.5) this.tirate += H
    this.gx += (ex * k - this.gx) * 0.03; this.gz += (ez * k - this.gz) * 0.03
  }
  /** A terra: striscia meno di un metro, si inclina col pendio, l'oscillazione muore. */
  posa(dt, quota) {
    this.terra += dt; const v = hypot(this.vx, this.vz), fatto = hypot(this.x - this.toccaX, this.z - this.toccaZ); if (v > 0.05 && fatto < 0.9) { const k = max(0, 1 - 6.5 * dt / v); this.vx *= k; this.vz *= k; this.x += this.vx * dt * 0.5; this.z += this.vz * dt * 0.5 } else this.vx = this.vz = 0
    this.vy = 0; this.y = quota(this.x, this.z); this.wx += (-26 * this.ax - 5 * this.wx) * dt; this.wz += (-26 * this.az - 5 * this.wz) * dt; this.ax += this.wx * dt; this.az += this.wz * dt; return null
  }
  /** 0 → 1: quanto il telo si è afflosciato sulla neve. */
  get steso() { return this.terra ? liscio(0.1, 4.2, this.terra) : 0 }
}
/** Dove toccherebbe un pacco lasciato adesso da (x, y, z) con quella velocità, senza tirare le funi. */
export function prevedi(q, soffio, quota) {
  const p = new Pacco({ x: q.x, y: q.y, z: q.z, vx: q.vx, vy: q.vy, vz: q.vz }); for (let i = 0; i < 1800 && !p.terra; i++) p.uno(1 / 30, soffio, quota); return p
}
/** Il punto del lancio che porta sulla meta, e la rotta che ci passa. */
export function piano(...q) { const G = pianoPiano(...q); let r = G.next(); while (!r.done) r = G.next(); return r.value }
/** Lo stesso, un pezzo per volta: chi gioca non deve accorgersene. */
export function* pianoPiano(quota, meta, dir, lato, soffio) {
  let x = meta.x - sin(dir) * 30, z = meta.z - cos(dir) * 30, R = null; const base = quota(meta.x, meta.z)
  for (let i = 0; i < 4; i++) { yield; R = rotta(quota, x, z, dir, lato, base); yield; const p = prevedi(R.a(0, {}), soffio, quota), ex = p.x - meta.x, ez = p.z - meta.z; if (hypot(ex, ez) < 1.5) return Object.assign(R, { errore: hypot(ex, ez), dura: p.t }); x -= ex; z -= ez }
  return Object.assign(R, { errore: 9, dura: 0 })
}
