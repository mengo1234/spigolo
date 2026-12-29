// Posizione attesa ricavata da quattro ossa della mano già vestita.
// Non legge il riferimento calcolato dall'IK né le matrici dei bastoni.
import { Vector3 } from 'three'
import { INDICE as I } from '../src/persone-corpo.js'

const polso = new Vector3(), dito = new Vector3(), su = new Vector3(), verso = new Vector3()
export function centroPresa(P, k, i, out) {
  const lato = i ? 'R_' : 'L_'
  P.punto(polso, I[lato+'Hand'])
  P.punto(dito, I[lato+'Finger2']).sub(polso).normalize()
  P.punto(su, I[lato+'Finger1']).sub(P.punto(verso, I[lato+'Finger4']))
  su.addScaledVector(dito, -su.dot(dito)).normalize()
  verso.crossVectors(dito, su).multiplyScalar(i ? -1 : 1)
  return out.copy(polso).addScaledVector(dito,.08775*P.scala).addScaledVector(su,-.0045*P.scala)
    .addScaledVector(verso,.024125*P.scala + .016*k)
}
