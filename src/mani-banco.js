// Le mani di chi gioca al banco del rifugio: senza guanti, guidate dalle cose. Si dice dove deve stare il bicchiere e la mano ci va da sé, con la sua presa
// (src/prese.js); appena lo stringe è il bicchiere che segue la mano. Tutto nello spazio dello sciatore; il banco ha lo stesso orientamento, cambia solo l'origine.
//   m.prende(1, cosa, 'bombardino')  → la mano destra va dove sta la cosa; m.stringe(1) da lì in poi la tiene
//   m.porta(1, M) · m.appoggia(0, x, z) · m.alla(1, p, q, presa) → dove deve andare adesso
import * as THREE from 'three'
import { materia, tornio, fondiMaterie, ricco } from './scultura.js'
import { versaDi } from './cibi.js'
import { PIANO } from './oste.js'
import { Mano } from './mani.js'
import { VisoMio } from './viso-mio.js'

const LIBERA = () => {}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UNO = V(1, 1, 1), A = V(), B = V(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), N = new THREE.Matrix4()
/** L'orientamento con l'asse z verso `z` e la y più vicina possibile a `su`. */
export const verso = (z, su = [0, 1, 0], q = new THREE.Quaternion()) => { const c = A.set(...z).normalize().clone(), y = B.set(...su).addScaledVector(c, -c.dot(B)).normalize().clone(); return q.setFromRotationMatrix(M.makeBasis(V().crossVectors(y, c), y, c)) }
const giro = (x, y, z = 0, o = 'YXZ') => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, o))
/** Dove cade l'orlo: [altezza, raggio] di quello che si beve. */
const ORLO = { bombardino: [0.1235, 0.0345], grappa: [0.1165, 0.0193], brule: [0.0915, 0.0375], cioccolata: [0.0712, 0.0455], te: [0.102, 0.0335] }

export class ManiBanco {
  constructor(L) { this.L = L; this.tiene = this.tiene.bind(this); this.mani = [0, 1].map(() => ({ p: V(), q: new THREE.Quaternion(), p1: V(), q1: new THREE.Quaternion(), vP: V(), vQ: new THREE.Quaternion(), presa: 'piano', polo: V(), w: 9, cosa: null, nome: null, da: new THREE.Matrix4(), k: 1 })); this.banco = new THREE.Matrix4(); this.labbra = V(); this.vivo = false; this.t = 0 }
  get tu() { return this.L.scena?.tu }
  /** Si comincia: mani sul legno, guanti lì accanto. */
  inizia() { this.vivo = true; this.nuovo = true; this.t = 0; for (const m of this.mani) { m.cosa = null; m.vai = null; m.peso = 1 }; this.riposo(0); this.riposo(1); this.tu.dita.nude(true); this.viso = this.tu.viso ??= new VisoMio(this.tu); this.viso.altrove = true; this.viso.comincia() }
  finisce() { if (!this.vivo) return; this.vivo = false; for (const m of this.mani) m.cosa = null; this.tu?.dita.nude(false); if (this.viso) { this.viso.altrove = false; this.viso.finisce() }  this.guanti?.removeFromParent(); for (const g of this.soldi ?? []) g.removeFromParent() }
  passo(dt) { this.t += dt; if (this.vivo) this.viso.passo(dt); this.dt = (this.dt ?? 0) + dt }

