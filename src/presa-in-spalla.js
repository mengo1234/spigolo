// Posizione fra puntale e talloniera, nel riferimento del paio centrato
// in portasci-npc. Lo stesso punto si usa per alzarlo e per camminare.
import { Vector3 } from 'three'
export const IMPUGNATURA = new Vector3(.041, -.012, -.061)

export function portaInSpalla(J, sagoma, piega2, braccio, avambraccio) {
  const { p, q } = J.spalla
  // In folla.js l'origine è invece sotto lo scarpone, con 3 cm di avanzo.
  const palmo = IMPUGNATURA.clone()
  palmo.z += .03 + (sagoma.avanti - sagoma.dietro) / 2
  palmo.applyQuaternion(q).add(p)
  // Il gomito bilancia la rotazione del torace. Si risolve fino al centro
  // della presa, poi si arretra di un palmo per trovare il polso vero.
  const polo = J.su.clone().negate().addScaledVector(J.sx, -.42).addScaledVector(J.fr, .18)
  const { mezzo, fine } = piega2(J.spalle[1], palmo, braccio, avambraccio + .052, polo)
  J.gomiti[1].copy(mezzo)
  J.mani[1].lerpVectors(mezzo, fine, avambraccio / (avambraccio + .052))
  J.palmoSci = fine
}
