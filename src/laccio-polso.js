// Il pomolo a 81 mm e il manicotto sono espressi in metri.
import { Vector3, Quaternion, Sphere } from 'three'

const POMOLO = .081, RAGGIO = .046, FILO = .127
const giu = new Vector3(), nodo = new Vector3(), asse = new Vector3(), inv = new Quaternion()
const basso = new Vector3(0, -1, 0)

// Fai passare il pomolo fuori dal polso. Interpolare i due punti in linea
// retta tagliava il polsino. Qui il vincolo è sul nodo, non sul centro asta.
export function sospendi(b, polso, direzione, k, lunga, lato) {
  const passo = k * k * (3 - 2 * k)
  nodo.set(0, POMOLO, 0).applyQuaternion(b.quaternion).add(b.position).sub(polso)
  const r = nodo.length() + passo * (FILO - nodo.length())
  nodo.normalize().lerp(direzione, passo)
  // Esce dalla parte del palmo, fra pollice e indice, speculare a sinistra.
  nodo.addScaledVector(asse.set(-lato, 0, 0).applyQuaternion(b.quaternion), 2 * passo * (1 - passo))
  nodo.setLength(r).add(polso)
  b.quaternion.slerp(inv.setFromUnitVectors(basso, direzione), passo)
  giu.copy(basso).applyQuaternion(b.quaternion)
  const y = (.03 - nodo.y) / (lunga + POMOLO)
  if (giu.y < y) {
    const orizzontale = Math.hypot(giu.x, giu.z)
    const f = Math.sqrt(Math.max(0, 1 - y * y))
    if (orizzontale < 1e-8) asse.set(lato * f, y, 0)
    else asse.set(giu.x * f / orizzontale, y, giu.z * f / orizzontale)
    b.quaternion.premultiply(inv.setFromUnitVectors(giu, asse))
    giu.copy(asse)
  }
  b.position.copy(nodo).addScaledVector(giu, POMOLO)
}

// Un solo nastro per tutto il gesto. Il semicerchio poggia sul polsino,
// i due lembi arrivano al pomolo. Riusa la sezione di nastro() in mani-addosso.
const sezione = [[-1,.4],[-.86,1],[.86,1],[1,.4],[.86,0],[-.86,0]]
const centro = new Vector3(), normale = new Vector3(), largo = new Vector3()
export function fasciaPolso(g, b) {
  const m = g.laccio, geo = m.geometry, {position, normal} = geo.attributes
  if (m.parent !== g.polso) {
    g.polso.add(m)
    geo.boundingSphere = new Sphere(new Vector3(), .19)
  }
  nodo.set(0, POMOLO * b.scale.y, 0).applyQuaternion(b.quaternion).add(b.position)
    .sub(g.polso.position).applyQuaternion(inv.copy(g.polso.quaternion).invert())
  // Nel piano del polso il pomolo è verso +x. La cucitura è sul pomolo.
  const x = Math.hypot(nodo.x, nodo.y), z = nodo.z
  m.rotation.z = Math.atan2(nodo.y, nodo.x)
  if (Math.abs(m.userData.raggio - x) < .00001 && Math.abs(m.userData.quota - z) < .00001) return
  m.userData.raggio = x
  m.userData.quota = z
  const n = (position.count / sezione.length - 1) / 4
  for (let j = 0; j <= 4 * n; ++j) {
    if (j >= n && j <= 3 * n) {
      const a = Math.PI * .5 * (j / n)
      normale.set(Math.cos(a), Math.sin(a), 0)
      centro.copy(normale).multiplyScalar(RAGGIO)
      largo.set(0, 0, 1)
    } else {
      const lato = j < n ? 1 : -1, t = Math.abs(j - 2 * n) / n - 1
      // Partenza tangente per evitare una corda dentro il manicotto.
      centro.set(x * t, lato * RAGGIO * (1 - t * t), z * t)
      asse.set(x, -2 * lato * RAGGIO * t, z).normalize()
      largo.set(-z, 0, x).normalize()
      normale.crossVectors(largo, asse).multiplyScalar(lato)
    }
    for (let h = 0; h < sezione.length; h++) {
      const a = sezione[h][0] * .00625, d = sezione[h][1] * .0014
      const i = j * sezione.length + h
      position.setXYZ(i, centro.x + a*largo.x + d*normale.x, centro.y + a*largo.y + d*normale.y, centro.z + a*largo.z + d*normale.z)
      const bordo = h === 0 ? -1 : h === 3 ? 1 : 0, faccia = h >= 4 ? -1 : 1 - Math.abs(bordo)
      normal.setXYZ(i, bordo*largo.x + faccia*normale.x, bordo*largo.y + faccia*normale.y, bordo*largo.z + faccia*normale.z)
    }
  }
  position.needsUpdate = normal.needsUpdate = true
}
