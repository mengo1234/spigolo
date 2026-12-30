// node prove/krampus-armi.mjs — le cose in mano ai Krampus: misure vere, prese dentro la materia, niente buchi nei numeri, quanto pesano da disegnare.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CARTA, QUANTI, forme, oggetto, ANELLI } from '../src/krampus-armi.js'
let tutto = [0, 0], male = 0; const t0 = performance.now()
const tri = (F, id) => Object.entries(F).reduce((s, [k, g]) => s + g.index.count / 3 * (k === 'anello' ? ANELLI : k === 'elastico' ? 2 : 1), 0)
for (const [id, C] of Object.entries(CARTA)) for (let v = 0; v < C.varianti; v++) {
  const o = oggetto(id, v), B = new THREE.Box3(), L = []; o.updateMatrixWorld(true); if (id === 'catena') { B.setFromObject(o) } else B.setFromObject(o, true)
  const m = B.getSize(new THREE.Vector3()).toArray(), T = [1, 0.4].map((f) => tri(forme(id, v, f), id)); for (const f of [1, 0.4]) for (const g of Object.values(forme(id, v, f))) for (const a of Object.values(g.attributes)) for (const x of a.array) if (!Number.isFinite(x)) { L.push('numero rotto'); break }
  // la cinghia del fucile, il laccio della mazza e il cordone del corno pendono fuori misura: si guarda che il pezzo non sia più piccolo né molto più grande
  m.forEach((x, i) => { if (x < o.userData.misura[i] * 0.8 - 0.012 || x > o.userData.misura[i] * 1.25 + 0.03) L.push(`${'xyz'[i]} ${x.toFixed(3)} invece di ${o.userData.misura[i]}`) })
  // presa: dal centro del pugno verso fuori la superficie sta al raggio dichiarato (entro 4 mm)
  for (const [k, p] of Object.entries(C.prese)) { const a = new THREE.Vector3(...p.asse).normalize(), d = new THREE.Vector3(), c = new THREE.Vector3(...p.dove), q = new THREE.Vector3(), R = []; o.traverse((x) => { if (!x.isMesh || x.isInstancedMesh) return; const P = x.geometry.attributes.position; for (let i = 0; i < P.count; i++) { q.fromBufferAttribute(P, i).applyMatrix4(x.matrixWorld).sub(c); const h = q.dot(a); const l = d.copy(q).addScaledVector(a, -h).length(); if (Math.abs(h) < 0.02 && l < p.r * 2 && l > 0.004) R.push(l) } }); R.sort((x, y) => x - y); const r = R[R.length >> 1]; if (!R.length || Math.abs(r - p.r) > 0.004) L.push(`presa ${k}: raggio ${r?.toFixed(4)} invece di ${p.r}`) }
  if (v < QUANTI[id]) { const quanti = v ? 1 : QUANTI[id] - Math.min(C.varianti, QUANTI[id]) + 1; tutto = tutto.map((x, i) => x + T[i] * quanti) }
  console.log(L.length ? 'NO ' : 'ok ', id, v, m.map((x) => x.toFixed(2)).join(' × '), `triangoli ${T.join(' / ')}`, L.join(' · ')); male += L.length
}
{ const c = oggetto('catena'), I = c.children.find((m) => m.isInstancedMesh), M = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(); c.stendi([[0, 0, 0], [0.3, 0.2, 0], [0.7, 0, 0.2]]); for (let i = 1; i < ANELLI; i++) { I.getMatrixAt(i - 1, M); a.setFromMatrixPosition(M); I.getMatrixAt(i, M); b.setFromMatrixPosition(M); assert(a.distanceTo(b) < 0.037, 'anelli staccati') } const f = oggetto('fionda'); f.tendi([0, 0.13, 0.45]); f.tendi(); const g = oggetto('fucile'); g.apri(1); g.apri(0) }
console.log(`tutti in scena: ${tutto[0]} triangoli da vicino, ${tutto[1]} da lontano · costruiti in ${(performance.now() - t0).toFixed(0)} ms`); console.log(male ? `${male} cose da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
