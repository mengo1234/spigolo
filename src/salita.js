// La risalita come in un film: una decina di secondi in tutto. Ci si siede e si parte, due o tre inquadrature lungo la linea (ogni volta
// diverse), poi la cima: ci si alza e si scivola via senza stacchi, fino a quando comandi tu. Dentro ogni inquadratura la fune va alla sua
// velocità vera: fra una e l'altra si salta avanti, con una dissolvenza. Intanto si prepara il terreno della cima (Aperto.fuochi).
// `S` è giro.salita: { imp, s, velocita }. Con `intera: true` si fa tutta la linea (serve alle prove, che passano su ogni pilone).
import { reggiSci } from './presa-sci.js'
import { antaAperta, barraMossa } from './veicoli.js'
import { METTI, inStacco } from './stacco.js'
import * as THREE from 'three'
import { inTavolaAPiedi, siedi } from './tavola-scena.js'
import { limita } from './corpo.js'
import { BRACCIA } from './sciatore.js'
import { soletta, VersoImpianto } from './verso-impianto.js'

const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const V = (x, y, z) => new THREE.Vector3(x, y, z)
const DIST = 2.5
export const POSTO = 0.27, INDIETRO_CABINA = -0.352, PIANO_CABINA = -3.55, PORTASCI = [1.37, 0.13, -0.12] // il tuo sedile, a sinistra del braccio; in cabina la panca è dietro

// ───────── La via d'uscita in cima, in metri dal capolinea: [di lato (+ dalla parte di chi sale), avanti lungo la linea]
const USCITE = {
  'Racines-Giovo': [[3.3, -0.5], [4.6, 0.9], [6.6, 2.6], [7.9, 5.5], [8.2, 10], [8.6, 16], [8.4, 20], [5, 25.6], [-1, 28.2], [-9, 28.3]],
  Wasserfalleralm: [[2.77, -0.5], [2.8, 4], [2.2, 9], [-2, 13.4], [-9, 14.8], [-16, 12.8], [-24, 7]],
  Saxner: [[2.77, -0.5], [2.8, 5], [2.7, 13], [1, 20.5], [-3.6, 26], [-10, 28]],
  'Malga Calice': [[2.77, -0.5], [2.8, 4.5], [2, 10], [-2, 14.4], [-9, 15.4], [-18, 15.2], [-25, 14.4]],
  Rinneralm: [[2.77, -0.5], [2.8, 4.5], [1.8, 9.6], [-3, 13.2], [-10, 12.4], [-15.6, 7.6], [-18.6, 0], [-19.6, -7]],
  Enzian: [[2.77, -0.5], [2.8, 4.5], [4, 9.2], [8.6, 14], [15.4, 19.4], [22.7, 27.1]],
  Blosegg: [[2.77, -0.5], [2.8, 4.5], [1.6, 9.4], [-4, 13], [-12, 11.6], [-19.6, 5], [-24.6, -2.4]],
}
/** Una spezzata resa curva e misurata: un punto ogni 25 cm, con la bussola di chi la percorre. */
class Via {
  constructor(punti) {
    const c = new THREE.CatmullRomCurve3(punti.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), n = Math.ceil(c.getLength() / 0.25); this.L = n * 0.25
    this.p = c.getSpacedPoints(n).map((q) => [q.x, q.z]); this.rot = this.p.map((_, i) => { const a = this.p[Math.max(0, i - 2)], b = this.p[Math.min(n, i + 2)]; return Math.atan2(b[0] - a[0], a[1] - b[1]) })
  }
  a(q) { const u = limita(q / 0.25, 0, this.p.length - 1.001), i = Math.floor(u), f = u - i, A = this.p[i], B = this.p[i + 1], g = this.rot[i + 1] - this.rot[i]; return { x: A[0] + (B[0] - A[0]) * f, z: A[1] + (B[1] - A[1]) * f, rot: this.rot[i] + Math.atan2(Math.sin(g), Math.cos(g)) * f, curva: Math.atan2(Math.sin(g), Math.cos(g)) / 0.25 } }
  /** Verso dove puntare gli sci per restarci sopra; null quando è finita o l'hai lasciata. */
  mira(x, z) {
    let m = 25, k = -1; for (let i = this.qui ?? 0, f = Math.min(this.p.length, i + 60); i < f; i++) { const d = (this.p[i][0] - x) ** 2 + (this.p[i][1] - z) ** 2; if (d < m) { m = d; k = i } }
    if (k < 0 || k + 8 >= this.p.length) return null
    this.qui = k; const [a, b] = this.p[Math.min(this.p.length - 1, k + 18)]; return Math.atan2(a - x, z - b)
  }
}
/** Dalla seggiola alla pista: la curva che si percorre appena scesi. */
export function uscita(imp) {
  return (imp.uscita ??= new Via((USCITE[imp.nome] ?? [[2.77, -0.5], [2.8, 6], [2.8, 16]]).map(([l, s]) => [imp.monte[0] + imp.ux * s + imp.uz * l, imp.monte[1] + imp.uz * s - imp.ux * l])))
}

// ───────── La scaletta delle inquadrature
const SERIE = [['faccia', 'pilone', 'sedile'], ['fianco', 'sedile', 'alto'], ['sotto', 'faccia', 'valle'], ['pilone', 'sedile', 'faccia'], ['valle', 'faccia', 'sotto'], ['alto', 'faccia', 'sedile']], DURA = { faccia: 2.7, sedile: 2.7, pilone: 2.3, valle: 2.3, fianco: 2.2, alto: 2.4, sotto: 2.3 }
let turno = Math.floor(Math.random() * SERIE.length)
function scaletta(imp, vera = false) {
  const v = imp.corsa.v, L = imp.L, quali = SERIE[turno++ % SERIE.length].slice(0, vera ? 1 + Math.floor(Math.random() * 1.99) : L < 1000 || imp.tipo === 'cabinovia' ? 2 : 3), out = [{ tipo: 'partenza', da: 1.5, dura: vera ? 3.4 + Math.random() : 2.5 }]
  quali.forEach((tipo, k) => {
    let da = L * (quali.length === 1 ? 0.5 : quali.length === 2 ? [0.34, 0.7][k] : [0.24, 0.5, 0.76][k])
    if (tipo === 'pilone') { const p = imp.piloni.reduce((a, b) => (Math.abs(b.s - da) < Math.abs(a.s - da) ? b : a)); da = p.s - v * 1.25 }
    out.push({ tipo, da: limita(da, 30, L - 60), dura: DURA[tipo] * (imp.tipo === 'cabinovia' ? 0.92 : 0.95) })
  })
  out.push({ tipo: 'arrivo', da: L - 0.5 - (imp.tipo === 'cabinovia' ? 2.6 : 1.1) }); return out
}
/** Si sale: comincia la risalita breve. */
export function imbarca(imp, M, d) {
  const A = d && new VersoImpianto(imp, M, d, Via), S = { imp, s: 1.5, velocita: imp.corsa.v, scene: scaletta(imp), k: 0, tk: 0, attesa: 0.15, sciando: true } // «attesa»: un ultimo fotogramma da sciatore, da cui parte la dissolvenza
  if (A?.ok) { S.verso = A; S.attesa = 0; if (imp.tipo === 'cabinovia') S.sciando = false; /* si va a piedi, sci in spalla */ S.scene = scaletta(imp, true) } return S // dalla pista al sedile si va davvero: verso-impianto.js
}
/** Il sedile ti ha toccato le gambe: da qui sei sulla tua seggiola, una di quelle che giravano già. */
function siediti(S, d) {
  const i = S.imp; S.vera = S.verso; S.verso = null; S.sciando = false; S.t = 0; S.tk = 0; S.s = S.vera.sedile; S.va = i.va ?? 1; S.v = S.vp = i.corsa.passo(S.s) * S.va; S.barra = Math.random() * 3 - 1; d.v = S.v; S.raggiunge = true
  i.mia = { aggancia: false, s: S.s, dondola: 0, rolla: 0, su: 0, cupola: 1, barra: 1 }
}
/** Il bottone «salta»: subito l'arrivo. */
export function saltaSalita(S) { if (S.scene && S.k < S.scene.length - 1) { S.vai = S.scene.length - 1 } else if (!S.scene) S.s = Math.max(S.s, S.imp.L - 1) }

