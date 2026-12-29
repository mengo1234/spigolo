// Chi guida da solo un'auto con la fisica vera (fisica-auto.js): segue le strade di traffico.js, gira agli incroci, frena prima delle curve e sul ghiaccio, si ferma davanti alla gente.
// Serve al proprietario che si riprende la sua auto e ai carabinieri che inseguono. Solo conti, niente disegno: node prove/strade.mjs
//   new Rete(tratti).cammino(da, a)   il giro più corto per strada: [[x, y, z]…]
//   new Pilota(auto).passo(dt, via, { v, liberi, … })   segue i punti di `via`, restituisce i comandi dati
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), gira = (a) => Math.atan2(Math.sin(a), Math.cos(a))

/** Gli incroci e i pezzi di strada in mezzo. I sensi unici valgono per il traffico, non per chi insegue. */
export class Rete {
  constructor(tratti) {
    this.tratti = tratti; const K = tratti.map((t) => new Set([0, t.P.length - 1])), salti = []
    tratti.forEach((t, i) => t.capi.forEach((b, capo) => { if (!b) return; const k = capo ? t.P.length - 1 : 0; K[b.t].add(b.k); salti.push([i, k, b.t, b.k, b.d]) }))
    this.nodi = []; this.per = K.map((s, i) => [...s].sort((a, b) => a - b).map((k) => { const n = { n: this.nodi.length, i, k, lati: [] }; this.nodi.push(n); return n }))
    for (const L of this.per) for (let j = 1; j < L.length; j++) { const a = L[j - 1], b = L[j], m = this.lunga(a.i, a.k, b.k); a.lati.push([b, m]); b.lati.push([a, m]) }
    for (const [i, k, j, h, d] of salti) { const a = this.per[i].find((n) => n.k === k), b = this.per[j].find((n) => n.k === h); a.lati.push([b, d]); b.lati.push([a, d]) }
  }
  lunga(i, a, b) { const P = this.tratti[i].P; let m = 0; for (let k = Math.min(a, b); k < Math.max(a, b); k++) m += Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][2] - P[k][2]); return m }
  /** Il punto di strada più vicino: { i, k, d }. */
  presso(x, z) { let i = -1, k = 0, m = 1e18; const T = this.tratti; for (let t = 0; t < T.length; t++) { const P = T[t].P; for (let j = 0; j < P.length; j++) { const a = P[j][0] - x, b = P[j][2] - z, d = a * a + b * b; if (d < m) { m = d; i = t; k = j } } } return { i, k, d: Math.sqrt(m) } }
  /** Da un punto di strada a un altro: { P, m } o null se non ci si arriva. */
  cammino(da, a) {
    const pezzo = (i, p, q) => { const P = this.tratti[i].P, o = []; for (let k = p; p <= q ? k <= q : k >= q; k += p <= q ? 1 : -1) o.push(P[k]); return o }
    const diretto = da.i === a.i ? this.lunga(da.i, da.k, a.k) : Infinity, D = new Float64Array(this.nodi.length).fill(Infinity), prima = [], fatti = new Uint8Array(D.length)
    for (const n of this.per[da.i]) D[n.n] = this.lunga(da.i, da.k, n.k) // pochi incroci: una fila semplice basta
    for (;;) { let u = -1; for (let n = 0; n < D.length; n++) if (!fatti[n] && D[n] < Infinity && (u < 0 || D[n] < D[u])) u = n; if (u < 0) break; fatti[u] = 1; for (const [b, m] of this.nodi[u].lati) if (D[u] + m < D[b.n]) { D[b.n] = D[u] + m; prima[b.n] = u } }
    let fine = -1, m = diretto; for (const n of this.per[a.i]) { const l = D[n.n] + this.lunga(a.i, n.k, a.k); if (l < m) { m = l; fine = n.n } }
    if (m === Infinity) return null; if (fine < 0) return { P: pezzo(da.i, da.k, a.k), m }
    const L = []; for (let n = fine; n !== undefined; n = prima[n]) L.unshift(this.nodi[n]); const P = pezzo(da.i, da.k, L[0].k); for (let j = 1; j < L.length; j++) if (L[j].i === L[j - 1].i) P.push(...pezzo(L[j].i, L[j - 1].k, L[j].k).slice(1)); else P.push(this.tratti[L[j].i].P[L[j].k]); P.push(...pezzo(a.i, L.at(-1).k, a.k).slice(1)); return { P, m }
  }
}

