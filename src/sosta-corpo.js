// Come ci si muove davanti al banco con gli scarponi: passi veri (un piede sta fermo sulla neve mentre l'altro si sposta), sedersi sullo sgabello, alzarsi.
// Tutto nel sistema del banco (+z verso chi ordina); allo sciatore si danno le coordinate sue. Ogni ordine parte dalla posa in cui si è: si può cambiare idea a metà.
// Solo numeri, niente three: prove/sosta-conti.mjs.
const limita = (v, a, b) => Math.min(b, Math.max(a, v)), sfuma = (x) => { const t = limita(x, 0, 1); return t * t * (3 - 2 * t) }, misto = (a, b, k) => a + (b - a) * k, verso = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const CAVIGLIA = 0.074 // senza sci: la suola dello scarpone tocca la neve (0,13 della posa sciata meno lo sci e la piastra, scarponi.js)
/** In piedi davanti all'oste, e i piedi come nella posa «banco» (pose-vita.js). */
export const IN_PIEDI = { x: 0, z: 0.86, giro: 0 }, PIEDI_BANCO = [[-0.16, -0.17], [0.14, 0.1]], PIEDI_PARI = [[-0.15, 0], [0.15, 0.04]]
/** Lo sgabello libero: l'altro è dell'ospite (chiosco.js, oste.js). alto: la seduta sopra il piede del banco. Ci si siede girati verso l'ospite e l'oste insieme. */
export const SGABELLO = { x: -1.02, z: 0.98, giro: 0.82, alto: 0.5 }, DAVANTI_A = 0.42
/** Un punto dato in avanti e a destra di chi guarda verso `giro`. */
const fuori = (q, x, z) => { const c = Math.cos(q.giro), s = Math.sin(q.giro); return [q.x + x * c - z * s, q.z + x * s + z * c] }
/** Dal banco allo sciatore. */
export const dentro = (q, x, z) => { const c = Math.cos(q.giro), s = Math.sin(q.giro), a = x - q.x, b = z - q.z; return [a * c + b * s, -a * s + b * c] }

export class CorpoSosta {
  constructor() { this.metti() }
  /** Di colpo in piedi al banco (nel nero). */
  metti(q = IN_PIEDI) { Object.assign(this, { x: q.x, z: q.z, giro: q.giro, w: 0, vuole: 0, ritmo: 1, coda: [], ora: null, sguardo: [0, 0], sg: [0, 0], alto: 0.5, peso: 0, lon: 0 }); this.piedi = PIEDI_BANCO.map(([a, b]) => { const [x, z] = fuori(this, a, b); return { x, z, giro: q.giro, su: 0 } }); return this }
  get fermo() { return !this.ora && !this.coda.length }
  get seduto() { return this.w > 0.985 && this.vuole === 1 }
  /** È al suo posto al banco: può posare le cose sul legno. */
  get alBanco() { return this.fermo && this.w < 0.01 && Math.hypot(this.x - IN_PIEDI.x, this.z - IN_PIEDI.z) < 0.03 }
  /** Lontano dal legno: le mani non ci si appoggiano. */
  get via() { return this.w > 0.01 || Math.hypot(this.x - IN_PIEDI.x, this.z - IN_PIEDI.z) > 0.12 }

  /** I passi fino a lì. */
  cammina(x, z, giro, piedi) { this.coda.push({ che: 'passi', x, z, giro, piedi }) }
  /** Si siede sullo sgabello, da dove si trova. alto: a che altezza è la seduta. */
  siediti(alto = SGABELLO.alto) { this.alto = alto; this.vuole = 1; this.coda.length = 0; if (this.ora?.che === 'siede') return; const [x, z] = fuori(SGABELLO, 0, -DAVANTI_A); if (Math.hypot(this.x - x, this.z - z) > 0.03 && this.w < 0.01) this.cammina(x, z, SGABELLO.giro, PIEDI_PARI); this.coda.push({ che: 'siede' }); if (this.ora?.che === 'passi') this.ora = null }
  /** Torna in piedi al banco, da dove si trova. */
  alzati() { this.vuole = 0; this.coda.length = 0; if (this.ora?.che === 'passi') this.ora = null; if (this.w > 0 && this.ora?.che !== 'siede') this.coda.push({ che: 'siede' }); this.cammina(IN_PIEDI.x, IN_PIEDI.z, IN_PIEDI.giro, PIEDI_BANCO) }

