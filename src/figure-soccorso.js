// Le figure di chi è a terra senza sci e di chi lo aiuta, con lo stesso corpo della gente in pista (folla.js). L'ordine è quello di S.
// Gli sci qui non sono ai piedi: stanno piantati a croce più a monte o coricati lì accanto (soccorsi-pista.js), e quelli della figura finiscono sotto la neve.
import { officina as O } from './folla.js'

const { V, lato, euler, inclina, mano, piede } = O
const SUOLA = O.SUOLA - 0.045 // la suola tocca la neve: sotto non ci sono gli sci
export const S = { piedi: 0, seduto: 1, dolore: 2, supino: 3, ginocchio: 4, parla: 5, croceA: 6, croceB: 7, porge: 8, china: 9, passoA: 10, passoB: 11, chiama: 12 }
export const QUANTE_S = Object.keys(S).length
/** Sci e bastoni della figura: sotto la neve. */
const via = (J) => { J.sci = [0, 1].map((i) => ({ p: V(lato(i) * 0.2, -0.9, 0), q: euler(0, 0, 0) })); J.bastoni = [0, 1].map((i) => ({ p: V(lato(i) * 0.12, -0.9, -0.4), d: V(0, 0, 1) })) }
const scarponi = (a, b) => [a, b].map((q) => ({ ...piede(...q), sci: true }))
const figura = ({ avanti = 0, fianco = 0, giro = 0, anca, piedi, ginocchia, braccia, testa = [0, 0, 0] }) => ({ ...inclina(avanti, fianco, giro), anca: V(...anca), piedi: scarponi(...piedi), ginocchia: ginocchia.map((g) => V(...g)), braccia, testa, senzaZaino: false, rifinisci: via })
const RITTI = [[0.13, SUOLA, 0.02, 0.12], [-0.13, SUOLA, -0.02, -0.12]], DRITTE = [[0.1, 0, 1], [-0.1, 0, 1]]
// un ginocchio nella neve, l'altro piede davanti
const INGINOCCHIO = { anca: [0, 0.5, -0.04], piedi: [[0.17, SUOLA, 0.3, 0.1], [-0.15, 0.13, -0.44, -0.05, 1.15]], ginocchia: [[0.25, 0.7, 1], [-0.12, -0.75, 0.8]] }

