// Le lanterne delle terrazze: ferro, vetro e candela, appese ai pali e posate sui tavoli. Di giorno la fiamma si vede appena; quando cala la luce si accendono:
// alone attorno alla fiamma, chiarore sulle assi e sui tavoli, un po' di luce calda addosso alla gente. Nessuna luce vera di three.js: il costo è di quattro chiamate per terrazza.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
const PI = Math.PI, C = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), SU = new THREE.Vector3(0, 1, 0)
/** Quanto è sera, da 0 a 1: uguale per tutte le terrazze e per le persone. */
export const sera = { value: 0 }, orologio = { value: 0 }
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
let pieno = 0
/** Legge il sole del mondo: più è debole o basso, più è sera. `forza` (0..1) la decide da fuori, null torna al sole. */
export function guardaSole(sole, dt, forza = null) {
  orologio.value = (orologio.value + dt) % 1000; if (!sole) return sera.value; const dy = sole.position.y - sole.target.position.y, d = sole.position.distanceTo(sole.target.position) || 1, ora = sole.intensity * Math.max(0, dy / d); pieno = Math.max(pieno, ora)
  const vuole = forza ?? 1 - liscio(.08, .45, ora / (pieno || 1)); sera.value += (vuole - sera.value) * Math.min(1, dt * 1.5); return sera.value
}
const tinta = (g, hex) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); C.set(hex); const n = g.attributes.position.count, c = new Float32Array(n * 3); for (let i = 0; i < n; i++) c.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
let pezzi = null
function forme() {
  if (pezzi) return pezzi; const sc = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), F = [], ferro = '#23262b', ottone = '#9a7a3c'
  F.push(tinta(sc(.128, .012, .128, 0, .006, 0), ferro), tinta(sc(.112, .010, .112, 0, .017, 0), ottone)); for (const a of [-1, 1]) for (const b of [-1, 1]) F.push(tinta(sc(.009, .150, .009, a * .050, .096, b * .050), ferro))
  for (const a of [-1, 1]) F.push(tinta(sc(.100, .006, .006, 0, .098, a * .052), ferro), tinta(sc(.006, .006, .100, a * .052, .098, 0), ferro))
  F.push(tinta(sc(.120, .010, .120, 0, .174, 0), ferro), tinta(new THREE.ConeGeometry(.088, .052, 4).rotateY(PI / 4).translate(0, .205, 0), ferro), tinta(new THREE.CylinderGeometry(.018, .022, .020, 10).translate(0, .236, 0), ottone), tinta(new THREE.TorusGeometry(.034, .0032, 6, 18).translate(0, .276, 0), ferro), tinta(new THREE.CylinderGeometry(.022, .023, .058, 14).translate(0, .051, 0), '#efe4c8'), tinta(new THREE.CylinderGeometry(.0014, .0014, .010, 5).translate(0, .084, 0), '#20160f'))
  const vetri = mergeGeometries([[0, .051, 0], [0, -.051, 0], [.051, 0, PI / 2], [-.051, 0, PI / 2]].map(([x, z, g]) => new THREE.PlaneGeometry(.092, .138).rotateY(g).translate(x, .096, z))), fiamma = new THREE.SphereGeometry(1, 10, 8); { const p = fiamma.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), r = y > 0 ? 1 - y * .92 : 1; p.setXYZ(i, p.getX(i) * r * .0075, .100 + y * (y > 0 ? .024 : .010), p.getZ(i) * r * .0075) } }
  const alone = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { sera, ora: orologio }, vertexShader: 'attribute vec4 dove; attribute vec4 come; varying vec2 vU; varying vec3 vC; uniform float ora, sera; void main(){ vU = position.xy; float t = come.w * .5 + .5; float tr = 1. + t * (.10 * sin(ora * 9. + dove.x * 7.) + .07 * sin(ora * 23. + dove.z * 5.)); vC = come.rgb * tr; vec4 p; if (come.w < 1.5) { p = modelViewMatrix * vec4(dove.xyz, 1.); p.xy += position.xy * dove.w * (.35 + .65 * sera); p.z += .05; } else p = modelViewMatrix * vec4(dove.xyz + vec3(position.x, 0., position.y) * dove.w, 1.); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 vU; varying vec3 vC; uniform float sera; void main(){ float r = length(vU); if (r > 1. || sera < .004) discard; float a = pow(1. - r, 2.4); gl_FragColor = vec4(vC * a * sera, 1.); }' })
  return (pezzi = { ferro: mergeGeometries(F), vetri, fiamma, matFerro: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .35 }), matVetro: new THREE.MeshStandardMaterial({ color: 0xfff2d8, transparent: true, opacity: .16, roughness: .05, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 }), matFiamma: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.35, .5), toneMapped: false }), alone })
}
/** posti: [x, y, z, giro, piano] (piano = quota di ciò che illumina sotto); lampadine: [x, y, z][]; colori: funzione i -> THREE.Color. */
export function lanterne(G, posti, lampadine = [], colore = null) {
  const F = forme(), n = posti.length; if (n) for (const [g, m, ombra] of [[F.ferro, F.matFerro, true], [F.vetri, F.matVetro, false], [F.fiamma, F.matFiamma, false]]) {
    const o = new THREE.InstancedMesh(g, m, n); posti.forEach(([x, y, z, giro = 0], i) => o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(SU, giro), S.setScalar(1)))); o.castShadow = ombra; o.computeBoundingSphere(); G.add(o)
  }
  const dove = [], come = []; for (const [x, y, z, , piano] of posti) { dove.push(x, y + .102, z, .42); come.push(1, .56, .20, 1); dove.push(x, piano + .012, z, y - piano > .5 ? 3.2 : 1.05); come.push(.50, .25, .085, 2) }
  lampadine.forEach((p, i) => { dove.push(p[0], p[1], p[2], .15); const c = colore ? colore(i) : C.set('#ffd9a0'); come.push(c.r * .11, c.g * .11, c.b * .11, 0); if (i % 4 === 1) { dove.push(p[0], .014, p[2], 1.7); come.push(c.r * .042, c.g * .042, c.b * .042, 2) } }) // una su quattro tinge le assi sotto di sé
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]); g.instanceCount = dove.length / 4
  g.setAttribute('dove', new THREE.InstancedBufferAttribute(new Float32Array(dove), 4)); g.setAttribute('come', new THREE.InstancedBufferAttribute(new Float32Array(come), 4)); const a = new THREE.Mesh(g, F.alone); a.frustumCulled = false; a.renderOrder = 6; a.onBeforeRender = () => {}; a.visible = false; G.add(a)
  /** Le lanterne sui tavoli vicino a (x, z) si spengono e spariscono, o tornano: il tavolo si è rovesciato. */
  const copie = G.children.filter((o) => o.isInstancedMesh && o.count === n && [F.ferro, F.vetri, F.fiamma].includes(o.geometry)), D = g.attributes.dove
  a.userData.mostra = (x, z, r, si) => posti.forEach(([u, y, v, giro = 0], i) => { if (y > 1.3 || Math.hypot(u - x, v - z) > r) return; for (const o of copie) { o.setMatrixAt(i, M.compose(P.set(u, y, v), Q.setFromAxisAngle(SU, giro), S.setScalar(si ? 1 : 0))); o.instanceMatrix.needsUpdate = true } D.setW(i * 2, si ? .42 : 0); D.setW(i * 2 + 1, si ? 1.05 : 0); D.needsUpdate = true })
  return a
}
