// La gente dei rifugi e delle seggiovie: la stessa persona vera dello sciatore, messa in posa e "fotografata"
// in una maglia leggera a colori (circa un decimo dei triangoli), così ce ne possono stare decine.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Sciatore, posaIdeale } from './sciatore.js'
import { posaCaduta } from './caduta.js'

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

/** I vertici della persona in posa, mesh per mesh, con colore e classe: la materia prima della maglia. */
function estrai(s) {
  s.gruppo.updateMatrixWorld(true)
  const chiaro = new Set(); s.testa.traverse((o) => { if (o.isMesh && Math.max(...[o.material].flat()[0].color.toArray()) > 0.5) chiaro.add(o) })
  const pezzi = [], v = new THREE.Vector3(), col = new THREE.Color(), campioni = new Map()
  s.gruppo.traverseVisible((o) => {
    if (!o.isMesh) return
    const g = o.geometry, p = g.attributes.position, m = [o.material].flat()[0], tuta = o.userData.tuta, mano = g.attributes.mano, d = g.attributes.disegno, uv = g.attributes.uv
    if (o.isSkinnedMesh) o.skeleton.update()
    let tex = null
    const tinte = !tuta && m.vertexColors ? g.attributes.color : null
    if (!tuta && m.map?.image) { if (!campioni.has(m.map)) campioni.set(m.map, campione(m.map)); tex = campioni.get(m.map) }
    // arto a cui appartiene ogni vertice: braccia e gambe non si fondono col busto, o nelle altre pose si strappano
    const arto = o.isSkinnedMesh ? o.skeleton.bones.map((b) => /^[LR]_(UpperArm|Forearm|Hand|Finger)|^[LR]_(Thigh|Calf|Foot|Toe)/.test(b.name) ? (b.name[0] === 'L' ? 1 : 2) + (/Thigh|Calf|Foot|Toe/.test(b.name) ? 2 : 0) : 0) : null
    const P = new Float32Array(p.count * 3), C = new Float32Array(p.count * 3), classe = new Int8Array(p.count), parte = new Int32Array(p.count)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const nascosto = mano && (mano.getX(i) > 0.5 || v.y < 1.548) // si vede solo la testa: le mani sono nei guanti
      if (o.isSkinnedMesh) o.applyBoneTransform(i, v)
      v.applyMatrix4(o.matrixWorld)
      let k = 0
      if (tuta) { const t = d.getW(i); k = t < 0.5 ? 2 : t < 2.5 ? (d.getY(i) > 1.37 ? 7 : 1) : 3; col.set(k === 2 ? 0x191d26 : k === 3 ? 0x14171b : k === 7 ? 0x1b2330 : 0xffffff) } // 7: il carré scuro sulle spalle della giacca
      else if (tex) { k = 4; tex(uv.getX(i), uv.getY(i), col) }
      else if (chiaro.has(o)) { k = 6; col.set(0xffffff) }
      else { k = 5; if (tinte) col.fromBufferAttribute(tinte, i).multiply(m.color); else col.copy(m.color) }
      classe[i] = nascosto ? -1 : k; P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; C[i * 3] = col.r; C[i * 3 + 1] = col.g; C[i * 3 + 2] = col.b
      if (o.isSkinnedMesh) { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight; let w = 0, q = 0; for (let j = 0; j < 4; j++) if (sw.getComponent(i, j) > w) { w = sw.getComponent(i, j); q = si.getComponent(i, j) } parte[i] = arto[q] }
      else parte[i] = o.id
    }
    const ind = g.index
    pezzi.push({ P, C, classe, parte, ind: ind ? ind.array : null, n: ind ? ind.count : p.count, cella: o.isSkinnedMesh && !tuta ? 0.013 : tuta ? 0.03 : 0.02 })
  })
  return pezzi
}

/** Decide quali vertici diventano uno solo. La stessa fusione vale poi per tutte le pose (`distinti`: per arto). */
function raggruppa(pezzi, grana, distinti) {
  const celle = new Map(), N = [], C = [], giacca = [], casco = [], tri = [], ids = []
  for (const q of pezzi) {
    const cella = q.cella * grana, id = new Int32Array(q.classe.length)
    for (let i = 0; i < q.classe.length; i++) {
      const classe = q.classe[i]
      if (classe < 0) { id[i] = -1; continue }
      const chiave = `${Math.round(q.P[i * 3] / cella)},${Math.round(q.P[i * 3 + 1] / cella)},${Math.round(q.P[i * 3 + 2] / cella)},${classe},${cella}${distinti ? ',' + q.parte[i] : ''}`
      let k = celle.get(chiave)
      if (k === undefined) { k = N.length; celle.set(chiave, k); N.push(0); C.push(0, 0, 0); giacca.push(classe === 1 ? 1 : 0); casco.push(classe === 6 ? 1 : 0) }
      N[k]++; C[k * 3] += q.C[i * 3]; C[k * 3 + 1] += q.C[i * 3 + 1]; C[k * 3 + 2] += q.C[i * 3 + 2]; id[i] = k
    }
    for (let i = 0; i < q.n; i += 3) {
      const a = id[q.ind ? q.ind[i] : i], b = id[q.ind ? q.ind[i + 1] : i + 1], c = id[q.ind ? q.ind[i + 2] : i + 2]
      if (a >= 0 && b >= 0 && c >= 0 && a !== b && b !== c && a !== c) tri.push(a, b, c)
    }
    ids.push(id)
  }
  for (let k = 0; k < N.length; k++) for (let j = 0; j < 3; j++) C[k * 3 + j] /= N[k]
  return { N, C, giacca, casco, tri, ids }
}

