// Node 24. Espone solo in memoria le funzioni private usate dalla testa leggera.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Matrix4, Vector3, Ray } from 'three'
import { codaSagoma } from '../src/coda-sagome.js'

const url = new URL('../src/folla.js', import.meta.url).href
const hook = registerHooks({
  load(id, ctx, next) {
    const m = next(id, ctx)
    if (id !== url) return m
    return { ...m, source: m.source + '\nexport const bancoCoda = { casco, nuovoBanco, tubo, spezzata, V, Z }' }
  },
})
const { bancoCoda: D, sarto, officina } = await import(url)
hook.deregister()
const C = officina.CORPI.find(c => c.capelli === 'coda')
assert.ok(C)
const { V } = D
const calotte = [0, 1, 2].map(lod => {
  const B = D.nuovoBanco(), facce = []
  D.casco(B, new Matrix4(), lod, C.casco)
  for (let i = 0; i < B.I.length; i += 3) {
    const f = B.I.slice(i, i + 3).map(k => V().fromArray(B.P, k * 3))
    if (f.some(p => p.z < -.08)) facce.push(f)
  }
  assert.ok(facce.length)
  return facce
})
const indici = [], raggio = new Ray(), hit = V()
let casi = 0, minimo = Infinity
for (const ferma of [false, true]) {
  const mosse = sarto.mosse(false, ferma)
  for (const m of ferma ? [0, 6] : [0, 1, 2, 7]) {
    const J = sarto.giunti(mosse[m])
    const H = new Matrix4().compose(J.testa, J.qTesta, V(1, 1, 1))
    const inversa = H.clone().invert()
    const collo = J.petto.clone().addScaledVector(J.su, .055)
    const alto = J.petto.clone().addScaledVector(J.su, .14).addScaledVector(J.fr, .014)
    const asse = alto.clone().sub(collo)
    for (const lod of [0, 1, 2]) {
      const B = D.nuovoBanco()
      codaSagoma(B, J, C, lod, H, D)
      assert.equal(B.I.length / 3, lod ? 16 : 60)
      assert.equal(B.Z.length, lod ? 15 : 47)
      assert.ok(B.Z.every(z => z === D.Z('capelli')))
      assert.ok(B.P.every(Number.isFinite) && B.N.every(Number.isFinite))
      const punti = B.Z.map((_, i) => new Vector3().fromArray(B.P, 3 * i))
      indici[lod] ??= B.I
      assert.deepEqual(B.I, indici[lod])
      // Campiona anche le corde lunghe dei due livelli remoti.
      for (let i = 0; i < B.I.length; i++) {
        const a = punti[B.I[i]], b = punti[B.I[i % 3 === 2 ? i - 2 : i + 1]]
        const x = a.clone().applyMatrix4(inversa), d = b.clone().applyMatrix4(inversa).sub(x)
        const lunghezza = d.length()
        raggio.set(x, d.normalize())
        for (const f of calotte[lod]) {
          if (raggio.intersectTriangle(...f, false, hit))
            assert.ok(x.distanceTo(hit) > lunghezza, 'Coda attraverso il casco')
        }
        for (let j = 0; j <= 8; j++) {
          const p = a.clone().lerp(b, j / 8)
          const t = p.clone().sub(collo).dot(asse) / asse.lengthSq()
          if (t < 0 || t > 1) continue
          minimo = Math.min(minimo, p.distanceTo(collo.clone().addScaledVector(asse, t)) - (.08 - .012 * t))
        }
      }
      for (let i = 0; i < B.I.length; i += 3) {
        const f = B.I.slice(i, i + 3).map(k => punti[k].clone().applyMatrix4(inversa))
        if (f.every(p => p.y < -.04)) continue
        for (const tri of calotte[lod]) for (let j = 0; j < 3; j++) {
          const x = tri[j], d = tri[(j + 1) % 3].clone().sub(x), lunghezza = d.length()
          if (raggio.set(x, d.normalize()).intersectTriangle(...f, false, hit))
            assert.ok(x.distanceTo(hit) > lunghezza, 'Casco attraverso la coda')
        }
      }
      const n = lod ? 4 : 6
      const anello = (fila, fine) => Array.from({ length: n }, (_, j) =>
        punti[B.I[6 * (fila * n + j) + fine]].clone().applyMatrix4(inversa))
      const attacco = anello(0, 0), punta = anello(lod ? 1 : 3, 1)
      assert.ok(attacco.every(p => p.z < -.078 && p.z > -.11))
      assert.ok(punta.every(p => p.y < -.14 && p.z < -.15))
      casi++
    }
  }
}
console.log({ casi, margineColloMm: minimo * 1000 })
assert.ok(Number.isFinite(minimo) && minimo > 0)
