// Le mosse di chi ha paura, di chi è colpito e dei carabinieri, con lo stesso corpo della gente in pista (folla.js).
// Ogni mossa è una forma; chi le usa passa morbido dall'una all'altra. L'ordine è quello di P.
import * as THREE from 'three'
import { altrove, officina as O } from './folla.js'
import { mosseSoccorso } from './figure-soccorso.js'
import { calma } from './qualita.js'

const { V, SUOLA, lato, euler, inclina, mano, dirs, posaSci, posaTavola, fermoSci, fermoTavola, sedutoTavola, cadutaTavola, conSci, piediSci, impugnati, piantati } = O
export const P = { sci: 0, destra: 1, sinistra: 2, uovo: 3, fermo: 4, testa: 5, bassa: 6, urla: 7, filmaA: 8, filmaB: 9, telA: 10, telB: 11, maniSu: 12, indietro: 13, voloI: 14, supino: 15, supinoB: 16, avanti: 17, voloA: 18, prono: 19, pronoB: 20, cede: 21, fianco: 22, fiancoB: 23, seduto: 24, zoppoA: 25, zoppoB: 26, fugaA: 27, fugaB: 28, volta: 29, spingeA: 30, spingeB: 31, alt: 32, mira: 33, rincula: 34, manette: 35, radio: 36, miraSci: 37, guida: 38, passeggero: 39, indicaS: 40, indicaD: 41 }
export const QUANTE = 32, SERVIZIO = 42

const SPORT = { piega: 52, avanti: 30 }
/** Bastoni lasciati cadere: sotto la neve, così non si vedono (quelli veri restano dov'erano: panico.js). */
const senza = (J) => (J.bastoni = [0, 1].map((i) => ({ p: V(lato(i) * 0.12, -0.5, -0.4), d: V(0, 0, 1) })))
const penzola = (J) => (J.bastoni = [0, 1].map((i) => ({ p: J.mani[i].clone(), d: V(lato(i) * 0.12, -1, -0.12) })))
/** Fermo sugli sci, con busto, bacino e braccia a piacere. */
const ritto = ({ avanti = 7, fianco = 0, giro = 0, anca = [0, 0.95, -0.03], braccia, testa = [0, 0, 0], bastoni = senza, larghi = 0.14 }) => ({ ...inclina(avanti, fianco, giro), anca: V(...anca), piedi: piediSci().map((f, i) => ({ ...f, p: V(lato(i) * larghi, f.p.y, f.p.z) })), ginocchia: [V(0.12, 0, 1), V(-0.12, 0, 1)], braccia, testa, senzaZaino: false, rifinisci: (J) => { conSci(J); bastoni(J) } })
/** Un corpo a terra o in volo: tutto per punti. Il primo piede è il sinistro (+x). Gli sci seguono gli scarponi e non entrano nella neve. */
const libero = ({ anca, su, fr, piedi, punte, ginocchia, mani, gomiti = [[0.6, 0.4, -0.3], [-0.6, 0.4, -0.3]], testa = [0, 0, 0], sganciati = [0, 0], aste = null }) => {
  const v = (a) => V(a[0], a[1], a[2]), s = v(su).normalize(), f = v(fr), x = V().crossVectors(s, f).normalize(), verso = (u, a) => { const U = u.clone().normalize(), X = V().crossVectors(U, a).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, U, V().crossVectors(X, U))) }
  return {
    anca: v(anca), su: s, fr: V().crossVectors(x, s).normalize(), assB: x, piedi: piedi.map((q) => ({ p: v(q), q: null, sci: true })), ginocchia: ginocchia.map(v), braccia: mani.map((m, i) => ({ m: v(m), g: v(gomiti[i]) })), qTesta: verso(s, f).multiply(euler(...testa)), senzaZaino: false,
    prima: (J) => J.piedi.forEach((q, i) => { const a = v(punte[i]).normalize(), t = J.ginocchia[i].clone().sub(q.p).normalize().addScaledVector(a, -0.3); t.addScaledVector(a, -t.dot(a)); if (t.lengthSq() < 0.01) t.set(0, 1, 0).addScaledVector(a, -a.y); q.q = verso(t, a) }),
    rifinisci: (J) => {
      J.sci = J.piedi.map((q, i) => { let p = q.p.clone().add(V(0, -SUOLA, 0).applyQuaternion(q.q)), r = q.q.clone(); if (sganciati[i]) { p = V(...sganciati[i].slice(0, 3)); r = euler(0, sganciati[i][3], 0) } let sotto = 0; for (const z of [-0.78, 0, 0.85]) sotto = Math.min(sotto, V(0, 0, z).applyQuaternion(r).y + p.y); p.y -= sotto; return { p, q: r } })
      if (aste) J.bastoni = aste.map((a, i) => { const p = a.mano ? J.mani[i].clone() : v(a.p), d = v(a.d).normalize(), y = p.y + d.y * 1.1; if (y < 0.02) d.y += (0.02 - y) / 1.1; return { p, d } }); else senza(J)
    },
  }
}
const TERRA = [{ p: [0.95, 0.045, 0.3], d: [0.4, 0, -1] }, { p: [-0.9, 0.045, -0.1], d: [-0.5, 0, 1] }], MANO = [{ mano: 1, d: [0.5, -0.2, -0.9] }, { mano: 1, d: [-0.5, -0.2, -0.9] }]