/** Dove finiscono in questa posa i vertici fusi, lisciati. */
function posizioni(pezzi, R) {
  const P = new Float64Array(R.N.length * 3)
  pezzi.forEach((q, m) => { const id = R.ids[m]; for (let i = 0; i < id.length; i++) if (id[i] >= 0) for (let j = 0; j < 3; j++) P[id[i] * 3 + j] += q.P[i * 3 + j] })
  for (let k = 0; k < R.N.length; k++) for (let j = 0; j < 3; j++) P[k * 3 + j] /= R.N[k]
  liscia(P, R.tri)
  return P
}

function maglia(P, C, tri) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(tri)
  return g
}

/** Dalla persona in posa a una sola maglia: i vertici vicini si fondono, il colore resta sul vertice. */
function cuoci(s, grana = 1) {
  const pezzi = estrai(s), R = raggruppa(pezzi, grana), P = posizioni(pezzi, R), g = maglia(P, R.C, R.tri)
  let giu = 1e9
  for (let k = 1; k < P.length; k += 3) giu = Math.min(giu, P[k])
  g.translate(0, -giu, 0); g.rotateY(Math.PI); g.computeVertexNormals() // piedi a terra, viso verso +z
  g.userData.giacca = R.giacca; g.userData.casco = R.casco
  return g
}

// ───────── Chi scia sulle piste: una maglia sola con sci e bastoni, che si muove fra le pose (curve, caduta, protesta)
const SEZIONI = [[-0.95, 0.018, 0.072], [-0.9, 0.048, 0.044], [-0.8, 0.062, 0.018], [-0.55, 0.052, 0.005], [-0.05, 0.036, 0.012], [0.35, 0.043, 0.008], [0.68, 0.052, 0.007], [0.77, 0.04, 0.03]] // z, mezza larghezza, quota
function sciLeggero() {
  const P = [], quad = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d)
  const anello = ([z, w, y]) => [[-w, y + 0.02, z], [w, y + 0.02, z], [w, y, z], [-w, y, z]]
  for (let i = 0; i + 1 < SEZIONI.length; i++) { const a = anello(SEZIONI[i]), b = anello(SEZIONI[i + 1]); for (let k = 0; k < 4; k++) quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]) }
  return new Float32Array(P)
}
const tondo = (r0, r1, h, y, lati) => new THREE.CylinderGeometry(r0, r1, h, lati, 1).translate(0, y, 0).toNonIndexed().attributes.position.array
let ferri = null
/** Sci, attacco e bastoni dove li ha lo sciatore in questa posa: pochi triangoli, sempre nello stesso ordine. */
function attrezziInPosa(s) {
  ferri ??= { sci: sciLeggero(), attacco: new THREE.BoxGeometry(0.066, 0.045, 0.4).translate(0, 0.045, 0.02).toNonIndexed().attributes.position.array, bastone: [tondo(0.01, 0.008, 1.1, -0.5, 5), tondo(0.018, 0.015, 0.13, 0.01, 5), tondo(0.036, 0.036, 0.006, -0.97, 6)] }
  const P = [], C = [], sci = [], v = new THREE.Vector3(), col = new THREE.Color()
  const metti = (punti, M, colore, daTingere) => { col.set(colore); for (let i = 0; i < punti.length; i += 3) { v.set(punti[i], punti[i + 1], punti[i + 2]).applyMatrix4(M); P.push(v.x, v.y, v.z); C.push(col.r, col.g, col.b); sci.push(daTingere) } }
  for (const p of s.piedi) { const M = p.userData.sci.matrixWorld; metti(ferri.sci, M, 0xffffff, 1); metti(ferri.attacco, M, 0x14171b, 0) }
  for (const b of s.bastoni) ferri.bastone.forEach((q, k) => metti(q, b.matrixWorld, k ? 0x14171b : 0x6a7078, 0))
  return { P, C, sci }
}