  // ───────── dove vanno: ogni ordine è una funzione che scrive p e q della mano, così segue anche le cose che si muovono
  /** La mano poggiata sul banco, palmo in giù. x, z del banco. */
  appoggia(i, x, z, yaw = 0, w = 9) { const m = this.mani[i]; m.presa = 'piano'; m.w = w; m.nuova = true; m.vai = () => { N.compose(A.set(x, PIANO, z), giro(0, yaw), UNO).premultiply(this.banco); this.tu.dita.per(i, 'piano', N, OUT); m.vP.copy(OUT.p); m.vQ.copy(OUT.q) } }
  /** La mano lasciata andare: la porta il corpo (lungo il fianco, sulla coscia). */
  libera(i) { const m = this.mani[i]; if (m.vai === LIBERA) return; m.vai = LIBERA; m.presa = 'sciolta' }
  /** La mano è dove doveva andare (in metri di scarto). Se nessuno disegna (i conti a passo svelto) non c'è mano da aspettare. */
  arrivata(i, r = 0.015) { const m = this.mani[i]; return this.dt > 0.2 || !this.tu.dita.pronte || (!m.nuova && m.p.distanceTo(m.vP) < r) }
  riposo(i, w = 8) { this.appoggia(i, i ? 0.27 : -0.2, i ? 0.235 : 0.215, i ? 0.42 : -0.5, w) }
  /** Verso una cosa ferma (figlia del banco, o di chi vuole): ci arriva aperta e ci si chiude sopra. scosta: da che parte arriva. */
  prende(i, cosa, nome, { w = 11, scosta = null, dura = 0.4 } = {}) {
    const m = this.mani[i], da = this.t; m.nome = nome; m.presa = 'sciolta'; m.w = w
    m.nuova = true; m.vai = () => { this.quadro(cosa, N); this.tu.dita.per(i, nome, N, OUT); m.vP.copy(OUT.p); m.vQ.copy(OUT.q); const u = Math.min(1, (this.t - da) / dura); if (scosta) m.vP.addScaledVector(A.set(...scosta), (1 - u) ** 2); m.presa = u > 0.72 ? nome : 'brinda' }
  }
  /** Da adesso la cosa è in mano. */
  stringe(i, cosa, nome = this.mani[i].nome) { const m = this.mani[i]; this.quadro(cosa, m.da); m.cosa = cosa; m.nome = m.presa = nome; m.k = 0; m.presaT = this.t; this.tu.gruppo.add(cosa); return m }
  /** La cosa torna sul banco dov'è: la mano la lascia. */
  lascia(i) { const m = this.mani[i], c = m.cosa; m.cosa = null; if (c) { this.quadro(c, N); this.L.banco.G.add(c); N.premultiply(M.copy(this.banco).invert()); N.decompose(c.position, c.quaternion, c.scale) } return c }
  /** La cosa stretta deve arrivare in quel posto: f(M) scrive la matrice, nel sistema del banco (qui) o dello sciatore. */
  posa(i, f, w) { this.porta(i, (O) => { f(O); O.premultiply(this.banco) }, w) }
  porta(i, f, w = 9) { const m = this.mani[i]; m.w = w; m.presa = m.nome; m.nuova = true; m.vai = () => { f(N); this.tu.dita.per(i, m.nome, N, OUT); m.vP.copy(OUT.p); m.vQ.copy(OUT.q) } }
  /** La mano da sola, con quella forma delle dita. */
  alla(i, f, forma, w = 9) { const m = this.mani[i]; m.presa = forma; m.w = w; m.nuova = true; m.vai = () => f(m.vP, m.vQ) }

  /** La matrice di una cosa, nello spazio dello sciatore. */
  quadro(cosa, out) { cosa.updateWorldMatrix(true, false); return out.copy(cosa.matrixWorld).premultiply(N2.copy(this.tu.gruppo.matrixWorld).invert()) }

  // ───────── bere
  /** Il bicchiere alle labbra: l'orlo tocca lì e si piega di quanto serve perché arrivi da bere. su: 0 davanti al petto, 1 in bocca. */
  allaBocca(i, G, id, piega = 1, w = 9) {
    const [h, r] = ORLO[id], l = i ? 1 : -1; this.porta(i, (O) => {
      const versa = Math.max(0.16, Math.min(1.3, versaDi(G, [h, r]) + 0.06)) * piega, q = giro(versa, 0.62 * l, 0, 'XYZ'), orlo = A.set(0, h - 0.004, r).applyAxisAngle(ASSE_X, versa); O.compose(B.copy(this.labbra).sub(orlo), q, UNO)
    }, w)
  }
  /** L'altra mano abbraccia la tazza tenuta per il manico: chi beve caldo la tiene con due mani. */
  abbraccia(i, altra, w = 14) { const m = this.mani[i], o = this.mani[altra]; m.presa = 'corpoTazza'; m.w = w; m.nuova = true; m.vai = () => { if (!o.cosa) return; o.cosa.updateMatrix(); N.copy(o.cosa.matrix); this.tu.dita.per(i, 'corpoTazza', N, OUT); m.vP.copy(OUT.p); m.vQ.copy(OUT.q) } }