const cadute = () => [
  // ── colpito davanti: il petto scappa indietro, le gambe restano; poi di schiena, braccia larghe
  () => libero({ anca: [0, 0.72, -0.12], su: [0.06, 0.95, -0.34], fr: [0.05, 0.3, 0.95], piedi: [[0.16, SUOLA, 0.02], [-0.16, SUOLA, 0]], punte: [[0.05, 0.02, 1], [-0.05, 0, 1]], ginocchia: [[0.2, 0.2, 1], [-0.2, 0.2, 1]], mani: [[0.5, 1.2, 0.3], [-0.16, 1.12, 0.2]], testa: [-0.35, 0.1, 0], aste: MANO }),
  () => libero({ anca: [0, 0.42, -0.42], su: [0.05, 0.5, -0.86], fr: [0, 0.86, 0.5], piedi: [[0.2, 0.36, 0.22], [-0.18, 0.24, 0.28]], punte: [[0.12, 0.55, 0.82], [-0.1, 0.4, 0.9]], ginocchia: [[0.2, 1, 0.4], [-0.2, 1, 0.4]], mani: [[0.72, 0.95, -0.4], [-0.68, 1.0, -0.35]], testa: [0.3, 0, 0], aste: MANO }),
  () => libero({ anca: [0, 0.14, -0.35], su: [0.08, 0.06, -1], fr: [0.05, 1, 0.06], piedi: [[0.24, 0.13, 0.42], [-0.26, 0.15, 0.34]], punte: [[0.5, 0.75, 0.4], [-0.6, 0.6, 0.45]], ginocchia: [[0.35, 1, 0.1], [-0.3, 1, 0.15]], mani: [[0.66, 0.08, -0.72], [-0.12, 0.27, -0.62]], gomiti: [[0.4, 0.3, 0.5], [-1, 0.2, 0.2]], testa: [-0.05, 0.45, 0], sganciati: [0, [-0.75, 0.012, 0.1, 0.9]], aste: TERRA }),
  () => libero({ anca: [0.02, 0.14, -0.35], su: [0.1, 0.12, -1], fr: [0.08, 1, 0.1], piedi: [[0.2, 0.13, 0.12], [-0.26, 0.15, 0.34]], punte: [[0.1, 0.05, 1], [-0.6, 0.6, 0.45]], ginocchia: [[0.15, 1, 0.1], [-0.3, 1, 0.15]], mani: [[0.12, 0.31, -0.56], [-0.13, 0.29, -0.6]], gomiti: [[1, 0.2, 0.2], [-1, 0.2, 0.2]], testa: [0.35, -0.35, 0], sganciati: [0, [-0.75, 0.012, 0.1, 0.9]], aste: TERRA }),
  // ── colpito da dietro: la schiena si inarca, poi giù di faccia
  () => libero({ anca: [0, 0.74, 0.12], su: [-0.05, 0.98, 0.1], fr: [0, -0.1, 1], piedi: [[0.16, SUOLA, 0], [-0.16, SUOLA, -0.04]], punte: [[0.05, 0, 1], [-0.05, 0, 1]], ginocchia: [[0.15, 0, 1], [-0.15, 0, 1]], mani: [[0.55, 1.22, -0.02], [-0.55, 1.26, 0.02]], gomiti: [[0.6, -0.2, -0.8], [-0.6, -0.2, -0.8]], testa: [-0.55, 0, 0], aste: MANO }),
  () => libero({ anca: [0, 0.42, 0.28], su: [0, 0.32, 0.95], fr: [0, -0.95, 0.32], piedi: [[0.2, 0.3, -0.3], [-0.2, 0.18, -0.26]], punte: [[0.1, -0.35, 0.9], [-0.1, -0.2, 0.95]], ginocchia: [[0.2, -0.2, 1], [-0.2, -0.2, 1]], mani: [[0.42, 0.42, 1.05], [-0.46, 0.5, 0.98]], gomiti: [[1, 0.3, 0], [-1, 0.3, 0]], testa: [-0.5, 0, 0], aste: MANO }),
  () => libero({ anca: [0, 0.15, 0.1], su: [0.06, 0.02, 1], fr: [0.04, -1, 0.02], piedi: [[0.3, 0.12, -0.68], [-0.24, 0.12, -0.62]], punte: [[0.9, -0.25, -0.35], [-0.9, -0.2, -0.4]], ginocchia: [[0.3, -0.5, 0.4], [-0.3, -0.5, 0.4]], mani: [[0.52, 0.08, 0.82], [-0.3, 0.08, 0.3]], gomiti: [[1, 0.5, 0.1], [-1, 0.6, -0.2]], testa: [-0.12, 0.95, 0], sganciati: [[0.8, 0.012, -0.3, -0.7], 0], aste: TERRA }),
  () => libero({ anca: [0, 0.16, 0.1], su: [0.06, 0.2, 0.98], fr: [0.04, -0.98, 0.2], piedi: [[0.3, 0.12, -0.68], [-0.3, 0.14, -0.35]], punte: [[0.9, -0.25, -0.35], [-0.9, -0.2, -0.4]], ginocchia: [[0.3, -0.5, 0.4], [-1, 0.2, 0.5]], mani: [[0.4, 0.08, 0.9], [-0.36, 0.08, 0.52]], gomiti: [[1, 0.5, 0.1], [-1, 0.6, -0.2]], testa: [-0.55, 0.3, 0], sganciati: [[0.8, 0.012, -0.3, -0.7], 0], aste: TERRA }),
  // ── la gamba sinistra cede: giù sul fianco sinistro, mani sulla coscia
  () => libero({ anca: [0.12, 0.6, -0.08], su: [0.38, 0.88, 0.28], fr: [0, -0.3, 0.95], piedi: [[0.12, SUOLA, -0.06], [-0.2, SUOLA, 0.1]], punte: [[0.25, 0, 1], [-0.05, 0, 1]], ginocchia: [[0.6, -0.2, 0.8], [-0.2, 0.2, 1]], mani: [[0.28, 0.62, 0.22], [-0.7, 1.1, 0.1]], gomiti: [[1, 0.2, 0], [-1, 0.2, 0]], testa: [0.2, 0, 0.2], aste: MANO }),
  () => libero({ anca: [0.28, 0.17, -0.12], su: [0.86, 0.22, -0.42], fr: [0.1, 0.35, 0.93], piedi: [[-0.12, 0.13, 0.42], [-0.22, 0.2, 0.05]], punte: [[-0.35, 0.05, 0.93], [-0.5, 0.05, 0.85]], ginocchia: [[0.5, 0.4, 1], [0.1, 1, 0.6]], mani: [[0.2, 0.2, 0.3], [0.1, 0.36, 0.22]], gomiti: [[0.4, -0.2, 1], [-0.2, 1, 0.3]], testa: [0.35, -0.1, 0.1], sganciati: [0, [-0.9, 0.012, -0.2, 0.5]], aste: TERRA }),
  () => libero({ anca: [0.28, 0.17, -0.12], su: [0.8, 0.4, -0.42], fr: [0.1, 0.35, 0.93], piedi: [[-0.2, 0.13, 0.5], [-0.2, 0.24, 0.12]], punte: [[-0.35, 0.05, 0.93], [-0.5, 0.05, 0.85]], ginocchia: [[0.5, 0.4, 1], [0.1, 1, 0.6]], mani: [[0.14, 0.24, 0.36], [0.06, 0.38, 0.28]], gomiti: [[0.4, -0.2, 1], [-0.2, 1, 0.3]], testa: [-0.2, 0.3, 0.1], sganciati: [0, [-0.9, 0.012, -0.2, 0.5]], aste: TERRA }),
  // seduto che si tiene la coscia
  () => libero({ anca: [0, 0.16, -0.4], su: [0, 0.94, 0.12], fr: [0, -0.12, 0.99], piedi: [[0.2, 0.13, 0.4], [-0.2, 0.13, 0.06]], punte: [[0.25, 0.35, 0.95], [-0.2, 0.1, 1]], ginocchia: [[0.15, 1, 0.2], [-0.25, 1, 0.1]], mani: [[0.17, 0.33, 0.02], [0.05, 0.34, -0.03]], gomiti: [[1, 0.2, -0.3], [-1, 0.3, 0]], testa: [0.35, 0.1, 0], sganciati: [0, [-0.8, 0.012, -0.1, 0.4]], aste: TERRA }),
]
const zoppo = (k) => { const p = posaSci({ piega: 34 + 12 * k, avanti: 40, braccia: [[0.4, -0.78, 0.46], [0.02, -0.05, 1]] }); p.braccia = [mano(0, 0.15, 0.7, 0.2, [1, 0.2, -0.4]), mano(1, 0.34, 1.02 - 0.12 * k, 0.4 - 0.34 * k)]; p.testa = [0.15, 0, 0.1]; p.anca.x -= 0.07; const f = p.rifinisci; p.rifinisci = (J) => { f?.(J); conSci(J); J.bastoni = [{ p: V(0.12, -0.5, -0.4), d: V(0, 0, 1) }, { p: J.mani[1].clone(), d: V(-0.1, -0.9, -0.25 - 0.4 * k) }] }; return p }
const inFuga = (braccia, extra = {}, asta = senza) => { const p = posaSci({ ...SPORT, piega: 58, avanti: 36, ...extra }); p.braccia = braccia; if (extra.testa) p.testa = extra.testa; const f = p.rifinisci; p.rifinisci = (J) => { f?.(J); J.sci ?? conSci(J); asta(J) }; return p }