export class Pilota {
  /** a: un'Auto. mano: quanti metri a destra della mezzeria sta (0: dove passano i punti). */
  constructor(a, { mano = 0, bravura = 1 } = {}) { this.a = a; this.mano = mano; this.bravura = bravura; this.j = 0; this.fermo = 0; this.indietro = 0; this.c = { gas: 0, sterzo: 0, freno: false }; this.avanti = null }
  segui(via) { this.via = via; this.j = 0; if (via?.length) { let m = 1e18; for (let j = 0; j < Math.min(via.length, 60); j++) { const d = (via[j][0] - this.a.x) ** 2 + (via[j][2] - this.a.z) ** 2; if (d < m) { m = d; this.j = j } } } }
  /** Il punto della via `m` metri più avanti, spostato sulla sua corsia. */
  punto(m) {
    const V = this.via; let j = this.j, l = m; while (j < V.length - 1) { const s = Math.hypot(V[j + 1][0] - V[j][0], V[j + 1][2] - V[j][2]); if (s >= l) break; l -= s; j++ }
    const p = V[j], q = V[Math.min(V.length - 1, j + 1)], r = V[Math.max(0, j - 1)], s = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, u = j < V.length - 1 ? limita(l / s, 0, 1) : 0, tx = q[0] - r[0], tz = q[2] - r[2], n = Math.hypot(tx, tz) || 1
    return { x: p[0] + (q[0] - p[0]) * u - tz / n * this.mano, z: p[2] + (q[2] - p[2]) * u + tx / n * this.mano, tx: tx / n, tz: tz / n, fine: j >= V.length - 1 }
  }
  get resta() { const V = this.via; if (!V?.length) return 0; let m = 0; for (let j = this.j; j < V.length - 1 && m < 80; j++) m += Math.hypot(V[j + 1][0] - V[j][0], V[j + 1][2] - V[j][2]); return m }
  /** v: velocità voluta; liberi: metri liberi davanti; ferma: fermarsi in fondo alla via; meta: [x, z] da raggiungere fuori strada, al posto della via. */
  passo(dt, { v = 12, liberi = 99, ferma = false, meta = null } = {}) {
    const a = this.a, c = this.c, va = Math.abs(a.v), mu = Math.min(a.F[0].mu ?? 0.9, a.F[1].mu ?? 0.9), tiene = 9.81 * mu * 0.62 * this.bravura; let T, vuole = v
    if (meta) T = { x: meta[0], z: meta[1] }
    else {
      const V = this.via; if (!V?.length) { c.gas = va > 0.4 ? -1 : 0; c.sterzo = 0; c.freno = va < 0.5; a.passo(dt, c); return c }
      for (let n = 0; n < 12 && this.j < V.length - 1; n++) { const d0 = (V[this.j][0] - a.x) ** 2 + (V[this.j][2] - a.z) ** 2, d1 = (V[this.j + 1][0] - a.x) ** 2 + (V[this.j + 1][2] - a.z) ** 2; if (d1 <= d0) this.j++; else break }
      T = this.punto(4.5 + va * 0.55)
      // la curva più stretta nei prossimi metri decide quanto si può andare forte: si frena prima, col fondo che c'è
      let p = this.punto(1); for (let m = 7; m < 12 + va * 2.6; m += 6) { const q = this.punto(m), g = Math.abs(gira(Math.atan2(q.tx, q.tz) - Math.atan2(p.tx, p.tz))) / 6; if (g > 0.004) vuole = Math.min(vuole, Math.sqrt(tiene / g + 1.3 * tiene * Math.max(0, m - 8))); p = q; if (q.fine) break }
      if (ferma) vuole = Math.min(vuole, Math.sqrt(1.2 * tiene * Math.max(0, this.resta - 1.5)))
    }
    if (liberi < 90) vuole = Math.min(vuole, liberi < 1 ? 0 : Math.sqrt(1.2 * tiene * (liberi - 1)))
    const err = gira(Math.atan2(T.x - a.x, a.z - T.z) - a.rotta), L = Math.hypot(T.x - a.x, T.z - a.z) || 1
    if (Math.abs(err) > 1.7) vuole = Math.min(vuole, 3) // è dall'altra parte: si rallenta e si fa manovra
    // incastrato: un paio di secondi indietro, sterzando dalla parte opposta
    if (vuole > 2 && va < 0.35 && !this.indietro) this.fermo += dt; else if (va > 1) this.fermo = 0; if (this.fermo > 1.6) { this.fermo = 0; this.indietro = 1.7 } if (Math.abs(err) > 2 && va < 2 && !this.indietro && vuole > 0.5) this.indietro = 1.4
    if (this.indietro > 0) { this.indietro = Math.max(0, this.indietro - dt); c.gas = -0.75; c.sterzo = limita(-err * 1.6, -1, 1); c.freno = false; a.passo(dt, c); return c }
    const passo = a.a + a.b, s = Math.atan2(2 * passo * Math.sin(err), L); c.sterzo = limita(s / 0.6 * (1 + (va / 15) ** 1.6), -1, 1); const e = vuole - a.v, sbanda = Math.abs(a.lato) > 1.6
    c.gas = e > 0 ? limita(e * 0.35, 0, mu < 0.5 ? 0.55 : 1) * (sbanda ? 0.4 : 1) : e < -0.6 ? limita(e * 0.3, -1, 0) : 0; c.freno = vuole < 0.1 && va < 0.5; if (c.freno) c.gas = 0; a.passo(dt, c); return c
  }
}

/** Metri liberi davanti a chi va lungo `via` (o dritto): punti = [{ x, z, r }]. */
export function davanti(P, punti, meta = null) {
  const a = P.a, lungi = 10 + Math.abs(a.v) * 2.4, vicini = punti.filter((o) => Math.hypot(o.x - a.x, o.z - a.z) < lungi + 4), muso = a.a + 0.9; if (!vicini.length) return 99
  const s = Math.sin(a.rotta), c = -Math.cos(a.rotta); for (let m = 0; m < lungi; m += 1.2) { const q = meta || !P.via?.length || m < 2 ? { x: a.x + s * (m + muso), z: a.z + c * (m + muso) } : P.punto(m + muso); for (const o of vicini) if (Math.hypot(o.x - q.x, o.z - q.z) < o.r + 0.95) return Math.max(0, m - 1.2) }
  return 99
}
