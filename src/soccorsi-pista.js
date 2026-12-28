// Chi è finito a terra e chi lo aiuta. Uno o due posti per volta attorno a chi gioca, dove si cade davvero: sul ripido, vicino al bordo.
// Chi si ferma lo fa a monte, pianta gli sci a croce, scende a piedi, si inginocchia, parla; se è solo una botta lo tira su, se no telefona e arriva il toboga.
// Si può passare e basta, oppure fermarsi lì accanto: gli si dà una mano, e lui se lo ricorda.
import * as THREE from 'three'
import { FERMO } from './folla.js'
import { preparaFigure, corpoDi } from './figure-azione.js'
import { QUANTE_S, S as P } from './figure-soccorso.js'
import { geometriaGente, materiaGente, sceltaGente } from './attrezzi-gente.js'
import { geometriaBastone } from './attacchi.js'
import { akja } from './macchine.js'
import { Banco } from './banco.js'
import { perLivello } from './qualita.js'
import { vaga } from './tecnica.js'
import { vivo } from './vivo.js'

/** scene: quanti posti insieme · pausa: secondi fra uno e l'altro · resta: quanti di quelli che cadono da soli non si rialzano subito · male: quanti devono scendere col toboga · slitta: quante volte i soccorritori sono già lì quando arrivi
 *  fraCadute: almeno questi secondi fra una e l'altra · cade: quanti sbagli finiscono a terra, per livello (principiante, medio, esperto) */
export const TERRA = { scene: 1, pausa: [70, 130], resta: 0.4, male: 0.3, slitta: 0.4, sci: 120, fraCadute: 70, cade: [0.4, 0.12, 0.03] }
perLivello(TERRA, { leggera: { sci: 70 }, media: {}, alta: { scene: 2, pausa: [55, 110] }, ultra: { scene: 2, pausa: [45, 95], sci: 200 } })
/** Le corporature che hanno anche le mosse di chi sta senza sci (niente bambini: loro si rialzano sempre). */
export const CORPI_SOCCORSO = [0, 1, 2, 3, 4, 5, 8, 9]
const fra = (a, b) => a + Math.random() * (b - a), limita = (x, a, b) => Math.min(b, Math.max(a, x)), giro = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const SU = V(0, 1, 0), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), a = V(), b = V(), c = V(), UNO = V(1, 1, 1), NIENTE = new THREE.Matrix4().makeScale(0, 0, 0)