export const mosseSpavento = () => [
  () => posaSci(SPORT), () => posaSci({ spigolo: 36, piega: 60, avanti: 32 }), () => posaSci({ spigolo: -36, piega: 60, avanti: 32 }), () => posaSci({ piega: 82, avanti: 50, braccia: [[0.3, -0.7, 0.64], [-0.2, 0.1, 0.97]] }), () => fermoSci({}),
  () => ritto({ avanti: 52, anca: [0, 0.6, -0.26], braccia: [mano(0, 0.12, 1.12, 0.42, [1, 0.2, 0.3]), mano(1, 0.12, 1.12, 0.42, [1, 0.2, 0.3])], testa: [0.45, 0, 0], larghi: 0.18 }),
  () => ritto({ avanti: 66, anca: [0, 0.44, -0.3], braccia: [mano(0, 0.13, 0.86, 0.56, [1, 0.3, 0.2]), mano(1, 0.12, 0.88, 0.55, [1, 0.3, 0.2])], testa: [0.55, 0.15, 0], larghi: 0.2 }),
  () => ritto({ avanti: 14, anca: [0, 0.9, -0.05], braccia: [mano(0, 0.13, 1.5, 0.3, [1, -0.6, 0]), mano(1, 0.13, 1.5, 0.3, [1, -0.6, 0])], testa: [-0.22, 0, 0] }),
  () => ritto({ avanti: 4, braccia: [mano(0, 0.07, 1.46, 0.42, [1, -0.8, 0]), mano(1, 0.07, 1.46, 0.42, [1, -0.8, 0])], testa: [0.02, 0, 0] }),
  () => ritto({ avanti: 9, giro: 22, anca: [0, 0.92, -0.04], braccia: [mano(0, 0.02, 1.4, 0.45, [1, -0.8, 0]), mano(1, 0.13, 1.41, 0.4, [1, -0.8, 0])], testa: [0.04, 0.3, 0.08] }),
  () => ritto({ avanti: 14, braccia: [mano(0, 0.3, 1.0, 0.2), mano(1, 0.13, 1.56, 0.1, [1, -0.5, 0.2])], testa: [0.12, 0, -0.14] }),
  () => ritto({ avanti: 12, giro: -18, braccia: [{ d: [V(0.55, -0.35, 0.72), V(0.1, 0.35, 0.93)] }, mano(1, 0.13, 1.56, 0.1, [1, -0.5, 0.2])], testa: [0.05, 0.35, -0.12] }),
  () => ritto({ avanti: 3, braccia: dirs([[0.72, 0.3, 0.25], [0.12, 0.97, 0.12]]), testa: [0.02, 0, 0] }),
  ...cadute(),
  () => zoppo(0), () => zoppo(1),
  () => inFuga(dirs([[0.8, 0.55, 0.2], [0.35, 0.85, 0.4]], [[0.75, 0.05, 0.5], [0.4, 0.75, 0.5]])), () => inFuga(dirs([[0.75, 0.05, 0.5], [0.4, 0.75, 0.5]], [[0.8, 0.55, 0.2], [0.35, 0.85, 0.4]])),
  () => inFuga(dirs([[0.5, -0.6, 0.55], [0.1, 0.1, 1]]), { piega: 62, torsione: 38, testa: [-0.05, 1.5, 0] }, penzola),
  () => inFuga(dirs([[0.3, -0.3, 0.9], [0.06, 0.2, 1]]), { piega: 30, avanti: 24 }, (J) => (J.bastoni = piantati(J, 0.34, 0.6))), () => inFuga(dirs([[0.35, -0.85, -0.3], [0.1, -0.75, -0.6]]), { piega: 62, avanti: 58 }, (J) => (J.bastoni = piantati(J, 0.36, -1.1))),
]
/** Chi ha la tavola: le stesse mosse, con i piedi legati. */
export const mosseSpaventoTavola = () => {
  const T = posaTavola, testa = [mano(0, 0.12, 0.88, 0.2, [1, 0.2, 0.3]), mano(1, 0.12, 0.88, 0.2, [1, 0.2, 0.3])], c = (n) => () => cadutaTavola(n), su = [{ d: [V(0.72, 0.3, 0.25), V(0.12, 0.97, 0.12)] }, { d: [V(-0.72, 0.3, 0.25), V(-0.12, 0.97, 0.12)] }]
  return [
    () => T({}), () => T({ taglio: 34, piega: 60, avanti: 12 }), () => T({ taglio: -34, piega: 66, avanti: 36 }), () => T({ piega: 84, avanti: 36 }), () => fermoTavola({}),
    () => sedutoTavola({ avanti: 46, braccia: testa, testa: [0.4, 0, 0] }), () => sedutoTavola({ avanti: 58, braccia: [mano(0, 0.12, 0.7, 0.28, [1, 0.3, 0.2]), mano(1, 0.12, 0.7, 0.28, [1, 0.3, 0.2])], testa: [0.5, 0.1, 0] }),
    () => fermoTavola({ avanti: 12, braccia: [mano(0, 0.13, 1.5, 0.3, [1, -0.6, 0]), mano(1, 0.13, 1.5, 0.3, [1, -0.6, 0])], testa: [-0.2, 0, 0] }), () => fermoTavola({ braccia: [mano(0, 0.07, 1.46, 0.42, [1, -0.8, 0]), mano(1, 0.07, 1.46, 0.42, [1, -0.8, 0])] }), () => fermoTavola({ avanti: 10, braccia: [mano(0, 0.02, 1.4, 0.45, [1, -0.8, 0]), mano(1, 0.13, 1.41, 0.4, [1, -0.8, 0])], testa: [0.04, 0.3, 0.08] }),
    () => fermoTavola({ avanti: 14, braccia: [mano(0, 0.3, 1, 0.2), mano(1, 0.13, 1.56, 0.1, [1, -0.5, 0.2])], testa: [0.12, 0, -0.14] }), () => fermoTavola({ avanti: 12, braccia: [{ d: [V(0.55, -0.35, 0.72), V(0.1, 0.35, 0.93)] }, mano(1, 0.13, 1.56, 0.1, [1, -0.5, 0.2])], testa: [0.05, 0.35, -0.12] }), () => fermoTavola({ avanti: 3, braccia: su }),
    c(0), c(1), c(2), c(2), c(0), c(1), c(2), c(3), c(0), c(1), c(2), c(3), () => sedutoTavola({ avanti: 24, braccia: [mano(0, 0.17, 0.35, 0.05, [1, 0.2, -0.3]), mano(1, -0.05, 0.36, 0.04, [1, 0.3, 0])], testa: [0.3, 0, 0] }),
    () => T({ piega: 34, avanti: 40 }), () => T({ piega: 48, avanti: 44 }), () => T({ piega: 60, avanti: 28, braccia: dirs([[0.8, 0.55, 0.2], [0.35, 0.85, 0.4]], [[0.75, 0.05, 0.5], [0.4, 0.75, 0.5]]) }), () => T({ piega: 60, avanti: 28, braccia: dirs([[0.75, 0.05, 0.5], [0.4, 0.75, 0.5]], [[0.8, 0.55, 0.2], [0.35, 0.85, 0.4]]) }), () => T({ piega: 62, avanti: 26 }), () => T({ piega: 30, avanti: 14 }), () => T({ piega: 66, avanti: 34 }),
  ]
}
/** Ai carabinieri servono le stesse cadute, più il mestiere. */
export const mosseServizio = () => [
  ...mosseSpavento(),
  () => ritto({ avanti: 6, giro: 8, braccia: [{ d: [V(0.18, 0.02, 0.98), V(0.02, 0.24, 0.97)] }, mano(1, 0.2, 0.9, 0.05, [1, 0.2, -0.6])], testa: [-0.02, 0, 0], larghi: 0.17 }),
  () => ritto({ avanti: 11, anca: [0, 0.89, -0.08], braccia: [mano(0, 0.015, 1.4, 0.56, [1, -0.7, 0]), mano(1, 0.03, 1.41, 0.58, [1, -0.6, 0])], testa: [0.06, 0, -0.06], larghi: 0.2 }),
  () => ritto({ avanti: 6, anca: [0, 0.89, -0.09], braccia: [mano(0, 0.015, 1.52, 0.5, [1, -0.7, 0]), mano(1, 0.03, 1.53, 0.52, [1, -0.6, 0])], testa: [0, 0, -0.06], larghi: 0.2 }),
  () => ritto({ avanti: 34, anca: [0, 0.84, -0.14], braccia: [mano(0, 0.09, 0.98, 0.52, [1, -0.3, -0.2]), mano(1, 0.09, 1.0, 0.52, [1, -0.3, -0.2])], testa: [0.2, 0, 0], larghi: 0.18 }),
  () => ritto({ avanti: 8, braccia: [mano(0, 0.1, 1.36, 0.2, [1, -0.6, -0.1]), mano(1, 0.3, 1.0, 0.2)], testa: [0.14, 0.3, 0.16], larghi: 0.16 }),
  () => inFuga([mano(0, 0.32, 0.98, 0.42), mano(1, 0.1, 1.3, 0.8, [1, -0.5, 0])], { piega: 56, avanti: 26 }, (J) => (J.bastoni = [0, 1].map((i) => ({ p: J.mani[i].clone(), d: V(lato(i) * 0.15, -0.55, -0.8) })))),
  () => ({ ...inclina(20), anca: V(0, 0.86, -0.34), piedi: [0, 1].map((i) => ({ p: V(lato(i) * 0.33, 0.46, 0), q: euler(0, 0, 0), sci: true })), ginocchia: [V(0.4, 0.5, 1), V(-0.4, 0.5, 1)], braccia: [mano(0, 0.33, 0.955, 0.0, [1, 0.25, -0.4]), mano(1, 0.33, 0.955, 0.0, [1, 0.25, -0.4])], testa: [0.02, 0, 0], senzaZaino: true, rifinisci: inSella }),
  () => ({ ...inclina(14), anca: V(0, 0.86, -0.36), piedi: [0, 1].map((i) => ({ p: V(lato(i) * 0.33, 0.46, 0), q: euler(0, 0, 0), sci: true })), ginocchia: [V(0.4, 0.5, 1), V(-0.4, 0.5, 1)], braccia: [mano(0, 0.33, 0.955, 0.0, [1, 0.25, -0.4]), mano(1, 0.06, 1.42, 0.28, [1, -0.5, 0])], testa: [0.05, 0, 0], senzaZaino: true, rifinisci: inSella }),
  // Accompagna il braccio con lo sguardo e carica lo sci verso l'uscita.
  ...[1,-1].map(s=>()=>ritto({
    avanti:9,fianco:5*s,giro:19*s,anca:[.044*s,.904,-.06],larghi:.17,
    braccia:[0,1].map(i=>lato(i)===s ? mano(i,.745,1.48,.21,[1,-.8,-.4]) : mano(i,.11,1.16,.29,[1,-.5,-.35])),
    testa:[-.04,.46*s,-.06*s]
  })),
]
/** In motoslitta gli sci stanno nella rastrelliera, coricati lungo il predellino. */
const inSella = (J) => { J.sci = [0, 1].map((i) => ({ p: V(lato(i) * 0.47, 0.4, -0.55), q: euler(0, 0, lato(i) * 1.45) })); J.bastoni = [0, 1].map((i) => ({ p: V(lato(i) * 0.44, 0.34, -1.1), d: V(0, 0, 1) })) }

