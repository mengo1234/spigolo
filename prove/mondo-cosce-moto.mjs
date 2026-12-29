// node prove/mondo-cosce-moto.mjs [--misura] con Node 24. CPU prima di snoda.
// Come mondo-turchese.mjs per i morph, con il figurante e il capo della prova cosce.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'

const soloMisura = process.argv.includes('--misura')
const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx)
    if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { B, VICINI }'
    if (url.endsWith('/corpi-pista.js')) m.source += '\nexport { cavallo }'
    if (url.endsWith('/sartoria.js')) m.source += '\nexport { taglioCalzoni }'
    return m
  },
})
const { sciatore } = await import('./figurante-pista.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { cuciCapo, taglioCalzoni } = await import('../src/sartoria.js')
const { cavallo } = await import('../src/corpi-pista.js')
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
// Coppie esatte, anche se non adiacenti negli indici. Le pezze sono un altro strato.
const gruppi = new Map(), coppie = [], corti = []
for (let i = 0; i < base.n; i++) {
  const chiave = riposo[i].toArray().join(',')
  const altri = gruppi.get(chiave) ?? []
  for (const j of altri) coppie.push([j,i])
  altri.push(i)
  gruppi.set(chiave, altri)
}
for (let k = 0; k < base.m; k++) {
  const i = g.index.array[k], j = g.index.array[k%3 === 2 ? k-2 : k+1]
  const l = riposo[i].distanceTo(riposo[j])
  if (l > 0 && l < .005) corti.push([i,j,l])
}
assert.equal(coppie.length, 296)
assert.ok(corti.length > 0)
const { vai, n } = sciatore(6, 2, false, 'sciatrice')
n.vc = 9
n.giu = 0
n.maglie = Array.from({length:3}, () => ({parent:{}, morphTargetInfluences:Array(32).fill(0)}))
const risultati = []
for (const curva of [0, -.7, .7]) {
  n.curva = curva
  AltriSciatori.prototype.muovi(n, curva, 0, 0, .55)
  const pesi = [Math.max(0,curva), Math.max(0,-curva), .55*(1-Math.abs(curva))]
  for (const m of n.maglie) assert.deepEqual(m.morphTargetInfluences.slice(0,3), pesi)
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
  let apertura = 0, aumento = 0
  for (const [i,j] of coppie) apertura = Math.max(apertura, punti[i].distanceTo(punti[j]))
  for (const [i,j,l] of corti) aumento = Math.max(aumento, punti[i].distanceTo(punti[j]) - l*spec.scala*.96)
  risultati.push({curva, aperturaMm: apertura * 1000, aumentoMm: aumento * 1000})
}
// Varia soltanto la coordinata che attraversa la soglia conservando
// i quattro pesi originari di ciascun campione di persone.bin.
const [v0, quanti] = d.pezzi.calzoni.liv[0]
const salti = [0,0,0]
let campioni = 0
for (let k = v0; k < v0 + quanti; k++) {
  const x = B.i16[11*k] * d.scala / 32767, y = B.i16[11*k+1] * d.scala / 32767
  if (Math.abs(y-.69) > .035 || Math.abs(x) < .118 || Math.abs(x) > .168) continue
  campioni++
  const z = B.i16[11*k+2] * d.scala / 32767
  function carico(a,b) {
    const q = {p:[a,b,z], o:[...B.u8.slice(k*22+14,k*22+18)], w:[...B.u8.slice(k*22+18,k*22+22)]}
    taglioCalzoni(q)
    const w = Array(d.ossa.length).fill(0)
    q.o.forEach((id,j) => { w[id] += q.w[j] })
    assert.equal(w.reduce((s,v) => s+v), 255)
    return w
  }
  // Sonda anche la quota di cambio canale a passi di un mm lungo la fascia.
  for (let mm = 118; mm <= 168; mm++) {
    const ascissa = Math.sign(x)*mm/1000
    const a = carico(ascissa,.69-1e-6), b = carico(ascissa,.69+1e-6)
    salti[0] = Math.max(salti[0], ...a.map((v,j) => Math.abs(v-b[j])))
  }
  for (const [i,soglia] of [.69,.118,.168].entries()) {
    const valuta = e => i ? carico(Math.sign(x)*(soglia+e),y) : carico(x,soglia+e)
    const a = valuta(-1e-6), b = valuta(1e-6)
    salti[i] = Math.max(salti[i], ...a.map((v,j) => Math.abs(v-b[j])))
  }
}
assert.ok(campioni)
console.log({coppie:coppie.length, corti:corti.length, risultati, campioni, salti})
if (!soloMisura) {
  for (const { aperturaMm, aumentoMm } of risultati) {
    assert.ok(aperturaMm < .001, 'Cucitura aperta fra vertici coincidenti')
    assert.ok(aumentoMm < 13, 'Stiramento sui lati sotto 5 mm')
  }
  assert.ok(salti.every(v => v <= 1), 'Salto di peso oltre un livello su 255')
}
g.dispose()