const ASTE = new Map(), asta = (id) => ASTE.get(id) ?? ASTE.set(id, geometriaBastone(id, 2)).get(id)
/** Sci e bastoni posati nella neve: a croce, piantati, oppure coricati accanto. */
class Attrezzi {
  constructor(G) { this.G = G; this.g = new THREE.Group(); this.g.name = 'sci posati'; this.g.visible = false; G.scena.add(this.g); this.via = true }
  veste(n) {
    const A = sceltaGente(n.i * 5 + 2, false), id = n.tavola ? A.tavola : A.sci; this.asse = !!n.tavola; if (this.id !== id) { this.id = id; for (const m of [this.sci, this.aste]) if (m) { m.removeFromParent(); m.dispose() }
      const copie = (g) => { const m = new THREE.InstancedMesh(g, materiaGente(), 2); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.condivisa = true; this.g.add(m); return m }; this.sci = copie(geometriaGente(id, 'medio')); this.aste = copie(asta(n.tavola ? A.sci : id)) }
    this.sci.count = n.tavola ? 1 : 2; this.aste.visible = !n.tavola
  }
  metti(o, i, x, z, su, avanti, dritto, alto = 0) { a.copy(dritto).normalize(); b.copy(su).addScaledVector(a, -su.dot(a)).normalize(); c.crossVectors(b, a); Q.setFromRotationMatrix(M4.makeBasis(c, b, a)); o.setMatrixAt(i, M4.compose(V(x, this.G.altezza(x, z) + alto, z).addScaledVector(a, avanti), Q, UNO)); o.instanceMatrix.needsUpdate = true }
  /** Appena sganciati, o pronti da infilare: lì ai suoi piedi, dove li aveva. */
  aiPiedi(n, x, z, yaw) {
    this.veste(n); this.x = x; this.z = z; this.tipo = 'piedi'; const N = this.normale(x, z), a_ = yaw + (n.tavola ? Math.PI / 2 : 0), d = V(Math.sin(a_), 0, Math.cos(a_)); d.addScaledVector(N, -d.dot(N)).normalize(); const f = V().crossVectors(N, d)
    for (const i of [0, 1]) { const l = n.tavola ? 0 : i ? -0.13 : 0.13; this.metti(this.sci, i, x + f.x * l, z + f.z * l, N, 0.05, d, 0.012); const k = i ? -0.42 : 0.42, X = x + f.x * k, Z = z + f.z * k; this.aste.setMatrixAt(i, M4.compose(V(X, this.G.altezza(X, Z) + 0.86, Z), Q.set(0, 0, 0, 1), UNO)) } this.aste.instanceMatrix.needsUpdate = true; this.via = false
  }
  /** A croce, code nella neve: si vedono da lontano. La tavola, una sola, dritta. tx, tz: verso valle. */
  croce(n, x, z, tx, tz) {
    this.veste(n); const s = V(tz, 0, -tx), monte = V(-tx, 0, -tz); this.x = x; this.z = z; this.tipo = 'croce'
    if (this.asse) { this.metti(this.sci, 0, x, z, monte, 0.5, SU.clone().addScaledVector(monte, 0.1).addScaledVector(s, 0.07)); this.via = false; return }
    for (const [i, l] of [[0, 1], [1, -1]]) { const u = SU.clone().multiplyScalar(Math.cos(0.42)).addScaledVector(s, l * Math.sin(0.42)).addScaledVector(monte, -0.06); this.metti(this.sci, i, x - s.x * l * 0.26 + tx * i * 0.04, z - s.z * l * 0.26 + tz * i * 0.04, monte, 0.5, u) }
    for (const i of [0, 1]) { const k = 0.55 + i * 0.16, X = x + s.x * k, Z = z + s.z * k; a.copy(SU).addScaledVector(s, 0.1 - i * 0.16).normalize(); Q.setFromUnitVectors(SU, a); this.aste.setMatrixAt(i, M4.compose(V(X, this.G.altezza(X, Z), Z).addScaledVector(a, 0.86), Q, UNO)) } this.aste.instanceMatrix.needsUpdate = true; this.via = false
  }
  /** Coricati di traverso lì accanto: uno più dritto, uno dove è finito. */
  sparsi(n, x, z, tx, tz, seme) {
    this.veste(n); this.x = x; this.z = z; this.tipo = 'sparsi'; const N = this.normale(x, z), s = V(tz, 0, -tx)
    if (this.asse) { const d = s.clone().addScaledVector(V(tx, 0, tz), 0.25 * vaga(seme * 3, 1)); this.metti(this.sci, 0, x, z, N.clone().negate(), 0, d, 0.12); this.via = false; return } // rovesciata, con gli attacchi nella neve: così non scappa
    for (const i of [0, 1]) { const g = (vaga(seme * 3 + i * 7, 1) * 0.5) + (i ? 0.35 : 0), d = s.clone().multiplyScalar(Math.cos(g)).addScaledVector(V(tx, 0, tz), Math.sin(g)); d.addScaledVector(N, -d.dot(N)); this.metti(this.sci, i, x - tx * i * 0.34 + s.x * i * 0.3, z - tz * i * 0.34 + s.z * i * 0.3, N, 0, d, 0.03) }
    for (const i of [0, 1]) { const g = 0.9 + i * 0.8 + seme % 1, d = s.clone().multiplyScalar(Math.cos(g)).addScaledVector(V(tx, 0, tz), Math.sin(g)); d.addScaledVector(N, -d.dot(N)).normalize(); Q.setFromUnitVectors(SU, d); const X = x + tx * (0.35 + 0.3 * i), Z = z + tz * (0.35 + 0.3 * i); this.aste.setMatrixAt(i, M4.compose(V(X, this.G.altezza(X, Z) + 0.03, Z), Q, UNO)) } this.aste.instanceMatrix.needsUpdate = true; this.via = false
  }
  normale(x, z) { const h = this.G.altezza; return V(h(x - 0.8, z) - h(x + 0.8, z), 1.6, h(x, z - 0.8) - h(x, z + 0.8)).normalize() }
  passo(d) { this.g.visible = !this.via && Math.hypot(this.x - d.x, this.z - d.z) < TERRA.sci }
}

