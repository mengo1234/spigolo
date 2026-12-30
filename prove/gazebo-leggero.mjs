// Il gazebo sfoltito: l'intero resta identico, i gradini calano, l'errore è quello promesso, chi rompe il chiosco vede solo l'intero.
// node prove/gazebo-leggero.mjs
import * as THREE from 'three'
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }) }
const { costruisci } = await import('../src/chiosco.js'), { sveglia, sfoltisci, tratti } = await import('../src/sfoltitore.js'), { monta, legaDistanza } = await import('../src/gazebo-leggero.js'), { GRADINI } = await import('../src/gradini-armi.js'); GRADINI.gazebi = true; await sveglia()
let male = 0; const ok = (n, v, d = '') => { console.log(v ? 'ok' : 'NO', n, d); if (!v) male++ }
for (const n of [0, 5, 9]) { const U = {}; for (const _ of costruisci(n, U, 0.7)); const g = U.dentro, prima = Uint32Array.from(g.index.array), r = sfoltisci(Float32Array.from(g.attributes.position.array), tratti(g.attributes.normal.array, g.attributes.color.array, g.attributes.grana.array), Uint32Array.from(prima)); monta(g, r)
  const q = r.gradini.map(([, k]) => k / 3), I = g.index.array; ok(`gazebo ${n}: l'intero è identico e disegnato di partenza`, prima.every((v, i) => v === I[i]) && g.drawRange.start === 0 && g.drawRange.count === prima.length)
  ok(`gazebo ${n}: ogni gradino pesa meno`, q[1] < q[0] * 0.8 && q[2] < q[0] * 0.4 && q[3] < q[0] * 0.25 && q[4] < q[0] * 0.16, q.join(' → ')); ok(`gazebo ${n}: indici validi`, I.every((v) => v < g.attributes.position.count))
  const B = (da, k) => { const b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = da; i < da + k; i++) b.expandByPoint(v.fromBufferAttribute(g.attributes.position, I[i])); return b }, a = B(...r.gradini[0]), b = B(...r.gradini[3]); ok(`gazebo ${n}: ingombro uguale entro 5 mm`, a.min.distanceTo(b.min) < 0.009 && a.max.distanceTo(b.max) < 0.009)
  const o = new THREE.Mesh(g), c = new THREE.PerspectiveCamera(50, 16 / 9, 0.05, 100), R = { domElement: { height: 1080 }, getRenderTarget: () => ({ height: 2048 }) }; legaDistanza(o); const a_ = (z) => { c.position.set(0, 1.5, z); c.updateMatrixWorld(); o.onBeforeRender(R, null, c); const k = g.drawRange.count / 3; o.onAfterRender(); return k }, V = [1, 4, 8, 25].map(a_)
  ok(`gazebo ${n}: a un passo intero, poi sempre meno`, V[0] === q[0] && V[1] < V[0] && V[2] <= V[1] && V[3] < V[2] && g.drawRange.count === prima.length, V.join(' → ')) }
console.log(male ? `${male} cose non vanno` : 'tutto a posto'); process.exit(male ? 1 : 0)
