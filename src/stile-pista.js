// Come si muove ognuno mentre scia, sopra le mosse comuni di folla.js: mani larghe o raccolte, schiena dritta o curva, molleggio, testa che ti cerca, gesti.
// Lavora sui punti di corpi-pista.js (metri, davanti = +z, la sinistra = +x): 0 bacino, 3 su, 6 avanti, 9 mani, 15 gomiti, 41 testa, 59 bastoni.
import * as THREE from 'three'
import { altro } from './persona.js'
const V = () => new THREE.Vector3(), caso = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }, limita = (x, a, b) => Math.min(b, Math.max(a, x))
/** [mani larghe, mani alte, mani avanti, schiena (+ curva in avanti), molleggio, quanto oscilla] in metri e radianti, per carattere. */
const MODI = {
  tranquillo: [0.02, -0.07, -0.05, -0.02, 0.016, 0.6], prudente: [0.07, 0.03, 0.08, 0.04, 0.006, 0.3], imbranato: [0.17, 0.13, 0.02, -0.09, 0.02, 1.7], curioso: [0.04, -0.02, -0.02, -0.04, 0.022, 0.9], testardo: [0.06, -0.03, 0.02, 0.03, 0.01, 0.4],
  esperto: [0.01, 0.02, 0.07, 0.0, 0.024, 0.35], garista: [-0.04, 0.05, 0.1, 0.05, 0.012, 0.3], velocista: [-0.09, 0.07, 0.13, 0.08, 0.006, 0.2], giocoliere: [0.12, 0.0, -0.04, -0.03, 0.045, 1.3], bimbo: [0.13, 0.07, 0.03, -0.03, 0.028, 1.2],
}
/** Il portamento di quella persona: due caratteri mescolati, come in persona.js. */
function modi(n) { const t = n.tipo ?? 'tranquillo', S = n.modi_; if (S?.t === t) return S.m; const A = MODI[t] ?? MODI.tranquillo, [t2, w] = altro(n), B = MODI[t2] ?? A; n.modi_ = { t, m: A.map((a, i) => a + (B[i] - a) * w) }; return n.modi_.m }
/** Dove tiene le mani ciascuno mentre scia, dalla spalla: [fuori, su, avanti] della sinistra e della destra in metri, poi dove punta il gomito, e quanto le mani vanno su e giù ognuna per conto suo.
 *  Il gomito resta sempre piegato: chi ha paura le tiene strette davanti al petto, chi impara ne ha una alta e una persa, chi è bravo le porta davanti e larghe. */
