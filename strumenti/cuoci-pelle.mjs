// Cuoce src/pelle-teste.js: quanto sporge la pelle delle due teste (tu, maestro), nelle coordinate dei caschi, attorno agli occhi. node strumenti/cuoci-pelle.mjs
import { writeFileSync } from 'node:fs'
import { viso, pelle } from '../prove/teste-vere.mjs'
const NA = 43, NY = 57, Y0 = -0.1, DY = 0.0025, R = {}
for (const n of ['tu', 'maestro']) {
  const v = viso({ forma: { nudo: true } /* la testa com'è modellata */, capi: [{ n: 'testa_' + n, posto: 0, disegno: 8 }] }), T = pelle(v.p, v.i, { na: 360, nv: 120, v0: -0.105, v1: 0.045 }), q = new Uint16Array(NA * NY)
  for (let i = 0; i < NA; i++) for (let j = 0; j < NY; j++) { const a = i * 2 * Math.PI / 180, y = Y0 + j * DY; q[i * NY + j] = Math.round((T(a, y) + T(-a, y)) / 2 * 4e5) }
  R[n] = Buffer.from(q.buffer).toString('base64')
}
writeFileSync('src/pelle-teste.js', `// Cotto da strumenti/cuoci-pelle.mjs: la pelle delle due teste della gente attorno agli occhi (2,5 µm per unità; ${NA} angoli ogni 2°, ${NY} quote ogni 2,5 mm da ${Y0}).\nexport const NA = ${NA}, NY = ${NY}, Y0 = ${Y0}, DY = ${DY}\nexport const TESTE = ${JSON.stringify(R)}\n`); process.exit(0)
