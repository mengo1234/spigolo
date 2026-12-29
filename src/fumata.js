// Le due mani di chi gioca quando compra, accende e fuma. Ogni mano segue una partitura: a quel secondo sta in quel posto, con quella presa; in mezzo ci va con
// una curva morbida, senza inseguimenti, così a 30, 60 o 120 quadri al secondo la canna tocca le labbra nello stesso punto e nello stesso istante.
// I posti (POSTI) si ricalcolano a ogni quadro dal corpo com'è adesso: labbra, petto, zaino, tasche. Il braccio lo risolve sciatore.js (p.tiene).
//   const f = new Fumata(); f.comincia('fuma', { tiri: 5 }) · for (const e of f.passo(dt)) … · p = f.posa(p) · f.segui(tu)
import * as THREE from 'three'
import { CANNA, ACCENDINO } from './canna.js'
import { POLSO } from './mani-addosso.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), UNO = V(1, 1, 1)
/** Da fermo a fermo, senza scatti. */
export const morbida = (u) => { u = limita(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10) }
const X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), N = new THREE.Matrix4(), T1 = V()
/** La mano con il pollice verso y e le dita verso −z (il resto viene da sé). */
export const orienta = (y, z, q) => { Y.copy(y).normalize(); Z.copy(z).addScaledVector(Y, -Y.dot(z)).normalize(); X.crossVectors(Y, Z); return q.setFromRotationMatrix(M.makeBasis(X, Y, Z)) }