const BRACCIA = {
  tranquillo: [0.05, -0.34, 0.22, 0.09, -0.37, 0.17, 0.3, -0.6, -0.7, 0.01], prudente: [-0.07, -0.22, 0.29, -0.05, -0.25, 0.27, 0.22, -1, -0.25, 0.006], imbranato: [0.27, -0.06, 0.24, 0.2, -0.33, 0.06, 0.8, -0.25, -0.6, 0.075], curioso: [0.12, -0.31, 0.26, 0.0, -0.2, 0.29, 0.5, -0.7, -0.4, 0.03],
  testardo: [0.15, -0.39, 0.08, 0.16, -0.38, 0.1, 0.9, -0.2, -0.4, 0.004], esperto: [0.13, -0.26, 0.33, 0.12, -0.25, 0.34, 0.7, -0.6, -0.2, 0.012], garista: [0.0, -0.17, 0.4, 0.02, -0.18, 0.39, 0.5, -0.8, 0, 0.008], velocista: [-0.12, -0.27, 0.31, -0.11, -0.25, 0.33, 0.55, -0.7, 0.1, 0.004],
  giocoliere: [0.27, -0.2, 0.14, 0.24, -0.3, 0.2, 0.7, -0.35, -0.6, 0.06], bimbo: [0.22, -0.28, 0.12, 0.23, -0.24, 0.17, 0.8, -0.55, -0.4, 0.045],
}
function braccia(n) { const t = n.tipo ?? 'tranquillo'; if (n.braccia_?.t === t) return n.braccia_.m; const A = BRACCIA[t] ?? BRACCIA.tranquillo, [t2, w] = altro(n), B = BRACCIA[t2] ?? A; n.braccia_ = { t, m: A.map((a, i) => a + (B[i] - a) * w * 0.6) }; return n.braccia_.m }
/** I gesti: per braccio [fuori, su, avanti] e quanto è teso; t = secondi. s = la mano sinistra, d = la destra. */
const GESTI = {
  saluta: (t) => ({ d: [0.45 + 0.35 * Math.sin(t * 9), 0.95, 0.2, 0.95] }),
  indicaS: (t) => ({ s: [1, 0.12 + 0.08 * Math.sin(t * 8), 0.3, 1] }), indicaD: (t) => ({ d: [1, 0.12 + 0.08 * Math.sin(t * 8), 0.3, 1] }),
  alt: (t) => ({ d: [0.2, 0.25 + 0.06 * Math.sin(t * 4), 0.95, 0.8] }), pollice: () => ({ d: [0.3, 0.35, 0.85, 0.72] }),
  pugno: (t) => ({ d: [0.25, 0.75 + 0.16 * Math.sin(t * 15), 0.6, 0.75] }), esulta: (t) => ({ s: [0.5, 0.95, 0.1 + 0.1 * Math.sin(t * 12), 1], d: [0.5, 0.95, 0.1 - 0.1 * Math.sin(t * 12), 1] }),
  sbraccia: (t) => ({ s: [0.95, 0.15 + 0.6 * Math.sin(t * 10), 0.6 * Math.cos(t * 10), 0.95], d: [0.95, 0.15 - 0.6 * Math.sin(t * 9 + 1), -0.6 * Math.cos(t * 9 + 1), 0.95] }),
  croce: (t) => ({ s: [-0.35, 0.95, 0.25 + 0.05 * Math.sin(t * 5), 0.95], d: [-0.35, 0.95, 0.35 - 0.05 * Math.sin(t * 5), 0.95] }), // braccia incrociate in alto: fermatevi, c'è uno a terra
  filma: () => ({ s: [0.1, 0.12, 0.95, 0.72], d: [0.1, 0.12, 0.95, 0.72] }), telefona: (t) => ({ d: [0.12, 0.8 + 0.01 * Math.sin(t * 1.3), 0.3, 0.38], s: [0.1, -0.75, 0.35 + 0.1 * Math.sin(t * 1.9), 0.75] }),
  // le mani di chi aspetta: la maschera, i guanti, il colletto, la neve sui calzoni, le mani battute, la schiena, un sorso
  occhiali: (t) => ({ d: [-0.5, 0.62 + 0.05 * Math.sin(t * 5.3), 0.56, 0.66] }), guanti: (t) => ({ s: [-0.34, -0.42 + 0.05 * Math.sin(t * 6.1), 0.8, 0.76], d: [-0.3 + 0.1 * Math.sin(t * 4.7), -0.5, 0.8, 0.78] }), collo: (t) => ({ s: [-0.55, 0.12 + 0.06 * Math.sin(t * 4), 0.6, 0.6] }),
  spolvera: (t) => ({ s: [0.02, -0.92, 0.3 + 0.2 * Math.sin(t * 11), 1.05] }), batte: (t) => { const a = Math.abs(Math.sin(t * 6.7)); return { s: [-0.32 + 0.3 * a, -0.3, 0.85, 0.78], d: [-0.32 + 0.3 * a, -0.3, 0.85, 0.78] } }, schiena: (t) => ({ s: [0.45, -0.85, -0.42, 0.85], d: [0.45, -0.85, -0.42 + 0.03 * Math.sin(t * 3), 0.85] }), beve: (t) => ({ d: [-0.4, 0.1 + 0.05 * Math.sin(t * 2), 0.66, 0.62] }),
  selfie: (t) => ({ d: [0.5, 0.52 + 0.02 * Math.sin(t * 2.1), 0.86, 0.98], s: [0.3, 0.5, 0.35, 0.5] }), legge: (t) => ({ s: [-0.12, -0.12, 0.95, 0.68], d: [-0.12, -0.12 + 0.02 * Math.sin(t * 1.7), 0.95, 0.68] }), digita: (t) => ({ d: [-0.32, -0.26 + 0.012 * Math.sin(t * 9), 0.9, 0.62], s: [-0.3, -0.32, 0.86, 0.6] }),
  morde: (t) => ({ d: [-0.42, 0.14 + 0.09 * Math.max(0, Math.sin(t * 2.6)), 0.6, 0.6] }), soffia: (t) => ({ s: [-0.42, 0.1, 0.66, 0.58], d: [-0.42, 0.1 + 0.02 * Math.sin(t * 7), 0.62, 0.58] }), allunga: (t) => ({ s: [0.12 + 0.12 * Math.sin(t * 1.4), 1, 0.08, 1.02], d: [0.12 - 0.12 * Math.sin(t * 1.4), 1, 0.08, 1.02] }), ripara: () => ({ d: [-0.3, 0.58, 0.62, 0.68] }),
  // fra persone: chi litiga, chi si scusa, chi aspetta uno che non arriva. Mani aperte, il busto ci mette del suo (BUSTO)
  allarga: (t) => { const a = Math.min(1, t * 4) * (0.85 + 0.15 * Math.sin(t * 5)); return { s: [0.85, -0.32 + 0.34 * a, 0.5, 0.86], d: [0.85, -0.32 + 0.34 * a, 0.5, 0.86] } }, // «ma dove guardi?»
  addita: (t) => { const c = Math.max(0, Math.sin(t * 8.5)); return { d: [-0.08, 0.02 + 0.1 * c, 1, 0.74 + 0.22 * c] } },
  testa: (t) => ({ d: [0.1, 0.86, 0.3 + 0.03 * Math.sin(t * 13), 0.6 + 0.045 * Math.sin(t * 13)] }),
  mano: (t) => { const u = Math.sin(t * 9.5); return { d: [-0.12, -0.02 + 0.15 * u, 0.86, 0.66 + 0.03 * u], s: [0.3, -0.85, 0.2, 0.9] } }, // la mano a carciofo, su e giù
  monteS: (t) => ({ s: [0.98, 0.42 + 0.07 * Math.sin(t * 7), 0.12, 0.98] }), monteD: (t) => ({ d: [0.98, 0.42 + 0.07 * Math.sin(t * 7), 0.12, 0.98] }), // «venivo da lassù»
  lascia: (t) => { const a = Math.min(1, Math.max(0, (t - 0.25) * 3.2)); return { d: [0.15 + 0.75 * a, 0.55 - 0.85 * a, 0.75 - 0.45 * a, 0.8 + 0.12 * a] } }, // una manata all'aria, basta così
  scusa: (t) => ({ d: [-0.62, -0.18 + 0.02 * Math.sin(t * 5), 0.62, 0.5], s: [0.55, -0.35 + 0.05 * Math.sin(t * 3), 0.6, 0.72] }), chiede: (t) => ({ d: [0.12, -0.12 + 0.05 * Math.sin(t * 5), 0.95, 0.88], s: [0.35, -0.8, 0.3, 0.9] }),
  richiama: (t) => { const u = 0.5 + 0.5 * Math.sin(t * 7); return { d: [0.55 - 0.35 * u, 0.85, 0.35 + 0.15 * u, 0.98 - 0.32 * u] } }, orologio: () => ({ s: [-0.48, -0.08, 0.72, 0.6], d: [-0.35, -0.12, 0.66, 0.62] }),
  afferra: () => ({ d: [0.25, -0.9, 0.25, 1.15], s: [0.85, 0.55, 0.1, 1] }),
}
/** Come si sta fermi quando non si fa niente: [fuori, su, avanti] in metri per la sinistra e la destra, e il busto [avanti, di lato, girato] in radianti. */
const STARE = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0], [-0.13, 0.0, 0.17, -0.13, 0.01, 0.15, 0.2, 0, 0], [-0.03, -0.15, -0.02, -0.12, 0.02, 0.13, 0.04, 0.06, 0.16], [-0.12, 0.03, 0.14, -0.02, -0.17, -0.03, 0.05, -0.06, -0.18],
  [-0.05, -0.14, 0.01, -0.06, -0.16, 0.03, -0.05, 0.02, 0.1], [0.05, 0.05, 0.1, 0.07, 0.03, 0.06, 0.1, 0.03, -0.08], [-0.07, -0.05, -0.08, -0.04, -0.03, -0.1, -0.13, -0.03, 0.05],
]
/** Che cosa fa il busto in quel gesto: [avanti, girato]. */
const BUSTO = { addita: (t) => [0.14 + 0.05 * Math.max(0, Math.sin(t * 8.5)), 0.12], allarga: (t) => [-0.06 + 0.04 * Math.sin(t * 5), 0.1 * Math.sin(t * 2.5)], mano: (t) => [0.1 + 0.03 * Math.sin(t * 9.5), 0.08], testa: () => [0.05, -0.08], monteS: () => [-0.04, 0.35], monteD: () => [-0.04, -0.35], lascia: (t) => [-0.05, -0.28 * Math.min(1, t * 1.4)], scusa: (t) => [0.2 * Math.min(1, t * 2), 0], chiede: () => [0.2, 0], richiama: () => [-0.05, 0.05] }
const LIBERA = new Set(['allarga', 'testa', 'mano', 'scusa', 'chiede', 'orologio', 'legge', 'digita', 'filma', 'selfie', 'telefona', 'beve', 'morde', 'soffia', 'batte', 'guanti'])
const CHINA = { scusa: 0.2, orologio: 0.5, testa: 0.06, legge: 0.5, digita: 0.55, guanti: 0.45, morde: 0.12, soffia: 0.15, spolvera: 0.35, beve: -0.22, selfie: -0.06, filma: 0.04, allunga: -0.15 }
const piano = V(), g_ = new THREE.Quaternion(), su = V(), fr = V(), sx = V(), a = V(), b = V(), sp = V(), q = new THREE.Quaternion(), g = new THREE.Quaternion()

