// Che cosa si disegna senza che si veda: per ogni disegno della scena la scheda dice se almeno un punto è rimasto (davanti a quello che c'era già), e per le istanze si conta quante hanno la palla fuori dal campo.
// Si carica nella pagina da prove/giro-fluido.mjs (vista). Le maglie deformate dalla scheda hanno la palla della posa ferma: lì la conta delle istanze è una stima, la risposta della scheda no.
import * as THREE from 'three'
export async function vista(s, scena) {
  const R = s.r, gl = R.getContext(), vero = R.renderBufferDirect, L = [], F = new THREE.Frustum(), PV = new THREE.Matrix4(), M = new THREE.Matrix4(), S = new THREE.Sphere()
  const nome = (o, m) => { const via = []; for (let a = o; a && a !== scena; a = a.parent) if (a.name || a.userData.famiglia) via.unshift(a.name || a.userData.famiglia); return `${window.__nascite?.get(o) || via.slice(0, 2).join('/') || '—'} · ${m.name || m.type.replace('Mesh', '').replace('Material', '')}${m.transparent ? ' trasp' : ''} · ${o.isInstancedMesh ? 'serie' : o.isSkinnedMesh ? 'ossa' : o.type}` }
  R.renderBufferDirect = function (cam, sc, g, m, o, gr) {
    const t0 = R.info.render.triangles, c0 = R.info.render.calls, ombra = !!cam.isOrthographicCamera, q = !ombra && sc === scena ? gl.createQuery() : null
    if (q) gl.beginQuery(gl.ANY_SAMPLES_PASSED, q); vero.call(this, cam, sc, g, m, o, gr); if (q) gl.endQuery(gl.ANY_SAMPLES_PASSED)
    if (!ombra && sc !== scena) return
    const v = { k: nome(o, m), o, q, ombra, t: R.info.render.triangles - t0, c: R.info.render.calls - c0, id: o.uuid, g: g.uuid, m: m.uuid, vert: g.attributes.position?.count ?? 0, taglia: o.frustumCulled, mat: m.type, n: o.isInstancedMesh ? o.count : 0, dentro: 0, vicino: 0 }; L.push(v)
    if (!ombra && !cam.isOrthographicCamera) {
      F.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); if (!g.boundingSphere) g.computeBoundingSphere()
      if (o.isInstancedMesh) { for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); S.copy(g.boundingSphere).applyMatrix4(M).applyMatrix4(o.matrixWorld); if (F.intersectsSphere(S)) v.dentro++ } }
      S.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); v.vicino = S.center.distanceTo(cam.position); v.r = S.radius; v.p = [S.center.x | 0, S.center.z | 0].join(',')
    }
  }
  R.info.autoReset = false; R.info.reset(); s.ritrae(); R.renderBufferDirect = vero; gl.flush()
  for (const v of L) if (v.q) { const t = performance.now(); while (!gl.getQueryParameter(v.q, gl.QUERY_RESULT_AVAILABLE) && performance.now() - t < 2000) await new Promise((f) => setTimeout(f, 1)); v.visto = !!gl.getQueryParameter(v.q, gl.QUERY_RESULT); gl.deleteQuery(v.q) }
  const G = new Map(), T = { scena: [0, 0, 0, 0, 0], ombre: [0, 0] }
  for (const v of L) {
    const w = G.get(v.k) ?? { c: 0, t: 0, cn: 0, tn: 0, tf: 0, co: 0, to: 0, geo: new Set(), mat: new Set(), libere: 0, vic: 1e9 }; G.set(v.k, w)
    if (v.ombra) { w.co += v.c; w.to += v.t; T.ombre[0] += v.c; T.ombre[1] += v.t; continue }
    const fuori = v.n ? v.t * (1 - v.dentro / v.n) : 0; w.c += v.c; w.t += v.t; w.geo.add(v.g); w.mat.add(v.m); if (!v.taglia) w.libere += v.c; w.vic = Math.min(w.vic, v.vicino); if (!v.visto) { w.cn += v.c; w.tn += v.t } else w.tf += fuori
    T.scena[0] += v.c; T.scena[1] += v.t; if (!v.visto) { T.scena[2] += v.c; T.scena[3] += v.t } else T.scena[4] += fuori
  }
  const grandi = L.filter((v) => !v.ombra).sort((a, b) => b.t - a.t).slice(0, 40).map((v) => [v.k, v.t, v.c, v.visto, v.n, v.dentro, +v.vicino.toFixed(0), +v.r?.toFixed(0), v.taglia, v.p])
  const visti = new Set(L.filter((v) => v.visto).map((v) => v.id + v.g))
  return { T, L, nascosti: new Set(L.filter((v) => v.q && !visti.has(v.id + v.g)).map((v) => v.id + v.g)), righe: [...G].map(([k, w]) => ({ k, ...w, geo: w.geo.size, mat: w.mat.size })), grandi }
}
