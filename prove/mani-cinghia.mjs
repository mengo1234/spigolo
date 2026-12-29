// Da seduto alla cinghia: quanto passano lontano dalle cosce i polsi di chi ha lo snowboard. node prove/mani-cinghia.mjs
import { Line3, Vector3 } from 'three'
import { FERMO, sarto as F } from '../src/folla.js'
import { accompagnaMani } from '../src/braccia-seduta.js'
const L = F.mosse(true, true), s = F.giunti(L[FERMO.seduto]), c = F.giunti(L[FERMO.allaccia]), via = accompagnaMani(s, c), v = new Vector3(), m = new Vector3(), righe = []
let peggio = 9, passo = 0, prima = null
for (let n = 0; n <= 20; n++) {
  const t = n / 20, X = new Float32Array(83), mix = (k, i) => s[k][i].clone().lerp(c[k][i], t); for (const i of [0, 1]) { mix('mani', i).toArray(X, 9 + i * 3); mix('gomiti', i).toArray(X, 15 + i * 3) }
  const dist = () => { let d = 9; for (const i of [0, 1]) { const anca = s.anca.clone().lerp(c.anca, t); anca.x += (i ? -1 : 1) * .09; for (const [a, b] of [[anca, mix('ginocchia', i)], [mix('ginocchia', i), s.piedi[i].p.clone().lerp(c.piedi[i].p, t)]]) { m.fromArray(X, 9 + i * 3); new Line3(a, b).closestPointToPoint(m, true, v); d = Math.min(d, v.distanceTo(m)) } } return d }
  const dritta = dist(); via(X, 1 - t, t); const nuova = dist(); m.fromArray(X, 9); if (prima) passo = Math.max(passo, prima.distanceTo(m)); prima = m.clone(); if (t < .95) peggio = Math.min(peggio, nuova)
  righe.push({ t, 'dritta cm': +(dritta * 100).toFixed(1), 'accompagnata cm': +(nuova * 100).toFixed(1) })
}
console.table(righe); const bene = peggio > .09 && passo < .16; console.log(bene ? 'OK' : 'NO', 'distanza minima dalla coscia', (peggio * 100).toFixed(1), 'cm, passo massimo', (passo * 100).toFixed(1)); process.exit(bene ? 0 : 1)
