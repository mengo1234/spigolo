// I corpi dei Krampus quanto basta: da lontano maschera, corna, campane e attrezzi diventano un pezzo solo per osso con un materiale solo, e chi è fuori dall'inquadratura non si disegna.
// Da vicino non cambia niente: sotto gli otto metri c'è ogni pezzo con la sua materia.
import * as THREE from 'three'

/** Raggio della palla che contiene corpo, peli, braccia larghe e corna; da quanti metri i pezzi si fondono. */
const TAGLIA = 1.75, LONTANO = 8, GRANA = .006
let ultimo = 0; const respiro = async () => { if (performance.now() - ultimo < 3) return; await new Promise((q) => setTimeout(q, 0)); ultimo = performance.now() }
const P = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Matrix4(), M3 = new THREE.Matrix3()
let materia
/** Colore, ruvidezza e metallo stanno nei vertici: ottone, corno e cuoio restano diversi anche fusi. */
function unica() {
  if (materia) return materia; materia = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, side: THREE.DoubleSide }); materia.name = 'krampus-insieme'; materia.customProgramCacheKey = () => 'krampus-insieme'
  materia.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 rm; varying vec2 vRm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRm = rm;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vRm;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRm.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRm.y;') }
  return materia
}
/** Tutti i pezzi appesi a un osso, nella posa in cui sono adesso. I vertici a meno di sei millimetri che guardano dalla stessa parte diventano uno: a otto metri sono meno di un punto. */
async function fondi(osso, pezzi, iride) {
  let nv = 0, ni = 0; for (const { geometry: g } of pezzi) { nv += g.attributes.position.count; ni += g.index?.count ?? g.attributes.position.count }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), c = new Float32Array(nv * 3), rm = new Float32Array(nv * 2), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), inv = osso.matrixWorld.clone().invert(), celle = new Map(), va = new Uint32Array(nv); let v = 0, k = 0
  for (const o of pezzi) {
    const g = o.geometry, A = g.attributes, m = o.material, q = A.position.count, t = m.name === 'krampus-occhio' ? iride : [m.color.r, m.color.g, m.color.b], C = m.vertexColors && A.color; M.multiplyMatrices(inv, o.matrixWorld); M3.getNormalMatrix(M)
    const qui = pezzi.indexOf(o)
    for (let i = 0; i < q; i++) { if (i % 512 === 511) { await respiro(); M.multiplyMatrices(inv, o.matrixWorld); M3.getNormalMatrix(M) } P.fromBufferAttribute(A.position, i).applyMatrix4(M); N.fromBufferAttribute(A.normal, i).applyMatrix3(M3).normalize()
      const cella = (((qui * 8 + (N.x > 0 ? 1 : 0) + (N.y > 0 ? 2 : 0) + (N.z > 0 ? 4 : 0)) * 1024 + Math.round(P.x / GRANA) + 512) * 1024 + Math.round(P.y / GRANA) + 512) * 1024 + Math.round(P.z / GRANA) + 512, gia = celle.get(cella); if (gia !== undefined) { va[i] = gia; continue } celle.set(cella, v); va[i] = v; const a = v * 3; P.toArray(p, a); N.toArray(n, a); c[a] = t[0] * (C ? C.getX(i) : 1); c[a + 1] = t[1] * (C ? C.getY(i) : 1); c[a + 2] = t[2] * (C ? C.getZ(i) : 1); rm[v * 2] = m.roughness; rm[v * 2 + 1] = m.metalness; v++ }
    const L = g.index?.count ?? q, da = g.drawRange.start, fine = Math.min(L, da + g.drawRange.count); for (let i = da; i + 2 < fine; i += 3) { const [x, y, z] = [0, 1, 2].map((j) => va[g.index ? g.index.getX(i + j) : i + j]); if (x !== y && y !== z && z !== x) { I[k++] = x; I[k++] = y; I[k++] = z } } await respiro()
  }
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.BufferAttribute(p.slice(0, v * 3), 3)); f.setAttribute('normal', new THREE.BufferAttribute(n.slice(0, v * 3), 3)); f.setAttribute('color', new THREE.BufferAttribute(c.slice(0, v * 3), 3)); f.setAttribute('rm', new THREE.BufferAttribute(rm.slice(0, v * 2), 2)); f.setIndex(new THREE.BufferAttribute(v < 65536 ? new Uint16Array(I.subarray(0, k)) : I.slice(0, k), 1)); f.computeBoundingSphere()
  const m = new THREE.Mesh(f, unica()); m.name = 'krampus-insieme'; m.castShadow = m.receiveShadow = true; m.visible = false; m.userData.finito = true; return m
}
/** Si chiama una volta appena il corpo è nato; poi passo(metri dalla camera) a ogni quadro. Il pelo si muove con le ossa e three.js non sa dove sta: qui glielo si dice. */
export async function sobrio(corpo) {
  ultimo = performance.now()
  const scala = corpo.P?.scala ?? 1, giro = new THREE.Sphere(new THREE.Vector3(), TAGLIA * scala), fini = new Set(corpo.lod?.[0] ?? []), ossa = []; corpo.gruppo.updateMatrixWorld(true)
  for (const o of corpo.gruppo.children) if (o.isSkinnedMesh) { o.boundingSphere = giro; o.frustumCulled = true }
  for (const g of Object.values(corpo.portati)) { const L = []; g.traverse((o) => { if (o.isMesh && !fini.has(o)) L.push(o) }); if (L.length < 2) continue; const pezzi = [...g.children], f = await fondi(g, L, corpo.spec?.occhi ?? [.5, .3, .1]); g.add(f); ossa.push([f, pezzi]) }
  const S = { giro, ossa, fuso: false, passo(l) {
    if (corpo.portati.Spine) giro.center.set(0, 1.02, 0).applyMatrix4(corpo.portati.Spine.matrix) // il bacino vero: vale anche a letto, seduto e in volo
    const lontano = l > LONTANO + (S.fuso ? 0 : 1); if (lontano !== S.fuso) { S.fuso = lontano; for (const [f, pezzi] of ossa) { f.visible = lontano; for (const o of pezzi) o.visible = !lontano } }
  } }
  return S
}