  comincia(q) {
    if (q.che === 'siede') return q
    const l = Math.hypot(q.x - this.x, q.z - this.z), g = verso(q.giro - this.giro); if (l < 0.02 && Math.abs(g) < 0.05) return null
    const n = Math.max(2, 2 * Math.ceil(Math.max(l / 0.5, Math.abs(g) / 1.1))), lato = Math.cos(this.giro) * (q.x - this.x) + Math.sin(this.giro) * (q.z - this.z) // parte il piede dalla parte dove si va: se no le gambe si incrociano
    const primo = Math.abs(lato) > 0.05 ? (lato > 0 ? 1 : 0) : g > 0 ? 1 : 0, da = { x: this.x, z: this.z, giro: this.giro }, P = []
    for (let k = 0; k < n; k++) { const i = k % 2 ? 1 - primo : primo, f = Math.min(1, (Math.floor(k / 2) + 1) / (n / 2)), c = { x: misto(da.x, q.x, f), z: misto(da.z, q.z, f), giro: da.giro + g * f }, [x, z] = fuori(c, ...q.piedi[i]); P.push({ i, x, z, giro: c.giro }) }
    return Object.assign(q, { da, g, P, k: 0, u: 0, n })
  }
  passo(dt) {
    if (!this.ora && this.coda.length) this.ora = this.comincia(this.coda.shift())
    const q = this.ora; for (const p of this.piedi) p.su = Math.max(0, p.su - dt * 0.55) // un piede rimasto per aria scende da sé
    if (q?.che === 'passi') {
      const s = q.P[q.k], p = this.piedi[s.i]; if (!q.parte) { q.parte = { x: p.x, z: p.z, giro: p.giro }; q.lungo = 0.3 + 0.26 * Math.min(1, Math.hypot(s.x - p.x, s.z - p.z) / 0.7) }
      q.u = Math.min(1, q.u + dt * this.ritmo / q.lungo); const e = sfuma((q.u - 0.08) / 0.84); p.x = misto(q.parte.x, s.x, e); p.z = misto(q.parte.z, s.z, e); p.giro = misto(q.parte.giro, s.giro, e); p.su = Math.max(p.su, 0.062 * Math.sin(Math.PI * limita((q.u - 0.04) / 0.9, 0, 1)) ** 1.2)
      const f = sfuma((q.k + q.u) / q.n); this.x = misto(q.da.x, q.x, f); this.z = misto(q.da.z, q.z, f); this.giro = q.da.giro + q.g * f; this.regge = 1 - s.i
      if (q.u >= 1) { q.k++; q.u = 0; q.parte = null; this.tocca = (this.tocca ?? 0) + 1; if (q.k >= q.n) { this.ora = null; this.giro = q.giro } }
    } else if (q?.che === 'siede') {
      this.w = limita(this.w + (this.vuole ? dt / 1.15 : -dt / 0.95) * this.ritmo, 0, 1); const [x, z] = fuori(SGABELLO, 0, -DAVANTI_A * (1 - sfuma((this.w - 0.12) / 0.8))); this.x = x; this.z = z; if (this.w === this.vuole) this.ora = null
    } else this.regge = null
    // il peso passa da un piede all'altro piano, anche quando si cambia idea a metà passo
    const P = this.ora?.che === 'passi' ? this.ora : null, m = 1 - Math.exp(-dt * 15); this.peso += ((P ? (this.regge ? 1 : -1) * Math.sin(Math.PI * P.u) : 0) - this.peso) * m; this.lon += ((P || this.via ? 1 : 0) - this.lon) * m
    for (const i of [0, 1]) this.sguardo[i] += (this.sg[i] - this.sguardo[i]) * (1 - Math.exp(-dt * 4.2))
  }
  /** Mette nella posa C (pose-vita.js, già copiata) i piedi fermi sulla neve, il bacino e la schiena. */
  veste(C, seduta) {
    const w = this.w, giu = sfuma((w - 0.1) / 0.82), china = Math.sin(Math.PI * limita(w * 0.96, 0, 1)) ** 1.3, q = this.ora?.che === 'passi' ? this.ora : null
    for (const i of [0, 1]) { const p = this.piedi[i], [x, z] = dentro(this, p.x, p.z), g = p.giro - this.giro + (i ? 0.1 : -0.1); C.p[i] = [x, CAVIGLIA + p.su, z]; C.sc[i] = [Math.sin(g), q && p.su > 0.01 ? 0.16 * Math.cos(Math.PI * q.u) : 0, -Math.cos(g)]; C.gi[i] = [(i ? 1 : -1) * misto(0.12, 0.16, giu), misto(0.15, 0.9, giu), -1] }
    const bx = (C.p[0][0] + C.p[1][0]) / 2, bz = (C.p[0][2] + C.p[1][2]) / 2, l = this.lon, carico = Math.abs(this.peso), su_ = C.p[this.peso > 0 ? 1 : 0], ax = misto(C.a[0], misto(bx, su_[0], 0.35 * carico) * 0.8, l), az = misto(C.a[2], misto(bz, su_[2], 0.35 * carico) * 0.6 + 0.02, l)
    C.a = [misto(ax, 0, giu), misto(C.a[1] - 0.018 * l * (1 - carico), seduta + 0.1, giu), misto(az, 0.02, giu)]
    for (const i of [0, 1]) { const h = Math.hypot(C.p[i][0] - C.a[0] - (i ? 0.095 : -0.095), C.p[i][2] - C.a[2]); C.a[1] = Math.min(C.a[1], C.p[i][1] + Math.sqrt(Math.max(0.01, 0.855 ** 2 - h * h))) } // col piede lontano il bacino scende: la gamba non si allunga
    C.su = [C.su[0] * (1 - 0.6 * giu) + 0.1 * (su_[0] - bx) * carico * l, C.su[1], C.su[2] - 0.62 * china * (1 - 0.1 * giu) + 0.05 * giu]; C.te = [C.te[0] + this.sguardo[0] + 16 * china, C.te[1] + this.sguardo[1]]
    return C
  }
  /** Le mani libere quando il legno non c'è: lungo il fianco, e sulla coscia da seduti. */
  mano(i, seduta) { const w = sfuma(this.w), l = i ? 1 : -1, s = Math.sin(Math.PI * limita(this.w, 0, 1)); return [l * misto(0.29, 0.2, w), misto(0.86, seduta + 0.235, w) + 0.02 * s, misto(-0.1, -0.27, w) - 0.1 * s] }
}
