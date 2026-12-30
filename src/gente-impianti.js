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

/** Una posa di folla.js per quella persona: la stessa che sceglie persona(). */
export function scegliPosa(nome, C, P) { const L = C.tavola && officina.POSE[nome + 'Tavola'] || officina.POSE[nome] || officina.POSE.riposo; return L[P.posa % L.length] }
/** Una persona come quelle di gente-pista.js, ma mossa da altri: la prima posa è quella di base, le altre si mescolano coi pesi in maglie[0].morphTargetInfluences. */
export function scheda(gruppo, { i, corpo, stoffa, panni, pose, seme = 0 }) {
  const g = new THREE.Group(), tronco = new THREE.Group(); g.add(tronco); g.visible = false; tronco.matrixAutoUpdate = false; gruppo.add(g)
  return { g, corpo: tronco, maglie: [{ morphTargetInfluences: new Float32Array(Math.max(1, pose.length - 1)), parent: { visible: true }, material: { userData: {} } }], i, taglia: corpo, panni, stoffa, pose, tavola: !!stoffa.tavola, bimbo: !!stoffa.bimbo, donna: !!stoffa.donna, forma: 'fila', stato: 'fermo', ruolo: 'fila', tipo: 'tranquillo', liv: 1, vivo: false, attivo: true, giu: 0, azione: null, t: 0, parla: 0, x: 0, y: 0, z: 0, yaw: 0, v: 0, vc: 0, curva: 0, alto: 0, sfuma: 0, seme }
}
/** La mette lì: la matrice nel mondo, divisa fra il gruppo (il posto) e il tronco (il verso). */
export function posto(n, M) { const m = n.corpo.matrix; if (M !== m) m.copy(M); const e = m.elements; n.g.position.set(e[12], e[13], e[14]); n.x = e[12]; n.y = e[13]; n.z = e[14]; e[12] = e[13] = e[14] = 0; n.corpo.matrixWorldNeedsUpdate = true }

/** Le figure di folla.js che stanno dentro altre maglie (l'addetto, chi aspetta la cabina, chi si sistema in cima): chi le disegna le registra qui, e da lontano
 *  e da vicino si vedono con lo stesso corpo di chi scia. Finché non è pronto resta la maglia di prima. */