/** Uno a terra e chi gli sta attorno. */
export class Scena {
  constructor(T, n, { q, s, lat, male = false, suo = true }) {
    const G = T.G, V_ = G.percorsi[q], o = V_.qui(s, []); Object.assign(this, { T, G, q, V: V_, s, lat, tx: o[2], tz: o[3], male, suo, lato: Math.sign(lat) || 1, t: 0, visto: 0, attori: [], ferito: n, aiuto: null, altro: null, stato: 'attesa', tuo: 0, dura: fra(8, 14), voci: fra(1.5, 3) })
    this.miei = T.attrezzi(); this.croce = T.attrezzi(); const F = this.entra(n, 'aspetta'); this.x = n.x; this.z = n.z; F.yaw = this.yawF = Math.atan2(this.tx, this.tz) + fra(-0.35, 0.35); n.fai = 'seduto'
    const p = this.a(-0.35, this.lato * 1.15); this.miei.sparsi(n, p[0], p[1], this.tx, this.tz, n.i + T.conto); T.conto += 0.37
  }
  /** Un punto rispetto a chi è a terra: + a valle, + di lato (come lat). */
  a(giu, lato) { return [this.x + this.tx * giu + this.tz * lato, this.z + this.tz * giu - this.tx * lato] }
  entra(n, fa) {
    const G = this.G; G.vestiForma(n, 'soccorso'); if (n.corpo.rotation.z) n.corpo.rotation.z = 0; n.corpo.position.set(0, 0, 0); n.corpo.scale.x = 1
    Object.assign(n, { recita: this, stato: 'fermo', fermo: true, vc: 0, vero: 0, giu: 0, protesta: 0, daSolo: null, aiuta: 0, aiutaA: null, segnala: 0, gesto: null, curva: 0, frenata: 0, plow: 0, alto: 0, salto: null, va: null, la: null, posto: null, blend: 0, sbilico: null, sbaglio_: null })
    const A = (n.attore = { n, fa, t: 0, poi: [], w: new Float32Array(QUANTE_S), yaw: n.yaw ?? 0, passi: 0, sopra: 0 }); this.attori.push(A); this.posa_(A, this.figura(A), 1); return A
  }
  /** Torna uno sciatore qualunque: si riaggancia gli sci e riparte. */
  esce(A, quanto = fra(2.5, 5)) {
    const n = A.n, G = this.G; this.attori = this.attori.filter((q) => q !== A); n.recita = n.attore = null; if (this.aiuto === n) this.aiuto = null; if (this.altro === n) this.altro = null; if (!n.vivo) return
    // l'aiuto può essere rimasto lontano dalla scena, anche su un'altra pista: vale quella che ha sotto i piedi
    const qua = this.V.trova(n.x, n.z, this.s - 40, this.s + 40), sua = n.q?.trova(n.x, n.z, n.s - 40, n.s + 40), suo = !!sua && sua.r < qua.r, t = suo ? sua : qua, V = suo ? n.q : this.V, qi = suo ? n.qi : this.q, o = V.qui(t.s, []), yaw = this.traverso(n); G.fermati(n, n.x, n.z, yaw, 'allaccia'); n.pesi[FERMO.allaccia] = 1; G.pesi(n, Object.assign(n.maglie[0].morphTargetInfluences, { [FERMO.allaccia - 1]: 1 }))
    Object.assign(n, { qi, q: V, s: t.s, blend: 1, latoPosto: t.lat, scarto: 0, lato: Math.sign(t.lat) || 1, quanto, posto: { q: qi, s: t.s, lat: t.lat, lato: Math.sign(t.lat) || 1, tx: o[2], tz: o[3], preso: n }, soccorso: null, scopo: 'pista', meta: null, calma: 20 })
  }
  attore(n) { return n?.attore }
  /** Che cosa fa dopo: [[fa, secondi, { meta, yaw, fine }]]. */
  fai(A, ...L) { A.fine = null; A.poi = L; this.prossimo(A) }
  /** Di traverso alla pista, come si sta quando ci si toglie o ci si rimette gli sci. */
  traverso(n) { const a = Math.atan2(-this.tz, this.tx); return Math.abs(giro(n.yaw ?? 0, a)) < Math.PI / 2 ? a : a + Math.PI }
  prossimo(A) { A.fine?.(); A.fine = null; const p = A.poi.shift(); if (!p || !A.n.recita) return; [A.fa, A.dura] = p; A.t = 0; Object.assign(A, { meta: null }, p[2]); if (A.inizio) { const f = A.inizio; A.inizio = null; f() } if (A.meta) A.yaw = Math.atan2(A.meta[0] - A.n.x, A.meta[1] - A.n.z) }

  /** Uno che passava si è fermato qui sopra: sci a croce, poi giù a piedi. */
  arriva(n, divisa = false) {
    if (!this.T.ha(n) || this.stato === 'via') return false; const chi = this.aiuto && this.aiuto !== n ? 'altro' : 'aiuto'; if (this[chi]) return false; this[chi] = n; const A = this.entra(n, 'china'), X = [n.x - this.tx * 0.6, n.z - this.tz * 0.6], attr = chi === 'aiuto' ? this.croce : null, giu = this.traverso(n); attr?.aiPiedi(n, n.x, n.z, giu)
    this.fai(A, ['china', 1.7, { yaw: giu, fine: () => { if (attr) attr.croce(n, X[0], X[1], this.tx, this.tz); if (n.serve !== 'pattuglia' && !divisa) this.G.mente.dice(n, 'altroATerra', 2, 2.6) } }], ['cammina', 9, { meta: this.accanto(chi) }], ['ginocchio', 1e9, { yaw: this.verso(chi) }]); this.dura = this.visto + fra(9, 14); this.ripete = this.visto + fra(4, 6); return true
  }
  accanto(chi) { return chi === 'aiuto' ? this.fianco(0.68) : this.a(1.05, this.lato * 0.45) } // il secondo sta ai piedi: di lato arriva il toboga
  /** Di fianco a chi è seduto nella neve, all'altezza della spalla: il sedere sta 40 cm dietro ai suoi piedi, dalla parte dove guarda (figure-soccorso.js). */
  fianco(l) { const s = Math.sin(this.yawF), c = Math.cos(this.yawF), d = this.male ? 0.26 : 0.42, k = -this.lato * l * Math.sign(this.tz * c + this.tx * s || 1); return [this.x - s * d + c * k, this.z - c * d - s * k] }
  verso(chi) { const p = this.accanto(chi); if (chi === 'aiuto') { const q = this.fianco(0); return Math.atan2(q[0] - p[0], q[1] - p[1]) } return Math.atan2(this.x + this.tx * 0.1 - p[0], this.z + this.tz * 0.1 - p[1]) }

