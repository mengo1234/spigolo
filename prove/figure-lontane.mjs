// Le sagome lontane (folla.js) hanno le stesse misure di chi si vede da vicino? node prove/figure-lontane.mjs
import { strict as assert } from 'node:assert'
import { registerHooks } from 'node:module'
import { Vector3 as V } from 'three'
registerHooks({ load(u, c, n) { const r = n(u, c); if (u.endsWith('/src/folla.js')) r.source = r.source.toString() + '\nexport {POSE,nuovoBanco,braccio,testaCompleta,PARTE}'; return r } })
const { POSE, nuovoBanco, braccio, testaCompleta, sarto, officina } = await import('../src/folla.js')
const T = {}
// in centesimi di statura: gli stessi limiti di prove/figure-misure.mjs per spalle, omero, avambraccio e testa; la manica vera sta fra 6,6 e 8,2
const LIMITI = { spalle: [17.6, 25.6], omero: [14.6, 19], avambraccio: [12.6, 16.6], 'manica al bicipite': [6.4, 8.4], 'manica all’avambraccio': [5.2, 7], 'testa e casco': [13, 19.5] }, fuori = []
officina.CORPI.forEach((C, n) => {
  const J = sarto.giunti(Object.values(POSE).flat()[0]), H = 1.80, r = { spalle: J.spalle[0].distanceTo(J.spalle[1]), omero: J.spalle[0].distanceTo(J.gomiti[0]), avambraccio: J.gomiti[0].distanceTo(J.mani[0]) }
  for (const lod of [0, 1, 2]) {
    const B = nuovoBanco(); braccio(B, J, C, 0, lod); const P = Array.from({ length: B.P.length / 3 }, (_, i) => new V().fromArray(B.P, i * 3)), largo = (a, b, t) => { const c = a.clone().lerp(b, t), d = b.clone().sub(a).normalize(); let m = 0, w = 0; for (const p of P) { const q = p.clone().sub(c), s = Math.abs(q.dot(d)); if (s > .045) continue; const l = Math.sqrt(Math.max(0, q.lengthSq() - s * s)); if (l < .12) { m += l; w++ } } return 2 * m / w }
    r['manica al bicipite'] = largo(J.spalle[0], J.gomiti[0], .6); r['manica all’avambraccio'] = largo(J.gomiti[0], J.mani[0], .5)
    const K = nuovoBanco(); testaCompleta(K, J, C, lod); let a = 9, b = -9; for (let i = 0; i < K.P.length; i += 3) { const y = K.P[i + 1]; b = Math.max(b, y) } a = J.testa.y - .125; r['testa e casco'] = b - a
    for (const [k, v] of Object.entries(r)) { const c = 100 * v / H, q = T[k] ??= { da: 99, a: 0, min: LIMITI[k][0], max: LIMITI[k][1] }; q.da = Math.min(q.da, +c.toFixed(1)); q.a = Math.max(q.a, +c.toFixed(1)); if (c < LIMITI[k][0] || c > LIMITI[k][1]) fuori.push(`corpo ${n} lod ${lod} ${k} ${c.toFixed(1)}`) }
  }
})
console.table(T); console.log(fuori.length + ' fuori'); console.log(fuori.slice(0, 12).join('\n')); assert(!fuori.length); process.exit(0)
