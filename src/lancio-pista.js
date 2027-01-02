// Il lancio con gli sci o la tavola ai piedi: i piedi restano dove sono, quindi il peso lo portano caviglie, ginocchia e bacino.
// Ci si carica (spalla destra indietro, peso dietro, la sinistra mira), poi partono in fila bacino, spalle, gomito e mano; la palla lascia
// le dita davanti al viso, il braccio finisce la corsa sul fianco opposto e il corpo si riprende. A piedi il lancio è in lancio.js.
import { Vector3 } from 'three'
import { ritmo, strada } from './lancio.js'

/** Secondi dal comando. carico: fin qui ci si carica (chi tiene la mira aspetta qui); parte: la palla lascia la mano; fine: si è tornati in posizione. */
export const TIRO = { carico: 0.42, parte: 0.58, fine: 1.5 }
const TEMPO = [[0, 0], [TIRO.carico, 0.17], [TIRO.parte, 0.3], [TIRO.fine, 1.1]] // i secondi veri contro quelli delle strade qui sotto: il caricamento si vede, la frustata resta svelta
const dolce = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const R = Math.PI / 180
// braccio e avambraccio, come direzioni nel verso di chi va: [secondi, destra, su, avanti]
const SOPRA = [[0, 0.5, -0.6, 0.35], [0.09, 0.78, -0.2, -0.2], [0.17, 0.8, 0.14, -0.56], [0.25, 0.88, 0.3, -0.06], [0.32, 0.55, 0.42, 0.7], [0.41, 0.2, -0.04, 0.96], [0.56, -0.16, -0.6, 0.74], [0.8, 0, -0.75, 0.6], [1.1, 0.3, -0.75, 0.5]]
const SOTTO = [[0, -0.1, 0.5, 0.8], [0.09, 0.2, 0.88, 0.25], [0.17, 0.2, 0.95, -0.24], [0.24, 0.25, 0.86, -0.3], [0.31, 0.4, 0.58, 0.7], [0.41, -0.26, -0.2, 0.93], [0.56, -0.62, -0.5, 0.56], [0.8, -0.4, -0.2, 0.85], [1.1, 0, -0.2, 0.97]]
// in tavola il petto è già di fianco: la stessa frustata, con l'avambraccio un soffio dopo, se no il gomito scatta
const SOPRA_T = [[0, 0.5, -0.6, 0.35], [0.09, 0.78, -0.2, -0.2], [0.17, 0.8, 0.14, -0.56], [0.25, 0.88, 0.3, -0.06], [0.32, 0.6, 0.44, 0.66], [0.41, 0.2, -0.04, 0.96], [0.56, -0.16, -0.6, 0.74], [0.8, 0, -0.75, 0.6], [1.1, 0.3, -0.75, 0.5]]
const SOTTO_T = [[0, -0.1, 0.5, 0.8], [0.09, 0.2, 0.88, 0.25], [0.17, 0.2, 0.95, -0.24], [0.25, 0.16, 0.84, -0.35], [0.32, 0.25, 0.7, 0.68], [0.41, -0.26, -0.2, 0.93], [0.56, -0.62, -0.5, 0.56], [0.8, -0.4, -0.2, 0.85], [1.1, 0, -0.2, 0.97]]
const MIRA = [[-0.34, 0.12, 0.93], [0.08, 0.16, 0.98]], TIRA = [[-0.72, -0.64, -0.2], [0.2, 0.1, 0.97]]

/** I pezzi del gesto all'istante u (null: nessun lancio). Chi tiene il braccio carico resta fermo a u <= carico. largo: quanto è ampio; stretto: 1 con un muro dietro la spalla. */
export function tempi(u, { largo = 1, stretto = 0 } = {}) {
  if (!(u > 0) || u >= TIRO.fine) return null
  u = ritmo(TEMPO, u); const dopo = 1 - dolce(0.54, 1.1, u), c = dolce(0, 0.17, u) * (1 - dolce(0.17, 0.28, u)) * largo * (1 - 0.6 * stretto)
  return { u, c, stretto, anca: dolce(0.14, 0.26, u) * dopo, spalla: dolce(0.17, 0.33, u) * dopo, via: dolce(0.2, 0.33, u) * dopo, giu: dolce(0.3, 0.52, u) * dopo, k: dolce(0, 0.165, u) * (1 - dolce(0.58, 1.1, u)), mira: dolce(0, 0.15, u) * (1 - dolce(0.16, 0.32, u)), tira: dolce(0.16, 0.34, u) * (1 - dolce(0.45, 0.95, u)) }
}
/** Quello che il gioco chiama: sci o tavola, la stessa persona. */
export function lanciaInPista(p, d, T) { if (!T) return; if (d.attrezzo === 'tavola') { braccia(p, T, true, d.guardia === 'goofy' !== !!d.fakie ? 0.08 : 0.8); p.lancio = T } else lanciaSci(p, T) }
const mischia = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)

