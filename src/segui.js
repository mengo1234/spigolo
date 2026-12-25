// Segue una misura rumorosa senza ritardo: tre ipotesi insieme (fermo, movimento piccolo, movimento brusco), e a ogni
// lettura conta di più quella che la spiega meglio. Da fermo media tante letture e non trema; appena il movimento esce
// dal rumore, anche se è di pochi gradi, passa a seguirlo con la sua velocità, e la velocità dice dove sei adesso.
// Il rumore si impara da soli mentre stai fermo: con poca luce il filtro si fa più prudente, con tanta più pronto.
const PASSA = [[0.955, 0.039, 0.006], [0.01, 0.985, 0.005], [0.016, 0.03, 0.954]] // probabilità di cambiare ipotesi fra due letture (numeri tarati con prove/replica.mjs)
// Quanto si va avanti con la velocità lo decidono tre cose:
// - un movimento brusco porta avanti al massimo una parte (OLTRE) della strada già fatta: un colpetto si ferma dove lo fermi tu. Un movimento
//   lungo (oltre LUNGO volte il rumore) si recupera quasi tutto, e con letture rade, dovendo guardare più lontano, la parte cresce fino a MASSIMO;
// - se nelle ultime letture sta frenando, si va avanti frenando (FRENO: quanto della frenata misurata si crede);
// - quanto ci hanno preso le previsioni dell'ultimo mezzo secondo (`fiducia`): a un movimento regolare si crede in pieno, a uno a strappi poco.
const OLTRE = 0.6, LUNGO = 250, RADE = 9, MASSIMO = 0.8, FRENO = 0.5, MEMORIA = 0.6
// La spinta di un movimento cambia di continuo, non a ogni lettura: con letture rade, crederla costante fra l'una e l'altra fa rimbalzare la velocità
// avanti e indietro a ogni lettura (visto dal vivo: 20° falsi su 8 veri). Tarata a 30 letture al secondo.
const PASSO = 1 / 30

export class Filo {
  /** rumore: scarto tipico di una lettura; piano, forte: accelerazioni tipiche (unità al s²). */
  constructor(rumore, piano, forte) {
    this.r0 = this.r = rumore; this.acc = [0, piano, forte]
    this.x = null; this.v = 0; this.da = this.colmo = 0; this.verso = 1; this.oltre = OLTRE; this.a1 = this.a2 = 0; this.fiducia = this.f1 = this.f2 = 1; this.conto = new Float64Array(4); this.zeta = this.passo = null; this.contro = 0; this.presa = this.detta = 0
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
    // Il rumore si misura anche mentre ti muovi: due passi di seguito di un movimento vero vanno d'accordo, due di tremolio si contraddicono.
    if (dubbio < 1.5) {
      if (this.zeta !== null) { const d = z - this.zeta, tetto = 36 * this.r0 ** 2; if (this.passo !== null) this.contro += (Math.max(-tetto, Math.min(tetto, -d * this.passo)) - this.contro) * (1 - Math.exp(-dt / 2)); this.passo = d }
      this.zeta = z
    }
    const { X, V, A, B, C, mu } = this, R = (Math.max(this.r, Math.min(4 * this.r0, Math.sqrt(Math.max(0, this.contro)))) * dubbio) ** 2, n = nuovi
    const era = this.x, v1 = V[1], v2 = V[2], detta = (mu[1] * v1 + mu[2] * v2) * dt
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
    this.a1 = (V[1] - v1) / dt; this.a2 = (V[2] - v2) / dt
    // lo spostamento previsto e quello avvenuto: il loro rapporto, pesato sul recente, è la parte di previsione che conviene credere
    const k = Math.exp(-dt / MEMORIA), poco = (1.6 * this.r0) ** 2; this.presa = this.presa * k + (this.x - era) * detta; this.detta = this.detta * k + detta * detta
    this.fiducia = Math.min(1, Math.max(0, (this.presa + poco) / (this.detta + poco)))
    // Con letture fitte ogni ipotesi risponde delle sue previsioni: il tremolio scambiato per scatti (poca luce) non toglie credito al movimento piccolo e regolare
    const w1 = mu[1], w2 = mu[2], p1 = v1 * dt, p2 = v2 * dt, fatto = this.x - era, g = this.conto
    g[0] = g[0] * k + w1 * fatto * p1; g[1] = g[1] * k + w1 * p1 * p1; g[2] = g[2] * k + w2 * fatto * p2; g[3] = g[3] * k + w2 * p2 * p2
    this.oltre += (Math.min(MASSIMO, OLTRE + RADE * Math.max(0, dt - 0.05)) - this.oltre) * 0.3
    const rade = (this.oltre - OLTRE) / (MASSIMO - OLTRE), parte = (a, b) => rade * this.fiducia + (1 - rade) * Math.min(1, Math.max(0, (a + poco) / (b + poco)))
    this.f1 = parte(g[0], g[1]); this.f2 = parte(g[2], g[3])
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
    if (s <= 0) return this.x + this.v * s
    const { V, mu, a1, a2 } = this, strada = Math.abs(this.x - this.da), tetto = this.oltre * strada * Math.min(1, strada / (LUNGO * this.r0))
    const piccolo = V[1] * s + (a1 * V[1] > 0 ? a1 * s * s / 2 : 0) // se sta prendendo velocità si conta anche quella
    let brusco = V[2] * s; if (a2 * V[2] < 0) { const a = a2 * FRENO, ferma = -V[2] / a; brusco = s < ferma ? brusco + a * s * s / 2 : V[2] * ferma / 2 }
    return this.x + this.f1 * mu[1] * piccolo + Math.max(-tetto, Math.min(tetto, this.f2 * mu[2] * brusco))
  }
}
const nuovi = { c: new Float64Array(3), x: new Float64Array(3), v: new Float64Array(3), a: new Float64Array(3), b: new Float64Array(3), d: new Float64Array(3) }