  /** In piedi: glielo ha dato una mano chi c'è (o tu), o ce l'ha fatta da solo. */
  rialza(tu = false) {
    if (this.stato !== 'attesa') return; this.stato = 'via'; const F = this.attore(this.ferito), { G } = this, m = this.miei; if (tu) { this.ferito.grato = 1; this.ferito.conto = 0 }
    const lei = this.aiuto && this.attore(this.aiuto), va = [m.x + this.tx * 0.15, m.z + this.tz * 0.15]
    this.fai(F, ['aspetta', lei || tu ? 0.7 : 0.2], ['piedi', 1.9, { yaw: tu ? Math.atan2(G.d.x - this.x, G.d.z - this.z) : lei ? Math.atan2(lei.n.x - this.x, lei.n.z - this.z) : F.yaw, fine: () => G.mente.dice(this.ferito, tu ? 'grazieMano' : lei ? 'grazieAltro' : 'caduto', 2, 2.6) }], ['piedi', 1.4], ['cammina', 5, { meta: va }], ['china', 1.6, { inizio: () => { F.yaw = this.traverso(F.n); m.aiPiedi(F.n, F.n.x, F.n.z, F.yaw) }, fine: () => { m.via = true; this.esce(F) } }])
    if (lei) this.torna(lei, true); if (this.altro) this.torna(this.attore(this.altro))
  }
  /** Chi aiutava torna su ai suoi sci. */
  torna(A, porge = false) {
    if (!A) return; const k = this.croce, mio = this.aiuto === A.n, va = mio && !k.via ? [k.x + this.tx * 0.55, k.z + this.tz * 0.55] : [A.n.x - this.tx * 2, A.n.z - this.tz * 2]
    this.fai(A, ...(porge ? [['porge', 1.8]] : []), ['piedi', 1.6], ['cammina', 9, { meta: va }], ['china', 1.5, { inizio: () => { A.yaw = this.traverso(A.n); if (mio) k.aiPiedi(A.n, A.n.x, A.n.z, A.yaw) }, fine: () => { if (mio) k.via = true; this.esce(A) } }])
  }

  passo(dt, d, vede) {
    const { G, ferito: n } = this; if (this.finita) return false; this.t += dt; const dist = Math.hypot(this.x - d.x, this.z - d.z); if (dist < 65 && vede) this.visto += dt
    if (this.attori.some((A) => !A.n.vivo || A.n.giu || A.n.azione)) return this.scioglie()
    this.miei.passo(d); this.croce.passo(d); if (this.stato === 'toboga') return true; if (this.stato === 'via') return this.attori.length > 0 || !this.miei.via || !this.croce.via
    const lui = this.aiuto && this.attore(this.aiuto), qui = lui?.fa === 'ginocchio' || lui?.fa === 'parla'
    // le parole: chi aiuta chiede, lui risponde, e se è brutta si telefona
    if (qui && this.ripete && this.visto > this.ripete && dist < 34) { this.ripete = null; if (this.male) { if (!this.chiamato) this.telefona(this.aiuto) } else G.mente.dice(n, 'altroRisponde', 2, 2.4) }
    if (this.male && qui && !this.chiamato && this.visto > 16) this.telefona(this.aiuto)
    // chi arriva forte da monte: chi aiuta si alza e fa segno, una volta
    if (qui && !this.segnato && (d.v ?? 0) > 6 && dist < 48 && dist > 20 && (this.x - d.x) * Math.sin(d.rotta) - (this.z - d.z) * Math.cos(d.rotta) > dist * 0.8 && !this.squadra) { this.segnato = true; const p = this.accanto('aiuto'); this.fai(lui, ['segnala', 5.5, { yaw: Math.atan2(d.x - this.x, d.z - this.z) }], ['ginocchio', 1e9, { yaw: this.verso('aiuto') }]); void p; if (d.v > 11 && dist < 34) G.mente.dice(this.aiuto, 'passaPiano', 3, 1.8) }
    // tu: ti fermi lì accanto
    if (!d.a && !d.caduta && (d.v ?? 0) < 1.4 && dist < 4.6 && !this.aiutato && this.stato === 'attesa') {
      if (!this.chiesto) { this.chiesto = true; G.mente.dice(n, this.male ? 'chiedeMale' : 'chiedeMano', 2, 2.8) } this.tuo += dt
      if (this.tuo > 2.6) { this.aiutato = true; vivo.manda('soccorso', { x: this.x, z: this.z, male: this.male, premio: this.male ? 15 : 10, chi: n.i }); if (this.male) { n.grato = 1; if (!this.chiamato) this.telefona(null); G.mente.dice(n, 'grazieMale', 2, 2.8) } else return this.rialza(true), true }
    } else this.tuo = Math.max(0, this.tuo - dt)
    if (!this.male && ((this.aiuto && qui && this.visto > this.dura) || (!this.aiuto && this.visto > 26 + this.dura))) this.rialza()
    return true
  }
  /** Serve il toboga. */
  telefona(chi) { this.chiamato = true; const A = chi && this.attore(chi); if (A) { this.fai(A, ['chiama', 4.2], ['ginocchio', 1e9]); this.G.mente.dice(chi, 'chiamaSoccorso', 2, 3.2) } this.T.squadra.viene(this) }
  /** Qualcosa l'ha interrotta (uno scontro, uno spavento): chi può raccoglie gli sci e se ne va. */
  scioglie() { this.finita = true; this.squadra?.libera(); for (const A of [...this.attori]) { const n = A.n; if (n.vivo && !n.giu && !n.azione) this.esce(A, fra(0.6, 2)); else { n.recita = n.attore = null; if (n.prima) n.prima = 'guarda'; if (n.vivo && !n.posto) n.posto = { q: this.q, s: this.s, lat: this.lat, lato: this.lato, tx: this.tx, tz: this.tz, preso: n } } } this.attori.length = 0; this.miei.via = this.croce.via = true; this.miei.g.visible = this.croce.g.visible = false; return false }
  chiude() { this.finita = true; this.squadra?.libera(); for (const A of [...this.attori]) { A.n.recita = A.n.attore = null; this.G.spegni(A.n) } this.attori.length = 0; this.miei.via = this.croce.via = true; this.miei.g.visible = this.croce.g.visible = false }
  /** Aspetta ancora che qualcuno si fermi? */
  get chiama() { return this.stato === 'attesa' && !this.squadra && !this.aiuto && this.t > 1.5 && !(this.ferito.soccorso?.vivo && this.ferito.soccorso.aiutaA === this.ferito) }

