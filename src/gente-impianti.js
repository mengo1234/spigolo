// Chi fa la fila, sale sulla seggiola e scende in cima, con la stessa figura di chi scia: da lontano quella media (gente-media.js), da vicino il corpo vero
// (corpi-pista.js). figuranti.js e impianti.js decidono dove sta ognuno e quando si siede; qui si traduce in una persona sola, dalla coda al sedile alla rampa.
// La fila a istanze di prima resta sotto, posto per posto, finché la figura nuova non è pronta (e nei livelli di grafica che non la usano).
import * as THREE from 'three'
import { panniPista, officina } from './folla.js'
import { seduto } from './veicoli.js'
import { ALTRI } from './gente-media.js'

const TETTO = 30, VISTA = 75, PRONTI = 110 // persone per impianto; fin dove si vedono così, e da dove si cominciano a cucire
const liscio = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const caso = (n) => { const x = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x) }
const vaga = (t, s) => (Math.sin(t * .61 + s * 5.1) + Math.sin(t * 1.07 + s * 9.7) * .6 + Math.sin(t * 1.73 + s * 3.3) * .35) / 1.95
const T = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0), QG = new THREE.Quaternion(), QT = new THREE.Quaternion()

/** Il tappeto e il nastro alzano gli sci di chi ci passa: come tappeto() in imbarco-npc.js. */
const tappeto = (n, z) => (n ? Math.max(.133 * (1 - liscio(n + .25, n + .95, z)), .064 * (1 - liscio(n + 1.9, n + 2.6, z))) * liscio(-.5, .1, z) : 0)
/** Chi è la persona al posto `k` della squadra `n`: sempre la stessa, e diversa da quella della squadra dopo. */
function identita(imp, n, k) {
  const i = Math.floor(caso(n * 7.31 + k * 3.17 + imp.nome.length * 1.7 + imp.posti) * 190); let c = officina.CORPO_PISTA[(i + k) % officina.CORPO_PISTA.length]; if (officina.CORPI[c].bimbo) c = 0
  return { i, corpo: c }
}

export class GenteImpianti {
  constructor(imp, gruppo, posti, luogo) { Object.assign(this, { imp, gruppo, posti, luogo }); this.chi = new Map(); this.quadro = 0; this.ora = 0; this.x = this.z = 0 }
  /** Una volta per quadro: chi non si è più visto da un po' lascia il posto. */
  inizia(x, z, ora) {
    this.quadro++; this.x = x; this.z = z; this.ora = ora
    for (const [c, n] of this.chi) { const via = this.quadro - n.visto; if (via > 1) { n.vivo = n.g.visible = false; n.prepara = false } if (via > 120) this.togli(c, n) }
  }
  togli(c, n) { this.chi.delete(c); ALTRI.delete(n); n.vivo = false; n.lascia?.(n); n.g.removeFromParent() }
  svuota() { for (const [c, n] of [...this.chi]) this.togli(c, n) }

  prendi(squadra, k) {
    const c = squadra * 16 + k; let n = this.chi.get(c); if (n) ALTRI.add(n); if (n || this.chi.size >= TETTO) return n
    const { i, corpo } = identita(this.imp, squadra, k), stoffa = { ...officina.CORPI[corpo], zaino: null }, g = new THREE.Group(), tronco = new THREE.Group(); g.add(tronco); g.visible = false; tronco.matrixAutoUpdate = false; this.gruppo.add(g)
    n = { g, corpo: tronco, maglie: [{ morphTargetInfluences: new Float32Array(1), parent: { visible: true }, material: { userData: {} } }], i, taglia: corpo, panni: panniPista(i, corpo), stoffa, tavola: !!stoffa.tavola, bimbo: false, donna: !!stoffa.donna, forma: 'fila', stato: 'fermo', ruolo: 'fila', tipo: 'tranquillo', liv: 1, vivo: false, attivo: true, giu: 0, azione: null, t: 0, parla: 0, x: 0, y: 0, z: 0, yaw: 0, v: 0, vc: 0, curva: 0, alto: 0, sfuma: 0, seme: k * 1.37 + (((squadra % 97) + 97) % 97) * 2.71 }
    n.aggiusta = (X, o) => this.aspetta(X, o, n); this.chi.set(c, n); ALTRI.add(n); return n
  }
  /** Vero se questa persona, qui, si vede già con la figura nuova: la vecchia allora non si disegna. */
  mostra(n, dist) { n.visto = this.quadro; n.dist = dist; n.vivo = n.g.visible = true; n.prepara = false; return !n.maglie[0].parent.visible }
  prepara(n) { n.visto = this.quadro; n.prepara = true; n.vivo = n.g.visible = false }

