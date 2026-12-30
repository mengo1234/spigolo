// Ruote, sassi, zolle e staccionate: si disegnano solo quelle nell'inquadratura, l'ombra le ha tutte. node prove/paese-campo.mjs
import * as THREE from 'three'
import { DietroIMonti, serieNelCampo } from '../src/fuori-dal-campo.js'
let male = 0; const dico = (si, che) => { if (!si) male++; console.log((si ? 'ok  ' : 'NO  ') + che) }
const scena = new THREE.Scene(), c = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 500), ap = { scena, min: [0, 0], max: [100, 100], quotaNeve: () => 0, grezza: () => 0 }, D = new DietroIMonti(ap); D.occhio = c; D.coperti = null
const fr = () => { c.updateMatrixWorld(); return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)) }
for (const [nome, n, opz] of [['ruote', 8, { largo: 1.1, piu: 0.1, ordina: true, poche: 2, care: true }], ['ruote di un’auto', 4, { largo: 1.1, piu: 0.1, ordina: true, poche: 2, care: true }], ['sassi', 900, { ordina: true }]]) {
  const o = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 8, 6), new THREE.MeshBasicMaterial(), n), M = new THREE.Matrix4(), dove = []; for (let i = 0; i < n; i++) { const a = i * 2.39996, r = 4 + (i * 7.3) % 25; dove.push([Math.sin(a) * r, 0, Math.cos(a) * r]); o.setMatrixAt(i, M.makeTranslation(...dove[i])) } scena.add(serieNelCampo([o], opz)[0]); o.updateMatrixWorld()
  let persi = 0, disegnati = 0, visibili = 0, ombre = true; for (let g = 0; g < 64; g++) { c.rotation.y = g * 0.41; const f = fr(); let si; scena.onBeforeRender(null, scena, c); si = o.intersectsFrustum(f); guarda(); for (let k = 0; k < 45; k++) { scena.onBeforeRender(null, scena, c); si = o.intersectsFrustum(f) } disegnati += guarda()
    function guarda() { o.onBeforeRender(null, scena, c, o.geometry, o.material); const m = si ? o.count : 0, ha = new Set(); for (let i = 0; i < m; i++) { o.getMatrixAt(i, M); ha.add([M.elements[12], M.elements[14]].map((v) => v.toFixed(3)).join()) } o.onAfterRender(); scena.onAfterRender()
    if (o.count !== n) ombre = false; for (const [x, y, z] of dove) if (f.intersectsSphere(new THREE.Sphere(new THREE.Vector3(x, y, z), 0.3))) { visibili++; if (!ha.has([x, z].map((v) => v.toFixed(3)).join())) persi++ } return m } }
  dico(!persi, `${nome}: nessuna di quelle in vista manca, in 64 direzioni`); dico(ombre, `${nome}: per l'ombra restano tutte`); dico(disegnati < n * 64 * 0.6, `${nome}: ne disegna ${(disegnati / 64).toFixed(0)} su ${n}, in vista ${(visibili / 128).toFixed(0)}`) }
process.exit(male ? 1 : 0)
