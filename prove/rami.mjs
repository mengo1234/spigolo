// I rami invisibili saltati: tutto ciò che si vede ha le stesse matrici di three, anche con spegni e accendi, matrici a mano e passaggi di genitore.
import assert from 'node:assert/strict'
import * as THREE from 'three'
const VERA = THREE.Object3D.prototype.updateMatrixWorld, { RAMI, inFoto, OGNI } = await import('../src/rami.js')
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
  const guarda = (a, b) => { visti++; assert.deepEqual([...b.matrixWorld.elements], [...a.matrixWorld.elements], 'giro ' + giro); if (a.isSkinnedMesh) assert.deepEqual([...b.bindMatrixInverse.elements], [...a.bindMatrixInverse.elements]); a.children.forEach((c, k) => { if (c.visible) return guarda(c, b.children[k]); saltati++; assert.deepEqual([...b.children[k].matrixWorld.elements], [...c.matrixWorld.elements], 'la cima di un ramo nascosto, giro ' + giro) }) }
  guarda(A[0], B[0])
}
// quello che sta nei rami nascosti si rimette in pari da solo, in OGNI quadri al massimo
for (let k = 0; k < OGNI; k++) { RAMI.salta = false; inFoto(() => A[0].updateMatrixWorld()); RAMI.salta = true; inFoto(() => B[0].updateMatrixWorld()) } A.forEach((a, i) => assert.deepEqual([...B[i].matrixWorld.elements], [...a.matrixWorld.elements], 'nascosto ' + i))
// e se si muove chi porta un ramo nascosto, chi ne legge la posizione la trova subito giusta
{ const S = new THREE.Scene(), padre = new THREE.Group(), nascosto = new THREE.Group(), dentro = new THREE.Object3D(); S.add(padre); padre.add(nascosto); nascosto.add(dentro); dentro.position.y = 1; nascosto.visible = false; for (let k = 0; k < 40; k++) { padre.position.x = k; inFoto(() => S.updateMatrixWorld()); assert.equal(dentro.matrixWorld.elements[12], k) }
  const era = RAMI.saltati; for (let k = 0; k < 80; k++) inFoto(() => S.updateMatrixWorld()); assert.equal(RAMI.saltati - era, 70, 'fermo si salta, una volta su otto no') }
// fuori dalla foto non si salta niente, e la copia è quella di three
B[0].updateMatrixWorld(true); A[0].updateMatrixWorld(true); A.forEach((a, i) => assert.deepEqual([...B[i].matrixWorld.elements], [...a.matrixWorld.elements]))
const C = crea(), M = C.map((o) => { o.position.set(caso(), caso(), caso()); return o }); VERA.call(M[0], true); const prima = M.map((o) => [...o.matrixWorld.elements]); M[0].updateMatrixWorld(true); M.forEach((o, i) => assert.deepEqual([...o.matrixWorld.elements], prima[i]))
assert.throws(() => inFoto(() => { throw Error('x') })); assert.equal(RAMI.foto, false)
assert.ok(saltati > 1000 && visti > 5000); { // quanto si risparmia: 4.000 oggetti, metà dentro rami nascosti
  const S = new THREE.Scene(); for (let g = 0; g < 100; g++) { const G = new THREE.Group(); G.visible = g % 2 > 0; S.add(G); for (let i = 0; i < 40; i++) { const o = new THREE.Object3D(); o.position.set(i, g, 1); G.add(o) } }
  const T = { con: [], senza: [] }; for (let k = 0; k < 600; k++) { RAMI.salta = k % 2 > 0; const t = performance.now(); inFoto(() => S.updateMatrixWorld()); if (k > 100) T[k % 2 ? 'con' : 'senza'].push(performance.now() - t) } const meta = (v) => v.sort((a, b) => a - b)[v.length >> 1].toFixed(3); console.log('ms per giro, senza e con il salto:', meta(T.senza), meta(T.con)) }
console.log('rami: buona', { visti, saltati })
