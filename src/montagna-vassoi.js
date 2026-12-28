// La staffetta dei vassoi: vicino al rifugio un cameriere ha bisogno di un paio di sci. Prendi il vassoio al banchetto, portalo a chi aspetta più in basso: ogni strattone rovescia un bicchiere.
// Se non ti fermi, dopo un po' il cameriere si arrangia. Fatto «vassoio»: { stato: 'preso'|'cade'|'consegnato'|'lasciato'|'se ne va', restano, x, y, z, premio }.
import * as THREE from 'three'
import { conCalma } from './scolpito.js'
import { anelloDi, asta, bandierina, cuci, di, giro, maglia, palla, scatola } from './aereo-materia.js'
import { AZIONI } from './movimenti.js'
import { limita } from './aereo-volo.js'
const { PI, sin, cos, hypot, min, max, abs } = Math, V = new THREE.Vector3()
export const VASSOIO = { bicchieri: 6, regge: [0.52, 0.60, 0.68, 0.78, 0.90, 1.04], tratto: 170, tempo: 110 } // radianti di sciabordio a cui cade ogni bicchiere

/** Il vassoio in equilibrio: un pendolo smorzato spinto dalle accelerazioni di chi scia. */
export class Equilibrio {
  constructor() { this.a = 0; this.b = 0; this.va = 0; this.vb = 0; this.restano = VASSOIO.bicchieri; this.calma = 1.2; this.resto = 0; this.p = null }
  /** Torna quanti ne sono caduti adesso. */
  passo(dt, d) {
    let caduti = 0; const v = d.v ?? 0, r = d.rotta ?? 0; if (dt <= 0) return 0
    const q = this.p ?? { v, r, scossa: d.scossa ?? 0 }, lato = limita(Math.atan2(sin(r - q.r), cos(r - q.r)) / dt, -3, 3) * v, lungo = limita((v - q.v) / dt, -14, 14), botta = max(0, (d.scossa ?? 0) - q.scossa); this.p = { v, r, scossa: d.scossa ?? 0 }; this.calma = max(0, this.calma - dt)
    this.resto += min(dt, 0.25); while (this.resto >= 1 / 120) { this.resto -= 1 / 120; const h = 1 / 120; this.va += (-34 * this.a - 5.2 * this.va + 2.1 * lato) * h; this.vb += (-34 * this.b - 5.2 * this.vb + 2.4 * lungo) * h; this.a += this.va * h; this.b += this.vb * h } this.vb += botta * 5
    if (d.caduta) { caduti = this.restano; this.restano = 0; return caduti }
    if (!this.calma && this.restano && hypot(this.a, this.b) > VASSOIO.regge[VASSOIO.bicchieri - this.restano]) { this.restano--; this.calma = 0.7; caduti = 1 } return caduti
  }
}