  /** In piedi, in fila o sulla rampa. riga: dove sta la fila; (u, v): lo scarto della persona; siede: 0 in piedi, 1 sul sedile; alza: quanto il sedile è sopra i piedi; rotola: > 0 quando sta sul nastro. */
  piedi(squadra, k, riga, u, v, siede, alza, zq, sfuma, monte) {
    const e = riga.elements, d = Math.hypot(e[12] - this.x, e[14] - this.z); if (d > PRONTI) return false; const n = this.prendi(squadra, k); if (!n) return false
    if (d > VISTA) { this.prepara(n); return false }
    const [cx, cz] = this.luogo[k], nz = this.imp.nastro?.zN ?? 0, q = zq + v, su = monte ? 0 : tappeto(nz, q) - tappeto(nz, zq), i = this.posti[k]
    P.set(cx + u, su, cz - v * (monte ? -1 : 1)); S.set(seduto(this.imp.posti, i), -3.38 + alza, -.08); P.lerp(S, siede); this.gira(n, riga, i, siede)
    n.siede = siede; n.passi = monte ? 0 : Math.max(0, q - nz - .2); n.quanto = (1 - siede) * (monte ? .6 : 1); n.sfuma = sfuma; n.k = k; return this.mostra(n, d)
  }
  /** Seduto sul veicolo, con la sua matrice: dondola con lui. */
  sedile(squadra, k, veicolo) {
    const e = veicolo.elements, d = Math.hypot(e[12] - this.x, e[14] - this.z); if (d > PRONTI) return false; const n = this.prendi(squadra, k); if (!n) return false
    if (d > VISTA) { this.prepara(n); return false }
    const i = this.posti[k]; P.set(seduto(this.imp.posti, i), -3.38, -.08); this.gira(n, veicolo, i, 1); n.siede = 1; n.passi = 0; n.quanto = 0; n.sfuma = 0; n.k = k; return this.mostra(n, d)
  }
  gira(n, riga, i, siede) {
    Q.setFromAxisAngle(SU, (i % 3 - 1) * .08 * siede); S.setScalar(1 - (1 - (this.imp.posti > 6 ? .93 : .97)) * siede); T.compose(P, Q, S); n.corpo.matrix.multiplyMatrices(riga, T); n.corpo.matrixWorldNeedsUpdate = true
    // il gruppo sta fermo all'origine: chi guarda la distanza legge n.g.position, chi disegna la matrice
    const e = n.corpo.matrix.elements; n.g.position.set(e[12], e[13], e[14]); for (let c = 0; c < 3; c++) e[12 + c] = 0; n.x = n.g.position.x; n.y = n.g.position.y; n.z = n.g.position.z; n.maglie[0].morphTargetInfluences[0] = siede
  }

  /** Chi aspetta non è una statua: le stesse mosse di aspetta() in imbarco-npc.js, ma sulle ossa, così mani e piedi restano dove appoggiano. */
  aspetta(X, o, n) {
    const w = n.siede, k = n.quanto, s = n.seme, t = this.ora * (.7 + .6 * caso(s)); X[5] += 1.2 * w * (1 - w) // ci si siede e ci si alza col busto in avanti
    if (n.passi > 0 && !n.tavola) for (let i = 0; i < 2; i++) { const d = (i ? -1 : 1) * .15 * Math.sin(n.passi * 5.6 + n.k * 1.7) * liscio(0, .5, n.passi) * (1 - w); X[29 + i * 3] += d; X[47 + i * 3] += d; X[23 + i * 3] += d * .5 }
    if (k < .01) return
    const g = t * .33 + s, gi = Math.floor(g), occhi = (caso(gi + s * 7) + (caso(gi + 1 + s * 7) - caso(gi + s * 7)) * liscio(0, .2, g - gi)) * 2 - 1, peso = vaga(t * .55, s), giu = .5 + .5 * vaga(t * .37, s + 3), poggia = liscio(.2, .75, vaga(t * .23, s + 8)), freddo = liscio(.45, .7, vaga(t * .19, s + 15))
    X[0] += k * peso * .05; X[1] -= k * (.012 + .03 * giu + .012 * Math.sin(t * 1.9 + s)); X[5] += k * (.05 * vaga(t * .8, s + 5) + .2 * poggia); X[3] -= k * peso * .03
    { const a = k * (occhi * .2 + .1 * peso), c = Math.cos(a), q = Math.sin(a), x = X[6], z = X[8]; X[6] = c * x + q * z; X[8] = c * z - q * x }
    QT.fromArray(X, 41).normalize(); QT.premultiply(QG.setFromAxisAngle(SU, k * occhi * .85)); QT.toArray(X, 41)
    if (!n.tavola) for (let i = 0; i < 2; i++) { const h = k * freddo * .045 * Math.max(0, Math.sin(t * 7 + (i ? -1.57 : 1.57))); X[28 + i * 3] += h; X[46 + i * 3] += h; X[22 + i * 3] += h * .7 }
  }
}