// ───────── dove vanno le mani. K: { L labbra, P petto, d destra, s su, f fronte, zaino, punto(i), posto(i, nome) }. l: −1 sinistra, 1 destra
const metti = (o, K, a, b, c) => { o.f.set(0, 0, 0); return o.p.copy(K.P).addScaledVector(K.d, a).addScaledVector(K.s, b).addScaledVector(K.f, c) }
const dirige = (o, K, y, z) => orienta(T1.set(0, 0, 0).addScaledVector(K.d, y[0]).addScaledVector(K.s, y[1]).addScaledVector(K.f, y[2]).clone(), V().addScaledVector(K.d, z[0]).addScaledVector(K.s, z[1]).addScaledVector(K.f, z[2]), o.q)
const gomito = (o, K, a, b, c) => o.g.set(0, 0, 0).addScaledVector(K.d, a).addScaledVector(K.s, b).addScaledVector(K.f, c)
/** L'asse della canna fra le labbra: in avanti, un po' in giù e di lato. */
const asse = (K, o) => o.set(0, 0, 0).addScaledVector(K.f, 0.94).addScaledVector(K.s, -0.2).addScaledVector(K.d, 0.2).normalize()
const A1 = V(), FINE = V(), OF = V(), QG = Q(), AV = V(), SP = V(), GO = V(), PO = V(), GIU = V(), C1 = V()
/** Gira la mano quel tanto che serve perché la canna, com'è tenuta fra le dita, guardi verso «verso». */
const punta = (o, K, i, verso) => { const P = K.posto(i, 'spinello'); if (P) o.q.premultiply(QG.setFromUnitVectors(C1.setFromMatrixColumn(P, 1).normalize().applyQuaternion(o.q), verso)) }
// ───────── il polso: piega fin dove piega un polso (dorso e palmo, pollice e mignolo). Oltre, gira la mano attorno alla cosa che tiene (o.f), che resta dov'è.
export const PIEGA = 40 * Math.PI / 180, LATO = 26 * Math.PI / 180, OMERO = 0.285, AVAMBRACCIO = 0.25
export function gomitoDi(o, K, l, g) { SP.copy(K.P).addScaledVector(K.d, 0.172 * l).addScaledVector(K.s, -0.012); PO.set(POLSO.x * l, POLSO.y, POLSO.z).applyQuaternion(o.q).add(o.p); GIU.subVectors(PO, SP); const D = limita(GIU.length(), 0.05, (OMERO + AVAMBRACCIO) * 0.9995); GIU.normalize(); const x = (OMERO * OMERO - AVAMBRACCIO * AVAMBRACCIO + D * D) / (2 * D), h = Math.sqrt(Math.max(0, OMERO * OMERO - x * x)); g.copy(o.g).addScaledVector(GIU, -o.g.dot(GIU)).normalize(); return g.multiplyScalar(h).addScaledVector(GIU, x).add(SP) }
export function snoda(o, K, l) {
  for (let n = 0; n < 5; n++) {
    gomitoDi(o, K, l, GO); AV.subVectors(PO, GO).normalize(); C1.copy(AV).applyQuaternion(QG.copy(o.q).invert()); const lato = Math.asin(limita(C1.y, -1, 1)), piega = Math.atan2(C1.x, -C1.z), a = limita(lato, -LATO, LATO), b = limita(piega, -PIEGA, PIEGA); if (a === lato && b === piega) return o
    C1.set(Math.sin(b) * Math.cos(a), Math.sin(a), -Math.cos(b) * Math.cos(a)).applyQuaternion(o.q); QG.setFromUnitVectors(C1, AV); C1.copy(o.f).applyQuaternion(o.q).add(o.p); o.q.premultiply(QG); o.p.copy(C1).sub(C1.copy(o.f).applyQuaternion(o.q))
  } return o
}
export const POSTI = {
  // lungo il fianco, davanti alla coscia
  fianco: (K, i, o, l) => { metti(o, K, 0.29 * l, -0.4, 0.14); dirige(o, K, [-0.1 * l, 0.25, 1], [-0.05 * l, 0.95, -0.25]); gomito(o, K, 0.8 * l, -0.4, -0.5) },
  // davanti al petto, a riposo fra un tiro e l'altro
  petto: (K, i, o, l) => { metti(o, K, 0.2 * l, -0.25, 0.3); dirige(o, K, [-0.45 * l, 0.75, 0.5], [0.75 * l, 0.1, -0.7]); gomito(o, K, 0.8 * l, -0.8, 0) },
  // le due mani insieme: si sfilano i guanti
  guanti: (K, i, o, l) => { metti(o, K, 0.045 * l, -0.2 - 0.03 * l, 0.31); dirige(o, K, [0, 1, 0.25], [0.9 * l, 0.05, -0.35]); gomito(o, K, 0.9 * l, -0.7, 0) },
  tira: (K, i, o, l) => { metti(o, K, 0.13 * l, -0.19 - 0.02 * l, 0.3); dirige(o, K, [0, 1, 0.25], [0.9 * l, 0.05, -0.35]); gomito(o, K, 0.9 * l, -0.6, 0) },
  // le tasche della giacca
  orlo: (K, i, o, l) => { metti(o, K, 0.235 * l, -0.29, 0.13); dirige(o, K, [-0.35 * l, 0.35, 0.9], [0.32 * l, 0.92, -0.2]); gomito(o, K, 0.95 * l, -0.1, -0.5) },
  tasca: (K, i, o, l) => { metti(o, K, 0.165 * l, -0.375, 0.085); dirige(o, K, [-0.4 * l, 0.3, 0.9], [0.42 * l, 0.9, -0.12]); gomito(o, K, 0.95 * l, -0.05, -0.5) },
  // nello zaino, sopra la spalla destra
  alza: (K, i, o, l) => { metti(o, K, 0.27 * l, 0.06, 0.3); dirige(o, K, [-0.9 * l, 0, -0.35], [0.15 * l, -1, -0.1]); gomito(o, K, 0.8 * l, -0.7, 0.1) },
  spalla: (K, i, o, l) => { metti(o, K, 0.23 * l, 0.29, 0.09); dirige(o, K, [-0.9 * l, 0.1, -0.35], [0.2 * l, -0.75, 0.6]); gomito(o, K, 0.55 * l, 0.4, 0.75) },
  zaino: (K, i, o, l) => { if (K.zaino) o.p.copy(K.zaino); else metti(o, K, 0.12 * l, 0.12, -0.17); dirige(o, K, [-0.95 * l, 0, -0.2], [0.2 * l, 0.15, 0.95]); gomito(o, K, 0.5 * l, 0.6, 0.65); o.f.set(0, 0, 0) },
  // la canna alle labbra: il punto della bocca della canna è il punto delle labbra
  bocca: (K, i, o, l) => {
    asse(K, A1); orienta(A1.clone().negate(), V().addScaledVector(K.d, 0.8 * l).addScaledVector(K.s, -0.5).addScaledVector(K.f, -0.3), o.q); punta(o, K, i, A1); const P = K.posto(i, 'spinello'); FINE.set(0, 0, 0); if (P) FINE.applyMatrix4(P); o.f.copy(FINE)
    o.p.copy(K.L).addScaledVector(A1, -CANNA.dentro).sub(FINE.applyQuaternion(o.q)); gomito(o, K, 0.75 * l, -0.85, 0.1)
  },
  // un palmo davanti alle labbra, già sul suo asse: da qui si va dritti in bocca, mai passando dalla guancia
  davanti: (K, i, o, l) => { POSTI.bocca(K, i, o, l); o.p.addScaledVector(asse(K, A1), 0.095) },
  // appena staccata: la mano gira verso il basso
  stacca: (K, i, o, l) => { POSTI.bocca(K, i, o, l); o.p.addScaledVector(K.f, 0.075).addScaledVector(K.d, 0.03 * l).addScaledVector(K.s, -0.035) },
  // la conca che ripara la fiamma, dalla parte da cui viene il vento: più bassa della punta, così la brace che prende si vede
  conca: (K, i, o, l) => { asse(K, A1); o.p.copy(K.L).addScaledVector(A1, CANNA.lunga + 0.004).addScaledVector(K.d, 0.068 * l).addScaledVector(K.s, -0.052); o.f.set(0, 0, 0); dirige(o, K, [0.05 * l, 0.55, -0.85], [0.18 * l, -0.72, -0.6]); gomito(o, K, 0.9 * l, -0.6, 0.1) },
  // l'accendino sotto la punta: la fiamma lambisce la brace, non le dita
  accende: (K, i, o, l) => { asse(K, A1); dirige(o, K, [0.2 * l, 1, -0.12], [0.72 * l, 0.1, -0.7]); const P = K.posto(i, 'accendino'); FINE.set(0, ACCENDINO.fiamma + 0.007, 0.0045); if (P) FINE.applyMatrix4(P); o.f.copy(FINE); o.p.copy(K.L).addScaledVector(A1, CANNA.lunga - CANNA.dentro + 0.001).sub(FINE.applyQuaternion(o.q)); gomito(o, K, 0.8 * l, -0.9, 0) },
  // giù di fianco, con la canna fra le dita
  giu: (K, i, o, l) => { metti(o, K, 0.31 * l, -0.33, 0.22); dirige(o, K, [-0.55 * l, 0.55, 0.65], [-0.05 * l, 0.75, -0.65]); gomito(o, K, 0.85 * l, -0.5, -0.4) },
  // in avanti, per scrollare la cenere lontano dalla giacca
  cenere: (K, i, o, l) => { metti(o, K, 0.36 * l, -0.3, 0.34); dirige(o, K, [-0.25 * l, 0.7, 0.65], [0.1 * l, 0.55, -0.8]); gomito(o, K, 0.85 * l, -0.5, -0.4) },
  // la canna giù nella scatoletta, tenuta dall'altra mano
  spegne: (K, i, o, l) => { metti(o, K, 0.075 * l, -0.18, 0.3); dirige(o, K, [0.25 * l, 0.95, -0.1], [0.75 * l, -0.05, -0.65]); punta(o, K, i, V(0, -1, 0).applyQuaternion(o.q)); gomito(o, K, 0.9 * l, -0.7, 0) },
  regge: (K, i, o, l) => { metti(o, K, 0.05 * l, -0.265, 0.32); dirige(o, K, [0, 0.25, 0.95], [0.75 * l, 0.25, -0.6]); gomito(o, K, 0.8 * l, -0.8, 0) },
  // lo scambio: il punto lo dà la mano dell'altro
  incontro: (K, i, o, l) => {
    dirige(o, K, i ? [0.3 * l, 0.8, 0.3] : [0.1 * l, 0.8, 0.2], [0.12 * l, 0.12, -1]); gomito(o, K, 0.6 * l, -0.9, -0.2); const p = K.punto?.(i); if (!p) return void metti(o, K, 0.12 * l, -0.22, 0.52)
    const P = K.posto(i, i ? 'bustina' : 'monetine'); FINE.set(0, 0, 0); if (P) FINE.setFromMatrixPosition(P); o.f.copy(FINE); o.p.copy(p).sub(FINE.applyQuaternion(o.q)) // è la cosa a trovarsi nel punto, non il polso
  },
  // via, lontano: la butta
  lancia: (K, i, o, l) => { metti(o, K, 0.5 * l, -0.1, 0.32); dirige(o, K, [-0.2 * l, 0.8, 0.3], [-0.5 * l, 0.1, -0.85]); gomito(o, K, 0.7 * l, -0.6, -0.4) },
}