export class Vassoi {
  constructor(R) { this.R = R; this.id = 'vassoi'; this.peso = 1.6; this.riposo = 1200; this.stato = 'no' }
  get attivo() { return this.stato !== 'no' }
  adatto(k) { if (k.notte > 0.3 || k.ora < 9.5 || k.ora > 17 || ['nevicata', 'bufera', 'nebbia'].includes(k.tempo) || !['pista', 'rifugio'].includes(k.zona)) return false; return this.R.M.M.rifugi.some((r) => hypot(r.p[0] - k.d.x, r.p[1] - k.d.z) < 420) }
  inizia(k) {
    const { R } = this, q = R.vie.qui(k.d.x, k.d.z, 330, 30); if (!q) return false
    for (const l of [1, -1]) for (const s of [q.s + 95, q.s + 120]) { const e = s + VASSOIO.tratto; if (e > q.v.lunga - 5) continue; const f = q.v.w / 2 - 2.2, A = R.vie.punto(q.v, s, l * f), B = R.vie.punto(q.v, e, l * f); if (![A, B].every((p) => this.buono(p)) || !R.vie.sgombra(q.v, s, e)) continue; this.A = this.posto(A, l); this.B = this.posto(B, l); this.stato = 'aspetta'; this.t = 0; this.E = null; this.lato = l; this.preso = 0; return true }
    return false
  }
  buono(p) { const { M } = this.R; return !M.urto(p.x, p.z) && !this.R.occupa(p.x, p.z, 4) && !this.R.gente(p.x, p.z, 5) && !M.paese?.occupato(p.x, p.z) && !M.corridoio?.(p.x, p.z, 6) && !(M.impianti.some((i) => hypot(i.valle[0] - p.x, i.valle[1] - p.z) < 35 || hypot(i.monte[0] - p.x, i.monte[1] - p.z) < 35)) }
  posto(p, l) { return { x: p.x, z: p.z, y: this.R.M.altezza(p.x, p.z), giro: Math.atan2(-p.tz * l - p.tx * 0.5, p.tx * l - p.tz * 0.5) } } // guarda la pista e un po' chi scende
  dici(stato, altro = {}) { const d = this.R.k.d; this.R.manda('vassoio', { stato, restano: this.E?.restano ?? VASSOIO.bicchieri, x: d.x, y: d.y, z: d.z, ...altro }) }
  passo(dt, k) {
    if (this.stato === 'no') return; const d = k.d; this.t += dt; const a = hypot(d.x - this.A.x, d.z - this.A.z), b = hypot(d.x - this.B.x, d.z - this.B.z)
    if (this.stato === 'aspetta') { if (k.interagisce && a < 3.4 && (d.v ?? 0) < 5) { if ((this.preso += dt) > 0.4) { this.stato = 'porta'; this.t = 0; this.E = new Equilibrio(); this.dici('preso') } } else this.preso = 0; if (this.t > 80 && a > 60 || a > 480) { this.dici('se ne va', { x: this.A.x, y: this.A.y, z: this.A.z }); this.finisce() } }
    else if (this.stato === 'porta') { const n = this.E.passo(dt, d); if (n) { this.caduti = n; this.dici('cade', { n }) }
      if (!this.E.restano || this.t > VASSOIO.tempo || b > 420 || k.S?.giro?.salita) { this.dici('lasciato'); this.finisce() }
      else if (k.interagisce && b < 4 && (d.v ?? 0) < 6) { const n = this.E.restano; this.dici('consegnato', { premio: n * 2 + (n === VASSOIO.bicchieri ? 8 : 0), tempo: this.t }); this.stato = 'fatto'; this.t = 0 } }
    else if (this.stato === 'fatto' && this.t > 9) this.finisce()
    else if (this.stato === 'saluta' && (min(a, b) > 90 || this.t > 240)) this.chiudi()
  }
  finisce() { this.stato = 'saluta'; this.t = 0 } // la gente resta finché non te ne vai: nessuno sparisce sotto gli occhi
  crea() { this.g = new THREE.Group(); this.g.name = 'staffetta-vassoi'; const f = (g) => { const o = maglia(g); this.g.add(o); return o }; this.banchi = [f(banco()), f(banco())]; this.piatto = new THREE.Group(); const p = f(piatto()); this.piatto.add(p); this.vetri = Array.from({ length: VASSOIO.bicchieri }, (_, i) => { const o = maglia(bicchiere()); const u = i / VASSOIO.bicchieri * 2 * PI; o.position.set(0.135 * sin(u), 0.02, 0.135 * cos(u)); this.piatto.add(o); return o }); this.g.add(this.piatto); this.R.scena.add(this.g) }
  disegna(dt) {
    if (this.stato === 'no') { if (this.g) this.g.visible = false; return } if (!this.g) this.crea(); this.g.visible = true; const { A, B } = this, davanti = (p, k) => [p.x + sin(p.giro) * k, p.z + cos(p.giro) * k];[A, B].forEach((p, i) => { const [x, z] = davanti(p, 0.75), o = this.banchi[i]; o.position.set(x, this.R.M.altezza(x, z) - 0.05, z); o.rotation.y = p.giro })
    const n = this.E?.restano ?? VASSOIO.bicchieri, o = this.piatto; this.vetri.forEach((v, i) => { v.visible = i < n })
    if (this.stato === 'porta') { const h = this.R.A?.mano?.(1), d = this.R.k.d; if (h) V.set(h.x, h.y + 0.07, h.z); else V.set(d.x + cos(d.rotta) * 0.45, d.y + 1.15, d.z + sin(d.rotta) * 0.45); o.position.copy(V); o.rotation.set(0, PI - (d.rotta ?? 0), 0); o.rotateZ(-this.E.a * 0.6); o.rotateX(-this.E.b * 0.6); if (this.caduti) { for (let i = 0; i < 12 * min(3, this.caduti); i++) this.R.polvere?.lancia(V.x, V.y, V.z, (this.R.caso() - 0.5) * 3, 1.5, (this.R.caso() - 0.5) * 3, 0.14); this.caduti = 0 } }
    else { const q = this.banchi[this.E ? 1 : 0].position; o.visible = this.stato !== 'saluta' || !!this.E && this.E.restano > 0; o.position.set(q.x, q.y + 1.0, q.z); o.rotation.set(0, 0, 0) } if (this.stato === 'porta') o.visible = true
    this.persone()
  }
  persone() {
    const N = this.R.M.persone, { M } = this.R; if (this.squadre || !N?.gruppo) return; this.squadre = [this.A, this.B].map((p, i) => { const G = new THREE.Object3D(); G.position.set(p.x, p.y, p.z); this.R.scena.add(G); const suolo = (a, b) => M.altezza(a + p.x, b + p.z) - p.y; return N.gruppo({ G, nome: 'vassoi', seme: 830 + i * 17, suolo, gente: [{ tipo: i ? 'cameriera' : 'cameriere', fa: 'sta', x: 0, z: 0, y: 0, sul: true, pedule: true, recita: (q, dt) => { const c = q.corpo, d = this.R.k.d; if (q.rif.stato !== 'festa' || !d) return; const l = hypot(d.x - p.x, d.z - p.z), v = l < 40 ? Math.atan2(d.x - p.x, d.z - p.z) : p.giro; c.vx = c.vz = 0; c.giro += Math.atan2(sin(v - c.giro), cos(v - c.giro)) * min(1, dt * 3); if (i && this.stato === 'fatto') AZIONI.brinda(c, q.t, q.m); else if (l < 45 && this.stato !== 'saluta') AZIONI.parla(c, q.t, q.m); else AZIONI.sta(c, q.t, q.m) } }] }) })
  }
  chiudi() { this.stato = 'no'; if (this.g) this.g.visible = false; const N = this.R.M.persone; for (const g of this.squadre ?? []) { g.via = true; if (g.pronto) g.spegni(); const i = N?.gruppi?.indexOf(g) ?? -1; if (i >= 0) N.gruppi.splice(i, 1); g.G.removeFromParent() } this.squadre = null }
}
/** Un banco da festa: assi con la neve sul bordo, cavalletti incrociati, un telo con le bandierine. */
const banco = conCalma(() => {
  const P = [], C = ['#c08f58', '#cb9c66', '#b38250']; di('legno', 0.12); for (let i = 0; i < 4; i++) P.push(scatola(1.15 + 0.012 * sin(i * 4), 0.032, 0.126, C[i % 3], [0.005 * sin(i * 7), 0.98, -0.2 + i * 0.133], [0, 0, 0], 0.008))
  di('legno'); for (const x of [-0.48, 0.48]) { P.push(asta([x, -0.12, 0.30], [x, 0.96, -0.12], 0.024, '#8c6238', 1, 10), asta([x, -0.12, -0.30], [x, 0.96, 0.12], 0.024, '#8c6238', 1, 10), scatola(0.05, 0.05, 0.50, '#8c6238', [x, 0.94, 0])) } P.push(asta([-0.48, 0.42, 0], [0.48, 0.42, 0], 0.018, '#8c6238'))
  di('zinco'); for (const x of [-0.42, 0.42]) for (let i = 0; i < 4; i++) P.push(palla(0.007, '#8f959a', [x, 0.997, -0.2 + i * 0.133], [1, 0.4, 1], 8)); di('corda'); for (let i = 0; i < 10; i++) { const y = (u) => 0.93 - 0.22 * u * (1 - u), a = i / 10, b = (i + 1) / 10; P.push(asta([-0.54 + a * 1.08, y(a), 0.272], [-0.54 + b * 1.08, y(b), 0.272], 0.005, '#e6dcc2', 1, 6)) }
  di('tessuto'); for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; P.push(bandierina(0.17, 0.13, ['#e8762a', '#17606b', '#f0b92f', '#efe6cf'][i % 4], [-0.54 + u * 1.08, 0.93 - 0.22 * u * (1 - u), 0.272], 0, true)) } return cuci(P)
})
const piatto = conCalma(() => { di('alluminio'); const P = [giro([[0.001, 0], [0.20, 0], [0.222, 0.004], [0.236, 0.020], [0.240, 0.020], [0.226, 0.001], [0.205, -0.005], [0.001, -0.005]], '#dfe3e6', [0, 0.006, 0], [0, 0, 0], 44)]; for (const l of [-1, 1]) P.push(anelloDi(0.034, 0.006, '#c9ced4', [l * 0.262, 0.024, 0], [PI / 2, 0, 0], 18)); return cuci(P) })
const bicchiere = conCalma(() => { di('liscio'); const P = [giro([[0.001, 0.004], [0.029, 0.004], [0.030, 0.012], [0.036, 0.100], [0.038, 0.102], [0.036, 0.104], [0.033, 0.090]], '#e8762a', [0, 0, 0], [0, 0, 0], 24), giro([[0.001, 0.112], [0.012, 0.113], [0.024, 0.104], [0.034, 0.094]], '#fff4dc', [0, 0, 0], [0, 0, 0], 20), anelloDi(0.022, 0.005, '#f0b92f', [0.036, 0.112, 0], [0, 0.4, 0], 18)]; di('pvc'); P.push(asta([-0.012, 0.09, 0.004], [-0.034, 0.165, 0.012], 0.0028, '#c23a2e', 1, 6)); return cuci(P) })
