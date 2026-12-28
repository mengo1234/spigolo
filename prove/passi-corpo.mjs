// L'upscaling segue ogni parte del corpo: un punto attaccato a un osso, visto adesso, deve tornare dov'era sullo schermo nel fotogramma prima. Uso: node prove/passi-corpo.mjs
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { PARTI, PassiCorpo } from '../src/passi-corpo.js'
const V = (...a) => new THREE.Vector3(...a), osso = (n, p, padre) => { const b = new THREE.Bone(); b.name = n; b.position.copy(p); padre?.add(b); return b }
const g = new THREE.Group(), B = {}, metti = (n, p, padre) => (B['Bip01_' + n] = osso('Bip01_' + n, p, padre ? B['Bip01_' + padre] : g)); if (!B.Bip01_Pelvis) metti('Pelvis', V(0, 0.9, 0)); g.add(B.Bip01_Pelvis)
for (const [n, p, da] of [['Spine', V(0, 0.1, 0), 'Pelvis'], ['Spine1', V(0, 0.1, 0), 'Spine'], ['Spine2', V(0, 0.1, 0), 'Spine1'], ['Neck', V(0, 0.2, 0), 'Spine2'], ['Head', V(0, 0.12, 0), 'Neck']]) metti(n, p, da)
for (const [l, x] of [['L', 0.2], ['R', -0.2]]) for (const [n, p, da] of [['UpperArm', V(x, 0.12, 0), 'Spine2'], ['Forearm', V(x, -0.2, 0), l + '_UpperArm'], ['Hand', V(0, -0.2, 0.1), l + '_Forearm'], ['Thigh', V(x / 2, -0.05, 0), 'Pelvis'], ['Calf', V(0, -0.42, 0), l + '_Thigh'], ['Foot', V(0, -0.4, 0), l + '_Calf']]) metti(`${l}_${n}`, p, da)
const piedi = [0, 1].map((i) => { const p = new THREE.Group(); p.position.set(i ? -0.1 : 0.1, 0.05, 0); g.add(p); return p }), bastoni = [0, 1].map((i) => { const p = new THREE.Group(); p.position.set(i ? -0.5 : 0.5, 1, 0.2); g.add(p); return p }), s = { atleta: { B }, piedi, bastoni }
const c = new THREE.PerspectiveCamera(55, 16 / 9, 0.4, 7e4), P = new PassiCorpo(), PV = new THREE.Matrix4()
const posa = (t) => { g.position.set(3 * t, -2 * t, 5 * t); g.rotation.y = 0.2 * t; B.Bip01_Head.rotation.set(0.3 * t, 0.5 * t, 0); B.Bip01_L_UpperArm.rotation.z = 0.7 * t; B.Bip01_L_Forearm.rotation.x = -0.6 * t; B.Bip01_R_Thigh.rotation.x = -0.4 * t; piedi[0].rotation.y = 0.3 * t; bastoni[1].rotation.x = 0.8 * t; g.updateMatrixWorld(true); c.position.set(3 * t + 1, 2, 5 * t + 5); c.lookAt(g.position.x, 1, g.position.z); c.updateMatrixWorld(true) }
posa(0); assert.equal(P.passo(s, c, PV, true), 0, 'la prima volta non c’è un prima'); PV.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); assert.equal(P.pezzi.length, 17); assert(P.pezzi.length <= PARTI)
const attaccati = P.pezzi.map((q) => V(0.03, 0.02, 0.05)), era = P.pezzi.map((q, i) => attaccati[i].clone().applyMatrix4(q.o.matrixWorld).applyMatrix4(PV))
posa(0.1); assert.equal(P.passo(s, c, PV, true), 17)
let fermo = 0; P.pezzi.forEach((q, i) => { const vedo = attaccati[i].clone().applyMatrix4(q.o.matrixWorld), r = vedo.clone().applyMatrix4(c.matrixWorldInverse).applyMatrix4(P.m[i]); assert(r.distanceTo(era[i]) < 1e-5, `parte ${i}: ${r.distanceTo(era[i])}`); fermo = Math.max(fermo, vedo.applyMatrix4(PV).distanceTo(era[i])) }); assert(fermo > 0.05, 'e senza seguirlo finirebbe altrove')
assert.equal(P.passo(s, c, PV, false), 0, 'dopo un taglio si ricomincia'); s.atleta = { B: { ...B } }; assert.equal(P.passo(s, c, PV, true), 0, 'corpo nuovo'); assert.equal(P.passo({ atleta: null, piedi: [], bastoni: [] }, c, PV, true), 0, 'senza corpo non si rompe')
console.log('tutto ok, scarto senza seguire il corpo:', fermo.toFixed(2))
