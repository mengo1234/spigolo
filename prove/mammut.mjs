// Il mammut senza grafica: node prove/mammut.mjs
import * as THREE from 'three'
import { Mammut } from '../src/mammut.js'
import { scolpisciMammut } from '../src/mammut-forma.js'
let ko = 0; const ok = (c, t) => { if (!c) ko++; console.log(c ? '  ok ' : '  NO ', t) }
for (const e of [0, 1]) {
  const G = scolpisciMammut(e); let r, tot = 0, lunga = 0; do { const t = performance.now(); r = G.next(); const q = performance.now() - t; tot += q; lunga = Math.max(lunga, q) } while (!r.done); const Fo = r.value, n = Fo.pelle.attributes.position.count, w = Fo.pelle.attributes.skinWeight.array; let rotti = 0, peso = 0
  for (const g of [Fo.pelle, Fo.ciocche, Fo.duro]) for (const a of Object.values(g.attributes)) for (const x of a.array) if (!Number.isFinite(x)) rotti++; for (let i = 0; i < n; i++) peso = Math.max(peso, Math.abs(w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] - 1))
  ok(!rotti && peso < 1e-3, `${e ? 'adulto' : 'cucciolo'}: ${n} punti, ${Fo.pelle.index.count / 3 | 0} triangoli, ciocche ${Fo.ciocche.index.count / 3}, ${tot.toFixed(0)} ms, fetta ${lunga.toFixed(0)}, numeri rotti ${rotti}`)
  // il piede a terra resta fermo mentre cammina in discesa, e non affonda né vola
  const quota = (x, z) => 0.25 * z, M = new Mammut(Fo, { alto: e ? 3 : 1, quota }); M.rotta = 0; M.v = e ? 1.8 : 1.2; let striscia = 0, storto = 0, nT = 0; const v = new THREE.Vector3(), era = []
  for (let k = 0; k < 400; k++) { M.z -= M.v / 60; M.passo(1 / 60); M.o.updateMatrixWorld(true); for (let i = 0; i < 4; i++) { const q = Fo.K.zampe[i]; v.set(q.piede[0] - q.ginocchio[0], q.piede[1] - q.ginocchio[1], q.piede[2] - q.ginocchio[2]).applyMatrix4(M.ossa[12 + i * 2].matrixWorld); const s = v.y - quota(v.x, v.z) - 0.075 * M.alto; if (M.piedi[i].terra) { nT++; storto = Math.max(storto, Math.abs(s) / M.alto); if (era[i] && k > 20) striscia += Math.hypot(v.x - era[i][0], v.z - era[i][1]) } era[i] = M.piedi[i].terra ? [v.x, v.z] : null; if (!Number.isFinite(v.x + v.y)) rotti++ } }
  const via = striscia / nT * 60 / M.v; ok(!rotti && storto < 0.09 && via < 0.22, `cammina: piede a terra scarto ${(storto * 100).toFixed(1)}% dell'altezza, scivola ${(via * 100).toFixed(0)}% della velocità`)
  { const P = Fo.pelle.attributes.position, B = new THREE.Box3(); M.rotta = 0; M.quota = () => 0; M.v = 0; for (let i = 0; i < 60; i++) M.passo(1 / 60); M.o.updateMatrixWorld(true); for (let i = 0; i < P.count; i += 7) { v.fromBufferAttribute(P, i); M.maglie[0].applyBoneTransform(i, v); B.expandByPoint(v.applyMatrix4(M.maglie[0].matrixWorld)) } const alto = (B.max.y - B.min.y) / M.alto, lungo = (B.max.z - B.min.z) / M.alto; ok(alto > 1.1 && alto < 1.5 && lungo < 1.9, `piegato dalle ossa ha la sua misura: ${(alto * M.alto).toFixed(2)} m alla cresta, lungo ${(lungo * M.alto).toFixed(2)}`) }
  { // la pelle segue le ossa senza ripiegarsi, e zanne e occhi mostrano il fuori
    const giri = (m, g, posa) => { const P = g.attributes.position, Q = g.attributes.normal, I = g.index.array, p = new Float32Array(P.count * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), r = new THREE.Vector3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); if (posa) m.applyBoneTransform(i, v); v.toArray(p, i * 3) } let male = 0
      for (let t = 0; t < I.length; t += 3) { a.fromArray(p, I[t] * 3); b.fromArray(p, I[t + 1] * 3).sub(a); c.fromArray(p, I[t + 2] * 3).sub(a); n.crossVectors(b, c); if (n.lengthSq() < 1e-14) continue; r.set(0, 0, 0); for (let k = 0; k < 3; k++) r.add(c.fromBufferAttribute(Q, I[t + k])); if (n.dot(r) < 0) male++ } return male / (I.length / 3) }
    M.guarda = null; M.v = 0; M.siede = 0; M.alza = 0; for (let i = 0; i < 90; i++) M.passo(1 / 60); M.o.updateMatrixWorld(true); const fermo = giri(M.maglie[0], Fo.pelle, true), duro = giri(M.maglie[3], Fo.duro, false); M.v = 1.2 * M.alto; let peggio = 0; for (let k = 0; k < 6; k++) { for (let i = 0; i < 17; i++) M.passo(1 / 60); M.o.updateMatrixWorld(true); peggio = Math.max(peggio, giri(M.maglie[0], Fo.pelle, true)) }
    const S = Fo.pelle.attributes.skinIndex; let or = 0; for (let i = 0; i < S.count; i++) if (S.getX(i) === 9 || S.getX(i) === 10) or++
    ok(fermo < 0.004 && peggio < 0.03 && duro < 0.01 && or / S.count < 0.09, `la pelle non si ripiega: rovesciata ${(fermo * 100).toFixed(2)}% da fermo, ${(peggio * 100).toFixed(2)}% al passo, zanne e occhi ${(duro * 100).toFixed(2)}%; le orecchie tirano ${(or / S.count * 100).toFixed(1)}% dei punti`) }
  M.butta()
}
console.log(ko ? `\n${ko} NO` : '\ntutto bene'); process.exit(ko ? 1 : 0)
