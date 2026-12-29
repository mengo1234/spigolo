// node prove/fuori-dal-campo.mjs — quello che si dà per nascosto è nascosto davvero? Monti finti, palle a caso, e contro ogni palla nascosta tanti raggi verso i suoi punti: nessuno deve arrivare.
import * as THREE from 'three'
import { soloPiene } from '../src/istanze-piene.js'
import { DietroIMonti, CAMPO, serieNelCampo, cimaDi } from '../src/fuori-dal-campo.js'
// Coperti.via legge il contesto a inizio quadro. Senza disegno non ci sono query in attesa.
const gl = {}, renderer = { getContext: () => gl }
let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
const quota = (x, z) => 160 * Math.sin(x / 410) * Math.cos(z / 370) + 45 * Math.sin(x / 97 + 1) * Math.sin(z / 131) + 1.5 * Math.sin(x / 9) * Math.sin(z / 7)
const ap = { min: [-2400, -2400], max: [2400, 2400], quotaNeve: quota, grezza: quota, scena: new THREE.Scene() }, D = new DietroIMonti(ap), cam = new THREE.PerspectiveCamera(60, 1.7, 0.4, 7e4)
let nascoste = 0, possibili = 0, sbagliate = 0, tempo = 0, passi = 0
const alza = (e, x, z) => { const d = Math.hypot(x - e.x, z - e.z), u = Math.min(1, Math.max(0, (d - 260) / 220)); return 7 * Math.sin(x / 61) * Math.sin(z / 53) * u * u * (3 - 2 * u) } // come fa il programma da lontano (rilievo.js)
const libero = (e, p) => { const L = e.distanceTo(p), n = Math.ceil(L / 2); for (let i = 1; i < n; i++) { const t = i / n; const X = e.x + (p.x - e.x) * t, Z = e.z + (p.z - e.z) * t; if (quota(X, Z) + alza(e, X, Z) > e.y + (p.y - e.y) * t) return false } return true }
for (let giro = 0; giro < 14; giro++) {
  const x = (caso() - 0.5) * 3000, z = (caso() - 0.5) * 3000; cam.position.set(x, quota(x, z) + 2 + caso() * 14, z)
  while (!D.C) D.passo(cam); D.lavoro = null; D.da.x = 1e9; const t = performance.now(); let n = 0; do { D.passo(cam); n++ } while (D.lavoro); tempo += performance.now() - t; passi += n
  cam.position.x += (caso() - 0.5) * 6; cam.position.z += (caso() - 0.5) * 6; cam.position.y += (caso() - 0.5) * 3 // ci si è mossi da quando si è fatto il conto
  cam.updateMatrixWorld(); ap.scena.onBeforeRender(renderer, ap.scena, cam); if (!D.vale) throw new Error('il conto doveva valere ancora')
  for (let k = 0; k < 400; k++) {
    const a = (caso() - 0.5) * 4600, b = (caso() - 0.5) * 4600, r = 2 + caso() ** 3 * 120, c = new THREE.Vector3(a, quota(a, b) + caso() * 25, b), p = new THREE.Vector3(); let visto = false
    for (let i = 0; i < 60 && !visto; i++) { p.randomDirection().multiplyScalar(r).add(c); visto = p.y > quota(p.x, p.z) + alza(cam.position, p.x, p.z) && libero(cam.position, p) } if (!visto) possibili++
    if (D.nasconde(c, r)) { nascoste++; if (visto) sbagliate++ }
  }
}
console.log(`palle nascoste ${nascoste} su ${possibili} che non si vedono · sbagliate ${sbagliate} · conto ${(tempo / 14).toFixed(2)} ms in ${(passi / 14).toFixed(0)} fotogrammi`)
// la cima: dalla scatola solo se la palla è quella dei vertici; istanze nella geometria e palle scritte a mano valgono intere
const cubo = new THREE.BoxGeometry(2, 4, 2), bosco = new THREE.InstancedBufferGeometry().copy(cubo), bandiera = new THREE.BoxGeometry(2, 4, 2), I = new THREE.Matrix4().makeTranslation(0, 10, 0).elements; for (const g of [cubo, bandiera]) g.computeBoundingSphere(); bandiera.boundingSphere.radius += 3; bosco.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 100, 0), 250)
const cime = [cimaDi(cubo, I), cimaDi(bosco, I), cimaDi(bandiera, I)]; cubo.scale(1, 3, 1); cubo.computeBoundingSphere(); cime.push(cimaDi(cubo, I)); const cimeGiuste = String(cime) === String([12, 1e9, 1e9, 16]); console.log('cime', cime.join(' '))
// le serie: le istanze nel campo restano tutte fra le prime, e nessuna si perde
const o = serieNelCampo([new THREE.InstancedMesh(new THREE.SphereGeometry(1, 4, 3), new THREE.MeshBasicMaterial(), 300)], { ordina: true })[0], nome = new THREE.InstancedBufferAttribute(new Float32Array(300), 1), M = new THREE.Matrix4(), F = new THREE.Frustum(), S = new THREE.Sphere(); o.geometry.setAttribute('nome', nome)
for (let i = 0; i < 300; i++) { nome.array[i] = i; o.setMatrixAt(i, M.makeTranslation(i, 5 * i, caso() * 9)); o.setMatrixAt(i, M.makeTranslation((caso() - 0.5) * 200 + cam.position.x, cam.position.y, (caso() - 0.5) * 200 + cam.position.z).setPosition(cam.position.x + (caso() - 0.5) * 200, cam.position.y, cam.position.z + (caso() - 0.5) * 200)) } o.instanceMatrix.needsUpdate = true
const posto = new Map(); for (let i = 0; i < 300; i++) posto.set(i, o.instanceMatrix.array.slice(i * 16, i * 16 + 16).join()); let perse = 0, media = 0, mosse = 0
for (let g = 0; g < 200; g++) {
  cam.rotation.y = g * 0.07; cam.updateMatrixWorld(); F.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); ap.scena.onBeforeRender(renderer, ap.scena, cam); const v = o.instanceMatrix.version, si = o.intersectsFrustum(F), d = o.userData.davanti; if (o.instanceMatrix.version !== v) mosse++; media += d / 200
  for (let i = 0; i < 300; i++) { o.getMatrixAt(i, M); S.center.setFromMatrixPosition(M); S.radius = 1; if (F.intersectsSphere(S) && (!si || i >= d)) perse++; if (posto.get(nome.array[i]) !== o.instanceMatrix.array.slice(i * 16, i * 16 + 16).join()) perse++ }
}
console.log(`serie: perse ${perse} · disegnate in media ${media.toFixed(0)} su 300 · rimescolate ${mosse} volte in 200 fotogrammi`)
// i posti pieni: mille mosse a caso contro la maglia di una volta; stessi pieni, stesso ordine
const nuova = soloPiene(new THREE.InstancedMesh(new THREE.BufferGeometry(), null, 40)), vecchia = new THREE.InstancedMesh(new THREE.BufferGeometry(), null, 40), Z = new THREE.Matrix4().makeScale(0, 0, 0), T = new THREE.Matrix4(); let diverse = 0; for (let i = 0; i < 40; i++) vecchia.setMatrixAt(i, Z)
for (let g = 0; g < 3000; g++) {
  const i = Math.floor(caso() * 40), m = caso() < 0.5 ? Z : M.makeTranslation(caso(), caso(), caso()); nuova.setMatrixAt(i, m); vecchia.setMatrixAt(i, m); const A = [], B = []
  for (let k = 0; k < 40; k++) { vecchia.getMatrixAt(k, M); nuova.getMatrixAt(k, T); if (M.elements[0]) A.push(M.elements.join()); if (Math.abs(M.elements[0] - T.elements[0]) > 1e-6 || (M.elements[0] && M.elements[12] !== T.elements[12])) diverse++ }
  for (let k = 0; k < nuova.count; k++) B.push(M.fromArray(nuova.instanceMatrix.array, k * 16).elements.join()); if (A.join(';') !== B.join(';')) diverse++
}
console.log(`posti pieni: diversi ${diverse}`)
if (!cimeGiuste || diverse || sbagliate || perse || !nascoste) { console.log('NO'); process.exit(1) } console.log('OK', CAMPO.serie >= 0)
