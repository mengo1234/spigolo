// node --max-old-space-size=384 prove/mondo-orlo-seduta.mjs
// Include le verifiche statiche e le soglie storiche di mondo-incroci.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { seduta, nuova, superfici, misura, faccia } from './mondo-incroci.mjs'

const parte = nuova.sarto.PARTE.busto
function posa(mod, id, lod, k, fermo = true) {
  const C = mod.officina.CORPI[id]
  const J = mod.sarto.giunti(mod.sarto.mosse(C.tavola, fermo)[k])
  return superfici(mod, J, C, lod)
}
function mescola(a, b, t) {
  const mix = (x, y) => x.map((v, i) => v + (y[i] - v) * t)
  const capo = k => ({ ...a[k], P: mix(a[k].P, b[k].P), N: mix(a[k].N, b[k].N) })
  return { T: capo('T'), B: capo('B'), G: capo('G') }
}
function bordo(T, lod) {
  const n = [18, 10, 6][lod]
  return Array.from({ length: n }, (_, j) => new Vector3().fromArray(T.P, 3 * T.I[j * 6]))
}
function profilo({ T }, lod) {
  const p = bordo(T, lod), n = p.length
  const svolte = p.map((v, j) => v.clone().sub(p[(j+n-1)%n]).angleTo(p[(j+1)%n].clone().sub(v)))
  // Scarto verticale dal piano tangente del banco attacchi, radice alzata di 65 mm.
  const quota = 65 + 1000 * Math.min(...T.P.filter((_, i) => i%3 === 1)) / .9840744508825751
  return [quota, 1000 * p[0].y, Math.max(...svolte) * 180 / Math.PI]
}
function passaggi([a, b, c], mani) {
  const casi = []
  let totale = 0, picco = 0, mm = 0, discordi = 0
  for (let i = 0; i <= 32; i++) {
    const t = i / 32
    // 7720dd02 sul passaggio puro 7→6. Il controllo è la posa 8.
    const q = mani ? mescola(mescola(a, c, t), mescola(c, b, t), t) : mescola(a, b, t)
    const m = misura(q, parte)
    casi.push(m.coppie)
    totale += m.coppie
    picco = Math.max(picco, m.coppie)
    mm = Math.max(mm, m.mm)
    const { I, Z } = q.T
    for (let j = 0; j < I.length; j += 3) {
      const z = Z[I[j]]
      if ((z >> 6) === parte && (z & 63) < 4 && faccia(q.T, j).luce <= 0) discordi++
    }
  }
  return { casi, totale, picco, mm, discordi }
}
const cifre = a => a.map(x => +x.toFixed(3))
for (const lod of [0, 1, 2]) {
  const prima = [7, 6, 8].map(k => posa(seduta, 8, lod, k))
  const dopo = [7, 6, 8].map(k => posa(nuova, 8, lod, k))
  const a = profilo(prima[1], lod), b = profilo(dopo[1], lod)
  console.log('LOD', lod, 'quota, retro e svolta', cifre(a), cifre(b))
  assert(b[0] > 0 && b[1] < a[1] && b[2] < a[2])
  for (const mani of [false, true]) {
    const x = passaggi(prima, mani), y = passaggi(dopo, mani)
    const dati = m => cifre([m.casi.filter(Boolean).length, m.totale, m.picco, m.mm, m.discordi])
    console.log(mani ? 'via 8' : 'diretto', dati(x), dati(y),
      'campioni con più coppie', y.casi.map((v, j) => v > x.casi[j] ? j : null).filter(i => i !== null))
    assert(y.casi.every((v, i) => mani ? v <= x.casi[i] : !v || x.casi[i]))
    assert(y.totale <= x.totale && y.picco <= x.picco && y.mm <= x.mm + 1e-8 && y.discordi <= x.discordi)
  }
  const retro = mod => {
    const [a, b] = [8, 9].map(k => posa(mod, 2, lod, k, false))
    return bordo(mescola(a, b, 3/8).T, lod)[0].z * 1000
  }
  console.log('Z retro 8→9 a 3/8', cifre([retro(seduta), retro(nuova)]))
  assert(retro(nuova) > retro(seduta))
}
