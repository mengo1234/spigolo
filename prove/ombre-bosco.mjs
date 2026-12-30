// node prove/ombre-bosco.mjs — nella carta finiscono tutti gli alberi che ci lasciano almeno un punto, e i dati copiati sono i loro
import * as THREE from 'three'
import { OmbreBosco } from '../src/ombre-bosco.js'
let k = 7; const caso = () => (k = (k * 16807) % 2147483647) / 2147483647, male = (t) => { console.error('ROSSO', t); process.exitCode = 1 }
const scena = new THREE.Scene(), sole = new THREE.DirectionalLight(); Object.assign(sole.shadow.camera, { left: -56, right: 56, top: 56, bottom: -56, near: 1, far: 260 }); sole.shadow.camera.updateProjectionMatrix(); scena.add(sole, sole.target)
const forma = (n, speciale) => { const g = new THREE.ConeGeometry(0.22, 1, 7, 3).translate(0, 0.5, 0); g.userData.ombra = 12; g.setAttribute('pendio', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); const o = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial(), n); o.castShadow = true; if (speciale) o.customDepthMaterial = new THREE.MeshDepthMaterial(); return o }
const stampi = [forma(500, false), forma(500, true)], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), O = new OmbreBosco(scena, sole, stampi)
if (stampi.some((o) => o.castShadow)) male('gli stampi fanno ancora ombra')
let presi = 0, tutti = 0
for (let giro = 0; giro < 40; giro++) {
  for (const o of stampi) { o.count = 300 + Math.floor(caso() * 200); o.visible = true; for (let i = 0; i < o.count; i++) { const h = 1 + 26 * caso(); Q.setFromAxisAngle(V.set(caso() - 0.5, caso() * 4, caso() - 0.5).normalize(), caso() * 6); o.setMatrixAt(i, M.compose(V.set(caso() * 240 - 120, caso() * 60, caso() * 240 - 120), Q, S.set(h * 0.9, h, h * 0.9))); o.geometry.attributes.pendio.setXY(i, giro + i / 1000, i) } o.instanceMatrix.needsUpdate = true }
  for (let passo = 0; passo < 3; passo++) { // la carta si sposta senza che gli stampi cambino
    sole.target.position.set(caso() * 40 - 20, 20, caso() * 40 - 20); sole.position.copy(sole.target.position).add(V.set(caso() - 0.5, 0.2 + caso(), caso() - 0.5).normalize().multiplyScalar(130)); sole.updateMatrixWorld(); sole.target.updateMatrixWorld()
    sole.shadow.updateMatrices(sole)
    const VP = new THREE.Matrix4().multiplyMatrices(sole.shadow.camera.projectionMatrix, sole.shadow.camera.matrixWorldInverse)
    O.gemelli.forEach((q, s) => {
      const o = stampi[s], messi = new Set(); for (let i = 0; i < q.m.count; i++) { const j = o.geometry.attributes.pendio, di = q.presi[i]; messi.add(di); for (let t = 0; t < 16; t++) if (q.m.instanceMatrix.array[i * 16 + t] !== o.instanceMatrix.array[di * 16 + t]) return male('matrice diversa'); if (s && q.m.geometry.attributes.pendio.getY(i) !== j.getY(di)) return male('scheletro diverso') }
      for (let i = 0; i < o.count; i++) { if (messi.has(i)) continue; o.getMatrixAt(i, M); const P = o.geometry.attributes.position; for (let v = 0; v < P.count; v++) { V.fromBufferAttribute(P, v).applyMatrix4(M).applyMatrix4(VP); if (Math.abs(V.x) <= 1 && Math.abs(V.y) <= 1) return male('un albero nella carta è stato saltato') } }
      presi += q.m.count; tutti += o.count
    })
  }
}
const q = O.gemelli[0]; const v = q.m.instanceMatrix.version; sole.shadow.updateMatrices(sole); if (q.m.instanceMatrix.version !== v) male('ricopia anche se non è cambiato niente')
O.spegni(true); sole.shadow.updateMatrices(sole); if (q.m.count !== stampi[0].count) male('spento non li mette tutti')
if (!sole.shadow.camera.layers.test(q.m.layers) || new THREE.PerspectiveCamera().layers.test(q.m.layers)) male('strati')
for (const [i, { m }] of O.gemelli.entries()) { const [q] = m.geometry.groups, g = stampi[i].geometry; if (!Array.isArray(m.material) || m.material[0] !== stampi[i].material) male('materiale'); if (m.geometry.groups.length !== 1 || q.start !== g.userData.ombra || q.start + q.count !== g.index.count) male('triangoli dell\'ombra diversi') }
if (!process.exitCode) console.log(`VERDE ombre del bosco: ${presi} su ${tutti} nella carta, nessuno mancante`)
