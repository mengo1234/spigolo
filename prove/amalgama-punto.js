// FAI='/prove/amalgama-punto.js?0.64,0.62;0.5,0.5': cosa c'è in quei punti della foto (0–1 da sinistra e dall'alto)? Un raggio elenca le superfici che incontra, dalla più vicina.
import * as THREE from 'three'
export default function (M, sc, c) {
  const L = [], O = c.getWorldPosition(new THREE.Vector3()), V = new THREE.Vector3(), I = new THREE.Matrix4(), T = new THREE.Matrix4(), raggio = new THREE.Ray(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), P = new THREE.Vector3(), S = new THREE.Sphere()
  M.scena.traverseVisible((o) => { if (o.isMesh && !o.isSkinnedMesh && o.geometry?.attributes.position) L.push(o) })
  for (const q of new URL(import.meta.url).search.slice(1).split(';')) {
    const [u, v] = q.split(',').map(Number), D = V.set(u * 2 - 1, 1 - v * 2, 0.5).unproject(c).sub(O).normalize().clone(), presi = []
    for (const o of L) {
      const g = o.geometry, A = g.attributes.position, X = g.index, n = Math.min(X ? X.count : A.count, g.drawRange.count); if (!A.array || n / 3 * (o.count ?? 1) > 4e6) continue; if (!g.boundingSphere) g.computeBoundingSphere()
      for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
        T.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(i, I); T.multiply(I) } S.copy(g.boundingSphere).applyMatrix4(T); if (!raggio.set(O, D).intersectsSphere(S)) continue
        raggio.applyMatrix4(I.copy(T).invert())
        for (let k = g.drawRange.start; k + 2 < n; k += 3) { const i0 = X ? X.getX(k) : k, i1 = X ? X.getX(k + 1) : k + 1, i2 = X ? X.getX(k + 2) : k + 2; a.fromBufferAttribute(A, i0); b.fromBufferAttribute(A, i1); d.fromBufferAttribute(A, i2); if (raggio.intersectTriangle(a, b, d, false, P)) { const m = [].concat(o.material)[0], C = g.attributes.color; presi.push([P.applyMatrix4(T).distanceTo(O), P.toArray().map((e) => +e.toFixed(2)).join(' '), `${(m.customProgramCacheKey?.() ?? '').replace(/\s+/g, ' ').slice(-70)} · ${m.userData.tipo ?? o.userData.tipo ?? ''} · ${A.count} punti${C ? ' · tinta ' + [0, 1, 2, 3].map((e) => C.array[i0 * C.itemSize + e]?.toFixed?.(2)).join(' ') : ''}${m.transparent ? ' · trasparente' : ''} · genitore ${o.parent?.name || o.parent?.type}`]) } }
      }
    }
    presi.sort((x, y) => x[0] - y[0]); console.warn(`PUNTO ${q}\n` + presi.slice(0, 7).map((p) => `  ${p[0].toFixed(2)} m · ${p[1]} · ${p[2]}`).join('\n'))
  }
}
