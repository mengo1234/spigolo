// Angolazione degli sci paralleli. La semionda segue la traiettoria già
// disegnata in AltriSciatori. Non ha un tempo proprio e non guida lo sciatore.
import { Euler, Quaternion } from 'three'
import { INDICE } from './persone-corpo.js'
import { ANGOLI } from './angoli-registrati.js'

const giro = new Euler(), q = new Quaternion(), rad = Math.PI / 180
// Due campioni di guardia per la derivata al cambio di spigolo. Col verso
// cambiano il segno del fianco e la gamba che scorre all'interno dell'arco.
const A = [ANGOLI[28], -ANGOLI[29], ANGOLI[31], ANGOLI[30], ...ANGOLI,
  ANGOLI[4], -ANGOLI[5], ANGOLI[7], ANGOLI[6]]
function angolo(j, u) {
  const a = A[j], b = A[j + 4], c = A[j + 8], d = A[j + 12]
  return rad * (b + .5 * u * ((c - a) + u * ((2*a - 5*b + 4*c - d) + u * (3*(b-c) + d-a))))
}

export function preparaArco(s, n, forza, dt) {
  const prima = s.arco || 0
  s.arco = 0
  if (n.tavola || !n.liv || n.bimbo || !(n.onda > 0) || !(n.amp > 0) || !forza) return
  // la fase della curva che sta facendo davvero (tecnica.js); l'onda regolare serve solo a chi non ne ha una
  const p = (n.fase_ ?? n.s * 6.283 / n.onda + n.fase) / Math.PI
  const semionda = Math.floor(p), t = Math.min(7.999999, 8 * (p - semionda)), j = Math.floor(t) * 4, u = t - j / 4
  const verso = semionda % 2 ? -1 : 1
  // Quando l'NPC schiva qualcuno o si sposta verso la sosta, prevale la
  // deviazione comandata dalla pista. I piccoli archi hanno meno angolazione.
  const amp = n.fase_ == null ? Math.min(1, n.amp * 6.283 / n.onda * n.v * (n.liv === 2 ? .24 : .2)) * (1 - (n.blend || 0) * .8) : Math.min(1, n.forza || 0)
  const errore = Math.abs((n.curva || 0) - amp * Math.sin(Math.PI * p))
  const w = forza * amp * Math.max(0, 1 - errore * 2.5)
  if (!Number.isFinite(w)) return
  // Quando rientra dal salto o deve evitare un ostacolo, il bacino ha
  // ancora un quinto di secondo per raggiungere la nuova inclinazione.
  s.arco = Math.max(prima - dt * 5, Math.min(prima + dt * 5, w))
  if (s.arco <= 0) { s.arco = 0; return }
  s.piega = angolo(j, u)
  s.fianco = angolo(j + 1, u) * verso
  s.sinistra = Math.cos(angolo(j + (verso > 0 ? 3 : 2), u))
  s.destra = Math.cos(angolo(j + (verso > 0 ? 2 : 3), u))
}

// Il torace continua a puntare a valle. La flessione si distribuisce fra le
// vertebre già interpolate dal rig. In una destra il fianco destro scende.
export function inclinaBacino(s, bacino) {
  bacino.multiply(q.setFromEuler(giro.set(-s.piega * s.arco * .75, 0, s.fianco * s.arco, 'ZXY')))
}

// Le gambe condividono un bacino. Risolvi la quota che darebbe ciascun
// angolo senza muovere i due attacchi, poi avvicinati alla media. La
// cinematica inversa conserva l'ultima parola sui limiti di estensione.
export function distendiGambe(o, base) {
  const { P, passo, cav } = o, coscia = P.L.coscia, tibia = P.L.stinco
  const d = coscia*coscia + tibia*tibia, f = 2*coscia*tibia
  let media = 0
  for (let i = 0; i < 2; i++) {
    const j = (i ? INDICE.R_Thigh : INDICE.L_Thigh) * 3, piede = cav[i]
    const x = base.x + P.P[j] - piede.x, z = base.z + P.P[j + 2] - piede.z
    const l2 = d + f * (i ? passo.destra : passo.sinistra)
    media += Math.sqrt(Math.max(0, l2 - x*x - z*z)) + piede.y - P.P[j + 1]
  }
  base.y += Math.max(-.07, Math.min(.115, media * .5 - base.y)) * passo.arco * .8
}
