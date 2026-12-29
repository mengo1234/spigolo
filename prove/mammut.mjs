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
  M.butta()
}
console.log(ko ? `\n${ko} NO` : '\ntutto bene'); process.exit(ko ? 1 : 0)