/** Chi ha la tavola: le stesse mosse, con la tavola sotto la neve al posto degli sci. */
const viaTavola = (J) => { J.tavola = { p: V(0, -0.9, 0), q: euler(0, 0, 0), sotto: true } }
export const mosseSoccorso = (C) => (C?.tavola ? MOSSE_S.map((f) => () => ({ ...f(), rifinisci: viaTavola })) : MOSSE_S)
const MOSSE_S = [
  () => figura({ avanti: 5, anca: [0, 0.95, -0.02], piedi: RITTI, ginocchia: DRITTE, braccia: [mano(0, 0.27, 0.86, 0.12), mano(1, 0.27, 0.86, 0.12)] }),
  // seduto nella neve, una mano dietro che regge, l'altra sul ginocchio
  () => figura({ avanti: -16, anca: [0, 0.15, -0.4], piedi: [[0.19, 0.11, 0.36, 0.25, -0.45], [-0.16, SUOLA, 0.1, -0.1]], ginocchia: [[0.25, 1, 0.2], [-0.1, 1, 0.3]], braccia: [mano(0, 0.34, 0.07, -0.6, [1, 0.4, -0.3]), mano(1, 0.13, 0.42, -0.02, [1, 0.3, -0.2])], testa: [0.12, -0.15, 0.05] }),
  // piegato sul ginocchio che fa male
  () => figura({ avanti: 24, anca: [0, 0.15, -0.36], piedi: [[0.2, 0.11, 0.4, 0.3, -0.45], [-0.16, SUOLA, 0.12, -0.1]], ginocchia: [[0.25, 1, 0.2], [-0.1, 1, 0.3]], braccia: [mano(0, 0.24, 0.3, 0.05, [1, 0.1, -0.3]), mano(1, 0.02, 0.33, 0.06, [1, 0.3, 0])], testa: [0.35, 0.1, 0.06] }),
  // steso sulla slitta
  () => ({ ...figura({ anca: [0, 0.13, 0], piedi: [[0.09, 0.14, 0.82, 0.1, -1.35], [-0.09, 0.14, 0.82, -0.1, -1.35]], ginocchia: [[0.1, 1, 0], [-0.1, 1, 0]], braccia: [mano(0, 0.07, 0.31, -0.24, [1, 0.1, -0.1]), mano(1, 0.05, 0.33, -0.18, [1, 0.1, -0.1])], testa: [0.32, 0, 0] }), su: V(0, 0.12, -0.99).normalize(), fr: V(0, 0.99, 0.12).normalize() }),
  () => figura({ avanti: 27, ...INGINOCCHIO, braccia: [mano(0, 0.13, 0.70, 0.47, [1, -0.3, -0.3]), mano(1, 0.15, 0.50, 0.49, [1, -0.1, -0.3])], testa: [0.14, 0.06, 0.05] }) /* le mani sulla spalla e sul braccio di chi è seduto lì accanto */,
  () => figura({ avanti: 17, giro: -8, ...INGINOCCHIO, braccia: [mano(0, 0.14, 0.66, 0.46, [1, -0.3, -0.3]), mano(1, 0.26, 1.02, 0.46, [1, -0.5, -0.2])], testa: [0.05, -0.18, 0.08] }),
  // il segno a chi arriva da monte: braccia incrociate in alto, poi aperte
  () => figura({ avanti: -2, anca: [0, 0.95, -0.02], piedi: [[0.2, SUOLA, 0.02, 0.15], [-0.2, SUOLA, -0.02, -0.15]], ginocchia: DRITTE, braccia: [mano(0, -0.13, 1.98, 0.2, [1, 0.1, 0.2]), mano(1, -0.13, 1.96, 0.24, [1, 0.1, 0.2])], testa: [-0.08, 0, 0] }),
  () => figura({ avanti: -1, anca: [0, 0.94, -0.02], piedi: [[0.2, SUOLA, 0.02, 0.15], [-0.2, SUOLA, -0.02, -0.15]], ginocchia: DRITTE, braccia: [mano(0, 0.62, 1.72, 0.12, [1, -0.3, 0]), mano(1, 0.62, 1.72, 0.12, [1, -0.3, 0])], testa: [-0.05, 0, 0] }),
  // dà la mano per tirarlo su
  () => figura({ avanti: 30, anca: [0, 0.86, -0.16], piedi: [[0.17, SUOLA, 0.2, 0.05], [-0.17, SUOLA, -0.16, -0.2]], ginocchia: [[0.12, 0, 1], [-0.12, 0, 1]], braccia: [mano(0, 0.12, 0.82, 0.62, [1, -0.2, -0.3]), mano(1, 0.05, 0.84, 0.66, [1, -0.2, -0.3])], testa: [0.08, 0, 0] }),
  // chino sugli attacchi
  () => figura({ avanti: 62, anca: [0, 0.68, -0.3], piedi: RITTI, ginocchia: [[0.3, 0, 1], [-0.3, 0, 1]], braccia: [mano(0, 0.17, 0.34, 0.24, [1, 0, -0.3]), mano(1, 0.13, 0.3, 0.2, [1, 0, -0.3])], testa: [0.2, 0, 0] }),
  // due passi con gli scarponi, pesanti
  () => figura({ avanti: 11, giro: 5, anca: [0.03, 0.93, 0], piedi: [[0.12, SUOLA, 0.26, 0.05, -0.22], [-0.12, 0.14, -0.26, -0.05, 0.4]], ginocchia: DRITTE, braccia: [mano(0, 0.27, 0.9, -0.12), mano(1, 0.25, 0.98, 0.3)] }),
  () => figura({ avanti: 11, giro: -5, anca: [-0.03, 0.93, 0], piedi: [[0.12, 0.14, -0.26, 0.05, 0.4], [-0.12, SUOLA, 0.26, -0.05, -0.22]], ginocchia: DRITTE, braccia: [mano(0, 0.25, 0.98, 0.3), mano(1, 0.27, 0.9, -0.12)] }),
  // al telefono, in ginocchio accanto
  () => figura({ avanti: 12, ...INGINOCCHIO, braccia: [mano(0, 0.18, 0.5, 0.42, [1, 0, -0.4]), mano(1, 0.13, 1.1, 0.12, [1, -0.6, 0.1])], testa: [0.12, 0.2, -0.14] }),
]
/** Chi viene col toboga: rosso, una banda gialla sul petto e sulle gambe, casco bianco. Nessuno stemma. */
export const SOCCORSO = (parte, k) => {
  const Q = O.PARTE, ROSSO = '#c8201c', SCURO = '#5a0f12', GIALLO = '#f0c419', NERO = '#17191e'
  switch (parte) {
    case Q.busto: { const b = k >> 1; return b === 0 ? SCURO : b === 3 ? GIALLO : ROSSO }
    case Q.braccio: return k === 2 ? GIALLO : ROSSO
    case Q.gamba: return (k >> 1) === 1 ? GIALLO : NERO
    case Q.collo: return SCURO
    case Q.casco: return k === 1 ? ROSSO : '#f1f3f5'
    case Q.guanto: return NERO
    case Q.zaino: return SCURO
  }
  return null
}
/** Il materiale di chi porta una divisa: gli stessi vestiti di folla.js, coi colori suoi. */
export const inDivisa = (i, divisa) => ({ ...O.vestito(i * 5 + 2), fantasia: 0, divisa })
export const stoffaDivisa = (P) => O.materialePersona(P)