export const SEGUITE = new Set()
export class Segue {
  /** gruppo: fermo all'origine del mondo; chi: [{ giacca, corpo?, pose, dove(M) → vero se c'è, pesi?(w), scalzo? }]; vecchia: la maglia che le teneva tutte (o niente, e allora decide `chi.vista(si)`). */
  constructor(gruppo, chi, vecchia = null) { this.vecchia = vecchia; this.gruppo = gruppo; this.chi = chi; this.via = false; SEGUITE.add(this) }
  passo(x, z) {
    if (!this.gruppo) { let g = this.vecchia; while (g.parent) g = g.parent; if (!g.isScene) return; this.gruppo = g } else if (this.vecchia && !this.vecchia.parent) return this.togli()
    let tutti = this.chi.length > 0
    for (const c of this.chi) {
      let n = c.n; const c_e = c.dove(T); if (!c_e) { if (n) { n.vivo = n.g.visible = false; n.prepara = false } tutti = false; continue }
      const e = T.elements, d = Math.hypot(e[12] - x, e[14] - z); if (d > PRONTI) { if (n) { n.vivo = n.g.visible = false; n.prepara = false; if (d > PRONTI * 1.6) this.lascia(c) } c.vista?.(false); tutti = false; continue }
      if (!n) { let corpo = c.corpo ?? officina.vestito(c.giacca).corpo; if (officina.CORPI[corpo].bimbo && !c.bimbo) corpo = 0; const panni = officina.vestitoPer(c.giacca, corpo), stoffa = { ...officina.CORPI[corpo], ...(c.senzaZaino && { zaino: null }) }; n = c.n = scheda(this.gruppo, { i: c.giacca, corpo, stoffa, panni, pose: typeof c.pose === 'string' ? [scegliPosa(c.pose, stoffa, panni)] : c.pose, seme: c.giacca * 1.37 }) }
      ALTRI.add(n); n.aPiedi = !c.sci; n.scalzo = typeof c.scalzo === 'function' ? c.scalzo() : c.scalzo; n.aggiusta = c.aggiusta; posto(n, T); if (d > VISTA) { n.prepara = true; n.vivo = n.g.visible = false; c.vista?.(false); tutti = false; continue }
      c.pesi?.(n.maglie[0].morphTargetInfluences, n); n.prepara = false; n.vivo = n.g.visible = true; const si = !n.maglie[0].parent.visible; c.vista?.(si); if (!si) tutti = false
    }
    this.vecchia?.layers.set(tutti ? 31 : 0)
  }
  lascia(c) { const n = c.n; if (!n) return; c.n = null; ALTRI.delete(n); n.vivo = false; n.lascia?.(n); n.g.removeFromParent() }
  togli() { for (const c of this.chi) this.lascia(c); SEGUITE.delete(this) }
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
    const { i, corpo } = identita(this.imp, squadra, k), stoffa = { ...officina.CORPI[corpo], zaino: null }, panni = panniPista(i, corpo); n = scheda(this.gruppo, { i, corpo, stoffa, panni, pose: ['coda', 'sospeso'].map((p) => scegliPosa(p, stoffa, panni)), seme: k * 1.37 + (((squadra % 97) + 97) % 97) * 2.71 })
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
    Q.setFromAxisAngle(SU, (i % 3 - 1) * .08 * siede); S.setScalar(1 - (1 - (this.imp.posti > 6 ? .93 : .97)) * siede); T.compose(P, Q, S); n.corpo.matrix.multiplyMatrices(riga, T); posto(n, n.corpo.matrix); n.maglie[0].morphTargetInfluences[0] = siede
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

/** Chi viaggia in cabina, visto dai vetri. Le cabine portano sempre le stesse quattro persone (POSTI_CABINA), le stesse che salgono in stazione: la scheda di chi sparisce
 *  dalla vista passa alla cabina che arriva, così ognuno si cuce una volta sola e non quando la cabina è già davanti. */
export class GenteCabine {
  constructor(gruppo, posti, ordine) { Object.assign(this, { gruppo, posti, ordine }); this.chi = new Map(); this.libere = posti.map(() => []); this.quante = 0; this.quadro = 0; this.x = this.z = 0; this.L = posti.map((p) => new THREE.Matrix4().compose(new THREE.Vector3(p.x, p.y, p.z), new THREE.Quaternion().setFromAxisAngle(SU, p.giro), new THREE.Vector3().setScalar(p.scala))) }
  inizia(x, z) {
    this.quadro++; this.x = x; this.z = z
    for (const [c, n] of this.chi) if (this.quadro - n.visto > 1) { n.vivo = n.g.visible = false; n.prepara = true; n.visto = this.quadro; this.chi.delete(c); this.libere[c & 3].push(n) }
    for (const L of this.libere) if (L.length && this.quadro - L[0].visto > 900) this.togli(L.shift()) // nessuna cabina in vista da un pezzo: si lascia il posto ad altri
  }
  togli(n) { this.quante--; ALTRI.delete(n); n.vivo = false; n.lascia?.(n); n.g.removeFromParent() }
  svuota() { for (const n of [...this.chi.values(), ...this.libere.flat()]) this.togli(n); this.chi.clear(); for (const L of this.libere) L.length = 0 }
  nuova(k) {
    if (this.quante >= TETTO) return null; const { giacca, posa } = this.posti[k]; let corpo = officina.vestito(giacca).corpo; if (officina.CORPI[corpo].bimbo) corpo = 0
    const panni = officina.vestitoPer(giacca, corpo), stoffa = { ...officina.CORPI[corpo], zaino: null }, n = scheda(this.gruppo, { i: giacca, corpo, stoffa, panni, pose: [scegliPosa(posa, stoffa, panni)], seme: giacca * 1.37 }); n.aPiedi = true; n.scalzo = 'sci'; n.visto = this.quadro; this.quante++; ALTRI.add(n); return n
  }
  /** I `pieno` passeggeri della cabina. Vero se si vedono già tutti con la figura nuova: allora quelli di prima non si disegnano. */
  sedute(cabina, pieno, M) {
    const e = M.elements, d = Math.hypot(e[12] - this.x, e[14] - this.z); if (d > PRONTI) return false; let tutti = d <= VISTA
    for (let j = 0; j < pieno; j++) {
      const k = this.ordine[j], c = cabina * 4 + k, L = this.libere[k]; let n = this.chi.get(c)
      if (d > VISTA) { if (!n && !L.length) { n = this.nuova(k); if (n) L.push(n) } if (L[0]) { L[0].visto = this.quadro; L[0].prepara = true } continue } // qualcuno di pronto per quando arriva
      if (!n) { n = L.find((q) => q.media) ?? L[0]; if (n) L.splice(L.indexOf(n), 1); else if (!(n = this.nuova(k))) { tutti = false; continue } this.chi.set(c, n) }
      ALTRI.add(n); n.visto = this.quadro; n.vivo = n.g.visible = true; n.prepara = false; posto(n, T.multiplyMatrices(M, this.L[k])); if (n.maglie[0].parent.visible) tutti = false
    }
    return tutti
  }
}

/** Chi cammina nella maglia `o` (camminatore o passeggero di folla.js: sei fotogrammi del passo, uno da fermo e, in cabina, uno seduto): stessi passi, stesso posto. La maglia resta accesa per chi la muove, ma non si disegna. */
export function camminante(o, { giacca, corpo, sci = false, seduto = false }) {
  const pose = [...officina.mossePasso(sci), ...(seduto ? officina.POSE.cabina.slice(0, 1) : [])]
  return {
    giacca, corpo, pose, senzaZaino: true, dove: (M) => { if (!o.visible) return false; o.updateMatrix(); M.copy(o.matrix); return true },
    pesi: (w) => { for (let i = 0; i < w.length; i++) w[i] = o.morphTargetInfluences[i] ?? 0 }, vista: (si) => o.layers.set(si ? 31 : 0),
    scalzo: () => !sci || (seduto && o.geometry !== o.userData.con && 'sci'), // gli sci che passano dall'anta alla spalla li disegna portasci-npc.js
    aggiusta: seduto ? (X) => { const p = o.pugno; if (p?.peso > 0 && p.quando === o.quandoPresa) for (let c = 0; c < 3; c++) X[12 + c] += (p.p.getComponent(c) - X[12 + c]) * p.peso } : null,
  }
}

/** Il pubblico delle gare e chi balla in mezzo alla pista (scenografia.js): stesse mosse di FESTA, ma ognuno coi suoi vestiti. lista: [{ x, h, z, n, giro, alto, w }] tenuti in ordine da anima(); p.nuovo = si vede già con la figura nuova. */
export function platea(gruppo, lista) {
  const pose = officina.POSE_FESTA.slice(0, 11), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3()
  return new Segue(gruppo, lista.map((p) => ({ giacca: 23 + p.n * 37 % 700, pose, senzaZaino: true, scalzo: true, vista: (si) => { p.nuovo = si }, dove: (M) => { if (!p.w) return false; M.compose(P.set(p.x, p.alto, p.z), Q.setFromAxisAngle(SU, p.giro), S.setScalar(p.grande)); return true }, pesi: (w) => { for (let i = 0; i < w.length; i++) w[i] = p.w[i] } })))
}

/** Chi sta fermo in una posa dentro un pezzo di scena (stazioni.js): gente come la vuole gruppoDiGente, maglia: quella che li tiene tutti. */
export function fermi(G, gente, maglia) {
  const P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3()
  return new Segue(null, gente.map((p) => { const posa = p.posa === 'riposo' ? 'coda' : p.posa, L = new THREE.Matrix4().compose(P.set(p.x, p.y, p.z), Q.setFromAxisAngle(SU, p.giro ?? 0), S.setScalar(p.scala ?? 1)); return { giacca: p.giacca, pose: posa, sci: posa === 'coda', scalzo: !['coda', 'sospeso', 'spalla'].includes(posa), senzaZaino: posa !== 'coda', dove: (M) => { M.multiplyMatrices(G.matrixWorld, L); return true } } }), maglia)
}