/** Quanto si china chi scia, in gradi: quasi dritto piano, raccolto veloce. Chi impara resta seduto indietro e rigido. */
const RITTO = (liv, v) => { const t = limita((v - 2) / 11, 0, 1), u = t * t * (3 - 2 * t); return liv === 0 ? 9 + 5 * u : liv === 1 ? 12 + 9 * u : 12 + 13 * u }
/** Il gobbo per stile, uno su dieci: schiena tonda, spalle avanti, testa infossata. Lo si riconosce, e gli altri no. */
export const gobbo = (n) => caso(n.i * 2.63 + 4.7) < 0.08 && n.tipo !== 'bimbo'
/** Toglie la schiena da vecchio alla posa comune: il busto torna sopra il bacino, il bacino sopra i piedi, le ginocchia restano morbide. Conta l'angolo che trova, non quanto togliere: se la posa di partenza cambia, il risultato no. */
function raddrizza(o, X, n, S, h) {
  const k = o.k, liv = n.liv ?? 1, g = gobbo(n) ? 1 : 0, w = S.vivo * (S.ritto = (S.ritto ?? 0) + (1 - (S.ritto ?? 0)) * (1 - Math.exp(-h * 2))) * (1 - Math.min(1, n.frenata ?? 0) * 0.4) /* entra piano: la sagoma lontana è ancora china e il cambio non si deve vedere */; if (w < 0.01 || n.tavola) return
  S.passo += ((n.vc ?? 0) - S.passo) * (1 - Math.exp(-h * 2)); const v = S.passo, curva = Math.min(1, Math.abs(n.curva || 0)), uovo = limita((n.maglie?.[0]?.morphTargetInfluences?.[2] ?? 0) * 1.1 - 0.05, 0, 1)
  const ora = Math.asin(limita(su.dot(piano.set(fr.x, 0, fr.z).normalize()), -1, 1)), vuole = (RITTO(liv, v) + 9 * curva + 9 * g + 3 * (caso(n.i * 7.3) - 0.5)) / 57.3
  const gira = limita(ora - vuole, -0.1, 0.45) * w * (1 - uovo); if (Math.abs(gira) < 1e-4) return
  // le spalle si alzano e arretrano, e le mani le seguono: davanti al petto stanno com'erano
  a.copy(su); g_.setFromAxisAngle(sx, -gira); su.applyQuaternion(g_); fr.applyQuaternion(g_); b.copy(su).sub(a).multiplyScalar(0.44 * k)
  const alza = 0.08 * k * w * (1 - uovo) * (1 - 0.35 * limita((v - 3) / 10, 0, 1)) * (1 - 0.35 * curva), avanti = 0.35 * alza
  X[1] += alza; X[0] += piano.x * avanti; X[2] += piano.z * avanti
  for (const i of [9, 12, 15, 18, 59, 62]) { X[i] += b.x + piano.x * avanti; X[i + 1] += b.y * 0.5 + alza * 0.6; X[i + 2] += b.z + piano.z * avanti }
  // lo sguardo va avanti, non sulle punte; il gobbo invece lo tiene basso
  g_.setFromAxisAngle(sx, (g ? 0.1 : -0.1) * w * (1 - uovo)); q.fromArray(X, 41).normalize().premultiply(g_).toArray(X, 41)
}