// ───────── le partiture. Per mano: [secondo, posto, presa]; i fatti: [secondo, nome, dato]
const fra = (c, a, b) => a + (b - a) * c()
/** Accendere e fumare. tiri: quanti; intera: se è già stata accesa prima (mezza) si salta il sacchetto. */
export function partituraFumo({ tiri = 5, daPrendere = true, caso = Math.random } = {}) {
  const D = [[0, 'fianco', 'bastone']], S = [[0, 'fianco', 'bastone']], F = [[0, 'bastoni', 1]], T = []; let t = 0
  // i guanti: si sfilano, vanno nella tasca sinistra; intanto la destra pesca nello zaino
  D.push([0.55, 'guanti', 'pugno'], [0.95, 'tira', 'sciolta']); S.push([0.55, 'guanti', 'pugno'], [0.95, 'tira', 'paioGuanti']); F.push([0.66, 'nude', true], [0.66, 'guanti', 1]); t = 0.95
  D.push([t + 0.33, 'alza', 'tesa'], [t + 0.65, 'spalla', 'tesa'], [t + 0.98, 'zaino', 'tesa'], [t + 1.35, 'zaino', 'spinello'], [t + 1.68, 'spalla', 'spinello'], [t + 1.98, 'alza', 'spinello'], [t + 2.3, 'davanti', 'spinello'], [t + 2.6, 'bocca', 'spinello'], [t + 2.75, 'bocca', 'spinello'], [t + 3.1, 'conca', 'conca'])
  S.push([t + 0.5, 'orlo', 'paioGuanti'], [t + 0.8, 'tasca', 'paioGuanti'], [t + 1.3, 'tasca', 'accendino'], [t + 1.7, 'orlo', 'accendino'], [t + 2.3, 'petto', 'accendino'], [t + 3.0, 'accende', 'accendino'])
  F.push([t + 0.6, 'apri', 1], [t + 0.8, 'guanti', 0], [t + 1.1, 'canna', 'mano'], [t + 1.15, 'accendino', 1], [t + 1.95, 'apri', 0], [t + 2.38, 'bocca', 'apre'], [t + 2.58, 'bocca', 'stringe'], [t + 2.78, 'canna', 'labbra']); t += 3.12
  // lo scatto: a volte non prende al primo colpo
  const colpi = caso() < 0.45 ? 2 : 1; for (let i = 0; i < colpi; i++) { F.push([t + 0.12, 'scatto', i === colpi - 1 ? 1 : 0]); t += i < colpi - 1 ? 0.5 : 0.12 }
  F.push([t + 0.05, 'fiamma', 1], [t + 0.3, 'accesa', 1]); T.push({ da: t + 0.22, a: t + 1.75, forza: 0.7, primo: true }); F.push([t + 1.5, 'fiamma', 0]); t += 1.75
  D.push([t - 0.15, 'conca', 'conca'], [t + 0.28, 'bocca', 'spinello'], [t + 0.42, 'bocca', 'spinello'], [t + 0.62, 'stacca', 'spinello'], [t + 1.2, 'giu', 'spinello']); F.push([t + 0.4, 'canna', 'mano'], [t + 0.44, 'bocca', null])
  S.push([t - 0.1, 'accende', 'accendino'], [t + 0.5, 'orlo', 'accendino'], [t + 0.8, 'tasca', 'accendino'], [t + 1.1, 'tasca', 'intasca'], [t + 1.6, 'fianco', 'sciolta']); F.push([t + 0.85, 'accendino', 0])
  let s = t + fra(caso, 1.0, 1.4); F.push([s, 'sbuffo', { dura: 1.5, forza: 0.7, come: 'filo' }]); t = s + 1.7
  for (let i = 1; i < tiri; i++) {
    let pausa = fra(caso, 1.1, 2.4); if (i % 2 || caso() < 0.3) { D.push([t + 0.2, 'giu', 'spinello'], [t + 0.6, 'cenere', 'spinello'], [t + 1.05, 'cenere', 'spinello'], [t + 1.5, 'giu', 'spinello']); F.push([t + 0.8, 'cenere', 1]); pausa = Math.max(pausa, 1.6) } t += pausa
    D.push([t, 'giu', 'spinello'], [t + 0.52, 'davanti', 'spinello'], [t + 0.78, 'bocca', 'spinello']); F.push([t + 0.6, 'bocca', 'apre'], [t + 0.74, 'bocca', 'stringe']); const lungo = fra(caso, 1.15, 1.75), forza = fra(caso, 0.75, 1); T.push({ da: t + 0.82, a: t + 0.82 + lungo, forza }); t += 0.82 + lungo
    D.push([t + 0.12, 'bocca', 'spinello'], [t + 0.32, 'stacca', 'spinello'], [t + 0.95, 'giu', 'spinello']); F.push([t + 0.14, 'bocca', null]); const tiene = fra(caso, 0.7, 1.7), come = caso() < 0.22 ? 'anelli' : caso() < 0.55 ? 'nuvola' : 'filo', dura = come === 'anelli' ? 2.2 : fra(caso, 1.4, 2.1); F.push([t + tiene, 'sbuffo', { dura, forza, come }]); t += tiene + dura + 0.2
    if (i === 2 && caso() < 0.4) { F.push([t, 'tosse', 1]); t += 1 }
  }
  // si spegne nella scatoletta: per terra non resta niente
  D.push([t, 'giu', 'spinello']); S.push([t, 'fianco', 'sciolta'], [t + 0.5, 'orlo', 'tesa'], [t + 0.75, 'tasca', 'scatoletta'], [t + 1.0, 'orlo', 'scatoletta'], [t + 1.5, 'regge', 'scatoletta'], [t + 2.5, 'regge', 'scatoletta'], [t + 3.0, 'orlo', 'scatoletta'], [t + 3.3, 'tasca', 'scatoletta'], [t + 3.6, 'tasca', 'paioGuanti'], [t + 4.0, 'orlo', 'paioGuanti'], [t + 4.5, 'guanti', 'paioGuanti'])
  D.push([t + 1.1, 'petto', 'spinello'], [t + 1.8, 'spegne', 'spinello'], [t + 2.3, 'spegne', 'sciolta'], [t + 2.9, 'petto', 'sciolta'], [t + 4.5, 'guanti', 'sciolta']); F.push([t + 0.8, 'scatoletta', 1], [t + 1.4, 'latta', 1], [t + 1.95, 'spenta', 1], [t + 2.2, 'canna', null], [t + 2.45, 'latta', 0], [t + 3.35, 'scatoletta', 0], [t + 3.65, 'guanti', 1], [t + 4.75, 'guanti', 0], [t + 4.75, 'nude', false])
  D.push([t + 4.9, 'tira', 'pugno'], [t + 5.4, 'fianco', 'bastone']); S.push([t + 4.9, 'tira', 'pugno'], [t + 5.4, 'fianco', 'bastone']); F.push([t + 5.2, 'bastoni', 0]); return chiudi({ nome: 'fuma', mani: [S, D], fatti: F, tiri: T, dura: t + 5.7 })
}
/** Lo scambio visto da chi compra: monete dalla tasca sinistra alla sua mano, bustina nella destra e poi nello zaino. contatto: i due istanti. */
export function partituraScambio() {
  const S = [[0, 'fianco', 'bastone'], [0.45, 'orlo', 'tesa'], [0.75, 'tasca', 'monetine'], [1.05, 'orlo', 'monetine'], [1.75, 'incontro', 'monetine'], [2.15, 'incontro', 'monetine'], [2.3, 'incontro', 'sciolta'], [2.95, 'fianco', 'bastone']]
  const D = [[0, 'fianco', 'bastone'], [0.9, 'petto', 'sciolta'], [2.1, 'incontro', 'tesa'], [2.4, 'incontro', 'bustina'], [2.65, 'incontro', 'bustina'], [3.2, 'petto', 'bustina'], [3.52, 'alza', 'bustina'], [3.86, 'spalla', 'bustina'], [4.2, 'zaino', 'bustina'], [4.42, 'zaino', 'tesa'], [4.75, 'spalla', 'tesa'], [5.02, 'alza', 'sciolta'], [5.45, 'fianco', 'bastone']]
  return chiudi({ nome: 'scambio', mani: [S, D], fatti: [[0, 'bastoni', 1], [0.8, 'monete', 'mano'], [2.2, 'monete', 'sua'], [2.55, 'bustina', 'mano'], [3.7, 'apri', 1], [4.3, 'bustina', null], [4.75, 'apri', 0], [5.2, 'bastoni', 0]], tiri: [], contatto: { monete: 2.2, bustina: 2.55 }, dura: 5.7 })
}
/** In fretta: in tasca, o via di lato. */
export function partituraFretta(come, nude) {
  const butta = come === 'butta', D = [[0, 'giu', 'spinello'], butta ? [0.28, 'lancia', 'spinello'] : [0.4, 'orlo', 'spinello'], butta ? [0.42, 'lancia', 'tesa'] : [0.62, 'tasca', 'spinello'], butta ? [0.9, 'petto', 'sciolta'] : [0.9, 'tasca', 'intasca'], [1.3, 'guanti', 'sciolta'], [1.7, 'fianco', 'bastone']]
  const S = [[0, 'fianco', 'sciolta'], [0.45, 'tasca', 'paioGuanti'], [0.8, 'orlo', 'paioGuanti'], [1.3, 'guanti', 'paioGuanti'], [1.7, 'fianco', 'bastone']]
  return chiudi({ nome: come, mani: [S, D], fatti: [[0, 'bastoni', 1], [butta ? 0.36 : 0.66, 'canna', butta ? 'aria' : null], ...(nude ? [[0.5, 'guanti', 1], [1.38, 'guanti', 0], [1.38, 'nude', false]] : []), [1.5, 'bastoni', 0]], tiri: [], dura: 1.9 })
}
function chiudi(P) { P.fatti.sort((a, b) => a[0] - b[0]); for (const m of P.mani) for (let i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][0]) throw new Error(`partitura ${P.nome}: ${m[i]} prima di ${m[i - 1]}`); return P }
/** Che cosa fa una mano al secondo t: { a, b, u (già morbida), presa, arco }. */
export function battuta(m, t) { let i = 0; while (i < m.length - 1 && m[i + 1][0] <= t) i++; const A = m[i], B = m[Math.min(i + 1, m.length - 1)], w = B[0] - A[0], u = w > 0 ? (t - A[0]) / w : 1; return { a: A[1], b: B[1], u: A[1] === B[1] ? 1 : morbida(u), presa: u > 0.45 ? B[2] : A[2] } }

