// Node 24. Cuce il solo pantalone vicino. Espone in memoria il rialzo di pista
// e il banco dei capi per usare lo stesso passaggio del gioco senza renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { cuciCapo } from '../src/sartoria.js'
import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'

const soloMisura = process.argv.includes('--misura')
const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx)
    if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { B, VICINI }'
    if (url.endsWith('/corpi-pista.js')) m.source += '\nexport { cavallo }'
    return m
  },
})
const { sciatore } = await import('./figurante-pista.mjs')
const { cavallo, calzaturaPista } = await import('../src/corpi-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { B, VICINI, POSTO, caricaCorpi, cuci, datiOssa: D } = await import('../src/persone-corpo.js')
hook.deregister()
const d = await caricaCorpi()
const taglio = cuciCapo(B, d.pezzi.calzoni, 'calzoni', d.scala)
let r
do { r = taglio.next() } while (!r.done)
const base = r.value
const rete = globalThis.fetch
let pezze
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  pezze = await caricaPezze('/gente/')
} finally { globalThis.fetch = rete }
assert.equal(pezze.calzoni.base, base.n)
VICINI.calzoni = foderaGente(base, pezze.calzoni)
const spec = vesti('sciatrice', 6)
const capi = [{ n: 'calzoni', posto: POSTO.gambe, disegno: 0, stringi: [.82,.87,-.026], cima: .95 }]
const g = cuci([{ ...spec, riga: 0, capi }], 0)
cavallo(g)
const { position: A, ossa4: O, pesi4: W } = g.attributes
assert.equal(A.count, base.n + pezze.calzoni.n)
const riposo = Array.from({length: A.count}, (_, i) => new Vector3().fromBufferAttribute(A, i))
// Sezioni della sola tela in mm. Lo scarpone usa la stessa corporatura.
function larghezza(punti, da, a) {
  let min = Infinity, max = -Infinity
  for (const {x,y} of punti) if (x > 0 && y >= da && y <= a) {
    min = Math.min(min, x)
    max = Math.max(max, x)
  }
  assert.ok(max > min)
  return Math.round((max-min)*1000)
}
const scarpa = calzaturaPista(spec.forma, spec.scala, 1, false)
const scafo = cuci([{ ...spec, riga: 0, capi: [scarpa] }], 0)
const P = scafo.attributes.position
const stivale = Array.from({length: P.count}, (_, i) => new Vector3().fromBufferAttribute(P,i))
const tela = riposo.slice(0,base.n)
const fondo = larghezza(tela,.11,.128)
const gambetto = larghezza(stivale,.11,.128)
const ginocchio = larghezza(tela,.45,.50)
console.log({vertici:A.count, fondo, gambetto, ginocchio})
if (!soloMisura) {
  assert.ok(fondo > gambetto && fondo <= gambetto + 46)
  assert.ok(ginocchio >= 153 && ginocchio <= 165)
}
scafo.dispose()
const { vai, n } = sciatore(6, 2, false, 'sciatrice')
n.vc = 11
for (const curva of [0, -.8, .8]) {
  n.curva = curva
  for (let t = 0; t < 20; t++) vai(1/60)
  const punti = riposo.map(({x,y,z}, i) => {
    const v = new Vector3()
    let somma = 0
    for (let j = 0; j < 4; j++) {
      const o = 12 * O.getComponent(i,j), w = W.getComponent(i,j)
      somma += w
      for (let k = 0; k < 3; k++) {
        const a = o + k*4
        v.setComponent(k, v.getComponent(k) + w*(x*D[a]+y*D[a+1]+z*D[a+2]+D[a+3]))
      }
    }
    assert.ok(Math.abs(somma-1) < .001 && Number.isFinite(v.lengthSq()))
    return v
  })
  const I = g.index.array
  const zone = { coscia: [0,0,0], ginocchio: [0,0,0], orlo: [0,0,0] }
  for (let k = 0; k < base.m; k++) {
    const i = I[k], j = I[k%3 === 2 ? k-2 : k+1]
    if (i >= j) continue
    const l = riposo[i].distanceTo(riposo[j])
    if (l < .005 || l > .03) continue
    const rapporto = punti[i].distanceTo(punti[j]) / (l * spec.scala * .96)
    const {y} = riposo[i]
    if (y > .87) continue
    const stat = y < .30 ? zone.orlo : y < .56 ? zone.ginocchio : zone.coscia
    if (rapporto < .45) stat[0]++
    if (rapporto > 1.65) stat[1]++
    stat[2] = Math.max(rapporto, stat[2])
  }
  // Lati compressi sotto il 45%, stirati oltre il 165%, massimo rapporto.
  console.log(curva, zone)
  if (!soloMisura) {
    assert.ok(zone.coscia[0] <= 40 && zone.coscia[1] < 350 && zone.coscia[2] < 3.9)
    assert.ok(zone.ginocchio[0] < 20 && zone.ginocchio[1] < 30 && zone.ginocchio[2] < 2.6)
    assert.ok(zone.orlo[1] <= 6 && zone.orlo[2] < 1.85)
  }
}
g.dispose()
