// Lo yeti nuovo, grande e piccolo, senza scheda grafica: la maglia è intera, nessuna posa la strappa, piedi e mani arrivano dove servono. node prove/yeti.mjs
import * as THREE from 'three'
globalThis.document ??= { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }) }) }
const { CorpoYeti, formeYeti } = await import('../src/yeti-corpo.js'); let no = 0; const ok = (v, t) => { console.log(v ? '  ok ' : '  NO ', t); if (!v) no++ }, v = new THREE.Vector3(), a = v.clone(), b = v.clone(), c = v.clone(), n = v.clone(), q = v.clone()
for (const eta of [1, 0]) {
  const t0 = performance.now(), F = await formeYeti(eta), P = F.pelle.attributes.position, I = F.pelle.index.array; let rotti = 0; for (const g of [F.pelle, F.rada, F.ciocche, F.duro]) for (const A of Object.values(g.attributes)) for (const x of A.array) if (!Number.isFinite(x)) rotti++
  ok(!rotti && I.length / 3 < 90000, `${eta ? 'adulto' : 'cucciolo'}: ${Math.round(performance.now() - t0)} ms, pelle ${I.length / 3}, pelo ${F.rada.index.count / 3} per strato, ciocche ${F.ciocche.index.count / 3}, duro ${F.duro.index.count / 3}, numeri rotti ${rotti}`)
  const C = new CorpoYeti(new THREE.Scene(), { eta }); await C.pronto; C.lontano(3)
  const base = new Float32Array(I.length / 3), area = (k, posa) => { [a, b, c].forEach((w, j) => { w.fromBufferAttribute(P, I[k + j]); if (posa) C.maglie[0].applyBoneTransform(I[k + j], w) }); return n.crossVectors(b.sub(a), c.sub(a)).length() / 2 }; for (let k = 0; k < I.length; k += 3) base[k / 3] = area(k, false)
  for (const [posa, k] of [['fermo', 0], ['dorme', 0], ['corre', 1], ['corre', 3.5], ['ruggisce', 0.5], ['petto', 0.5], ['manata', 0.5], ['manata', 0.8], ['balzo', 0.4], ['lancia', 0.45], ['ruzzola', 1], ['seduto', 0]]) {
    for (let i = 0; i < 90; i++) { C.posa(posa, k, 1, i / 60); C.anima(1 / 60, 12) } C.g.updateMatrixWorld(true); let tese = 0, tot = 0, giu = 9; for (let t = 0; t < I.length; t += 9) { const s = area(t, true); tot++; if (s > base[t / 3] * 7 + 1e-5) tese++ } for (let i = 0; i < P.count; i += 9) { q.fromBufferAttribute(P, i); C.maglie[0].applyBoneTransform(i, q); giu = Math.min(giu, q.y) }
    ok(tese / tot < 0.012, `${posa} ${k}: pelle tirata troppo ${(tese / tot * 100).toFixed(2)}%, punto più basso ${giu.toFixed(2)} m`) }
  C.butta()
}
console.log(no ? `${no} NO` : 'tutto bene'); process.exit(no ? 1 : 0)
