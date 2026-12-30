// I carabinieri e chi guida i mezzi con la figura media: mosse di servizio, posa intera, vestito in divisa, cambio col loro corpo vero: node prove/affidati-media.mjs
import './figurante-pista.mjs'
import assert from 'node:assert/strict'
import { Group, Mesh, Quaternion, Vector3 } from 'three'
const { affida, congeda } = await import('../src/gente-affidata.js'), { ALTRI } = await import('../src/gente-media.js'), { CorpiPista, QUALITA_PISTA, filaDi } = await import('../src/corpi-pista.js'), { Posa } = await import('../src/persone-ossa.js')
const { INDICE } = await import('../src/persone-corpo.js'), { vesti } = await import('../src/persone-guardaroba.js'), { inDivisa } = await import('../src/figure-soccorso.js'), { DIVISA, SERVIZIO, P: NOMI } = await import('../src/figure-azione.js'), { Matrix4 } = await import('three')
const V = () => new Vector3(), coppia = () => { const m = [new Matrix4(), new Matrix4()]; return { m, setMatrixAt(i, M) { m[i].copy(M) }, instanceMatrix: {}, userData: { forme: [] } } }
const C = Object.assign(Object.create(CorpiPista.prototype), { giro: 0, Q: QUALITA_PISTA.ultra, persone: () => null })
for (const taglia of [0, 1, 2]) {
  const lod = new Group(), maglie = [0, 1, 2].map(() => { const m = new Mesh(); m.morphTargetInfluences = new Array(SERVIZIO - 1).fill(0); lod.add(m); return m }), g = new Group(), n = { g, corpo: lod, maglie, i: taglia, servizio: true, vivo: true, vc: 6 }; g.add(lod)
  affida(n, [0, 2, 1][taglia], `${taglia}c`, () => inDivisa(n.i, DIVISA)); assert(ALTRI.has(n) && n.panni.divisa === DIVISA); const spec = vesti(n.donna ? 'sciatrice' : 'sciatore', 3)
  const o = { n, k: 1, C: n.stoffa, P: new Posa(spec.forma, spec.scala * .96), X: new Float32Array(83), g: new Group(), mix: 1, media: true, maglie: [null, { userData: { disegnabile: true } }], ferri: [], teste: [new Group(), new Group()], capo: [.12, 1], cav: [V(), V()], qp: [new Quaternion(), new Quaternion()], da: null, sci: coppia(), aste: coppia() }
  for (const [nome, k] of Object.entries(NOMI)) { if (k >= SERVIZIO) continue; const m = maglie[0].morphTargetInfluences; m.fill(0); if (k) m[k - 1] = 1; for (let f = 0; f < 20; f++) { C.giro++; o.dt = 1 / 30; C.posa(o, m, filaDi(n, 1), n) }
    assert(o.P.P.every(Number.isFinite), nome); const q = V(); o.P.punto(q, INDICE.Head, 0, 0, 0); assert(q.length() < 2.6, `${nome}: testa a ${q.toArray()}`) }
  congeda(n); assert(!ALTRI.has(n))
}
console.log('affidati: verde'); process.exit()
