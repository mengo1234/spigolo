// Le manette ai polsi del giocatore: due bracciali d'acciaio con la serratura e la catena. Nascono la prima volta che servono.
//   manette(tu, k): k 0 = non ci sono, 0…1 = si stanno chiudendo, 1 = chiuse. Da chiamare quando i guanti sono già al loro posto.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const RX = 0.034, RY = 0.042, AVANTI = -0.004 // il bracciale è ovale come il polso; AVANTI: lungo l'avambraccio, verso la mano
const A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0), FUORI = new THREE.Vector3(0, -0.12, 1), Q = new THREE.Quaternion(), R = new THREE.Quaternion()

/** Un nastro ovale con gli spigoli tondi: raggi rx ry, larghezza e spessore in metri. */
function nastro(rx, ry, largo, spesso) {
  const P = [], I = [], N = 40, M = 10
  for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) { const a = i / N * 2 * Math.PI, b = j / M * 2 * Math.PI, f = (x) => Math.sign(x) * Math.abs(x) ** 0.55, s = f(Math.cos(b)) * spesso / 2; P.push(Math.cos(a) * (rx + s), Math.sin(a) * (ry + s), f(Math.sin(b)) * largo / 2) }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, a + M, b, b, a + M, b + M) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g
}
function monta(tu) {
  const g = new THREE.Group(), acciaio = new THREE.MeshStandardMaterial({ color: 0xc3c8cf, metalness: 0.72, roughness: 0.27 }), nero = new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.6 })
  const bracciale = mergeGeometries([nastro(RX, RY, 0.0105, 0.0028), nastro(RX + 0.0022, RY + 0.0022, 0.0034, 0.0026)]), scatola = new THREE.CapsuleGeometry(0.0075, 0.017, 4, 10).scale(0.62, 1, 1).translate(RX + 0.0035, 0, 0), perno = new THREE.CylinderGeometry(0.0036, 0.0036, 0.0165, 12).rotateX(Math.PI / 2).translate(-RX - 0.002, 0, 0), chiave = new THREE.CylinderGeometry(0.0017, 0.0017, 0.0158, 10).rotateX(Math.PI / 2).translate(RX + 0.0035, 0.004, 0)
  const cerchi = [-1, 1].map(() => { const c = new THREE.Group(); for (const [f, m] of [[bracciale, acciaio], [scatola, acciaio], [perno, acciaio], [chiave, nero]]) { const o = new THREE.Mesh(f, m); o.castShadow = o.receiveShadow = true; c.add(o) } g.add(c); return c })
  const maglia = new THREE.TorusGeometry(0.0062, 0.0017, 8, 18).scale(1, 1.55, 1), catena = Array.from({ length: 14 }, () => { const o = new THREE.Mesh(maglia, acciaio); o.castShadow = true; g.add(o); return o })
  g.visible = false; tu.gruppo.add(g); return { g, cerchi, catena }
}
export function manette(tu, k = 0) {
  if (!(k > 0)) { if (tu.ferri) tu.ferri.g.visible = false; return }
  const F = tu.ferri ??= monta(tu); F.g.visible = true
  F.cerchi.forEach((c, i) => { const p = tu.guanti[i].polso; c.quaternion.copy(p.quaternion); c.position.set(0, 0, AVANTI).applyQuaternion(c.quaternion).add(p.position); c.scale.setScalar(1 + 0.45 * (1 - k)) }) // si stringono
  // la serratura guarda in fuori, un po' verso l'altro polso: lì si aggancia la catena, che così passa sopra le mani e si vede
  F.cerchi.forEach((c, i) => { D.copy(F.cerchi[1 - i].position).sub(c.position).normalize().multiplyScalar(0.3).add(FUORI).applyQuaternion(Q.copy(c.quaternion).invert()); const giro = Math.atan2(D.y, D.x); c.quaternion.multiply(R.setFromAxisAngle(Z, giro)); (i ? B : A).set(RX + 0.012, 0, 0).multiplyScalar(c.scale.x).applyQuaternion(c.quaternion).add(c.position) })
  const l = A.distanceTo(B), n = Math.max(3, Math.min(F.catena.length, Math.round(l / 0.0135))), molle = 0.006 + Math.max(0, 0.05 - l) * 0.4; D.copy(B).sub(A).normalize(); R.setFromUnitVectors(Y, D)
  F.catena.forEach((o, j) => { o.visible = j < n; const t = (j + 0.5) / n; o.position.lerpVectors(A, B, t); { const h = 4 * t * (1 - t); o.position.y -= molle * h; o.position.z += Math.min(0.03, l * 0.17) * Math.sqrt(h) } // appoggiata sulle mani, non dentro
    o.quaternion.copy(R).multiply(Q.setFromAxisAngle(Y, j % 2 * Math.PI / 2)) })
}
