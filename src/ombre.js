// Due cose che tolgono l'aria di plastica agli edifici: la luce che non arriva negli angoli (occlusione
// calcolata una volta sui vertici) e la neve che si posa su tutto quello che guarda in su.
import * as THREE from 'three'

const fatti = new Map()
/** Quanto scurisce l'ombra negli angoli di edifici e stazioni: 0 niente, 1 tutta. Se la luce si porta la sua, si abbassa qui (`ANGOLI.value = 0.4`) e gli angoli non diventano neri due volte. */
export const ANGOLI = { value: 1 }
/** Copia del materiale con neve posata, colore un po' vissuto e, se serve, l'occlusione nei vertici. */
export function inverno(m, ao = false) {
  if (Array.isArray(m) || m.transparent || !m.isMeshStandardMaterial) return m
  if (m.userData.inverno) return m.userData.inverno(ao) // la neve ce l'ha già di suo (materia.js)
  const chiave = m.uuid + ao; let c = fatti.get(chiave); if (c) return c
  c = m.clone()
  c.onBeforeCompile = (s) => {
    s.uniforms.quantoAO = ANGOLI
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vNm, vPm;${ao ? '\nattribute float ao; varying float vAO;' : ''}`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        { vec3 nn=objectNormal; vec4 pp=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            nn=mat3(instanceMatrix)*nn; pp=instanceMatrix*pp;
          #endif
          vNm=normalize(mat3(modelMatrix)*nn); vPm=(modelMatrix*pp).xyz; ${ao ? 'vAO=ao;' : ''} }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vNm, vPm;${ao ? ' varying float vAO; uniform float quantoAO;' : ''}
      float ih(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float in3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(ih(i),ih(i+vec3(1,0,0)),f.x),mix(ih(i+vec3(0,1,0)),ih(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(ih(i+vec3(0,0,1)),ih(i+vec3(1,0,1)),f.x),mix(ih(i+vec3(0,1,1)),ih(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float su=dot(vNm,cameraPosition-vPm)<0.?-vNm.y:vNm.y, grana=in3(vPm*6.), macchia=in3(vPm*.9);
        float posata=smoothstep(.8,.95, su+.22*(in3(vPm*2.4)-.5));
        #ifdef USE_COLOR_ALPHA
          posata*=vColor.a; // quanta neve tiene il pezzo: la tinta la porta nel quarto canale
        #endif
        diffuseColor.rgb*=.9+.14*macchia+.07*grana;
        diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.84,.88,.95)*(.95+.08*grana), posata);
        ${ao ? 'diffuseColor.rgb*=mix(1.,vAO,quantoAO);' : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(clamp(roughnessFactor+.16*(macchia-.5),.04,1.),.93,posata);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-posata;')
  }
  c.customProgramCacheKey = () => 'inverno' + ao
  fatti.set(chiave, c); return c
}

/** Spezza i triangoli grandi, perché l'ombra sta sui vertici. */
function* fitta(g, lato) {
  g = g.index ? g.toNonIndexed() : g
  const nomi = Object.keys(g.attributes), A = nomi.map((n) => g.attributes[n]), passo = A.map((a) => a.itemSize), fuori = nomi.map(() => [])
  const pos = nomi.indexOf('position'), dist = (p, q) => Math.hypot(p[pos][0] - q[pos][0], p[pos][1] - q[pos][1], p[pos][2] - q[pos][2])
  const metti = (t) => { for (const v of t) v.forEach((x, k) => fuori[k].push(...x)) }
  const spezza = (a, b, c, giro) => {
    const ab = dist(a, b), bc = dist(b, c), ca = dist(c, a), L = Math.max(ab, bc, ca)
    if (L <= lato || giro > 7) return metti([a, b, c])
    if (L !== ab) [a, b, c] = L === bc ? [b, c, a] : [c, a, b]
    const m = a.map((x, k) => x.map((v, i) => (v + b[k][i]) / 2))
    spezza(a, m, c, giro + 1); spezza(m, b, c, giro + 1)
  }
  const vert = (i) => A.map((a, k) => Array.from({ length: passo[k] }, (_, j) => a.getComponent(i, j)))
  for (let i = 0; i < g.attributes.position.count; i += 3) { spezza(vert(i), vert(i + 1), vert(i + 2), 0); if (i % 600 === 0) yield }
  const r = new THREE.BufferGeometry()
  nomi.forEach((n, k) => r.setAttribute(n, new THREE.Float32BufferAttribute(fuori[k], passo[k])))
  return r
}

const DIREZIONI = Array.from({ length: 11 }, (_, i) => { const y = 0.18 + 0.82 * (i + 0.5) / 11, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r] })

// Il calcolo va a fettine di pochi millesimi fra un fotogramma e l'altro: niente attese e niente scatti.
const coda = []
let gira = false
function avanti() {
  const t = performance.now()
  while (coda.length && performance.now() - t < 6) if (coda[0].next().done) coda.shift()
  if (coda.length) setTimeout(avanti, 24); else gira = false
}

/** Toglie i vertici doppi e li scrive in pochi byte: metà memoria sul telefono. */
function* stringi(g) {
  const A = Object.entries(g.attributes), n = g.attributes.position.count, noti = new Map(), idx = new Uint32Array(n), primi = []
  for (let i = 0; i < n; i++) {
    let k = ''; for (const [, a] of A) for (let j = 0; j < a.itemSize; j++) k += Math.round(a.array[i * a.itemSize + j] * 500) + ','
    let q = noti.get(k); if (q === undefined) { noti.set(k, (q = primi.length)); primi.push(i) } idx[i] = q; if (i % 900 === 0) yield
  }
  const r = new THREE.BufferGeometry(), TIPI = { normal: [Int8Array, 127, 4], color: [Uint8Array, 255, 4], mat: [Uint8Array, 255, 4], fibra: [Int8Array, 127, 4] }
  for (const [nome, a] of A) {
    const [T, m, s] = TIPI[nome] ?? [Float32Array, 1, a.itemSize], v = new T(primi.length * s)
    primi.forEach((i, q) => { for (let j = 0; j < a.itemSize; j++) v[q * s + j] = m === 1 ? a.array[i * a.itemSize + j] : Math.round(Math.max(-1, Math.min(1, a.array[i * a.itemSize + j])) * m) })
    r.setAttribute(nome, new THREE.BufferAttribute(v, s, m !== 1)); yield
  }
  r.setIndex(new THREE.BufferAttribute(primi.length < 65535 ? new Uint16Array(idx) : idx, 1)); return r
}

/** Chi disegna lo dice qui: un materiale nuovo si compila a parte e si mette solo quando è pronto, senza fermare il fotogramma. */
export const preparazione = { compila: null }
const cambi = [], cambia = (f) => { if (cambi.push(f) === 1) setTimeout(uno, 30) }, uno = () => { cambi[0](); cambi.shift(); if (cambi.length) setTimeout(uno, 40) } // una maglia nuova per volta: caricarle tutte insieme si sente

/** Neve subito, occlusione appena pronta, per tutti i pezzi di un edificio. */
export function occludi(G, suolo = 0.05, voxel = 0.24) {
  const maglie = G.children.filter((o) => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.transparent && o.material.isMeshStandardMaterial)
  const originali = maglie.map((o) => o.material)
  maglie.forEach((o) => { o.material = inverno(o.material) })
  if (maglie.length) { coda.push(calcola(maglie, originali, suolo, voxel)); if (!gira) { gira = true; setTimeout(avanti, 30) } }
  return G
}

/** Voxel da 25 cm, poi da ogni vertice si guarda quanto cielo si vede. */
function* calcola(maglie, originali, suolo, V = 0.24) {
  const box = new THREE.Box3(), nuove = []
  for (const o of maglie) { o.updateMatrix(); let g = yield* fitta(o.geometry, o.userData.lato ?? 0.62); if (o.userData.lato) g = yield* stringi(g); g.computeBoundingBox(); box.union(g.boundingBox.clone().applyMatrix4(o.matrix)); nuove.push(g) }
  box.expandByScalar(0.6)
  const nx = Math.ceil((box.max.x - box.min.x) / V), ny = Math.ceil((box.max.y - box.min.y) / V), nz = Math.ceil((box.max.z - box.min.z) / V)
  const pieni = new Uint8Array(nx * ny * nz), x0 = box.min.x, y0 = box.min.y, z0 = box.min.z
  const cella = (x, y, z) => { const i = Math.floor((x - x0) / V), j = Math.floor((y - y0) / V), k = Math.floor((z - z0) / V); return i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? -1 : (k * ny + j) * nx + i }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3()
  for (let m = 0; m < maglie.length; m++) {
    const o = maglie[m], p = nuove[m].attributes.position, ix = nuove[m].index, q3 = ix ? (i) => ix.getX(i) : (i) => i, quanti = ix ? ix.count : p.count
    for (let i = 0; i < quanti; i += 3) {
      a.fromBufferAttribute(p, q3(i)).applyMatrix4(o.matrix); b.fromBufferAttribute(p, q3(i + 1)).applyMatrix4(o.matrix).sub(a); c.fromBufferAttribute(p, q3(i + 2)).applyMatrix4(o.matrix).sub(a)
      const q = Math.min(12, Math.ceil(Math.max(b.length(), c.length()) / (V * 0.7)) || 1)
      for (let u = 0; u <= q; u++) for (let v = 0; v <= q - u; v++) { const k = cella(a.x + (b.x * u + c.x * v) / q, a.y + (b.y * u + c.y * v) / q, a.z + (b.z * u + c.z * v) / q); if (k >= 0) pieni[k] = 1 }
      if (i % 900 === 0) yield
    }
  }
  const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), noti = new Map()
  for (let m = 0; m < maglie.length; m++) {
    const o = maglie[m], g = nuove[m], p = g.attributes.position, nn = g.attributes.normal, ao = new Float32Array(p.count); nm.getNormalMatrix(o.matrix)
    for (let i = 0; i < p.count; i++) {
      if (i % 120 === 0) yield
      a.fromBufferAttribute(p, i).applyMatrix4(o.matrix); n.fromBufferAttribute(nn, i).applyMatrix3(nm).normalize()
      const chiave = `${Math.round(a.x * 12)},${Math.round(a.y * 12)},${Math.round(a.z * 12)},${Math.round(n.x * 1.5)},${Math.round(n.y * 1.5)},${Math.round(n.z * 1.5)}`
      let v = noti.get(chiave)
      if (v === undefined) {
        t1.set(Math.abs(n.y) < 0.9 ? 0 : 1, Math.abs(n.y) < 0.9 ? 1 : 0, 0).cross(n).normalize(); t2.crossVectors(n, t1)
        let chiuso = 0
        for (const [dx, dy, dz] of DIREZIONI) {
          const ex = t1.x * dx + n.x * dy + t2.x * dz, ey = t1.y * dx + n.y * dy + t2.y * dz, ez = t1.z * dx + n.z * dy + t2.z * dz
          for (let d = V * 1.75; d < 2.6; d += V * 1.085) {
            const x = a.x + n.x * V * 0.58 + ex * d, y = a.y + n.y * V * 0.58 + ey * d, z = a.z + n.z * V * 0.58 + ez * d
            const k = cella(x, y, z)
            if (y < suolo || (k >= 0 && pieni[k])) { chiuso += 1 - d / 3.2; break }
          }
        }
        v = Math.max(0.34, 1 - 0.9 * chiuso / DIREZIONI.length); noti.set(chiave, v)
      }
      ao[i] = v
    }
    g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); const nuovo = inverno(originali[m], true), metti = () => { o.geometry.dispose(); o.geometry = g; o.material = nuovo }
    if (!preparazione.compila) { metti(); continue }
    const prova = new THREE.Mesh(g, nuovo); prova.receiveShadow = o.receiveShadow; preparazione.compila(prova).then(() => cambia(metti), () => cambia(metti))
  }
}