export function stile(o, X, n, dt, tempo) {
  const m = modi(n), k = o.k, e = n.i * 3.17, u = (j) => (caso(e + j) - 0.5) * 2, S = o.stile ??= { w: 0, molla: 0, guarda: 0, fase: caso(e) * 6, ultimo: null }
  const vivo = n.stato !== 'fermo' && n.stato !== 'parte' ? 1 : 0, h = Math.min(0.1, dt), liscia = (x, y, f) => x + (y - x) * (1 - Math.exp(-h * f)); S.vivo = liscia(S.vivo ?? vivo, vivo, 4); S.fase += h * (5 + 3 * caso(e + 9)) * (0.6 + 0.05 * (n.vc ?? 0))
  su.fromArray(X, 3).normalize(); fr.fromArray(X, 6); fr.addScaledVector(su, -fr.dot(su)).normalize(); sx.crossVectors(su, fr)
  // fermo: il suo modo di stare in piedi, che ogni tanto cambia. Chi si siede o si allaccia lo scarpone no
  const R = (S.sta ??= new Float32Array(9)), quieto = !vivo && !n.tavola && n.fai !== 'seduto' && !['scarponi', 'piega', 'parla', 'indica', 'saluta'].includes(n.pose?.nome) ? 1 : 0, Y = STARE[(Math.floor(caso(e + 21) * 7) + Math.floor((n.pose?.j ?? 0) / 3) * 3) % 7]; for (let j = 0; j < 9; j++) R[j] = liscia(R[j], quieto * Y[j] * (0.75 + 0.5 * caso(e + 23 + j)), 1.8); S.quiete = liscia(S.quiete ?? 0, quieto && n.pose?.nome !== 'bastoni' && n.fai !== 'allaccia' ? 1 : 0, 3)
  if (R[6] || R[7] || R[8]) { g.setFromAxisAngle(sx, R[6]); su.applyQuaternion(g); fr.applyQuaternion(g); g.setFromAxisAngle(fr, R[7]); su.applyQuaternion(g); g.setFromAxisAngle(su, R[8]); fr.applyQuaternion(g); sx.crossVectors(su, fr) }
  S.passo ??= n.vc ?? 0; raddrizza(o, X, n, S, h); sx.crossVectors(su, fr)
  // il portamento: ognuno il suo, sempre
  const w = S.vivo, larghe = (m[0] + 0.035 * u(1)) * w * k, alte = (m[1] + 0.03 * u(2)) * w * k, avanti = (m[2] + 0.03 * u(3)) * w * k, dondola = m[5] * w * k, storta = 0.022 * u(5) * w * k, bilico = (n.sbilancia > 0 ? Math.min(1, n.sbilancia) : 0)
  S.molla = liscia(S.molla, Math.max(n.molla ?? 0, 0), 16); const giu = -Math.abs(Math.sin(S.fase * 0.5)) * m[4] * w * k - 0.2 * S.molla * k
  X[1] += giu; const schiena = (m[3] + 0.05 * u(4)) * w + 0.3 * S.molla + 0.2 * bilico * Math.sin(tempo * 7 + e)
  g.setFromAxisAngle(sx, schiena); su.applyQuaternion(g); fr.applyQuaternion(g); g.setFromAxisAngle(fr, 0.03 * dondola / k * Math.sin(S.fase * 0.5 + 1) + 0.25 * bilico * Math.sin(tempo * 9 + e * 2)); su.applyQuaternion(g)
  { const B = vivo || !n.gesto ? null : BUSTO[n.gesto.nome]?.(n.gesto.t), T = S.busto ??= [0, 0]; T[0] = liscia(T[0], B?.[0] ?? 0, 7); T[1] = liscia(T[1], B?.[1] ?? 0, 7); if (Math.abs(T[0]) + Math.abs(T[1]) > 0.004) { g.setFromAxisAngle(sx, T[0]); su.applyQuaternion(g); fr.applyQuaternion(g); g.setFromAxisAngle(su, T[1]); fr.applyQuaternion(g); sx.crossVectors(su, fr) } }
  // la testa ti cerca, e le spalle la seguono un poco
  S.guarda = liscia(S.guarda, n.sguardo ?? 0, 9); if (Math.abs(S.guarda) > 0.01) { g.setFromAxisAngle(su, limita(S.guarda, -1.35, 1.35) * 0.85); q.fromArray(X, 41).normalize().premultiply(g).toArray(X, 41); g.setFromAxisAngle(su, S.guarda * 0.2); fr.applyQuaternion(g) }
  // chi legge, scrive o si sistema qualcosa abbassa gli occhi
  const china = CHINA[n.gesto?.nome] ?? 0; S.china = liscia(S.china ?? 0, china, 5); if (Math.abs(S.china) > 0.01) { g.setFromAxisAngle(sx, S.china); q.fromArray(X, 41).normalize().premultiply(g).toArray(X, 41) }
  sx.crossVectors(su, fr); su.toArray(X, 3); fr.toArray(X, 6)
  // le braccia: il portamento, e sopra il gesto se c'è
  const G = n.gesto; if (G) S.ultimo = G; const entra = G ? Math.min(1, G.t / 0.22, Math.max(0, (G.dura - G.t) / 0.3)) : 0; S.w = liscia(S.w, entra, 14); const A = S.w > 0.01 && S.ultimo ? GESTI[S.ultimo.nome]?.(S.ultimo.t * (0.82 + 0.4 * caso(e + 31)) + 0.25 * caso(e + 33)) : null, foga = 0.07 * u(7)
  // piantando il bastone, a uovo e in frenata le mani servono ad altro
  const peso = n.maglie?.[0]?.morphTargetInfluences, tiene = n.tavola ? 0 : S.vivo * 0.78 * (1 - Math.min(1, Math.max(peso?.[2] ?? 0, peso?.[9] ?? 0, peso?.[10] ?? 0) * 1.3)) * (1 - 0.5 * Math.min(1, n.frenata ?? 0)) * (1 - 0.6 * bilico)
  for (let i = 0; i < 2; i++) {
    const l = i ? -1 : 1, p = 9 + i * 3, c = 15 + i * 3, onda = Math.sin(S.fase * 0.5 + i * 2.4)
    a.copy(sx).multiplyScalar(l * larghe).addScaledVector(su, alte + (i ? storta : -storta) + 0.022 * dondola * onda).addScaledVector(fr, avanti + 0.02 * dondola * Math.cos(S.fase * 0.5 + i * 2)); a.addScaledVector(sx, l * R[i * 3] * k).addScaledVector(su, R[i * 3 + 1] * k).addScaledVector(fr, R[i * 3 + 2] * k); a.y += giu
    const D = A?.[i ? 'd' : 's']; let mx = a.x, my = a.y, mz = a.z
    if (D) { // la mano va dove dice il gesto, partendo dalla spalla
      sp.fromArray(X, 0).addScaledVector(su, 0.47 * k).addScaledVector(sx, l * 0.19 * k); b.copy(sx).multiplyScalar(l * D[0]).addScaledVector(su, D[1] + foga).addScaledVector(fr, D[2]).normalize(); const L = 0.53 * k * D[3]
      const tx = sp.x + b.x * L - X[p], ty = sp.y + b.y * L - X[p + 1], tz = sp.z + b.z * L - X[p + 2], f = S.w; mx += (tx - mx) * f; my += (ty - my) * f; mz += (tz - mz) * f
      const gx = sp.x + b.x * L * 0.5 + sx.x * l * 0.08 * k, gy = sp.y + b.y * L * 0.5 - 0.09 * k, gz = sp.z + b.z * L * 0.5 - fr.z * 0.05 * k; X[c] += (gx - X[c]) * f; X[c + 1] += (gy - X[c + 1]) * f; X[c + 2] += (gz - X[c + 2]) * f
      const t = 65 + i * 3; X[t] += (0.12 * l - X[t]) * f * 0.8; X[t + 1] += (-1 - X[t + 1]) * f * 0.8; X[t + 2] += (-0.25 - X[t + 2]) * f * 0.8 // il bastone pende dalla mano
    } else if (S.quiete > 0.02) { // i puntali stanno piantati nella neve, uno più avanti dell'altro
      const t = 65 + i * 3, L = 1.113 * k; { const su_ = Math.max(0, L * (0.86 + 0.1 * caso(e + 45 + i)) - X[p + 1] - my) * S.quiete; my += su_; X[c + 1] += su_ * 0.35; const f = S.quiete, av = (0.05 + 0.13 * caso(e + 51 + i)) * k * f, st = (0.05 + 0.13 * caso(e + 53)) * k * f; mx += fr.x * av - sx.x * l * st * 0.3; my += fr.y * av; mz += fr.z * av - sx.z * l * st * 0.3; X[c] -= sx.x * l * st * 0.55; X[c + 1] -= st * 0.7; X[c + 2] -= sx.z * l * st * 0.55 } // la mano sta sulla manopola, all'altezza giusta
      const y = X[p + 1] + my - 0.02, r = Math.sqrt(Math.max(0.02, 1 - (y / L) ** 2)), w = 0.35 + 0.9 * caso(e + 41 + i), f = S.quiete; if (y > 0.3 * k) { b.set(l * Math.sin(w) * r, -Math.min(1, y / L), Math.cos(w) * r); for (let j = 0; j < 3; j++) X[t + j] += (b.getComponent(j) - X[t + j]) * f }
      X[c] += a.x * 0.7; X[c + 1] += a.y * 0.6; X[c + 2] += a.z * 0.5
    } else { X[c] += a.x * 0.7; X[c + 1] += a.y * 0.6; X[c + 2] += a.z * 0.5 }
    if (D && LIBERA.has(S.ultimo.nome) && X[74 + i]) { X[74 + i] *= 1 - S.w; for (let j = 0; j < 3; j++) X[59 + i * 3 + j] = X[p + j] - (j === 1 ? 0.11 * k * S.w : 0) } // la mano lascia la manopola: il bastone resta appeso al polso
    if (tiene > 0.01) { // le sue braccia: la mano dalla spalla, e il gomito piegato dove lo porta lui
      const T = braccia(n), j = i * 3, sale = T[9] * Math.sin(S.fase * 0.31 + i * 2.6 + e) + T[9] * 0.5 * Math.sin(S.fase * 0.83 + i), f = tiene * (1 - (D ? S.w : 0)), H = 0.445 * k; sp.fromArray(X, 0).addScaledVector(su, 0.47 * k).addScaledVector(sx, l * 0.185 * k)
      b.copy(sx).multiplyScalar(l * (T[j] + 0.025 * u(11 + i))).addScaledVector(su, T[j + 1] + 0.03 * u(13 + i) + sale).addScaledVector(fr, T[j + 2] + 0.025 * u(15 + i)).multiplyScalar(k).add(sp)
      mx += (b.x - X[p] - mx) * f; my += (b.y - X[p + 1] - my) * f; mz += (b.z - X[p + 2] - mz) * f
      a.set(X[p] + mx, X[p + 1] + my, X[p + 2] + mz).sub(sp); let d = a.length(); const troppo = d - H; if (troppo > 0) { const r = f * troppo / d; mx -= a.x * r; my -= a.y * r; mz -= a.z * r; a.multiplyScalar(1 - r); d = a.length() } // mai il braccio dritto
      b.copy(sx).multiplyScalar(l * T[6]).addScaledVector(su, T[7]).addScaledVector(fr, T[8]); b.addScaledVector(a, -b.dot(a) / (d * d)).normalize().multiplyScalar(Math.sqrt(Math.max(0.0004, (0.27 * k) ** 2 - d * d / 4))).addScaledVector(a, 0.5).add(sp); for (let r = 0; r < 3; r++) X[c + r] += (b.getComponent(r) - X[c + r]) * f
    }
    X[p] += mx; X[p + 1] += my; X[p + 2] += mz; if (X[74 + i]) { X[59 + i * 3] += mx; X[60 + i * 3] += my; X[61 + i * 3] += mz }
  }
}
