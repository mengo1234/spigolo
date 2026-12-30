// Dentro le capanne non entra neve: né il terreno né i mucchi addossati passano il pavimento.
import { Cantiere, materiali } from '../src/edile.js'
import { tinte } from '../src/krampus-cose.js'
import { pezzi } from '../src/krampus-officina.js'
import { POSTI, nelMondo } from '../src/krampus-posti.js'
import { montagna } from './montagna.mjs'
const { mondo: W } = montagna(), alt = (x, z) => W.altezza(x, z), T = tinte(materiali()), L = pezzi(alt); let male = 0
for (const c of [...POSTI.capanne, ...POSTI.altre.filter((q) => q.w && q.dentro)]) {
  const p = L.find((q) => q.id === c.id), C = new Cantiere(); p.fa(C, T); let terra = -9, neve = -9, dove = null
  for (let a = -c.w / 2; a <= c.w / 2; a += 0.1) for (let b = -c.d / 2; b <= c.d / 2; b += 0.1) { const q = nelMondo(p, a, b), h = alt(q.x, q.z) - p.y; if (h > terra) terra = h }
  for (const [k, F] of C.maglie) if (k.startsWith('neve')) for (let i = 0; i < F.n; i += 39) { // il centro del triangolo e i suoi punti
    for (const [u, v, w] of [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1 / 3, 1 / 3, 1 / 3]]) { const P = [0, 1, 2].map((j) => u * F.v[i + j] + v * F.v[i + 13 + j] + w * F.v[i + 26 + j]); if (!P.every(Number.isFinite)) { neve = 99; dove = 'numeri rotti'; continue } if (Math.abs(P[0]) < c.w / 2 - 0.03 && Math.abs(P[2]) < c.d / 2 - 0.03 && P[1] < 1.4 && P[1] > neve) { neve = P[1]; dove = P.map((x) => x.toFixed(2)) } } }
  const bene = terra < -0.03 && neve < -0.03; if (!bene) male++; console.log(bene ? 'ok ' : 'NO ', c.id, 'terreno', terra.toFixed(2), 'mucchi', neve.toFixed(2), dove)
}
console.log(male ? male + ' da rifare' : 'tutto bene'); process.exit(male ? 1 : 0)