/** Fa avanzare la salita. `d` è la discesa di chi scia. Restituisce 'cima' quando si riparte con gli sci. */
export function avanza(S, dt, d, M, m) {
  if (S.verso) {
    if (S.vai) { S.verso = null; S.sciando = true; S.imp.tuoZ = undefined; S.attesa = 0.15; return null } // «salta»: la dissolvenza, e sei su
    const e = S.verso.passo(dt, d, m); if (e) S.imp.tuoZ = undefined; if (e === 'via') return 'lascia'; if (e === 'sali') siediti(S, d); return null
  }
  const L = S.imp.L, K = S.imp.tipo === 'cabinovia', fine = L - (K ? 2.4 : 0.5)
  if (S.attesa) { S.attesa -= dt; if (S.copiata || S.attesa <= 0) { S.attesa = 0; S.sciando = S.copiata = false; S.nuova = true; M?.scalda(tappe(S)) } return null }
  S.t = (S.t ?? 0) + dt; if (S.via) return scivola(S, dt, d)
  if (S.scene) {
    const Q = S.scene, q = Q[S.k]; S.tk += dt
    if (S.vai === undefined && S.k < Q.length - 1) {
      // La camminata e il riaggancio all'uscita dall'ovovia richiedono
      // fino a 5,05 s, la seggiovia 3,2. Conserviamo anche il tempo della
      // dissolvenza finale e 1,9 s per ciascuna vista ancora da mostrare.
      const panorami = Q.length - S.k - 2
      const limite = (K ? 7.75 : 11.25) + (S.vera ? 2.4 : 0) - panorami * 2.2, parti = S.vera && !S.k && (K ? S.t < 3.7 + 0.5 * S.barra : S.s < 15 + S.barra) // si stacca quando la barra è giù, non a orologio
      if (!parti && (S.t >= limite || S.tk > q.dura && (panorami || !M || M.pronta(...uscita(S.imp).p[0])))) S.vai = S.k + 1
    }
    if (S.taglia && (S.copiata || S.tk > (S.tt ??= S.tk + 0.15))) { S.k = S.taglia; S.taglia = S.vai = undefined; S.tt = undefined; S.copiata = false; S.tk = 0; S.s = Q[S.k].da; S.v = Q[S.k].tipo === 'arrivo' ? 1.9 : S.velocita; S.nuova = true; M?.scalda(tappe(S)) } else if (S.vai) S.taglia = S.vai
  }
  if (S.s >= fine && K && (S.esce = (S.esce ?? 0) + dt) < ESCE) { S.v += (0.9 - S.v) * (1 - Math.exp(-dt * 4)); S.s += S.v * dt; dondola(S, dt); return null } // la porta è aperta e la cabina cammina piano: ci si alza e si esce
  if (S.s >= fine) { S.via = uscita(S.imp); S.q = 0; S.vs = K ? 1.6 : 1.7; S.scende = 0; S.v = 1.5; if (K) { S.q = 1.3; S.scende = 1 } return null }
  // parte piano dal nastro e prende la velocità della fune; in cima arriva a passo d'uomo
  const spinta = S.intera ? 9 : 2.6, voluta = S.velocita ? Math.min(S.velocita, Math.sqrt(1.4 + spinta * Math.max(0, S.s - 1.5)), Math.sqrt(2.4 + 8.4 * Math.max(0, fine - S.s) * (S.intera ? 1 : 0.12))) : 0
  const prima = S.s; if (S.vera) S.va += (1 - S.va) * (1 - Math.exp(-dt)); S.v = S.vera && !S.k ? S.imp.corsa.passo(S.s) * S.va : S.scene && S.scene[S.k].tipo !== 'partenza' && S.scene[S.k].tipo !== 'arrivo' ? S.velocita : voluta; S.s += S.v * dt
  // i piloni passati in questo passo: colpo in verticale e spinta al pendolo; `tocca` è il gancio per il suono delle rulliere
  for (const p of S.imp.piloni) {
    const l = Math.abs(S.s - p.s); if (prima < p.s - 2.2 && S.s >= p.s - 2.2) { S.tocca = Math.min(1, 0.45 + S.v / 16); S.wb = (S.wb ?? 0) + 0.07 + 0.14 * Math.min(0.5, Math.abs(S.imp.curve ? p.piega * 12 : 0.2)) }
    if (l < 2.6) S.rullo = Math.max(S.rullo ?? 0, 1 - l / 2.6)
  }
  dondola(S, dt); return null
}
const tappe = (S) => { const i = S.imp, p = [uscita(i).p[0]]; for (let k = S.k + 1; k < S.scene.length - 1; k++) p.unshift(i.punto(S.scene[k].da)); return p }

