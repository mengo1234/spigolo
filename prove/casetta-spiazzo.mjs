// node prove/casetta-spiazzo.mjs — davanti a casa Abete i gradini sono liberi, ci si arriva a piedi, il sentiero resta com'era e non c'è un albero sulla porta.
import assert from 'node:assert/strict'
import { mondoVero } from './mondo-vero.mjs'
const ap = await mondoVero(), { Percorsi } = await import('../src/percorsi-segreti.js'), P = new Percorsi(ap), V = P.lista.find((v) => v.id === 'gnomi')
const [s, l, k] = V.soglie[0], p = V.posto(s, l * (V.P.mezza + 3.6)), g = Math.atan2(-l * p.tz - p.tx * .7, l * p.tx - p.tz * .7), qui = (u, v) => [p.x + k * (Math.cos(g) * u + Math.sin(g) * v), p.z + k * (Math.cos(g) * v - Math.sin(g) * u)], h = (u, v) => ap.altezza(...qui(u, v))
const base = h(0, 1.6) + .07 * k // la quota che prende la casa (bosco-segreto.js)
for (const u of [-.6, 0, .6]) for (let v = 1; v <= 2.4; v += .2) assert.ok(h(u, v) < base - .03, `neve sui gradini in ${u}, ${v}`)
let ripido = 0; for (const u of [-.6, 0, .6]) for (let v = 1.5; v < 6; v += .25) ripido = Math.max(ripido, Math.abs(h(u, v + .25) - h(u, v)) / (.25 * k)); assert.ok(ripido < .75, 'troppo ripido per arrivarci a piedi: ' + ripido)
let alberi = 0; for (const [x, z] of ap.alberiRilevati(p.x - 6, p.z - 6, 12)) { const dx = (x - p.x) / k, dz = (z - p.z) / k, u = Math.cos(g) * dx - Math.sin(g) * dz, v = Math.sin(g) * dx + Math.cos(g) * dz; if (Math.abs(u) < 1.6 && v > .8 && v < 5 && !(ap.battuto(x, z) > .1)) alberi++ } assert.equal(alberi, 0, 'un albero davanti alla porta')
const soglie = V.soglie, dopo = []; for (let q = 295; q < 325; q++) for (const a of [-2.6, -1, 0, 1, 2.6]) { const w = V.posto(q, a); dopo.push([w.x, w.z, ap.altezza(w.x, w.z)]) } V.soglie = null; assert.ok(dopo.every(([x, z, y]) => Math.abs(ap.altezza(x, z) - y) < 1e-6), 'il sentiero è cambiato'); V.soglie = soglie
console.log('ok: gradini liberi, pendenza massima verso la porta', ripido.toFixed(2)); process.exit(0)
