// La scelta di chi fa ombra non deve sbagliare mai: si tirano punti a caso dentro la vista e da ognuno si risale verso il sole; una palla lungo quella strada fa ombra lì, e deve passare.
//   node prove/ombre-quadro.mjs
import * as THREE from 'three'
import { soloNelQuadro } from '../src/ombre-quadro.js'
let seme = 7; const caso = (a = 0, b = 1) => { seme = (seme * 16807) % 2147483647; return a + (b - a) * seme / 2147483647 }
let prove = 0, sbagli = 0, tolte = 0, tutte = 0
for (let k = 0; k < 400; k++) {
  const l = new THREE.DirectionalLight(), s = l.shadow, sole = new THREE.Vector3(caso(-1, 1), caso(0.08, 1), caso(-1, 1)).normalize(); Object.assign(s.camera, { left: -72, right: 72, top: 72, bottom: -72, near: 1, far: 260 }); s.camera.updateProjectionMatrix(); soloNelQuadro(l, {})
  const c = new THREE.PerspectiveCamera(caso(20, 75), caso(0.5, 2.4), 0.4, 70000); c.position.set(caso(-500, 500), caso(0, 900), caso(-500, 500)); c.rotation.set(caso(-1.2, 0.5), caso(-3.14, 3.14), 0, 'YXZ'); c.updateMatrixWorld(true)
  const v = c.getWorldDirection(new THREE.Vector3()).setY(0).normalize(); l.target.position.copy(c.position).addScaledVector(v, 24); l.position.copy(l.target.position).addScaledVector(sole, 130); l.updateMatrixWorld(true); l.target.updateMatrixWorld(true); s.updateMatrices(l, c)
  const F = s.getFrustum(), carta = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(s.camera.projectionMatrix, s.camera.matrixWorldInverse))
  for (let i = 0; i < 300; i++) {
    const d = caso(0.4, 150), e = c.projectionMatrix.elements, p = new THREE.Vector3(caso(-1, 1) / e[0] * d, caso(-1, 1) / e[5] * d, -d).applyMatrix4(c.matrixWorld), r = caso(0.05, 4), su = p.clone().addScaledVector(sole, caso(0, 80)).add(new THREE.Vector3(caso(-1, 1), caso(-1, 1), caso(-1, 1)).normalize().multiplyScalar(r * 0.98)), q = new THREE.Sphere(su, r)
    if (!carta.intersectsSphere(q)) continue; prove++; if (!F.intersectsSphere(q)) sbagli++
  }
  for (let i = 0; i < 200; i++) { const q = new THREE.Sphere(l.target.position.clone().add(new THREE.Vector3(caso(-70, 70), caso(-6, 6), caso(-70, 70))), 1); if (!carta.intersectsSphere(q)) continue; tutte++; if (!F.intersectsSphere(q)) tolte++ }
}
console.log(`${prove} ombre visibili, ${sbagli} perse; delle cose sparse attorno se ne tolgono ${(tolte / tutte * 100).toFixed(0)}%`); if (sbagli || !tolte) process.exit(1)
