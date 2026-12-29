// La fotocamera del telefono: rifà il fotogramma da un altro punto, con la luce e le passate vere del gioco, e lo copia su una tela. Il mondo intanto è fermo.
import * as THREE from 'three'
const V = () => new THREE.Vector3(), POS = V(), Q = new THREE.Quaternion(), T = V(), OCCHIO = V()

/** lente: 'davanti' | 'selfie'. gira: gradi. Torna una tela larga × alta. */
export function inquadra(scena, d, { lente = 'davanti', gira = 0, largo = 960, alto = 720 } = {}) {
  const c = scena.c, tu = scena.tu, N = scena.nitida, fov = c.fov, vede = tu.gruppo.visible, tela = scena.r.domElement, vista = c.view?.enabled ? { ...c.view } : null; POS.copy(c.position); Q.copy(c.quaternion)
  tu.testa.updateWorldMatrix(true, false); T.setFromMatrixPosition(tu.testa.matrixWorld)
  const a = d.rotta + gira * Math.PI / 180, x = Math.sin(a), z = -Math.cos(a), W = tela.width, H = tela.height
  if (vista) c.clearViewOffset()
  // il campo giusto dentro il ritaglio, qualunque forma abbia lo schermo
  const k = Math.min(1, (W / H) / (largo / alto)), campo = lente === 'selfie' ? 46 : 58; c.fov = 2 * Math.atan(Math.tan(campo * Math.PI / 360) / k) * 180 / Math.PI
  if (lente === 'selfie') { c.position.set(T.x + x * 1.25 - z * 0.32, T.y + 0.14, T.z + z * 1.25 + x * 0.32); OCCHIO.set(T.x - z * -0.18, T.y - 0.1, T.z + x * -0.18) } else { tu.gruppo.visible = false; c.position.set(T.x + x * 0.4, T.y + 0.05, T.z + z * 0.4); OCCHIO.set(T.x + x * 20, T.y - 2.6, T.z + z * 20) }
  const suolo = scena.ap?.altezza(c.position.x, c.position.z); if (suolo !== undefined) c.position.y = Math.max(c.position.y, suolo + 0.5)
  const giri = (n) => { c.updateProjectionMatrix(); c.updateMatrixWorld(true); if (N) N.vale = false; for (let i = 0; i < n; i++) scena.ritrae() } // più passate: i bordi si puliscono da un fotogramma all'altro
  const F = Object.assign(document.createElement('canvas'), { width: largo, height: alto })
  try { c.up.set(0, 1, 0); c.lookAt(OCCHIO); giri(6); const w = Math.min(W, H * largo / alto), h = w * alto / largo; F.getContext('2d').drawImage(tela, (W - w) / 2, (H - h) / 2, w, h, 0, 0, largo, alto) }
  finally { c.fov = fov; c.position.copy(POS); c.quaternion.copy(Q); tu.gruppo.visible = vede; if (vista) c.setViewOffset(vista.fullWidth, vista.fullHeight, vista.offsetX, vista.offsetY, vista.width, vista.height); giri(6) }
  return F
}
