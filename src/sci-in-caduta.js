// Dopo lo scatto dell'attacco il piede può fare una capriola senza trascinare lo sci.
import { Matrix4, Quaternion, Vector3 } from 'three'
import { taglio, flette, FLETTE } from './attrezzi-forme.js'

const verticale = new Vector3(0, 1, 0)
export function primaDelLancio(P, t) {
  const sci = P.userData.sci
  const a = sci.userData.aggancio ??= { q: new Quaternion(), p: new Vector3() }
  a.t = t
  a.q.multiplyQuaternions(P.quaternion, sci.quaternion)
  a.p.copy(sci.position).applyQuaternion(P.quaternion).add(P.position)
}

export function lancioSci(sci, C, S, via, dove, qs, gira) {
  let a = sci.userData.lancio
  if (!a || C.t < a.t) {
    // L'ultima posa visibile comprende la correzione anatomica del rig.
    const prec = sci.userData.aggancio
    if (prec && C.t >= prec.t && C.t - prec.t < .15) {
      dove.copy(prec.p)
      qs.copy(prec.q)
    }
    a = sci.userData.lancio = { t: C.t, p: dove.clone(), q: qs.clone(), angolo: S.giro }
    a.fine = gira.clone()
  }
  a.t = C.t
  if (C.t < 1.5) {
    dove.copy(a.p)
    // Interpola sempre lo stesso arco. La rotazione successiva sulla neve è continua
    // anche se nel frattempo lo scarpone supera i 180 gradi.
    qs.copy(a.q).slerp(a.fine, via).premultiply(new Quaternion().setFromAxisAngle(verticale, (S.giro - a.angolo) * via))
  } else qs.slerp(gira, via)
  // Conserva la posa di volo per colloca ripetute nello stesso fotogramma.
  a.polo = qs.clone()
}

const p = new Vector3(), x = new Vector3(), z = new Vector3(), n = new Vector3()
const base = new Matrix4(), q = new Quaternion(), inv = new Quaternion()
export function posaSciLibero(P, F, mondo, via) {
  const { sci, lama } = P.userData, a = sci.userData.lancio
  const centro = a.centro.clone().applyMatrix4(P.parent.matrixWorld)
  q.setFromRotationMatrix(P.parent.matrixWorld).multiply(a.polo)
  // Pendenza longitudinale fra i due appoggi, trasversale sotto il pattino.
  z.set(0, 0, 1).applyQuaternion(q)
  z.y = 0
  if (z.lengthSq() < 1e-8) return
  z.normalize()
  x.set(z.z, 0, -z.x)
  const quota = (v, d) => mondo.altezza(centro.x + v.x * d, centro.z + v.z * d)
  const [u, v] = F.tocca
  x.y = (quota(x, .08) - quota(x, -.08)) / .16
  const l = 1 / Math.hypot(1, (quota(z, v) - quota(z, -u)) / (u + v))
  z.y = (quota(z, v * l) - quota(z, -u * l)) / ((u + v) * l)
  z.normalize()
  n.crossVectors(z, x).normalize()
  x.crossVectors(n, z)
  const mix = via * via * (3 - 2 * via)
  q.slerp(inv.setFromRotationMatrix(base.makeBasis(x, n, z)), mix)
  // Il ponte a sci scarico abbassa le due estremità. I freni affondano nella neve.
  let dy = -Infinity
  for (const d of [-F.avanti, -u, -u / 2, 0, v / 2, v, F.dietro]) {
    const { w, y } = taglio(F, d)
    const h = y + flette(F, d) * FLETTE * lama.morphTargetInfluences[+(d > 0)]
    for (const bordo of [-w, w]) {
      p.set(bordo, h, d).applyQuaternion(q).add(centro)
      dy = Math.max(dy, mondo.altezza(p.x, p.z) - p.y)
    }
  }
  centro.y += dy * (dy > 0 ? Math.min(1, via * 24) : mix)
  sci.position.copy(P.worldToLocal(centro))
  sci.quaternion.copy(P.getWorldQuaternion(inv).invert()).multiply(q)
  sci.updateMatrixWorld(true)
}
