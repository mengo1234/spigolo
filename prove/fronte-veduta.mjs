// Da dove si capisce che la valle è piena di nebbia: per ogni punto di pista sopra il pelo, quanta parte dell'inquadratura è mare, e quanto è vicino l'orlo.
//   node prove/fronte-veduta.mjs
import { montagna } from './montagna.mjs'
import { TETTO } from '../src/fronte.js'
const { mondo, quota } = montagna(), { min, max, M } = mondo, L = [], dentro = (x, z) => x > min[0] && x < max[0] && z > min[1] && z < max[1]
for (const q of M.piste) for (const [x, z] of q.p) for (const su of [0]) {
  const y = quota(x, z); if (y < TETTO + 45) continue
  for (let a = 0; a < 24; a++) { const R = a / 24 * Math.PI * 2; let mare = 0, tot = 0, orlo = 1e9, sponde = 0
    for (let i = -4; i <= 4; i++) for (let j = 0; j < 8; j++) { // campo di 58° in alto, 90° di lato: si contano i raggi che trovano il pelo prima della neve
      const g = R + i * 0.17, p = 0.02 + j * 0.055, dx = Math.sin(g), dz = -Math.cos(g); let h = y + 4.5; tot++
      for (let d = 12; d < 7000; d *= 1.05) { const X = x + dx * d, Z = z + dz * d, Y = y + 4.5 - Math.tan(p) * d; if (Y < TETTO) { mare++; orlo = Math.min(orlo, d); break } if (!dentro(X, Z)) { continue } if (quota(X, Z) > Y) break }
      if (j === 0) for (let d = 300; d < 5000; d *= 1.12) { const X = x + dx * d, Z = z + dz * d; if (dentro(X, Z) && quota(X, Z) > TETTO + 60) { sponde++; break } } }
    L.push({ x: Math.round(x), z: Math.round(z), y: Math.round(y), r: +R.toFixed(2), mare: +(mare / tot).toFixed(2), orlo: Math.round(orlo), sponde, nome: q.n ?? q.nome }) }
}
L.sort((a, b) => b.mare - a.mare); const presi = []; for (const l of L) if (!presi.some((p) => Math.hypot(p.x - l.x, p.z - l.z) < 250)) { presi.push(l); if (presi.length > 11) break }
console.table(presi)
process.exit(0)
