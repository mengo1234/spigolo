// I corpi dei Krampus quanto basta: chi è fuori dall'inquadratura non si disegna. Le figure leggere da lontano le sceglie da sé krampus-corpo.js.
import * as THREE from 'three'

/** Raggio della palla che contiene corpo, peli, braccia larghe e corna. */
const TAGLIA = 1.75
/** Si chiama una volta appena il corpo è nato; poi passo() a ogni quadro. Il pelo si muove con le ossa e three.js non sa dove sta: qui glielo si dice. */
export function sobrio(corpo) {
  const giro = new THREE.Sphere(new THREE.Vector3(), TAGLIA * (corpo.P?.scala ?? 1)); corpo.gruppo.updateMatrixWorld(true)
  for (const o of corpo.gruppo.children) if (o.isSkinnedMesh) { o.boundingSphere = giro; o.frustumCulled = true }
  return { giro, passo() { if (corpo.portati.Spine) giro.center.set(0, 1.02, 0).applyMatrix4(corpo.portati.Spine.matrix) } } // il bacino vero: vale anche a letto, seduto e in volo
}