  // ───────── Come si muove ognuno
  figura(A) {
    const T = (this.T.pesi ??= new Float32Array(QUANTE_S)), n = A.n, t = this.G.t, s = n.i * 1.7; T.fill(0)
    if (A.fa === 'aspetta') { const m = limita(0.5 + 0.7 * vaga(t * 0.35, s) + (this.male ? 0.35 : -0.1), 0, 1); T[P.dolore] = m; T[P.seduto] = 1 - m }
    else if (A.fa === 'ginocchio') { const m = n.parla > 0 ? 0.55 + 0.45 * vaga(t * 2.4, s) : limita(0.35 + 0.8 * vaga(t * 0.45, s), 0, 1); T[P.parla] = m; T[P.ginocchio] = 1 - m }
    else if (A.fa === 'segnala') { const m = 0.5 + 0.5 * Math.sin(A.t * 4.2 + 0.7 * vaga(t, s)); T[P.croceA] = m; T[P.croceB] = 1 - m }
    else if (A.fa === 'cammina') { const m = 0.5 + 0.5 * Math.sin(A.passi * 4.6); T[P.passoA] = m; T[P.passoB] = 1 - m }
    else if (A.fa === 'chiama') { const m = 0.85 + 0.15 * vaga(t * 1.3, s); T[P.chiama] = m; T[P.parla] = 1 - m }
    else if (A.fa === 'steso') T[P.supino] = 1
    else if (A.fa === 'china') { const m = 0.9 + 0.1 * vaga(t * 2.2, s); T[P.china] = m; T[P.piedi] = 1 - m }
    else T[P[A.fa] ?? 0] = 1
    return T
  }
  posa_(A, T, f) { const w = A.w, n = A.n, m = n.maglie[0].morphTargetInfluences; for (let i = 0; i < QUANTE_S; i++) { w[i] += (T[i] - w[i]) * f; if (i) m[i - 1] = w[i] } this.G.pesi(n, m) }
  muove(n, dt, d, dist) {
    const A = n.attore, G = this.G; A.t += dt; let x = n.x, z = n.z
    if (A.fa === 'cammina') { const dx = A.meta[0] - x, dz = A.meta[1] - z, l = Math.hypot(dx, dz), v = Math.min(l, 1.05 * dt * Math.min(1, A.t * 2)); if (l > 0.03) { x += dx / l * v; z += dz / l * v; A.passi += v; A.yaw = Math.atan2(dx, dz); G.ormeDi?.(n, x, z, 1.05) } if (l < 0.06) A.t = 1e9 }
    if (A.vaA) { const u = Math.min(1, A.t / 1.7), e = u * u * (3 - 2 * u); x = A.vaA.da[0] + (A.vaA.a()[0] - A.vaA.da[0]) * e; z = A.vaA.da[1] + (A.vaA.a()[1] - A.vaA.da[1]) * e; A.sopra = 0.24 * Math.min(1, e * 2); A.yaw = A.vaA.yaw() }
    if (A.fa === 'aspetta' || A.fa === 'steso') { if (!A.vaA) A.yaw += 0.05 * dt * vaga(G.t * 0.3, n.i) }
    const g = giro(n.yaw, A.yaw), k = A.vaA && A.t > 1.7 ? g : limita(g, -3.2 * dt, 3.2 * dt); G.posa(n, x, z, n.yaw + k, 0.015 + A.sopra)
    if (dist < 150) this.posa_(A, this.figura(A), Math.min(1, dt * (A.fa === 'cammina' ? 9 : 4.5)))
    if (n.fum?.visible) { const h = { aspetta: 1.45, steso: 1.15, ginocchio: 1.75, chiama: 1.75, china: 1.85, porge: 2.1 }[A.fa] ?? 2.3; n.fum.position.y += (h - n.fum.position.y) * Math.min(1, dt * 6) } // il fumetto resta sopra la testa
    n.tregua = Math.max(0, (n.tregua ?? 0) - dt); if (A.t > (A.dura ?? 1e9)) this.prossimo(A)
  }
}

