// Prima la profondità, poi il colore. Nel bosco i rami stanno uno davanti all'altro e ognuno buca il suo disegno (discard):
// la scheda colorava anche quelli che poi restano coperti. Qui gli alberi passano due volte: la prima scrive solo quanto sono lontani,
// coi medesimi buchi e senza un conto di luce; la seconda colora soltanto il ramo che si vede. L'immagine è la stessa.
import * as THREE from 'three'

const FERMO = '#include <common>\ninvariant gl_Position;' // le due passate devono cadere sullo stesso punto, all'ultima cifra
/** Il gemello che scrive solo la profondità: stessi vertici, stessi buchi, e via prima della luce. */
function gemello(m) {
  const p = m.clone(), prima = m.onBeforeCompile, chiave = m.customProgramCacheKey(); p.userData = m.userData; p.colorWrite = false
  p.onBeforeCompile = (s, r) => { prima.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', FERMO); s.fragmentShader = s.fragmentShader.replace('#include <specularmap_fragment>', 'gl_FragColor=vec4(0.,0.,0.,diffuseColor.a); return;') }
  p.customProgramCacheKey = () => chiave + '-fondo'; return p
}
/** meshes: istanze che bucano il disegno. Tutte quelle che usano uno stesso materiale vanno passate insieme. Rende la funzione che rimette tutto com'era. */
export function primaLaProfondita(meshes, { uguale = true, scosta = 0, campioni = true } = {}) {
  const M = new Map(), via = []
  for (const o of meshes) {
    const m = o.material; let g = M.get(m)
    if (!g) {
      M.set(m, g = gemello(m)); if (scosta) { g.polygonOffset = true; g.polygonOffsetFactor = g.polygonOffsetUnits = scosta } if (!campioni) g.alphaToCoverage = false; const [f, k, c, w] = [m.depthFunc, m.onBeforeCompile, m.customProgramCacheKey, m.depthWrite], chiave = m.customProgramCacheKey()
      m.onBeforeCompile = (s, r) => { k.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', FERMO) }
      m.customProgramCacheKey = () => chiave + '-colore'; if (uguale) { m.depthFunc = THREE.EqualDepth; m.depthWrite = false } m.needsUpdate = true
      via.push(() => { m.depthFunc = f; m.depthWrite = w; m.onBeforeCompile = k; m.customProgramCacheKey = c; m.needsUpdate = true; g.dispose() })
    }
    const p = new THREE.InstancedMesh(o.geometry, g, 0); p.frustumCulled = false; p.renderOrder = -3 + o.renderOrder * 0.01; p.matrixAutoUpdate = false
    for (const k of ['count', 'visible', 'instanceMatrix', 'instanceColor', 'geometry']) Object.defineProperty(p, k, { get: () => o[k], set() {} }) // segue l'originale da solo
    o.parent.add(p); via.push(() => { p.removeFromParent() })
  }
  return () => via.forEach((f) => f())
}