const SPORT = { ...posaIdeale(0), piega: 55, bustoAvanti: 32, braccia: POSE.scia.braccia }
const curva = (e) => ({ ...posaIdeale(e), bustoAvanti: 32, braccia: POSE.scia.braccia })
const protesta = (su, giu) => ({ ...SPORT, piega: 10, bustoAvanti: 10, base: 1.2, braccia: { sopraS: [-0.5, -0.86, 0.1], sottoS: [0.5, -0.5, 0.7], sopraD: su, sottoD: giu } })
/** I fotogrammi della caduta di chi viene centrato, in secondi. */
export const CADUTA_ALTRI = [0.2, 0.55, 1.05, 1.6, 2.05, 2.55]
const MOSSE = [ // bersagli, dopo la posa di base: curva a destra, a sinistra, più raccolto, la caduta, la protesta
  curva(34), curva(-34), { ...SPORT, piega: 78, bustoAvanti: 46, braccia: POSE.sciaBassa.braccia },
  ...CADUTA_ALTRI.map((t) => posaCaduta(SPORT, { t, causa: 'scontro', lato: 1, s: Math.min(t, 1) * 3 })),
  protesta([0.5, 0.45, 0.74], [-0.1, 1, 0.15]), protesta([0.62, 0.3, 0.72], [-0.45, 0.75, 0.48]),
]
const TINTE_SCI = ['#b8141c', '#1160c2', '#16191d', '#f2b01e', '#0f8a6a', '#e9edf2']

/** Prepara la maglia che si muove (due finezze). Fra una posa e l'altra lascia respirare il fotogramma. */
async function prepara(s) {
  const respiro = () => new Promise((r) => setTimeout(r, 0))
  let livelli = null, giu = 0
  for (const [n, posa] of [SPORT, ...MOSSE].entries()) {
    s.applica(posa)
    const pezzi = estrai(s), A = attrezziInPosa(s)
    livelli ??= [1.15, 1.55].map((grana) => { const R = raggruppa(pezzi, grana, true); return { R, mosse: [] } })
    for (const L of livelli) {
      const corpo = posizioni(pezzi, L.R)
      if (!n) giu = Math.min(...[0, 1].map((i) => s.piedi[i].position.y))
      const tutto = new Float32Array(corpo.length + A.P.length); tutto.set(corpo); tutto.set(A.P, corpo.length)
      const nv = L.R.N.length, tri = L.R.tri.concat(Array.from({ length: A.P.length / 3 }, (_, i) => nv + i))
      const g = maglia(tutto, L.R.C.concat(A.C), tri); g.translate(0, -giu, 0); g.rotateY(Math.PI); g.computeVertexNormals()
      if (!n) { L.g = g; L.giacca = L.R.giacca; L.casco = L.R.casco; L.sci = new Array(nv).fill(0).concat(A.sci) }
      else {
        const base = L.g, diff = (nome) => { const a = g.attributes[nome].array, b = base.attributes[nome].array, d = new Float32Array(a.length); for (let i = 0; i < a.length; i++) d[i] = a[i] - b[i]; return new THREE.Float32BufferAttribute(d, 3) }
        L.mosse.push([diff('position'), diff('normal')])
      }
    }
    await respiro()
  }
  for (const L of livelli) { L.g.morphTargetsRelative = true; L.g.morphAttributes.position = L.mosse.map((m) => m[0]); L.g.morphAttributes.normal = L.mosse.map((m) => m[1]) }
  s.applica({ ...posaIdeale(0) })
  return livelli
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
    /** Chi scia: la geometria è di tutti, cambia solo il colore. `animata(i, fine)` dopo che `muoviti()` è pronto. */
    let mosse = null, pronte = null
    const muoviti = () => (mosse ??= prepara(s).then((l) => (pronte = l)))
    const animata = (i, fine = false) => {
      const k = `mossa:${i % GIACCHE.length}:${i % TINTE_SCI.length}:${fine}`; let g = fatte.get(k)
      if (!g) {
        const L = pronte[fine ? 0 : 1], da = L.g; g = new THREE.BufferGeometry()
        g.setIndex(da.index); g.setAttribute('position', da.attributes.position); g.setAttribute('normal', da.attributes.normal)
        g.morphAttributes = da.morphAttributes; g.morphTargetsRelative = true
        const c = da.attributes.color.clone(), tinta = new THREE.Color(GIACCHE[i % GIACCHE.length]), testa = new THREE.Color(CASCHI[i % GIACCHE.length % CASCHI.length]), sci = new THREE.Color(TINTE_SCI[i % TINTE_SCI.length])
        for (let q = 0; q < c.count; q++) if (L.giacca[q]) c.setXYZ(q, tinta.r, tinta.g, tinta.b); else if (L.casco[q]) c.setXYZ(q, testa.r, testa.g, testa.b); else if (L.sci[q]) c.setXYZ(q, sci.r, sci.g, sci.b)
        g.setAttribute('color', c); fatte.set(k, g)
      }
      return g
    }
    return { persona, muoviti, animata }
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
