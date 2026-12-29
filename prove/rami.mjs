// I rami invisibili saltati: tutto ciò che si vede ha le stesse matrici di three, anche con spegni e accendi, matrici a mano e passaggi di genitore.
import assert from 'node:assert/strict'
import * as THREE from 'three'
const VERA = THREE.Object3D.prototype.updateMatrixWorld, { RAMI, inFoto } = await import('../src/rami.js')
let seme = 7; const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
const crea = () => { const S = new THREE.Scene(), L = [S]; for (let i = 0; i < 400; i++) { const o = i % 9 === 4 ? new THREE.SkinnedMesh(new THREE.BufferGeometry()) : new THREE.Object3D(); L[Math.floor(caso() * L.length)].add(o); L.push(o) } return L }
const s0 = seme, A = crea(); seme = s0; const B = crea()
let saltati = 0, visti = 0
for (let giro = 0; giro < 400; giro++) {
  for (let k = 0; k < 25; k++) {
    const i = 1 + Math.floor(caso() * 400), che = caso(), x = caso() * 10, y = caso() * 6
    for (const o of [A[i], B[i]]) {
      if (che < .4) { o.position.set(x, y, -x); o.rotation.y = y } else if (che < .75) o.visible = !o.visible
      else if (che < .85) { o.updateMatrix(); o.matrixAutoUpdate = !o.matrixAutoUpdate } else if (che < .95) { if (!o.matrixAutoUpdate) { o.matrix.makeTranslation(x, y, x); o.matrixWorldNeedsUpdate = true } }
    }
    if (che >= .95) { A[i].updateWorldMatrix(true, false); B[i].updateWorldMatrix(true, false) }
  }
  if (giro % 7 === 3) { const i = 1 + Math.floor(caso() * 400), j = Math.floor(caso() * i); for (const L of [A, B]) { L[j].add(L[i]); L[i].matrixWorldNeedsUpdate = true } }
  RAMI.salta = false; inFoto(() => A[0].updateMatrixWorld()); RAMI.salta = true; inFoto(() => B[0].updateMatrixWorld())
  const guarda = (a, b) => { visti++; assert.deepEqual([...b.matrixWorld.elements], [...a.matrixWorld.elements], 'giro ' + giro); if (a.isSkinnedMesh) assert.deepEqual([...b.bindMatrixInverse.elements], [...a.bindMatrixInverse.elements]); a.children.forEach((c, k) => c.visible ? guarda(c, b.children[k]) : saltati++) }
  guarda(A[0], B[0])
}
// fuori dalla foto non si salta niente, e la copia è quella di three
B[0].updateMatrixWorld(true); A[0].updateMatrixWorld(true); A.forEach((a, i) => assert.deepEqual([...B[i].matrixWorld.elements], [...a.matrixWorld.elements]))
const C = crea(), M = C.map((o) => { o.position.set(caso(), caso(), caso()); return o }); VERA.call(M[0], true); const prima = M.map((o) => [...o.matrixWorld.elements]); M[0].updateMatrixWorld(true); M.forEach((o, i) => assert.deepEqual([...o.matrixWorld.elements], prima[i]))
assert.throws(() => inFoto(() => { throw Error('x') })); assert.equal(RAMI.foto, false)
assert.ok(saltati > 1000 && visti > 5000); console.log('rami: buona', { visti, saltati })