/** Sugli sci: cambia la posa p sul posto. T: tempi(). */
export function lanciaSci(p, T) {
  if (!T) return; const { c, anca, spalla, via, giu } = T, w = 1 - 0.45 * (p.uovo ?? 0), giro = (-40 * c + 27 * spalla + 13 * giu) * w
  p.giroSpalle = (p.giroSpalle ?? 0) + giro; // la testa ha il suo verso e resta sul bersaglio
  p.bustoAvanti = (p.bustoAvanti ?? 27) + (-12 * c + 13 * via + 11 * giu) * w; p.testaS = (p.testaS ?? 0) + (-6 * c + 9 * via + 8 * giu) * w
  p.avanti = (p.avanti ?? 0) - 7 * c + 6 * anca; p.piega = (p.piega ?? 45) + 20 * c - 7 * anca * (1 - giu) + 20 * giu
  p.angolazione = (p.angolazione ?? 0) - 6 * c + 8 * via
  braccia(p, T)
}
/** Le braccia. tavola: quelle di partenza le mette tavola-posa.js, qui va la meta intera; altra: quanto lavora la sinistra (col destro davanti sta dietro, e fa meno strada). */
function braccia(p, T, tavola = false, altra = 0.9) {
  const B = { ...(p.braccia ?? {}) }, a = strada(tavola ? SOPRA_T : SOPRA, T.u, []), b = strada(tavola ? SOTTO_T : SOTTO, T.u, [])
  if (T.stretto) { const q = T.stretto; for (const V of [a, b]) { V[0] *= 1 - 0.45 * q * (V[0] > 0); if (V[2] < 0) V[2] *= 1 - 0.9 * q } } // un muro dietro: il gomito resta davanti, si tira di polso
  if (tavola && altra > 0.5) b[0] += 0.5 * dolce(0, 0.25, T.u) * (1 - dolce(0.26, 0.38, T.u)) // col petto già girato la mano passerebbe addosso al casco: l'avambraccio sta più largo
  const k = tavola ? 1 : T.k, s = altra * Math.max(T.mira, T.tira); B.sopraD = mischia(B.sopraD ?? a, a, k); B.sottoD = mischia(B.sottoD ?? b, b, k)
  if (tavola) { const q = T.tira / (T.mira + T.tira || 1); B.sopraS = mischia(MIRA[0], TIRA[0], q); B.sottoS = mischia(MIRA[1], TIRA[1], q) }
  else for (const [V, k] of [[MIRA, T.mira * altra], [TIRA, T.tira * altra]]) if (k > 0) { B.sopraS = mischia(B.sopraS ?? V[0], V[0], k); B.sottoS = mischia(B.sottoS ?? V[1], V[1], k) }
  p.braccia = B; p.appeso = [Math.max(s, p.appeso?.[0] ?? 0), Math.max(T.k, p.appeso?.[1] ?? 0)]
}

const X = new Vector3()
/** In tavola si è già di fianco. Con il sinistro davanti il busto si apre dal lato verso il bersaglio; col destro davanti prima ci si volta
    col petto a valle, poi la spalla destra torna avanti. o: bacino (a), busto (su), petto (fr) nel verso di chi va; F: +1 petto a destra. Torna i gradi di busto, + = verso destra. */
export function lanciaTavola(o, T, F) {
  if (!T) return 0; const { c, anca, spalla, via, giu } = T, g = F > 0 ? 14 * c - 50 * spalla - 16 * giu : 44 * c + 16 * spalla - 22 * giu
  o.a.z += 0.085 * c - 0.12 * anca; o.a.y -= 0.05 * c + 0.07 * giu; o.su.z += 0.13 * c - 0.16 * via - 0.14 * giu; o.su.x -= 0.06 * via * F; o.su.normalize()
  X.copy(o.su); for (const m of o.m) m.sub(o.a).applyAxisAngle(X, -g * R).add(o.a); for (const v of o.g) v.applyAxisAngle(X, -g * R) // le braccia vanno col busto
  o.fr.applyAxisAngle(X, -g * R); o.fr.addScaledVector(o.su, -o.fr.dot(o.su)).normalize()
  T.gira = (Math.atan2(o.fr.x, -o.fr.z) - (40 * c - 27 * spalla - 13 * giu) * R) * (F > 0 ? 0.85 - 0.5 * via : 0.3) // le direzioni del braccio sono scritte per chi guarda a valle: seguono il petto
  return g
}