  // ───────── il quadro
  /** Le due mani per lo sciatore: src/sciatore.js la chiama mentre si mette in posa. */
  tiene(tu) {
    const dt = Math.min(0.5, this.dt ?? 0.016), G = this.L.banco.G; this.dt = 0; tu.gruppo.updateWorldMatrix(true, false); G.updateWorldMatrix(true, false); this.banco.copy(tu.gruppo.matrixWorld).invert().multiply(G.matrixWorld)
    if (!this.viso.labbra(this.labbra)) { this.viso.monta(); this.labbra.set(0, -0.12, -0.12).applyEuler(tu.testa.rotation).add(tu.testa.position) }
    return this.mani.map((m, i) => {
      if (tu.dita.pronte) { m.vai?.(); m.nuova = false } m.sciolta = m.vai === LIBERA; m.peso += ((m.sciolta ? 0 : 1) - m.peso) * (1 - Math.exp(-dt * 7)); if (m.sciolta && m.peso < 0.02) m.peso = 0; if (this.nuovo || m.p.distanceToSquared(m.vP) > 2) { m.p.copy(m.vP); m.p1.copy(m.vP); m.q.copy(m.vQ); m.q1.copy(m.vQ) }
      const k = 1 - Math.exp(-dt * m.w * 1.6); m.p1.lerp(m.vP, k); m.p.lerp(m.p1, k); m.q1.slerp(m.vQ, k); m.q.slerp(m.q1, k); if (i) this.nuovo = !tu.dita.pronte
      const g = this.L.corpo.ora.g[i]; return { k: m.peso, p: m.p, q: m.q, polo: m.polo.set(...g), presa: m.presa }
    })
  }
  /** Dopo la posa: quello che è stretto segue la mano vera. */
  segui() {
    const d = this.tu.dita; if (!d.pronte) return
    for (const [i, m] of this.mani.entries()) if (m.cosa) { d.dove(i, m.nome, N); const k = Math.min(1, (this.t - m.presaT) / 0.14); if (k < 1) { N.decompose(A, Q, B); m.da.decompose(P2, Q2, B); A.lerp(P2, 1 - k); Q.slerp(Q2, 1 - k); N.compose(A, Q, UNO) } N.decompose(m.cosa.position, m.cosa.quaternion, m.cosa.scale) }
    this.posaGuanti()
  }
  /** I guanti tolti, uno sull'altro sul legno. */
  posaGuanti() {
    const tu = this.tu, G = this.L.banco.G; if (!this.guanti) {
      const g = (this.guanti = new THREE.Group()); g.name = 'guanti'
      for (const [i, lato] of [-1, 1].entries()) {
        const m = new Mano(lato, 'guanto', tu.mat.mani, 1), P = Float32Array.from(VUOTI); m.metti(P); for (const q of [m.maglia, m.manica]) if (q) q.userData.fatto = true; const o = new THREE.Group(), s = i ? 1 : -1
        m.polso.position.set(0.026 * lato, 0, 0.095); o.add(m.gruppo, m.polso); o.quaternion.setFromRotationMatrix(M.makeBasis(V(0, s, 0), V(-s, 0, 0), V(0, 0, 1))); const p = new THREE.Group(); p.add(o); p.position.set(i ? 0.035 : -0.03, i ? 0.047 : 0.0235, i ? 0.02 : 0); p.rotation.set(i ? 0.1 : 0, i ? 0.75 : 0.3, i ? -0.06 : 0); g.add(p)
      }
      g.position.set(-0.5, PIANO, 0.17)
    }
    if (this.guanti.parent !== G) G.add(this.guanti)
  }
  /** Quanti gettoni ci vogliono, da posare sul legno. */
  gettoni(n) { this.soldi ??= Array.from({ length: 4 }, () => new THREE.Mesh(GETTONE(), (METALLO ??= ricco()))); this.soldi.forEach((g, i) => { g.castShadow = true; g.visible = i < n }); return this.soldi }
}
const OUT = { p: V(), q: new THREE.Quaternion() }, N2 = new THREE.Matrix4(), P2 = V(), Q2 = new THREE.Quaternion(), ASSE_X = V(1, 0, 0), VUOTI = [14, 20, 12, 18, 24, 14, 22, 26, 15, 20, 24, 14, 3, 0, -1, -4, 10, 4, 4, 10, 8]
let METALLO = null, FORMA = null
const GETTONE = () => (FORMA ??= materia(tornio([[0.0004, 0], [0.0122, 0], [0.0131, 0.0005], [0.0131, 0.0021], [0.0122, 0.0026], [0.0108, 0.0024], [0.0102, 0.0018], [0.0058, 0.0018], [0.005, 0.0023], [0.0004, 0.0023]], { lati: 48, giri: 26, storto: (a, v, r) => r * (r > 0.012 ? 1 + 0.012 * Math.sin(a * 48) : 1) }), '#e2a93a', { ruvido: 0.28, metallo: 1 }))