/** I due del soccorso, col toboga: scendono da monte, caricano, e giù piano fino in fondo. */
class Squadra {
  constructor(T) { this.T = T; this.S = null; this.stato = 'libera' }
  get due() { return this.T.G.lista.filter((n) => n.ruolo === 'soccorritori') }
  viene(S) { if (this.S || this.due.length < 2) return; this.S = S; S.squadra = this; this.stato = 'parte'; this.t = 0; this.costruisce() }
  /** Sono già lì, chiamati prima che arrivassi: aspettano che tu li veda per caricare. */
  giaQui(S) {
    const G = this.T.G, L = this.due; if (this.S || this.stato !== 'libera' || !this.o || L.length < 2 || L.some((n) => n.vivo)) return
    const posti = [[S.s + 2.5, S.lat - S.lato * 1.8], [S.s - 2.4, S.lat - S.lato * 1.2]]; for (const [i, n] of L.entries()) {
      const [s, lat] = posti[i]; if (!G.semina(n, G.d, G.d.rotta, false, { q: S.q, s, lat, vc: 0, stretto: true })) { for (const m of L) if (m.vivo) G.spegni(m); return }
      G.fermati(n, n.x, n.z, Math.atan2(-S.tz * S.lato, S.tx * S.lato), 'guarda'); Object.assign(n, { serve: 'soccorso', v: 6.6, di: 6.6, amp: 2.2, onda: 30, quanto: 1e9, lato: S.lato, posto: { q: S.q, s, lat, lato: S.lato, tx: S.tx, tz: S.tz, preso: n } })
    }
    this.S = S; S.squadra = this; S.male = S.chiamato = true; this.psi = Math.atan2(S.tx, S.tz); this.stato = 'scende'; this.t = 0; this.aspetta = true
  }
  /** Il toboga si cuce un pezzo per volta. */
  async costruisce() { if (this.o || this.cuce) return; this.cuce = true; const B = new Banco(1); for (const _ of akja(B)) await new Promise((r) => setTimeout(r, 0)); const m = B.maglia(true); m.name = 'toboga'; m.visible = false; this.T.G.scena.add(m); this.o = m }
  libera() { for (const n of this.due) if (n.vivo && !this.T.G.quanta.vede(this.T.d, n.x, n.z)) this.T.G.spegni(n); if (this.S) this.S.squadra = null; this.S = null; this.stato = this.due.some((n) => n.vivo) ? 'vuota' : 'libera'; if (this.o) this.o.visible = false }
  passo(dt, d) {
    const { S, T } = this, G = T.G, [A, B] = this.due; if (this.aspetta && this.stato === 'qui' && (S?.vede || !S)) this.aspetta = false; if (!(this.aspetta && this.stato === 'qui' && this.t > 3)) this.t += dt; if (this.stato === 'libera') return
    if (this.stato === 'vuota') { if (this.due.every((n) => !n.vivo || (Math.hypot(n.x - d.x, n.z - d.z) > 60 && !G.quanta.vede(d, n.x, n.z)))) { for (const n of this.due) if (n.vivo) G.spegni(n); this.stato = 'libera' } return }
    if (this.stato === 'parte') { // da un punto a monte che non si vede
      if (this.t < 6 || this.t % 1 > dt) return; for (const su of [70, 95, 120, 150, 190]) { const s = S.s - su; if (s < 8) break; const [x, z] = S.V.p(s), [x2, z2] = S.V.p(s - 12); if (G.quanta.vede(d, x, z) || G.quanta.vede(d, x2, z2) || Math.hypot(x - d.x, z - d.z) < 24) continue
        if (!G.semina(A, d, d.rotta, false, { q: S.q, s, vc: 6, stretto: true })) return; if (s < 14 || !G.semina(B, d, d.rotta, false, { q: S.q, s: s - 9, vc: 6, stretto: true })) { G.spegni(A); return }
        for (const n of [A, B]) Object.assign(n, { v: 6.6, di: 6.6, serve: 'soccorso', scopo: 'pista', amp: 2.2, onda: 30 }); this.psi = Math.atan2(S.tx, S.tz); this.stato = 'scende'; return } return
    }
    if (![A, B].every((n) => n.vivo && !n.azione && !n.giu)) { const F = S?.attore(S.ferito); if (F) { S.stato = 'attesa'; S.male = false; if (F.vaA) { F.vaA = null; F.sopra = 0; S.fai(F, ['aspetta', 1e9]) } } return this.libera() } // qualcuno li ha travolti: chi era a terra resta lì, e ci pensa il prossimo che passa
    if (this.stato === 'scende') { // ognuno al suo posto: chi tira si ferma sotto, il toboga resta accanto a chi è a terra
      for (const [n, s, lat] of [[A, S.s + 2.5, S.lat - S.lato * 1.8], [B, S.s - 2.4, S.lat - S.lato * 1.2]]) if (n.stato === 'scia' && !n.posto && s - n.s < 36) G.arrivaA(n, { q: S.q, s, lat, lato: S.lato, tx: S.tx, tz: S.tz, preso: n })
      if (A.stato === 'fermo') A.quanto = 1e9; if (B.stato === 'fermo') B.quanto = 1e9
      if (A.stato === 'fermo' && B.stato === 'fermo') { this.stato = 'qui'; this.t = 0; const x = S.aiuto; G.mente.dice(B, 'soccorsoArriva', 2, 2.4); if (x) { S.dica = 2.6 } if (!S.altro) S.arriva(B, true) } else if (this.t > 90) return this.libera()
    }
    if (S && !S.attore(S.ferito) && this.stato !== 'giu') return this.libera() // non c'è più nessuno da portare giù
    if (this.stato === 'qui') {
      if (S.dica && (S.dica -= dt) <= 0) { S.dica = 0; if (S.aiuto) G.mente.dice(S.aiuto, 'soccorsoSpiega', 2, 2.6) }
      if (this.t > 7.5 && S.attore(S.altro)?.fa === 'ginocchio' || this.t > 14) { this.stato = 'carica'; this.t = 0; S.stato = 'toboga'; const F = S.attore(S.ferito), n = S.ferito; F.vaA = { da: [n.x, n.z], a: () => this.su ?? [n.x, n.z], yaw: () => this.psi + Math.PI }; S.fai(F, ['steso', 1e9]); if (S.aiuto) S.torna(S.attore(S.aiuto)) }
    }
    if (this.stato === 'carica' && this.t > 3.4) { if (!this.detto) { this.detto = true; G.mente.dice(A, 'soccorsoVia', 2, 2.4); S.miei.via = true; if (S.altro) S.torna(S.attore(S.altro)) } if (this.t > 5.5) { this.stato = 'giu'; this.t = 0; this.detto = false; A.quanto = 0; Object.assign(A, { v: 5, di: 5 }) } }
    if (this.stato === 'giu') { if (A.stato === 'scia') { A.v = A.di = 5; A.serve = 'soccorso' } const via = (n) => !n.vivo || (Math.hypot(n.x - d.x, n.z - d.z) > 45 && !G.quanta.vede(d, n.x, n.z)); if (this.t > 8 && via(A) && via(S.ferito)) { S.chiude(); this.stato = 'vuota'; return } }
    // il toboga segue chi lo tira, a due metri e mezzo
    const o = this.o; if (A.vivo) { if (A.stato === 'scia' || A.stato === 'arriva' || A.stato === 'frena') { const g = giro(this.psi, Math.atan2(Math.sin(A.yaw), Math.cos(A.yaw))); if (A.stato !== 'frena') this.psi += Math.sin(g) * Math.max(A.vc, 0.6) / 2.5 * dt } const x = A.x - Math.sin(this.psi) * 2.45, z = A.z - Math.cos(this.psi) * 2.45; this.su = [x - Math.sin(this.psi) * 0.02, z - Math.cos(this.psi) * 0.02]
      if (o) { const N = S.miei.normale(x, z); o.position.set(x, G.altezza(x, z) + 0.01, z); o.quaternion.setFromUnitVectors(SU, N).multiply(Q.setFromAxisAngle(SU, this.psi)); o.visible = Math.hypot(x - d.x, z - d.z) < 200 } if (this.stato === 'giu') { S.x = x; S.z = z } }
  }
}