/** Scesi: la discesa segue la curva d'uscita da sola, poi il comando passa a te mentre gli sci puntano ancora di là. */
const A_PIEDI = 5.2 // metri che si fanno a piedi scendendo dalla cabina
function scivola(S, dt, d) {
  const K = S.imp.tipo === 'cabinovia', prima = S.scende - (K ? 1 : 0); S.scende += dt
  if (K && S.q < A_PIEDI) S.vs = 2.3; else if (K && S.calza === undefined) S.calza = 0
  if (S.calza < METTI) { S.calza += dt; S.vs = 0.01 } else S.vs = Math.min(5, S.vs + (K && S.q < A_PIEDI ? 0 : 2.4) * dt)
  S.q += S.vs * dt; const P = S.via.a(S.q), g = S.vs * P.curva
  if (!S.sciando && (K ? S.calza >= METTI : S.scende > 0.75)) S.sciando = true
  d.metti(P.x, P.z, P.rot); d.v = S.vs; d.giro = g; d.spigolo = d.piega = limita(Math.atan(S.vs * g / 9.81) * 57.3 * 1.5, -24, 24)
  if (S.imp.mia) S.s = Math.min(S.imp.L + 2.2, S.s + 1.3 * dt)
  return prima > 0 && (K ? S.calza >= METTI && S.q > 7 : S.scende > 2.5) ? 'cima' : null
}
/** Il pendolo: beccheggio b (avanti-indietro) e rollio r, spinti da accelerazione, piloni e refoli di vento. */
function dondola(S, dt) {
  const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, a = dt > 0 ? ((S.v - (S.vp ?? S.v)) / dt) : 0; S.vp = S.v
  S.b ??= 0; S.wb ??= 0; S.r ??= 0; S.wr ??= 0
  for (let i = 0; i < n; i++) {
    const vento = 0.011 * Math.sin(S.t * 0.7) + 0.008 * Math.sin(S.t * 1.9 + 1.3)
    S.wb += (-3.4 * (S.b - Math.max(-0.07, Math.min(0.07, a * 0.015))) - 0.55 * S.wb) * h; S.b += S.wb * h
    S.wr += (-3.9 * (S.r - vento * 1.6) - 0.5 * S.wr) * h; S.r += S.wr * h
  }
  S.b = Math.max(-0.16, Math.min(0.16, S.b)); S.rullo = Math.max(0, (S.rullo ?? 0) - dt * 3)
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), UNO = V(1, 1, 1)
/** Dove sta il bacino da seduti, nello spazio di chi sale; appesi: i bastoni pendono. */
const SEDE = { y: 0.625, z: 0.045, appesi: true }, SEDE_CABINA = { y: 0.61, z: 0.325, appesi: false }
/** Le braccia di chi è seduto: mani appena sopra le cosce, o sui bastoni puntati a terra. */
function sedute(B, w, K) { const m = (a, b, l) => a.map((q, j) => q + (b[j] * (j ? 1 : l) - q) * w), [so, sg] = K ? [[0.2, -0.88, 0.3], [-0.12, 0.3, 0.95]] : [[0.34, -0.9, -0.14], [0.04, 0.16, 0.95]]; return { ...B, sopraS: m(B.sopraS, so, -1), sottoS: m(B.sottoS, sg, -1), sopraD: m(B.sopraD, so, 1), sottoD: m(B.sottoD, sg, 1) } }
/** Come stai sul sedile (alzato 0) o in piedi sul nastro (1), con sci o tavola. Le prove (prove/sedile.mjs) misurano questa. */
export function sedutoSu(scena, p, alzato = 0, K = false, scende = 0, barra = 0, da = null, k = 1) {
  const w = 1 - alzato; if (barra > 0.01 && scena.tu.dita?.pronte) p = { ...p, tiene: (tu) => allaBarra(tu, barra), sparisce: [0, 0].map(() => smooth(0.3, 0.7, barra)) }
  const P = { ...p, piega: 98 - 74 * alzato, scalzo: K ? 1 : 0, bustoAvanti: 22 - (K ? 25 : 29) * w, rotta: 0, spigolo: 0, passi: [0, 1].map(() => (K ? 0.16 : 0.36) * w), sede: { w, ...(K ? SEDE_CABINA : SEDE) },
    braccia: sedute(p.braccia ?? BRACCIA, w, K) }
  siedi(scena, da ? mescola(da, P, k) : P, alzato, scende, K)
  if (K && scena.d?.attrezzo !== 'tavola') for (const i of [0, 1]) inRastrelliera(scena.tu, i)
}
/** Barra chiusa: le mani la stringono da sopra, larghe quanto le spalle (veicoli.js la mette a 76 cm da terra, 34 davanti al sedile). */
const TIENE = [0, 1].map(() => ({ k: 0, p: V(0, 0, 0), q: new THREE.Quaternion(), polo: V(0, 0, 0), presa: 'barra' })), TB = new THREE.Matrix4(), BX = V(0, 0, 0), BY = V(0, 0, 0), BZ = V(0, 0, 0)
const impugnatura = new THREE.Vector3()
function allaBarra(tu, k) {
  // Dallo stesso perno usato dalla seggiola al sistema di chi è seduto.
  // Le mani incontrano la barra che scende e l'accompagnano fino al fermo.
  impugnatura.set(0,-2.66,.34).applyMatrix4(barraMossa(TB,1-k))
  for (const i of [0,1]) {
    const l = i ? 1 : -1, T = TIENE[i]
    BY.set(-l,0,0)
    BZ.set(0,.42 - 2.8*(1-k),.90).normalize()
    BX.crossVectors(BY,BZ)
    TB.makeBasis(BX,BY,BZ).setPosition(l*.2, 3.42 + impugnatura.y, -impugnatura.z)
    tu.dita.per(i,'barra',TB,T)
    T.k = smooth(.58,.85,k)
    T.polo.set(l*.8,-.6,.25)
  }
  return TIENE
}
/** In cabina gli sci stanno fuori, in piedi nel portasci della porta. */
const ANTA = new THREE.Matrix4(), ANTA_G = new THREE.Quaternion(), SUL_SEDILE = new THREE.Matrix4().makeRotationY(Math.PI).setPosition(POSTO, PIANO_CABINA, INDIETRO_CABINA), MEZZO_GIRO = new THREE.Matrix4().makeRotationY(Math.PI)
/** L'anta dalla parte del marciapiede, aperta di `u`: il portasci viaggia con lei (impianti.js, intero). */
function anta(u) { antaAperta(ANTA, 1, u).multiply(MEZZO_GIRO).multiply(SUL_SEDILE).premultiply(TB.copy(SUL_SEDILE).invert()); ANTA_G.setFromRotationMatrix(ANTA) }
function inRastrelliera(tu, i) { const P = tu.piedi[i], sci = P.userData.sci; I.copy(P.quaternion).invert(); sci.quaternion.copy(I).multiply(ANTA_G).multiply(G.setFromEuler(E.set(Math.PI / 2, (i ? 1 : -1) * Math.PI / 2, -0.07, 'YXZ'))); sci.position.set(PORTASCI[0] + (i ? 0.004 : -0.004), PORTASCI[1] + tu.attrezzi.F.dietro, PORTASCI[2]).applyMatrix4(ANTA).sub(P.position).applyQuaternion(I) }
anta(0)
/** Posa te e la camera. `scena` è Scena3D: si usano tu, inquadra, c, salta, yaw. */
export function guarda(scena, S, dt, posaIdeale) {
  if (S.verso) return aPiediVerso(scena, S, dt, posaIdeale)
  if (S.nuova) { S.nuova = false; S.porta = null; S.infila = S.lena = S.camera = undefined; scena.salta = true; S.tq = 0; S.b = S.wb = S.r = S.wr = 0; S.vp = S.v; if (S.imp.mia) S.imp.mia.aggancia = true; tenda(scena).via() }
  const i = S.imp, K = i.tipo === 'cabinovia', fermo = S.velocita === 0, L = i.L, s = S.s, ap = scena.ap, [px, pz] = ap.puntoFune(i, Math.min(L + 2.2, s)), y = i.quota(Math.min(L - 3.4, Math.max(3.4, s))), yaw = Math.atan2(i.ux, i.uz), lx = i.uz, lz = -i.ux
  const alzato = S.via ? smooth(0, 0.6, S.scende) : fermo ? 0 : S.vera && !S.k ? K ? 0 : 1 - smooth(0, 0.62, S.t) : 1 - smooth(0.3, 1.1, S.t ?? 9), batte = (S.rullo ?? 0) * 0.012 * Math.sin((S.t ?? 0) * 74)
  // la tua seggiola (o cabina) sta attaccata alla fune con questo assetto: la disegna impianti.js
  const mia = (i.mia ??= { aggancia: true }); mia.s = s; mia.dondola = -(S.b ?? 0); mia.rolla = S.r ?? 0; mia.su = batte
  mia.barra = fermo ? 0 : 1 - smooth(5 + (S.barra ?? 0), 13 + (S.barra ?? 0), s) * (1 - smooth(L - 26, L - 10, s)); const quadro = S.scene ? S.scene[S.k].tipo : scatto(S, L, fermo), dentro = quadro === 'sedile'
  mia.cupola = 1 - (K || dentro || quadro === 'faccia' ? 0 : smooth(0.62 * L, 0.62 * L + 30, s) * (1 - smooth(L - 60, L - 30, s)))
  M.compose(V(px + lx * DIST, y + batte, pz + lz * DIST), Q.setFromEuler(E.set(mia.dondola, yaw, mia.rolla)), UNO)
  const nel = (x, h, z) => V(x, h, z).applyMatrix4(M), posto = nel(POSTO, K ? PIANO_CABINA : -3.42, K ? INDIETRO_CABINA : 0), tu = scena.tu
  if (K) anta(1 - smooth(5, 8.5, Math.min(s, L - s)))
  tu.gruppo.visible = !(K && dentro) // dentro la cabina non ci si guarda le proprie braccia da vicino
  if (S.via) { // in piedi: sulla rampa con gli sci ai piedi, o fuori dalla cabina con gli sci in spalla
    const P = S.via.a(S.q), k = K ? smooth(0, 0.5, S.scende) : alzato, h = ap.altezza(P.x, P.z)
    posto.x += (P.x - posto.x) * k; posto.z += (P.z - posto.z) * k; posto.y += (h + 0.02 - posto.y) * alzato; if (!K) posto.y = Math.max(posto.y, h + 0.02)
    if (!K) sedutoSu(scena, posaIdeale(0), alzato, false, S.scende); else dallaCabina(scena, posaIdeale, S, alzato) // sci o tavola
    if (K) { posto.y = h + soletta((P.x - i.monte[0]) * i.uz - (P.z - i.monte[1]) * i.ux, (P.x - i.monte[0]) * i.ux + (P.z - i.monte[1]) * i.uz); S.infila = 0; S.lena = smooth(1, 1.5, S.scende) }
    tu.gruppo.rotation.order = 'YXZ'; const era = K && S.scende < 1.1 && !S.scarto2 && tu.gruppo.position.clone().sub(posto), giroEra = tu.gruppo.rotation.y; tu.gruppo.position.copy(posto); tu.gruppo.rotation.set(0, -P.rot, 0)
    if (era) { S.scarto2 = era; S.giroEra = Math.atan2(Math.sin(giroEra + P.rot), Math.cos(giroEra + P.rot)) } if (K && S.scarto2) { const w = 1 - smooth(1, 1.9, S.scende); tu.gruppo.position.addScaledVector(S.scarto2, w); tu.gruppo.rotation.y += S.giroEra * w } // dalla soglia alla strada d'uscita senza scatti
  } else { // in piedi sul nastro → seduto
    const giu = ap.altezza(posto.x, posto.z); sedutoSu(scena, posaIdeale(0), alzato, K, 0, K ? 0 : 1 - mia.barra, S.vera && !S.k && S.t < 0.5 ? scena.posaPrima : null, smooth(0, 0.5, S.t)); posto.y += (Math.max(giu, posto.y - 0.35) - posto.y) * alzato * 0.8; if (s > L - 8 && !K) posto.y = Math.max(posto.y, giu + 0.05) // le code non entrano nella neve
    tu.gruppo.rotation.order = 'YXZ'; tu.gruppo.position.copy(posto); tu.gruppo.rotation.set(-mia.dondola * (1 - alzato), yaw + Math.PI, -mia.rolla * (1 - alzato))
    if (K && S.vera && !S.k && S.t < ENTRA) entra(scena, S, posaIdeale, nel, yaw); else if (K && S.esce > 0) esci(scena, S, posaIdeale, nel, yaw)
    if (S.vera && !S.k && S.t < 0.7) { const p = tu.gruppo.position; if (S.raggiunge) { S.raggiunge = false; S.scarto = (K ? p : scena.tuEra ?? p).clone().sub(p); S.camera = [scena.pos.clone().sub(p), scena.mira.clone().sub(p)] } p.addScaledVector(S.scarto, 1 - smooth(0, 0.6, S.t)) } // il sedile ti raggiunge e ti porta via: da dove stavi, non da dove comincia la corsa
  }
  tu.gruppo.updateMatrixWorld(); if (!(S.vera && !S.k && S.t < 0.5)) scena.posaPrima = scena.d?.attrezzo === 'tavola' ? null : tu.posa // la tavola raccorda da sé (tavola-posa.js)
  // le inquadrature
  if (S.scene && S.quadro !== quadro && (quadro === 'fianco' || quadro === 'alto') && chiusa(S, ap, lx, lz, quadro === 'alto' ? [15, 4, -11] : [9.4, -1.4, 2.3])) return guarda(scena, S, 0, posaIdeale)
  const F = (l, su, av) => V(px + lx * (DIST + l) + i.ux * av, y + su, pz + lz * (DIST + l) + i.uz * av), sopra = (p, h) => { p.y = Math.max(p.y, ap.altezza(p.x, p.z) + h); return p }
  if (S.quadro !== quadro) { if (S.quadro && !S.scene) scena.salta = true; S.quadro = quadro; S.tq = 0; S.fisso = null } S.tq = (S.tq ?? 0) + dt; const e = S.scene ? Math.min(1, S.tq / (S.scene[S.k].dura ?? 3)) : Math.min(1, S.tq / 16)
  let pos, mira, fov = scena.verticale ? 60 : 48, svelta = 60, rolla = 0
  if (dentro) { // dagli occhi: la testa segue il pendolo a metà, lo sguardo gira piano sul panorama
    const giro = S.scene ? (S.k % 2 ? 1 : -1) * (0.62 - 0.95 * smooth(0, 1, e)) : 0.34 * Math.sin(S.tq * 0.32) * smooth(0, 3, S.tq), su = S.scene ? -0.78 + 0.76 * smooth(0.08, 0.72, e) /* prima gli sci nel vuoto, poi le cime */ : -0.14 + 0.05 * Math.sin(S.tq * 0.21) - 0.5 * (1 - smooth(1.2, 3.6, S.tq))
    pos = nel(POSTO, K ? -2.62 : -2.45, K ? -0.3 : 0.26); mira = pos.clone().add(V(Math.sin(yaw + giro) * 8, su * 8 + 8 * limita((i.quota(Math.min(L - 4, s + 24)) - y) / 24, -0.2, 0.5) * 0.8, Math.cos(yaw + giro) * 8)); fov = scena.verticale ? 72 : 60; svelta = 90; rolla = mia.rolla * 0.5
  } else if (quadro === 'faccia') { // attaccata al veicolo, di fronte: il viso, gli sci che dondolano, la valle che scende dietro
    pos = K ? nel(POSTO - 0.70 + 0.16 * e, -2.24, 0.66) /* alla sua altezza: più in basso il quadro gli tagliava la testa */ : scena.verticale ? nel(POSTO + 2.35 - 0.8 * e, -2.3 + 0.1 * e, 3.9) : nel(POSTO + 2.75 - 0.9 * e, -2.25 + 0.1 * e, 4.15); mira = nel(POSTO, K ? -2.30 : -2.62, K ? INDIETRO_CABINA : 0.12); fov = K ? 62 : scena.verticale ? 58 : 44; svelta = 90; rolla = mia.rolla * 0.7
  } else if (quadro === 'dietro') { // da dietro e di fianco: la linea che sale e la cima che arriva
    pos = sopra(F(4.6 - e * 1.2, 0.5 + e * 0.9, -6.4 - e * 1.4), 1.6); mira = F(-0.4, -1.9, 5)
  } else if (quadro === 'pilone') { // la testa del pilone ti sfila accanto
    const p = i.piloni.reduce((a, b) => (Math.abs(b.s - S.scene[S.k].da) < Math.abs(a.s - S.scene[S.k].da) ? b : a)); S.fisso ??= [p.x + lx * 7.4 + i.ux * 5.4, p.y - 0.4, p.z + lz * 7.4 + i.uz * 5.4]
    pos = V(...S.fisso); mira = F(0, -1.7, 0.6); fov += 4
  } else if (quadro === 'sotto') { // dalla neve, con la seggiola che ti passa sopra
    S.fisso ??= dalBasso(S, ap, lx, lz); pos = V(...S.fisso); mira = F(-0.3, -3.4 - 1.2 * (1 - e), 0); fov += 6
  } else if (quadro === 'valle') { // davanti e sopra, con la valle dietro le spalle di chi sale
    pos = sopra(F(2.9 - e * 1.6, 0.4 + e * 0.5, 7.4), 2); mira = F(-0.5, -2.5, -4); fov += 6
  } else if (quadro === 'fianco') { pos = sopra(F(6.9 - e * 0.5, -1.4 + e * 0.4, 6.2 - e * 5.8), 2); mira = F(0, -2.3, 0.3)
  } else if (quadro === 'alto') { pos = sopra(F(9 - e * 2.6, 2.6 + e * 1.4, -7.6 + e * 2.4), 3); mira = F(-0.5, -1.9, 1.6)
  } else if (quadro === 'arrivo') { // dietro le spalle, com'è mentre scii: da qui al comando non si stacca più
    ;({ pos, mira } = inseguitore(scena, S, dt, yaw, K ? tu.gruppo.position : posto)); fov = scena.verticale ? 60 : 46; svelta = 14
  } else { pos = sopra(F(4.6, -1.1, 6.2), 1.6); mira = F(0, -2.6, -1.5) }
  if (S.camera && !S.k) { const k = smooth(0.2, 3.2, S.t), p = tu.gruppo.position; pos.lerpVectors(S.camera[0].clone().add(p), pos.clone(), k); mira.lerpVectors(S.camera[1].clone().add(p), mira.clone(), k); S.vera?.dentroCasa(pos); aggira(S, ap, p, pos, dt); sopra(pos, 1) } // la stessa camera che ti guardava aspettare ti accompagna
  if (quadro !== 'arrivo') scena.yaw = Math.atan2(i.ux, -i.uz)
  if (Math.abs(fov - scena.c.fov) > 0.05) { scena.c.fov = scena.salta || dentro ? fov : scena.c.fov + (fov - scena.c.fov) * (1 - Math.exp(-dt * 3)); scena.c.updateProjectionMatrix() }
  scena.inquadra(pos, mira, dt, svelta, rolla)
  if (S.taglia && !S.copiata) tenda(scena).copia(S)
}
/** Quanti alberi stanno fra due punti: con la chioma davanti l'inquadratura non vale. */
function rami(ap, a, b) {
  const F = ap.boschi.foreste, dx = b.x - a.x, dz = b.z - a.z, D = dx * dx + dz * dz || 1, visti = new Set(); let n = 0
  for (let t = 0; t <= 1; t += 0.1) for (const u of [-6, 6]) for (const w of [-6, 6]) visti.add(ap.casella(a.x + dx * t + u, a.z + dz * t + w))
  for (const k of visti) { const f = F.get(k); if (f) for (let i = 0; i < f.length; i += 5) { const t = limita(((f[i] - a.x) * dx + (f[i + 2] - a.z) * dz) / D, 0, 1), d = Math.hypot(a.x + dx * t - f[i], a.z + dz * t - f[i + 2]), h = f[i + 3]; if (d < 0.7 + 0.2 * h && a.y + (b.y - a.y) * t < f[i + 1] + h) n++ } }
  return n
}
const veicolo = (S, ap, lx, lz, av) => { const s = S.scene[S.k].da + av, [x, z] = ap.puntoFune(S.imp, s); return V(x + lx * DIST, S.imp.quota(s) - 2, z + lz * DIST) }
/** Il bosco copre questa inquadratura (di lato, su, avanti rispetto al veicolo)? Allora al suo posto si guarda la valle, dentro il taglio della linea. */
function chiusa(S, ap, lx, lz, [l, su, av]) {
  for (const t of [0, 0.5, 1]) { const b = veicolo(S, ap, lx, lz, S.velocita * S.scene[S.k].dura * t), a = V(b.x + lx * (l - DIST) + S.imp.ux * av, b.y + su + 2, b.z + lz * (l - DIST) + S.imp.uz * av); if (rami(ap, a, b)) { S.scene[S.k].tipo = 'valle'; return true } }
  return false
}
/** Il posto da cui guardare la seggiola dalla neve: il primo senza rami davanti. */
function dalBasso(S, ap, lx, lz) {
  let meglio, min = 1e9
  for (const av of [11, 20, 4]) for (const l of [10, 7.5, -11, -8.5, 5.5]) {
    const [x0, z0] = ap.puntoFune(S.imp, S.scene[S.k].da + S.velocita * 2.3 + av), x = x0 + lx * l, z = z0 + lz * l, a = V(x, ap.altezza(x, z) + 1.4, z), n = [0, 1.2, 2.3].reduce((t, u) => t + rami(ap, a, veicolo(S, ap, lx, lz, S.velocita * u)), 0) + (ap.urto(x, z) ? 9 : 0)
    if (n < min) { min = n; meglio = a.toArray() } if (!n) return meglio
  }
  return meglio
}
/** Partendo, i pali della stazione passano fra te e la camera. Si guarda avanti un secondo e mezzo: fra i giri e le distanze possibili si prende quello in cui ti coprono meno, e ci si arriva piano. */
const GIRI = [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.1, -1.1], VICINO = [1, 0.8, 0.62, 0.48]
function aggira(S, ap, p, pos, dt) {
  const G = (S.aggira ??= { g: 0, r: 1, vg: 0, vr: 0, a: [0, 1], pali: (ap.barriere?.lista ?? []).filter((q) => !q.maglia && q.alto > 1.5 && Math.hypot(q.ax - p.x, q.az - p.z) < 18) }), dx = pos.x - p.x, dz = pos.z - p.z
  const E = G.era, v = E && dt > 0 ? [p.x - E[0], p.z - E[1], dx - E[2], dz - E[3]].map((n) => n / dt) : [0, 0, 0, 0]; G.era = [p.x, p.z, dx, dz]
  const copre = (cx, cz, x, z) => { for (const q of G.pali) { const ex = q.bx - q.ax, ez = q.bz - q.az, ux = x - cx, uz = z - cz, D = ux * ez - uz * ex; if (!D) continue; const f = ((q.ax - cx) * ez - (q.az - cz) * ex) / D, g = ((q.ax - cx) * uz - (q.az - cz) * ux) / D; if (f > -0.1 && f < 1 && g >= 0 && g <= 1) return true } return false } // anche appena dietro la camera: non ci deve entrare
  let min = 1e9, meglio = G.a
  for (const r of VICINO) for (const g of GIRI) {
    let n = Math.abs(g) * 0.5 + (1 - r) * 0.9 + (g === G.a[0] && r === G.a[1] ? 0 : 0.35)
    for (let t = 0; t <= 1.5; t += 0.15) {
      const k = Math.min(1, t / 0.6), a = G.g + (g - G.g) * k, l = G.r + (r - G.r) * k, c = Math.cos(a) * l, s = Math.sin(a) * l, ox = dx + v[2] * t, oz = dz + v[3] * t, x = p.x + v[0] * t, z = p.z + v[1] * t, cx = x + ox * c - oz * s, cz = z + oz * c + ox * s, d = Math.hypot(cx - x, cz - z) || 1, ex = (cz - z) / d * 0.3, ez = -(cx - x) / d * 0.3
      for (const l of [-1, 0, 1]) if (copre(cx, cz, x + ex * l, z + ez * l)) n += l ? 0.5 : 1; if (ap.urto(cx, cz)) n += 2
    }
    if (n < min) { min = n; meglio = [g, r] }
  }
  G.a = meglio; const molla = (x, v, a) => { v += ((a - x) * 18 - v * 8.5) * dt; return [x + v * dt, v] }; [G.g, G.vg] = molla(G.g, G.vg, meglio[0]); [G.r, G.vr] = molla(G.r, G.vr, meglio[1])
  const c = Math.cos(G.g) * G.r, s = Math.sin(G.g) * G.r; pos.x = p.x + dx * c - dz * s; pos.z = p.z + dz * c + dx * s
}
/** La stessa camera di Scena3D.scorri, dietro di te. */
function inseguitore(scena, S, dt, yaw, p) {
  const M = scena.ap, linea = Math.atan2(S.imp.ux, -S.imp.uz), voluta = S.via && (S.imp.tipo !== 'cabinovia' || S.q > 2) ? S.via.a(S.q).rot : linea, x = p.x, z = p.z, suolo = M.altezza(x, z)
  if (scena.salta) scena.yaw = linea; scena.yaw += Math.atan2(Math.sin(voluta - scena.yaw), Math.cos(voluta - scena.yaw)) * (1 - Math.exp(-dt * 3.4))
  const fx = Math.sin(scena.yaw), fz = -Math.cos(scena.yaw), die = scena.verticale ? 5.6 : 4.9, alt = scena.verticale ? 2.3 : 1.9, avanti = (M.altezza(x + fx * 14, z + fz * 14) - suolo) / 14
  scena.pendio = scena.salta || scena.pendio === undefined ? avanti : scena.pendio + (avanti - scena.pendio) * (1 - Math.exp(-dt * 2.2)); const m = limita(scena.pendio, -0.6, 0.35), px = x - fx * die, pz = z - fz * die, q = { pos: V(px, Math.max(suolo - die * m * 0.62 + alt, M.altezza(px, pz) + 1.2), pz), mira: V(x + fx * 5, suolo + 5 * m + (scena.verticale ? 0.75 : 1.05), z + fz * 5) }
  if (scena.salta) { scena.tGira = 0; [scena.giraDa, scena.giraR] = sgombro(S, M, scena.verticale ? 5.6 : 4.9) } if (S.imp.tipo === 'cabinovia' && !S.via) scena.tGira = 0; gira(scena, dt, q.pos, q.mira, x, z); return q
}
/** Da che parte gira la camera in cima: si provano i giri possibili lungo tutta l'uscita, e si prende quello in cui pilastri, muri e reti ti coprono meno. */
function sgombro(S, ap, die) {
  const K = S.imp.tipo === 'cabinovia', via = uscita(S.imp), B = ap.barriere, da = Math.random(), quali = (K ? [[2.1, 1], [2.5, 1], [1.7, 1], [2.1, 0.75], [2.5, 0.75], [2.8, 0.85], [1.4, 0.75]] /* dalla parte della porta */ : [[2.85, 1], [-2.85, 1], [2.5, 1], [-2.5, 1], [3.1, 1]]).map(([a, r]) => [a + 0.16 * (Math.random() - 0.5), r]); let meglio = quali[0], min = 1e9
  for (const [j, [A, R]] of quali.entries()) {
    let yaw = Math.atan2(S.imp.ux, -S.imp.uz), n = 0.3 * ((j & 1) ^ (da < 0.5 ? 1 : 0))
    for (let t = 0; t < 4.2; t += 0.15) {
      const u = Math.max(0, t - (K ? 0 : 0.6)), q = K ? 1.3 + 2.3 * u : 1.7 * u + 1.2 * u * u, P = via.a(Math.min(via.L, q)); yaw += Math.atan2(Math.sin(P.rot - yaw), Math.cos(P.rot - yaw)) * (1 - Math.exp(-0.15 * 3.4))
      const a = A * (1 - smooth(1.3, 4.6, t)), d = die * (1 - 0.28 * Math.abs(Math.sin(a))) * (1 - (1 - R) * a / A), bx = -Math.sin(yaw) * d, bz = Math.cos(yaw) * d, x = P.x + bx * Math.cos(a) - bz * Math.sin(a), z = P.z + bz * Math.cos(a) + bx * Math.sin(a), ex = (z - P.z) / d, ez = -(x - P.x) / d
      for (const l of [-0.45, 0, 0.45]) { const m = B?.tocca(x + ex * l, z + ez * l, P.x + ex * l * 0.5, P.z + ez * l * 0.5); if (m) n += m.s.maglia ? 0.3 : 1 } if (ap.urto(x, z)) n += 3
    }
    if (n < min) { min = n; meglio = quali[j] }
  }
  return meglio
}
/** Dalla seggiola la camera comincia di fronte e, mentre scivoli via, ti gira alle spalle: vale anche quando comandi già tu (scena.js). */
export function gira(scena, dt, pos, mira, x, z) {
  const A = scena.giro?.salita?.verso; if (A) return A.camera(scena, pos, mira)
  if (scena.tGira === undefined) return; if ((scena.tGira += dt) > 4.6 || (scena.salta && scena.tGira > 0.2)) { scena.tGira = undefined; return }
  const A0 = scena.giraDa ?? 2.85, a = A0 * (1 - smooth(1.3, 4.6, scena.tGira)), w = Math.abs(Math.sin(a)), r = (1 - 0.28 * w) * (1 - (1 - (scena.giraR ?? 1)) * a / A0), c = Math.cos(a) * r, s = Math.sin(a) * r, dx = pos.x - x, dz = pos.z - z, k = a / A0 // ti guarda in faccia all'inizio, poi dove vai
  pos.x = x + dx * c - dz * s; pos.z = z + dz * c + dx * s; pos.y = Math.max(pos.y - 0.35 * w, scena.ap.altezza(pos.x, pos.z) + 1.2); mira.x += (x - mira.x) * k; mira.z += (z - mira.z) * k; if (scena.giraR < 1) mira.y += 1.1 * (1 - scena.giraR) * k // da vicino si alza lo sguardo, che il casco stia nel quadro
}
/** Le vecchie inquadrature della salita intera: fuori davanti, dal sedile, da dietro, l'arrivo. */
function scatto(S, L, fermo) {
  if (fermo && !S.vista) return 'fuori'
  if (S.vista) return S.vista === 'seduto' ? 'sedile' : S.vista // le prove possono sceglierla
  if (S.s > L - 14) return 'arrivo'
  return S.s < Math.max(60, 0.2 * L) ? 'fuori' : S.s < 0.62 * L ? 'sedile' : 'dietro'
}