/** Le serie di mosse, per nome: le costruisce l'operaio (folla.worker.js). Una forma da vicino sono un quarto di secondo di conti. */
export const SERIE = { spavento: (C) => (C.tavola ? mosseSpaventoTavola() : mosseSpavento()), servizio: () => mosseServizio(), soccorso: mosseSoccorso }
/** Prepara a poco a poco le forme per queste corporature: le fa l'operaio, o senza di lui si fanno qui, una mossa per volta. */
export async function preparaFigure(corpi, serie, mappa, finito = () => false) {
  for (const [nome, C] of corpi) for (let lod = 0; lod < 3; lod++) {
    if (finito()) return; let g = await altrove(serie, C, lod)
    if (!g) { const f = O.conMosseAdagio(C, SERIE[serie](C), lod); let r; while (!(r = f.next()).done) { await calma(); if (finito()) return } g = r.value }
    mappa.set(`${nome}:${lod}`, g)
  }
}
export const corpoDi = (i) => O.CORPI[i]
/** La divisa: blu notte, banda rossa sottile sul petto, sulle maniche e lungo i pantaloni, casco bianco. Nessuno stemma. */
export const DIVISA = (parte, k) => {
  const Q = O.PARTE, BLU = '#121d40', SCURO = '#0a1024', ROSSO = '#b8121c', BIANCO = '#eef1f4'
  switch (parte) {
    case Q.busto: { const b = k >> 1; return b === 0 ? SCURO : b === 4 ? ROSSO : BLU }
    case Q.braccio: return k === 1 ? ROSSO : k === 4 ? SCURO : BLU
    case Q.gamba: { const b = k >> 1; return b === 3 ? SCURO : k & 1 ? ROSSO : SCURO }
    case Q.collo: return SCURO
    case Q.casco: return k === 2 ? '#1a1d22' : k === 1 ? ROSSO : BIANCO
    case Q.maschera: return k === 0 ? '#2b2f38' : '#14171d'
    case Q.guanto: return '#15181e'
    case Q.scarpa: return k === 1 ? '#15181c' : '#22262d'
    case Q.sci: return k === 0 ? '#1b3a8c' : k === 1 ? '#15181d' : '#aab1ba'
    case Q.zaino: return SCURO
  }
  return null
}
