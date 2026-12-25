// Segue una misura rumorosa senza ritardo: tre ipotesi insieme (fermo, movimento piccolo, movimento brusco), e a ogni
// lettura conta di più quella che la spiega meglio. Da fermo media tante letture e non trema; appena il movimento esce
// dal rumore, anche se è di pochi gradi, passa a seguirlo con la sua velocità, e la velocità dice dove sei adesso.
// Il rumore si impara da soli mentre stai fermo: con poca luce il filtro si fa più prudente, con tanta più pronto.
const PASSA = [[0.955, 0.039, 0.006], [0.01, 0.985, 0.005], [0.016, 0.03, 0.954]] // probabilità di cambiare ipotesi fra due letture (numeri tarati con prove/replica.mjs)
// Andando avanti con la velocità si può fare al massimo questa parte della strada già fatta: un colpetto si ferma dove lo fermi tu, senza
// rimbalzo, e un movimento lungo (oltre LUNGO volte il rumore) si recupera quasi tutto.
// Con poche letture al secondo si deve guardare più lontano, e la parte cresce con la distanza fra una lettura e l'altra.
// La spinta di un movimento cambia di continuo, non a ogni lettura: con letture rade, crederla costante fra l'una e l'altra fa rimbalzare la velocità
// avanti e indietro a ogni lettura (visto dal vivo: 20° falsi su 8 veri). Tarata a 30 letture al secondo.
const PASSO = 1 / 30
const OLTRE = 0.2, LUNGO = 200, RADE = 5, MASSIMO = 0.6

export class Filo {
  /** rumore: scarto tipico di una lettura; piano, forte: accelerazioni tipiche (unità al s²). */
  constructor(rumore, piano, forte) {
    this.r0 = this.r = rumore; this.acc = [0, piano, forte]
    this.x = null; this.v = 0; this.da = this.colmo = 0; this.verso = 1; this.oltre = OLTRE
    this.X = new Float64Array(3); this.V = new Float64Array(3); this.A = new Float64Array(3); this.B = new Float64Array(3); this.C = new Float64Array(3) // stato e incertezza [A B; B C] di ogni ipotesi
    this.mu = new Float64Array([0.8, 0.15, 0.05])
  }
  parti(z) {
    this.x = this.da = this.colmo = z; this.v = 0; const R = this.r * this.r
    for (let j = 0; j < 3; j++) { this.X[j] = z; this.V[j] = 0; this.A[j] = R; this.B[j] = 0; this.C[j] = j ? (this.acc[j] * 0.1) ** 2 : 0 }
    this.mu[0] = 0.8; this.mu[1] = 0.15; this.mu[2] = 0.05
  }
  /** z: la lettura; dt: secondi dalla precedente; dubbio: 1 = punto ben visibile, di più = ci si fida meno. */
  passa(z, dt, dubbio = 1) {
    if (this.x === null) { this.parti(z); return z }
    const { X, V, A, B, C, mu } = this, R = (this.r * dubbio) ** 2, n = nuovi
    // si mescolano le ipotesi secondo quanto è probabile passare dall'una all'altra
    for (let j = 0; j < 3; j++) {
      let c = 0; for (let i = 0; i < 3; i++) c += PASSA[i][j] * mu[i]
      let x = 0, v = 0; for (let i = 0; i < 3; i++) { const w = PASSA[i][j] * mu[i] / c; x += w * X[i]; v += w * V[i] }
      let a = 0, b = 0, d = 0; for (let i = 0; i < 3; i++) { const w = PASSA[i][j] * mu[i] / c, dx = X[i] - x, dv = V[i] - v; a += w * (A[i] + dx * dx); b += w * (B[i] + dx * dv); d += w * (C[i] + dv * dv) }
      n.c[j] = c; n.x[j] = x; n.v[j] = v; n.a[j] = a; n.b[j] = b; n.d[j] = d
    }
    let tot = 0
    for (let j = 0; j < 3; j++) {
      let x = n.x[j], v = n.v[j], a = n.a[j], b = n.b[j], d = n.d[j]
      if (j === 0) { v = 0; a += (0.02 * this.r) ** 2 * dt * 30; b = 0; d = 0 } // fermo: può solo scivolare pianissimo
      else { const q = this.acc[j] ** 2; x += v * dt; a += 2 * dt * b + dt * dt * d + q * PASSO * dt ** 3 / 3; b += dt * d + q * PASSO * dt * dt / 2; d += q * PASSO * dt }
      const S = a + R, e = z - x, k = a / S, h = b / S
      X[j] = x + k * e; V[j] = v + h * e; A[j] = (1 - k) * a; B[j] = (1 - k) * b; C[j] = d - h * b
      mu[j] = n.c[j] * Math.max(1e-12, Math.exp(-0.5 * e * e / S) / Math.sqrt(S)); tot += mu[j]
    }
    for (let j = 0; j < 3; j++) mu[j] /= tot
    if (mu[0] > 0.9 && dubbio < 1.5) { const e = z - X[0], s = this.r * this.r; this.r = Math.min(4 * this.r0, Math.max(0.35 * this.r0, Math.sqrt(s + (Math.min(e * e, 9 * s) * 1.05 - s) * 0.03))) }
    this.x = mu[0] * X[0] + mu[1] * X[1] + mu[2] * X[2]; this.v = mu[1] * V[1] + mu[2] * V[2]
    this.oltre += (Math.min(MASSIMO, OLTRE + RADE * Math.max(0, dt - 0.05)) - this.oltre) * 0.3
    // da dove è partito questo movimento: riparte quando stai fermo o torni indietro
    const x = this.x
    if (mu[0] > 0.8) this.da = this.colmo = x
    else if (this.verso * (x - this.colmo) > 0) this.colmo = x
    else if (this.verso * (this.colmo - x) > this.r) { this.da = this.colmo; this.colmo = x; this.verso = -this.verso }
    return x
  }
  /** Dove sarà fra s secondi (o dov'era). Un movimento brusco finisce presto: più in là di un tanto non si scommette. */
  fra(s) {
    if (this.x === null) return 0
    const strada = Math.abs(this.x - this.da), tetto = s > 0 ? this.oltre * strada * Math.min(1, strada / (LUNGO * this.r0)) : Infinity, brusco = this.mu[2] * this.V[2] * s
    return this.x + this.mu[1] * this.V[1] * s + Math.max(-tetto, Math.min(tetto, brusco))
  }
}
const nuovi = { c: new Float64Array(3), x: new Float64Array(3), v: new Float64Array(3), a: new Float64Array(3), b: new Float64Array(3), d: new Float64Array(3) }
