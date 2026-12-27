// Il raggio che scende dritto: che cosa c'è sotto i piedi di chi sta su una terrazza. Mesh.raycast di three.js prova tutti i triangoli della casa uno a uno, e per
// ogni tavolata nuova fermava il gioco fino a tre decimi di secondo. Un raggio a piombo tocca solo i triangoli che in pianta gli stanno sopra: gli altri si
// scartano con quattro confronti, e su quelli rimasti il conto è quello di three.js, con lo stesso risultato.
import { BackSide, FrontSide, Matrix4, Mesh, Ray, Sphere, Vector3 } from 'three'

const INV = new Matrix4(), R = new Ray(), S = new Sphere(), A = new Vector3(), B = new Vector3(), C = new Vector3(), P = new Vector3(), ORLO = 1e-4
/** Come o.raycast(raggio, l), per un raggio verso il basso: in l finiscono { distance, point, object }. */
export function aPiombo(o, raggio, l) {
  const g = o.geometry, pos = g.attributes.position, m = o.material, v = pos?.array
  if (o.raycast !== Mesh.prototype.raycast || Array.isArray(m) || pos.isInterleavedBufferAttribute || pos.normalized || pos.itemSize !== 3 || !(v instanceof Float32Array) || o.isBatchedMesh || Object.keys(g.morphAttributes).length) return o.raycast(raggio, l)
  if (g.boundingSphere === null) g.computeBoundingSphere(); S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); const q = raggio.ray.origin; if (Math.hypot(S.center.x - q.x, S.center.z - q.z) > S.radius + ORLO) return
  R.copy(raggio.ray).applyMatrix4(INV.copy(o.matrixWorld).invert()); const d = R.direction; if (!(Math.abs(d.x) + Math.abs(d.z) < 1e-7 * Math.abs(d.y))) return o.raycast(raggio, l) // girato o inclinato: il conto intero
  if (g.boundingBox !== null && !R.intersectsBox(g.boundingBox)) return
  const x0 = R.origin.x - ORLO, x1 = R.origin.x + ORLO, z0 = R.origin.z - ORLO, z1 = R.origin.z + ORLO, I = g.index?.array, da = Math.max(0, g.drawRange.start), a = Math.min(I ? g.index.count : pos.count, g.drawRange.start + g.drawRange.count)
  for (let i = da; i + 2 < a; i += 3) {
    const i0 = (I ? I[i] : i) * 3, i1 = (I ? I[i + 1] : i + 1) * 3, i2 = (I ? I[i + 2] : i + 2) * 3, ax = v[i0], bx = v[i1], cx = v[i2]
    if ((ax < x0 && bx < x0 && cx < x0) || (ax > x1 && bx > x1 && cx > x1)) continue
    const az = v[i0 + 2], bz = v[i1 + 2], cz = v[i2 + 2]; if ((az < z0 && bz < z0 && cz < z0) || (az > z1 && bz > z1 && cz > z1)) continue
    A.fromArray(v, i0); B.fromArray(v, i1); C.fromArray(v, i2)
    if (m.side === BackSide ? !R.intersectTriangle(C, B, A, true, P) : !R.intersectTriangle(A, B, C, m.side === FrontSide, P)) continue
    P.applyMatrix4(o.matrixWorld); const distance = q.distanceTo(P); if (distance >= raggio.near && distance <= raggio.far) l.push({ distance, point: P.clone(), object: o })
  }
}
