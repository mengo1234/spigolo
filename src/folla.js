// La gente dei rifugi e delle seggiovie: la stessa persona vera dello sciatore, messa in posa e "fotografata"
// in una maglia leggera a colori (circa un decimo dei triangoli), così ce ne possono stare decine.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Sciatore, posaIdeale } from './sciatore.js'

const GIACCHE = [0x9c2227, 0x1d477c, 0x1f6063, 0xc4661c, 0x2a2f38, 0x707780, 0x6b2a63, 0x2f6b3a]
const CASCHI = [0xe9edf2, 0x14171c, 0x8c1f24, 0x1c3f6e, 0x5b6068]
const braccia = (sopra, sotto) => ({ sopraS: [-sopra[0], sopra[1], sopra[2]], sopraD: sopra, sottoS: [-sotto[0], sotto[1], sotto[2]], sottoD: sotto })
const POSE = {
  riposo: { piega: 6, bustoAvanti: 4, base: 0.9, braccia: braccia([0.2, -0.97, 0.02], [0.06, -0.96, 0.24]) },
  parla: { piega: 10, bustoAvanti: 8, base: 1.15, braccia: { sopraS: [-0.22, -0.96, 0.1], sottoS: [-0.04, -0.9, 0.3], sopraD: [0.26, -0.85, 0.42], sottoD: [-0.3, 0.25, 0.9] } },
  seduto: { piega: 100, bustoAvanti: 8, base: 0.95, braccia: braccia([0.24, -0.82, 0.5], [-0.22, -0.06, 0.97]) },
  sospeso: { piega: 96, bustoAvanti: 6, base: 0.95, grana: 2.4, braccia: braccia([0.2, -0.86, 0.42], [-0.18, -0.2, 0.96]) }, // in seggiovia, più leggero
  curvo: { piega: 100, bustoAvanti: 26, base: 1.1, braccia: braccia([0.22, -0.7, 0.68], [-0.45, -0.02, 0.89]) },
  scia: { piega: 42, bustoAvanti: 30, base: 1, braccia: braccia([0.42, -0.78, 0.46], [-0.02, -0.08, 1]) }, // gli altri sciatori
  sciaBassa: { piega: 70, bustoAvanti: 42, base: 1.15, braccia: braccia([0.3, -0.7, 0.64], [-0.2, 0.1, 0.97]) },
  arrabbiato: { piega: 8, bustoAvanti: 10, base: 1.2, braccia: { sopraS: [-0.5, -0.86, 0.1], sottoS: [0.5, -0.5, 0.7], sopraD: [0.5, 0.45, 0.74], sottoD: [-0.1, 1, 0.15] } }, // braccio alzato e l'altra mano sul fianco
}
export const materialeGente = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.68, side: THREE.DoubleSide })
materialeGente.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.13;\n#include <opaque_fragment>') }

/** Legge i colori di una texture nei punti (u, v). */
function campione(mappa) {
  const i = mappa.image, c = document.createElement('canvas'); c.width = 256; c.height = 256
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 256, 256)
  const d = x.getImageData(0, 0, 256, 256).data
  return (u, v, col) => { const a = Math.min(255, Math.max(0, Math.floor((u - Math.floor(u)) * 256))), b = Math.min(255, Math.max(0, Math.floor((v - Math.floor(v)) * 256))), k = (b * 256 + a) * 4; return col.setRGB(d[k] / 255, d[k + 1] / 255, d[k + 2] / 255, THREE.SRGBColorSpace) }
}