export class Soccorsi {
  constructor(G) { this.G = G; this.lista = []; this.sci = []; this.conto = 0; this.attesa = fra(12, 30); this.forme = { soccorso: { get: (k) => this.mappa.get(k) } }; this.mappa = new Map(); this.squadra = new Squadra(this); this.t = 0; this.caduta = -99 }
  /** Le figure senza sci si cuciono a poco a poco, quando il resto è pronto. */
  prepara() { if (this.preparo) return; this.preparo = true; const C = CORPI_SOCCORSO.map((c) => [c, corpoDi(c)]); preparaFigure(C, 'soccorso', this.mappa, () => this.G.chiusa === true).then(() => this.cuce()).then(() => (this.pronti = true)).catch((e) => console.warn('[soccorsi]', e)) }
  /** Gli sci di chi può fermarsi, uno per volta: cucirli quando servono faceva perdere tre quadri. */
  async cuce() { materiaGente(); for (const id of new Set(this.G.lista.filter((n) => !n.bimbo).flatMap((n) => { const A = sceltaGente(n.i * 5 + 2, false); return n.tavola ? [A.sci, A.tavola] : [A.sci] }))) { await new Promise((r) => setTimeout(r, 30)); if (this.G.chiusa === true) return; geometriaGente(id, 'medio'); if (!id.startsWith('t-')) asta(id) } this.squadra.costruisce() }
  ha(n) { return !!this.pronti && !n.bimbo && this.mappa.has(`${n.taglia ?? this.G.F.corpoPista(n.i)}:2`) }
  attrezzi() { let q = this.sci.find((s) => s.via && !s.preso); if (!q) this.sci.push((q = new Attrezzi(this.G))); q.preso = true; return q }
  // ───── Le cadute di chi scia: poche, mai due di fila, e sempre perché qualcosa si è visto andare storto (gli sbagli di tecnica.js)
  get calmo() { return this.t - this.caduta > TERRA.fraCadute }
  /** Questo sbaglio finisce a terra? Più facile per chi impara, per chi è stanco, sul ripido. */
  grave(n, dist, discesa) { return dist < 80 && this.calmo && !this.G.classi?.some?.((K) => K.maestro.vivo && Math.hypot(K.maestro.x - n.x, K.maestro.z - n.z) < 32) && !n.classe && !n.serve && n.stato === 'scia' && !(n.fuga > 0) && Math.random() < TERRA.cade[n.liv] * (1 + 1.6 * (n.stanco ?? 0)) * (discesa > 0.28 ? 1.5 : 1) * (1 + 1.3 * (n.gelo ?? 0)) }
  eCaduto(n) { this.caduta = this.t; n.resta = !n.classe && !n.gruppo && !n.serve && !n.bimbo && Math.random() < TERRA.resta }
  /** Uno che è appena caduto resta giù? Lo chiede gente-pista.js a metà della caduta. */
  prende(n) {
    if (!n.resta || n.tavola || !this.ha(n) || this.lista.length >= TERRA.scene) { n.resta = false; return false } n.resta = false; const t = n.q.trova(n.x, n.z, n.s - 30, n.s + 50); if (Math.abs(t.lat) > n.q.w / 2 + 3) return false
    const S = new Scena(this, n, { q: n.qi, s: t.s, lat: t.lat, male: Math.random() < TERRA.male }); this.lista.push(S); this.attesa = Math.max(this.attesa, fra(...TERRA.pausa)); return true
  }
  /** Uno che è già a terra quando arrivi, con o senza qualcuno accanto. */
  nasce(d) {
    const G = this.G, due = G.lista.filter((n) => n.ruolo === 'soccorsi' && !n.vivo && !n.recita && this.ha(n)); if (!due.length || !G.quanta.qui) return false; const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta)
    const L = G.quanta.qui.map((p) => { const V = G.percorsi[p.q], dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz), giu = V.pend(p.s); return { p, V, l, voto: l < 85 || l > G.quanta.raggio || dx * fx + dz * fz < l * 0.5 || p.s < 60 || p.s > V.lunga - 90 || giu < 0.13 ? -1 : Math.min(giu, 0.45) + (p.q === G.quanta.mia ? 0.35 : 0) + 0.25 * Math.random() + 0.35 * G.gelo(p.x, p.z) } }).filter((q) => q.voto > 0).sort((a, b) => b.voto - a.voto).slice(0, 6)
    for (const { p, V } of L) {
      const lato = Math.random() < 0.5 ? -1 : 1, lat = lato * (V.mezza(p.s) - fra(2.2, 3.6)), qui = (s, l) => { const o = V.qui(s, []); return [o[0] + o[3] * l, o[1] - o[2] * l] }, [x, z] = qui(p.s, lat), [x2, z2] = qui(p.s - 6, lat); if (G.quanta.vede(d, x, z) || G.quanta.vede(d, x2, z2) || G.soste?.libero?.(x, z) === false || G.chiusa?.(x, z)) continue
      if (G.classi.some((K) => K.maestro.qi === p.q && p.s - K.maestro.s > -30 && p.s - K.maestro.s < 60)) continue // sta arrivando una classe
      if (G.lista.some((o) => o.vivo && o.stato === 'fermo' && Math.hypot(o.x - x, o.z - z) < 12)) continue
      const n = due[Math.random() * due.length | 0]; if (!G.semina(n, d, d.rotta, false, { q: p.q, s: p.s, lat, stretto: true })) continue
      G.posa(n, x, z, Math.atan2(V.qui(p.s, [])[2], V.qui(p.s, [])[3])); const S = new Scena(this, n, { q: p.q, s: p.s, lat, male: Math.random() < TERRA.male * 1.3 }); S.t = 9; this.lista.push(S)
      const h = due.find((o) => o !== n && !o.vivo); if (h && Math.random() < 0.65) { const s = p.s - fra(4.2, 5.6), l = lat - lato * fra(0, 0.8), [hx, hz] = qui(s, l); if (G.semina(h, d, d.rotta, false, { q: p.q, s, lat: l, stretto: true })) { G.posa(h, hx, hz, h.yaw); S.aiuto = h; const A = S.entra(h, 'ginocchio'), a_ = S.accanto('aiuto'); S.croce.croce(h, hx - S.tx * 0.6, hz - S.tz * 0.6, S.tx, S.tz); G.posa(h, a_[0], a_[1], S.verso('aiuto')); A.yaw = h.yaw; A.dura = 1e9; S.dura = fra(8, 13); S.ripete = fra(2, 5) } }
      if (S.aiuto && Math.random() < TERRA.slitta) this.squadra.giaQui(S)
      return true
    }
    return false
  }
  passo(dt, d) {
    const G = this.G; if (!G.fermiPronti || !G.soste) return; this.t += dt; this.d = d; if (this.t > 4) this.prepara(); if (!this.pronti) return
    for (const S of [...this.lista]) {
      S.occhio = (S.occhio ?? 0) - dt; if (S.occhio <= 0) { S.occhio = 0.3; S.vede = G.quanta.vede(d, S.x, S.z) } const l = Math.hypot(S.x - d.x, S.z - d.z)
      if (this.squadra.S !== S && ((l > G.quanta.raggio + 30) || (l > 70 && !S.vede && S.visto > 1 && (S.x - d.x) * Math.sin(d.rotta) - (S.z - d.z) * Math.cos(d.rotta) < 0))) S.chiude(); else if (l > G.quanta.raggio + 60) S.chiude()
      else if (S.passo(dt, d, S.vede)) continue
      this.lista.splice(this.lista.indexOf(S), 1); S.miei.preso = S.croce.preso = false; this.attesa = Math.max(this.attesa, fra(...TERRA.pausa))
    }
    this.squadra.passo(dt, d)
    if ((this.attesa -= dt) < 0 && this.lista.length < TERRA.scene) this.attesa = (d.v ?? 0) > 2 && !d.a && this.nasce(d) ? fra(...TERRA.pausa) : 2.5
    if ((this.giro_ = (this.giro_ ?? 0) - dt) < 0) { this.giro_ = 1; for (const n of G.lista) if (n.ruolo === 'soccorsi' && n.vivo && !n.recita && !n.azione) { const l = Math.hypot(n.x - d.x, n.z - d.z); if (l > G.quanta.raggio + 45 || (l > 30 && !G.quanta.vede(d, n.x, n.z))) G.spegni(n) } } // finita la scena, chi aiutava scende e sparisce dove non si guarda
  }
}