const NIENTE = { k: 0 }, posto = () => ({ p: V(), q: Q(), g: V(), f: V() })
export class Fumata {
  constructor() { this.ora = null; this.H = [0, 1].map(() => ({ k: 0, p: V(), q: Q(), polo: V(), f: V(), presa: 'sciolta' })); this.a = posto(); this.b = posto(); this.da = [posto(), posto()]; this.K = { L: V(), P: V(), d: V(), s: V(), f: V(), zaino: null, zv: V(), posto: () => null, punto: null }; this.stato = {}; this.azzera() }
  azzera() { this.ora = null; this.t = 0; this.stato = { canna: null, guanti: 0, accendino: 0, fiamma: 0, scatoletta: 0, latta: 0, monete: null, bustina: null, bastoni: 0, nude: false, bocca: null, apri: 0 }; this.via = 0; this.fiato = 0 }
  get attiva() { return !!this.ora }
  comincia(P, riparti = true) { const dentro = !!this.ora; if (dentro && !riparti) return false; if (dentro) { for (const i of [0, 1]) { this.da[i].p.copy(this.H[i].p); this.da[i].q.copy(this.H[i].q); this.da[i].g.copy(this.H[i].polo) } this.raccordo = 0.001 } else { this.stato = { ...this.stato, canna: null, apri: 0 }; this.raccordo = 0 } this.ora = P; this.t = 0; this.i = 0; this.kDa = dentro ? this.k : 0; return true }
  /** Quanto le mani sono guidate: entra ed esce in un terzo di secondo. */
  get k() { const P = this.ora; return P ? Math.max(this.kDa * (this.t < 0.33 ? 1 : 0), morbida(this.t / 0.33)) * (1 - morbida((this.t - P.dura + 0.36) / 0.34)) : 0 }
  /** Il tiro in corso: { forza, u } o null. */
  get tiro() { const q = this.ora?.tiri.find((q) => this.t >= q.da && this.t <= q.a); return q ? { ...q, u: (this.t - q.da) / (q.a - q.da) } : null }
  /** Torna i fatti accaduti: [{ che, dato }], più 'tiro' alla fine di ogni tiro e 'finita'. Il passo non conta: gli istanti sono sempre quelli. */
  passo(dt) {
    const P = this.ora, fuori = []; if (!P) return fuori; const prima = this.t; this.t += dt; if (this.raccordo > 0) this.raccordo = Math.min(1, this.raccordo + dt / 0.3)
    while (this.i < P.fatti.length && P.fatti[this.i][0] <= this.t) { const [, che, dato] = P.fatti[this.i++]; if (che in this.stato) this.stato[che] = dato; fuori.push({ che, dato }) }
    for (const q of P.tiri) if (prima < q.a && this.t >= q.a) fuori.push({ che: 'tiro', dato: q })
    // il petto: si riempie mentre tira, resta pieno, si svuota con lo sbuffo
    const T = this.tiro, S = P.fatti.find((f) => f[1] === 'sbuffo' && this.t >= f[0] && this.t < f[0] + f[2].dura); this.sbuffo = S ? { ...S[2], u: (this.t - S[0]) / S[2].dura } : null; const meta = T ? T.u * T.forza : S ? (1 - (this.t - S[0]) / S[2].dura) * S[2].forza : this.fiato > 0.02 && P.fatti.some((f) => f[1] === 'sbuffo' && f[0] > this.t && f[0] < this.t + 2.6) ? this.fiato : 0
    this.fiato += (meta - this.fiato) * (1 - Math.exp(-dt * 9)); if (this.t >= P.dura) { this.ora = null; this.stato.canna = null; fuori.push({ che: 'finita', dato: P.nome }) } return fuori
  }
  /** Il corpo, com'è adesso, nello spazio dello sciatore. */
  leggi(tu, petto, destra, su, fronte) {
    const K = this.K, L = tu.viso?.labbra?.(K.L); K.P.copy(petto); K.d.copy(destra).normalize(); K.s.copy(su).normalize(); K.f.copy(fronte).normalize(); if (K.f.dot(T1.crossVectors(K.s, K.d)) < 0) K.f.negate(); if (!L) K.L.copy(petto).addScaledVector(K.s, 0.25).addScaledVector(K.f, 0.12)
    const Zm = tu.zaino?.mano; K.zaino = Zm?.getWorldPosition ? tu.gruppo.worldToLocal(Zm.getWorldPosition(K.zv)) : null; K.posto = (i, n) => tu.dita?.posto?.(i, n) ?? null; return K
  }
  /** Dove sta una mano adesso: scrive H[i]. */
  mano(i, K) {
    const P = this.ora, H = this.H[i], B = battuta(P.mani[i], this.t), l = i ? 1 : -1, { a, b } = this; POSTI[B.a](K, i, a, l); snoda(a, K, l); if (B.a === B.b) { H.p.copy(a.p); H.q.copy(a.q); H.polo.copy(a.g); H.f.copy(a.f) } else {
      POSTI[B.b](K, i, b, l); snoda(b, K, l); H.f.lerpVectors(a.f, b.f, B.u); const u = B.u, d = a.p.distanceTo(b.p); H.p.lerpVectors(a.p, b.p, u); H.p.addScaledVector(B.b === 'zaino' || B.a === 'zaino' ? K.s : K.f, Math.sin(Math.PI * u) * (B.b === 'zaino' || B.a === 'zaino' ? 0.2 : Math.min(0.07, d * 0.18))); H.q.slerpQuaternions(a.q, b.q, u); H.polo.lerpVectors(a.g, b.g, u) }
    if (this.raccordo > 0 && this.raccordo < 1) { const u = morbida(this.raccordo); H.p.lerpVectors(this.da[i].p, H.p, u); H.q.copy(OQ.copy(this.da[i].q).slerp(H.q, u)); H.polo.lerpVectors(this.da[i].g, H.polo, u) }
    H.g = H.polo; snoda(H, K, l)
    H.presa = B.presa; H.k = this.k; return H
  }
  /** Il corpo: braccia, petto che si riempie, testa che va incontro alla canna. Si mette dopo le altre pose. */
  posa(p) {
    if (!this.ora) return p; const k = this.k, prima = p.tiene, T = this.tiro, f = this.fiato, tosse = this.tosse > 0 ? Math.sin(this.tosse * 23) * Math.min(1, this.tosse * 3) : 0, sale = this.sbuffo ? Math.sin(Math.PI * Math.min(1, this.sbuffo.u * 1.3)) : 0
    p.braccia = { ...p.braccia }; p.bustoAvanti = (p.bustoAvanti ?? 0) * (1 - 0.45 * k) - 3.2 * f * k + (4 + 5 * tosse) * (this.tosse > 0 ? 1 : 0); p.testaS = (p.testaS ?? 0) + k * (4 * f + 9 * sale - (this.stato.fiamma ? 5 : 0)) - (this.tosse > 0 ? 9 + 5 * tosse : 0); p.uovo = (p.uovo ?? 0) * (1 - k)
    p.ciondola = [k, k]; const q = morbida(this.stato.bastoni ? this.t / 0.4 : 1 - (this.t - this.ora.dura + 0.5) / 0.45); p.sparisce = [0, 1].map((i) => Math.max(p.sparisce?.[i] ?? 0, q)); p.mani = [0, 1].map((i) => battuta(this.ora.mani[i], this.t).presa)
    p.tiene = (tu, petto, destra, su, fronte) => { const K = this.leggi(tu, petto, destra, su, fronte); if (k < 0.001) return prima?.(tu, petto, destra, su, fronte) ?? [NIENTE, NIENTE]; return [this.mano(0, K), this.mano(1, K)] }; return p
  }
  /** Dopo la posa: ogni cosa sta nella mano vera, o fra le labbra. o: { canna, accendino, guanti, scatoletta, monete, bustina } gruppi già dentro tu.gruppo. */
  segui(tu, o) {
    const s = this.stato, D = tu.dita; if (!D?.pronte) return; const su = (g, si, i, nome) => { if (!g) return; g.visible = !!si; if (si) { D.dove(i, nome, M); M.decompose(g.position, g.quaternion, g.scale) } }
    if (s.canna === 'labbra') { const K = this.K; if (!tu.viso?.labbra(K.L)) return; POSTI.bocca(K, 1, this.a, 1); const P = D.posto(1, 'spinello'); N.compose(this.a.p, this.a.q, UNO); if (P) N.multiply(P); o.canna.visible = true; N.decompose(o.canna.position, o.canna.quaternion, o.canna.scale) } else if (s.canna !== 'aria') su(o.canna, s.canna === 'mano', 1, 'spinello')
    su(o.accendino, s.accendino, 0, 'accendino'); su(o.guanti, s.guanti, 0, 'paioGuanti'); su(o.scatoletta, s.scatoletta, 0, 'scatoletta'); su(o.bustina, s.bustina === 'mano', 1, 'bustina'); su(o.monete, s.monete === 'mano', 0, 'monetine') // quando le ha prese lui, sono le sue a vedersi
  }
  /** Quanto manca, in metri, fra la bocca della canna e le labbra: serve alle prove. */
  scarto(tu, canna) { return tu.viso?.labbra(OF) ? canna.position.distanceTo(OF) : NaN }
}
const OQ = Q()