/** Toglie le sfaccettature senza far dimagrire la figura (Taubin: un passo che liscia, uno che rigonfia). */
function liscia(P, tri, giri = 2) {
  const n = P.length / 3, vic = Array.from({ length: n }, () => new Set())
  for (let i = 0; i < tri.length; i += 3) for (let k = 0; k < 3; k++) { const a = tri[i + k], b = tri[i + (k + 1) % 3]; vic[a].add(b); vic[b].add(a) }
  const nuovo = new Float64Array(n * 3)
  for (let g = 0; g < giri * 2; g++) {
    const f = g % 2 ? -0.53 : 0.5
    for (let i = 0; i < n; i++) { let x = 0, y = 0, z = 0; for (const j of vic[i]) { x += P[j * 3]; y += P[j * 3 + 1]; z += P[j * 3 + 2] } const m = vic[i].size || 1
      nuovo[i * 3] = P[i * 3] + f * (x / m - P[i * 3]); nuovo[i * 3 + 1] = P[i * 3 + 1] + f * (y / m - P[i * 3 + 1]); nuovo[i * 3 + 2] = P[i * 3 + 2] + f * (z / m - P[i * 3 + 2]) }
    for (let i = 0; i < n * 3; i++) P[i] = nuovo[i]
  }
}

/** Dalla persona in posa a una sola maglia: i vertici vicini si fondono, il colore resta sul vertice. */
function cuoci(s, grana = 1) {
  s.gruppo.updateMatrixWorld(true)
  const chiaro = new Set(); s.testa.traverse((o) => { if (o.isMesh && Math.max(...[o.material].flat()[0].color.toArray()) > 0.5) chiaro.add(o) })
  const celle = new Map(), P = [], C = [], N = [], giacca = [], casco = [], tri = [], v = new THREE.Vector3(), col = new THREE.Color(), campioni = new Map()
  s.gruppo.traverseVisible((o) => {
    if (!o.isMesh) return
    const g = o.geometry, p = g.attributes.position, m = [o.material].flat()[0], tuta = o.userData.tuta, mano = g.attributes.mano, d = g.attributes.disegno, uv = g.attributes.uv
    if (o.isSkinnedMesh) o.skeleton.update()
    let tex = null
    if (!tuta && m.map?.image) { if (!campioni.has(m.map)) campioni.set(m.map, campione(m.map)); tex = campioni.get(m.map) }
    const cella = (o.isSkinnedMesh && !tuta ? 0.013 : tuta ? 0.03 : 0.02) * grana, id = new Int32Array(p.count)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const nascosto = mano && mano.getX(i) < 0.5 && v.y < 1.548 // sotto il colletto il corpo non si disegna
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v)
      v.applyMatrix4(o.matrixWorld)
      let classe = 0
      if (tuta) { const t = d.getW(i); classe = t < 0.5 ? 2 : t < 2.5 ? 1 : 3; col.set(classe === 2 ? 0x191d26 : classe === 3 ? 0x14171b : 0xffffff) }
      else if (mano && mano.getX(i) > 0.5) { classe = 3; col.set(0x14171b) }
      else if (tex) { classe = 4; tex(uv.getX(i), uv.getY(i), col) }
      else if (chiaro.has(o)) { classe = 6; col.set(0xffffff) }
      else { classe = 5; col.copy(m.color) }
      if (nascosto) { id[i] = -1; continue }
      const chiave = `${Math.round(v.x / cella)},${Math.round(v.y / cella)},${Math.round(v.z / cella)},${classe},${cella}`
      let k = celle.get(chiave)
      if (k === undefined) { k = N.length; celle.set(chiave, k); N.push(0); P.push(0, 0, 0); C.push(0, 0, 0); giacca.push(classe === 1 ? 1 : 0); casco.push(classe === 6 ? 1 : 0) }
      N[k]++; P[k * 3] += v.x; P[k * 3 + 1] += v.y; P[k * 3 + 2] += v.z; C[k * 3] += col.r; C[k * 3 + 1] += col.g; C[k * 3 + 2] += col.b; id[i] = k
    }
    const ind = g.index, n = ind ? ind.count : p.count
    for (let i = 0; i < n; i += 3) {
      const a = id[ind ? ind.getX(i) : i], b = id[ind ? ind.getX(i + 1) : i + 1], c = id[ind ? ind.getX(i + 2) : i + 2]
      if (a >= 0 && b >= 0 && c >= 0 && a !== b && b !== c && a !== c) tri.push(a, b, c)
    }
  })
  let giu = 1e9
  for (let k = 0; k < N.length; k++) { for (let j = 0; j < 3; j++) { P[k * 3 + j] /= N[k]; C[k * 3 + j] /= N[k] } giu = Math.min(giu, P[k * 3 + 1]) }
  liscia(P, tri)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(tri)
  g.translate(0, -giu, 0); g.rotateY(Math.PI); g.computeVertexNormals() // piedi a terra, viso verso +z
  g.userData.giacca = giacca; g.userData.casco = casco
  return g
}