/** Dalla neve alla cabina, a piedi con gli sci in spalla: la camera segue, poi passa davanti alla porta. */
function aPiediVerso(scena, S, dt, posaIdeale) {
  const A = S.verso, d = scena.d ?? scena.giro.d, tu = scena.tu, f = V(Math.sin(A.verso ?? d.rotta), 0, -Math.cos(A.verso ?? d.rotta)); S.q = A.q; S.lena = smooth(0.05, 0.7, A.v)
  tu.gruppo.visible = true; tu.gruppo.rotation.order = 'YXZ'; tu.gruppo.position.set(d.x, d.y ?? scena.ap.altezza(d.x, d.z), d.z); tu.gruppo.rotation.set(0, -(A.verso ?? d.rotta), 0); dallaCabina(scena, posaIdeale, S, 1); tu.gruppo.updateMatrixWorld()
  const p = tu.gruppo.position, g = S.guida ??= f.clone(), v = scena.verticale; g.lerp(f, 1 - Math.exp(-dt * 2.6)).normalize()
  const pos = p.clone().addScaledVector(g, v ? -4.4 : -3.7), mira = p.clone().addScaledVector(g, 2.2); pos.y = Math.max(p.y + 1.85, scena.ap.altezza(pos.x, pos.z) + 1.2); mira.y = p.y + 1.15; A.camera(scena, pos, mira)
  scena.yaw = Math.atan2(g.x, -g.z); const fov = v ? 60 : 50; if (Math.abs(fov - scena.c.fov) > 0.05) { scena.c.fov += (fov - scena.c.fov) * (1 - Math.exp(-dt * 3)); scena.c.updateProjectionMatrix() }
  scena.inquadra(pos, mira, dt, 6, 0); scena.posaPrima = null
}
/** La cabina è davanti: gli sci nel portasci dell'anta, un passo sulla soglia, ci si gira e ci si siede. Tutto attaccato alla cabina, che intanto cammina. */
const ENTRA = 2.15, SEDILE = new THREE.Matrix4(), TUO = new THREE.Matrix4(), DENTRO = new THREE.Matrix4()
function entra(scena, S, posaIdeale, nel, yaw) {
  const g = scena.tu.gruppo, t = S.t; g.updateMatrix(); SEDILE.copy(g.matrix); DENTRO.copy(M).invert()
  const E0 = (S.ingresso ??= { p: V(scena.d.x, scena.d.y ?? g.position.y, scena.d.z).applyMatrix4(DENTRO), r: -S.vera.verso, q: S.q }), porta = nel(1.02, PIANO_CABINA, 0), via = E0.p.clone().applyMatrix4(M)
  const a = smooth(0.7, 1.3, t), b = smooth(1.2, 1.8, t), k = 1 - smooth(1.4, ENTRA, t), posto = g.position.clone(), volta = Math.atan2(Math.sin(yaw + Math.PI - E0.r), Math.cos(yaw + Math.PI - E0.r))
  g.position.copy(via).lerp(porta, a); g.position.y += 0.05 * Math.sin(Math.PI * a); g.position.lerp(posto, b); S.q = E0.q + 0.9 * a + 0.75 * b; S.lena = Math.sin(Math.PI * smooth(0.6, 1.95, t)); S.infila = smooth(0.08, 0.72, t)
  g.rotation.set(0, E0.r + volta * smooth(1.15, 1.95, t), 0); g.updateMatrix(); S.porta = TUO.copy(g.matrix).invert().multiply(SEDILE); dallaCabina(scena, posaIdeale, S, k)
}
/** In cima: ci si alza, un passo sulla soglia, giù sul marciapiede, e gli sci dall'anta alla spalla. */
const ESCE = 2.25
function esci(scena, S, posaIdeale, nel, yaw) {
  const g = scena.tu.gruppo, t = S.esce, i = S.imp; g.updateMatrix(); SEDILE.copy(g.matrix)
  const k = smooth(0, 0.6, t), a = smooth(0.45, 1.05, t), b = smooth(0.95, 1.55, t), porta = nel(1.02, PIANO_CABINA, 0), fuori = nel(1.82, PIANO_CABINA, 0.3), giro0 = g.rotation.y, verso = -Math.atan2(i.uz, i.ux), V1 = Math.atan2(Math.sin(verso - giro0), Math.cos(verso - giro0))
  fuori.y = scena.ap.altezza(fuori.x, fuori.z) + soletta(4.3, (fuori.x - i.monte[0]) * i.ux + (fuori.z - i.monte[1]) * i.uz)
  g.position.lerp(porta, a).lerp(fuori, b); g.position.y += 0.05 * Math.sin(Math.PI * b); S.q = 0.75 * a + 0.8 * b; S.lena = Math.sin(Math.PI * smooth(0.4, 1.7, t)); S.infila = 1 - smooth(1.3, ESCE, t)
  g.rotation.set(0, giro0 + V1 * smooth(0.3, 0.95, t), 0); g.updateMatrix(); S.porta = TUO.copy(g.matrix).invert().multiply(SEDILE); dallaCabina(scena, posaIdeale, S, k)
}
/** Il passo negli scarponi, con gli sci in spalla; `S.calza` li rimette a terra e ai piedi. */
const DA = new THREE.Vector3(), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), T = new THREE.Vector3(), G = new THREE.Quaternion(), I = new THREE.Quaternion(), IN_SPALLA = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.3, 0.06, 0))
export function dallaCabina(scena, posaIdeale, S, k) {
  if (S.calza > 0) { const u = Math.max(0, 1 - S.calza / METTI), K = (S.rimette ??= { verso: -1, u: 1, entra: 1, colpi: [], riposo: null }); for (const [i, q] of [[0, 0.11], [1, 0.35]]) if (K.u > q && u <= q) K.colpi.push(i); K.u = u; inStacco(scena, K, null, 0); return } // si rimettono gli sci: src/stacco.js
  if (!inTavolaAPiedi(scena, S, posaIdeale(0), k)) cammina(scena.tu, posaIdeale, S, k)
}
function cammina(tu, posaIdeale, S, k) {
  const c = smooth(0, 0.42, S.calza ?? 0), fase = S.q / 1.5 * 2 * Math.PI, va = (1 - c) * k * (S.lena ?? 1), passo = [0, 1].map((i) => Math.sin(fase + i * Math.PI)), su = [0, 1].map((i) => Math.max(0, Math.cos(fase + i * Math.PI))), B = posaIdeale(0).braccia, m = (a, b) => a.map((q, j) => q + (b[j] - q) * (1 - c))
  const p = { ...posaIdeale(0), scalzo: 1 - c, sede: { w: 1 - k, ...SEDE_CABINA }, piega: 98 - 74 * k + 10 * c, bustoAvanti: -3 + 13 * k + 14 * c, base: 1 - 0.35 * va, rotta: 0, spigolo: 0, giroSpalle: 5 * passo[0] * va, passi: passo.map((q) => 0.3 * q * va + 0.16 * (1 - k)), alzaS: 0.13 * su[0] * va, alzaD: 0.13 * su[1] * va,
    braccia: sedute({ ...B, sopraS: m(B.sopraS, [-0.3, -0.93, 0.2 + 0.25 * passo[1]]), sottoS: m(B.sottoS, [0, -0.55, 0.8]), sopraD: m(B.sopraD, [0.38, -0.55, 0.72]), sottoD: m(B.sottoD, [-0.05, 0.72, 0.68]) }, 1 - k, true) }
  const messi = S.infila ?? 0, tiene = Math.min(k, 1 - messi), presa = reggiSci(tu,p,1,smooth(.26,.9,tiene),smooth(.26,.8,tiene))
  tu.applica(p)
  for (const i of [0, 1]) { // gli sci: dalla spalla destra ai piedi
    const P = tu.piedi[i], sci = P.userData.sci, w = 1 - c; if (w <= 0) continue
    I.copy(P.quaternion).invert(); inRastrelliera(tu, i); DA.copy(sci.position); QA.copy(sci.quaternion); I.copy(P.quaternion).invert(); G.copy(P.quaternion).slerp(IN_SPALLA, w); sci.quaternion.copy(I).multiply(G); T.set(0.2 + i * 0.095, 1.44, -0.16).sub(P.position).multiplyScalar(w); T.y += 0.25 * Math.sin(Math.PI * w); sci.position.copy(T.applyQuaternion(I))
    presa?.porta(tu,i)
    const via = Math.max(1 - k, messi); if (via > 0) {
      if (S.porta) { DA.applyQuaternion(P.quaternion).add(P.position).applyMatrix4(S.porta).sub(P.position).applyQuaternion(I); QB.setFromRotationMatrix(S.porta); QA.premultiply(P.quaternion).premultiply(QB).premultiply(I) } // il portasci è sulla cabina, non su di te
      sci.position.lerp(DA, via); sci.quaternion.slerp(QA, via) } // dal portasci alla spalla, e all'incontrario
  }
}
/** Passando dalla posa della seggiola a quella di chi scia (scena.js) il corpo non scatta. */
export function raccorda(scena, S, p, dt) {
  if (S?.attesa && !scena.dopo) tenda(scena).copia(S)
  if (S?.verso) { scena.tRaccordo = 0; scena.tuEra = (scena.tuEra ?? V(0, 0, 0)).copy(scena.tu.gruppo.position); return (scena.posaPrima = S.verso.posa(p)) }
  if (!S) { if (!scena.posaPrima || (scena.tRaccordo += dt) > 0.7) { scena.posaPrima = null; return p } } else scena.tRaccordo = (scena.tRaccordo ?? 0) + dt
  return scena.posaPrima ? mescola(scena.posaPrima, p, smooth(0, 0.7, scena.tRaccordo)) : p
}
const mescola = (a, b, k) => { if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * k : b; if (Array.isArray(b)) return Array.isArray(a) ? b.map((q, i) => mescola(a[i], q, k)) : b; if (b && typeof b === 'object') { const o = {}; for (const c in b) o[c] = mescola(a?.[c], b[c], k); return o } return b }

/** La dissolvenza: l'ultimo fotogramma di prima, copiato appena disegnato, svanisce sopra quello nuovo. */
function tenda(scena) {
  if (scena.tenda) return scena.tenda
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;display:none'; scena.r.domElement.after(c)
  return (scena.tenda = {
    copia(S) { scena.dopo = () => { scena.dopo = null; const q = scena.r.domElement; c.width = Math.min(1280, q.width); c.height = Math.round(c.width * q.height / q.width); x.drawImage(q, 0, 0, c.width, c.height); c.style.transition = 'none'; c.style.opacity = 1; c.style.display = 'block'; S.copiata = true } },
    via() { requestAnimationFrame(() => { c.style.transition = 'opacity .32s linear'; c.style.opacity = 0; clearTimeout(this.t); this.t = setTimeout(() => { c.style.display = 'none' }, 380) }) },
  })
}
/** Finita la salita: la tua seggiola torna nel convoglio. */
export function lascia(impianti, tu, scena) { tu.gruppo.visible = true; if (scena) scena.tRaccordo = 0; for (const i of impianti) if (i.mia) i.mia = null }
