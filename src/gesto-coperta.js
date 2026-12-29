// La presa inizia da fermo. Lo stesso arco al contrario riporta al gancio
// entrambe le falde. Le mani usano le molle e la cinematica di Corpo.
import * as T from 'three'
import { INDICE } from './persone-corpo.js'
import { B, liscio } from './movimenti.js'
import { lemboCoperta, piegaCoperta } from './tessili.js'

const { lerp } = T.MathUtils, PI = Math.PI
const P = new T.Vector3(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3()
const q = new T.Quaternion(), diritto = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), PI / 2), M = new T.Matrix4(), mondo = new T.Matrix4()

export function stringiCoperta(p, gancio, addosso) {
  const { corpo: c, m } = p
  m.gancio = gancio
  const ritorno = m.st === 6
  const passa = ritorno || m.st === 2
  const t = ritorno ? 2.45 - m.f : m.f
  const k = m.avvolto = passa ? liscio(.86, 2.25, t) : +addosso
  m.stringe = passa ? liscio(.37, .78, t) : k
  if (!passa && !addosso) return
  const arriva = passa ? liscio(.06, .53, t) : 1
  const prende = passa ? liscio(.39, .69, t) : 1
  const apre = Math.sin(k * PI), trema = k * Math.sin(p.t * 38) * .004
  // Anticipo della mano: la molla di Corpo arriva alla falda in movimento
  // con qualche fotogramma di ritardo.
  const prossima = passa ? liscio(.86, 2.25, t + (ritorno ? -.16 : .16)) : k
  const alto = Math.sin(prossima * PI)
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, a = i ? B.R : B.L
    const lembo = lemboCoperta(X, i, prossima), scala = lerp(1 / c.k, 1, prossima)
    const x = lembo.x * scala + s * (.066 + .01 * alto) + trema
    const y = lerp(1.42 / c.k, 1.47, prossima) + lembo.y * scala + alto * .285 / c.k - .048 * (1 - prossima)
    const z = lembo.z * scala + lerp(.42 / c.k, -.02, prossima) + .009 * alto
    c.mano(i, lerp(c.T[a], x, arriva), lerp(c.T[a + 1], y, arriva), lerp(c.T[a + 2], z, arriva), 1 - prossima)
    c.palmo(i, -s * .7, .5, lerp(.28, .19, k), 0, .1, -1)
    c.dita(i, .17 + .64 * prende, .17 + .43 * prende)
    c.gomito(i, s * .13, -1, .14)
  }
  c.T[B.sorriso] = .25 + .55 * k
  c.T[B.spL] = c.T[B.spR] = 7 * k + apre * 10
  if (passa) c.guarda(gancio[0], 1.48, gancio[1], .75 * (1 - k))
}

// Chiamata dopo Corpo.quadro, anche nei cambi di direzione. La posa in
// corso è già disponibile e il gruppo può essere traslato o ruotato.
export function posaCoperta(eng, p, h) {
  const { corpo: c, m } = p, { gancio, avvolto: k } = m
  if (!gancio) return
  const lontano = p.dist > eng.Q.casco * (h.banda ? 1 : 1.15)
  const scala = lerp(1, c.k, k)
  if (k > 0) {
    const S = c.posa
    S.punto(P, 'Spine2', 0, .20, -.01)
    S.punto(X, 'Spine2', 1, .20, -.01)
    S.punto(Y, 'Spine2', 0, 1.20, -.01)
    S.punto(Z, 'Spine2', 0, .20, .99)
    M.makeBasis(X.sub(P).normalize(), Y.sub(P).normalize(), Z.sub(P).normalize())
    q.setFromRotationMatrix(M).slerp(diritto, 1 - k)
    const alza = Math.sin(k * PI)
    P.set(lerp(gancio[0], P.x, k), lerp(1.42, P.y, k) + alza * .285, lerp(gancio[1], P.z, k))
  } else {
    P.set(gancio[0], 1.42, gancio[1])
    q.copy(diritto)
  }
  if (lontano) {
    P.x -= .106 * (1 - k)
    X.set(lerp(.27, scala, k), scala, lerp(.32, scala, k))
  }
  else {
    X.setScalar(scala)
    piegaCoperta(h, 1 - k)
  }
  M.compose(P, q, X)
  if (m.stringe && !lontano) trattieni(eng, p, k, m.stringe)
  eng.cose.metti(h, mondo.multiplyMatrices(p.gruppo.G.matrixWorld, M), 1, lontano)
}

// Dopo l'inerzia di busto e spalle chiudi l'ultimo tratto della presa con
// le due catene IK esistenti. Correggi solo finché la mano trattiene il bordo.
const mano = new T.Matrix4(), mira = new T.Vector3(), presa = new T.Vector3()
function trattieni(eng, p, k, forza) {
  const c = p.corpo, S = c.posa, v = c.X, co = Math.cos(c.giro), si = Math.sin(c.giro)
  for (let i = 0; i < 2; i++) {
    const lato = i ? 'R' : 'L', a = i ? B.R : B.L, w = (i ? INDICE.R_Hand : INDICE.L_Hand) * 3
    presa.setFromMatrixPosition(eng.presa(p, lato, mano, .023, .079))
    lemboCoperta(mira, i, k).applyMatrix4(M).sub(presa).multiplyScalar(forza / c.k)
    const x = S.P[w] + co * mira.x - si * mira.z, y = S.P[w + 1] + mira.y, z = S.P[w + 2] + si * mira.x + co * mira.z
    S.mano(lato, x, y, z, v[a + 3], v[a + 4], v[a + 5])
    S.palmo(lato, v[a + 6], v[a + 7], v[a + 8], v[a + 9], v[a + 10], v[a + 11])
  }
  S.avanti()
  if (p.riga >= 0) S.scrivi(p.riga)
}