let banca = null
/** { persona(posa, giacca) } — si prepara una volta sola, la prima volta che serve. */
export function folla() {
  return (banca ??= (async () => {
    const s = new Sciatore('tu'); await s.pronto
    for (const b of s.bastoni) b.visible = false
    for (const p of s.piedi) p.children[0].visible = false // senza sci: restano gli scarponi
    const basi = new Map(), fatte = new Map()
    const cotta = (nome, fine) => {
      const k = nome + fine; let g = basi.get(k)
      if (!g) {
        const posa = POSE[nome]
        s.applica({ ...posaIdeale(0), ...posa })
        g = cuoci(s, fine ? 1.15 : posa.grana ?? 1.55)
        if (posa.piega > 60) { g.computeBoundingBox(); const c = g.boundingBox; g.translate(0, 0, -(c.min.z + 0.14)) } // da seduti l'origine è sotto il bacino
        basi.set(k, g)
      }
      return g
    }
    for (const nome of Object.keys(POSE)) cotta(nome, false)
    /** La figura in una posa e con i suoi colori; `fine` è quella per chi guarda da pochi metri. */
    const persona = (posa, i, fine = false) => {
      const k = `${posa}:${i % GIACCHE.length}:${fine}`; let g = fatte.get(k)
      if (!g) {
        const da = cotta(posa, fine); g = da.clone()
        const c = g.attributes.color, m = da.userData.giacca, h = da.userData.casco, tinta = new THREE.Color(GIACCHE[i % GIACCHE.length]), testa = new THREE.Color(CASCHI[i % GIACCHE.length % CASCHI.length])
        for (let q = 0; q < m.length; q++) if (m[q]) c.setXYZ(q, tinta.r, tinta.g, tinta.b); else if (h[q]) c.setXYZ(q, testa.r, testa.g, testa.b)
        fatte.set(k, g)
      }
      return g
    }
    return { persona }
  })())
}

/** La gente di un posto: particolareggiata da vicino, una maglia sola più leggera da lontano, niente oltre mezzo chilometro. */
export function genteViva(F, posti, ombre = true) {
  const L = new THREE.LOD(), vicina = new THREE.Group()
  for (const p of posti) {
    const o = new THREE.Mesh(F.persona(p.posa, p.giacca, true), materialeGente); o.position.set(p.x, p.y, p.z); o.rotation.y = p.giro ?? 0; o.scale.setScalar(p.scala ?? 1); o.castShadow = o.receiveShadow = ombre; o.userData.condivisa = true; vicina.add(o)
  }
  const lontana = new THREE.Mesh(gruppoDiGente(F, posti), materialeGente); lontana.castShadow = lontana.receiveShadow = ombre
  L.addLevel(vicina, 0); L.addLevel(lontana, 24); L.addLevel(new THREE.Group(), 550)
  return L
}

/** Una maglia sola con tante persone: posti = [{ posa, giacca, x, y, z, giro, scala }]. */
export function gruppoDiGente(F, posti) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0)
  return mergeGeometries(posti.map((p) => F.persona(p.posa, p.giacca).clone().applyMatrix4(M.compose(new THREE.Vector3(p.x, p.y, p.z), Q.setFromAxisAngle(Y, p.giro ?? 0), new THREE.Vector3(1, 1, 1).multiplyScalar(p.scala ?? 1)))))
}
