// node prove/lavagna-rifugi.mjs
// Il chiosco unico passa da un rifugio all'altro, anche durante i primi
// fotogrammi. Costruzione, insegna richiamata da sposta e texture sono reali.
// Senza WebGL, raccogliamo le parole inviate al canvas della lavagna.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as THREE from 'three'
import { Bancone } from '../src/bancone.js'
import { STILI } from '../src/chiosco.js'

let tele = 0
globalThis.document = {
  body: { dataset: { schermo: 'carica' } },
  createElement(tipo) {
    assert.equal(tipo, 'canvas')
    tele++
    const titoli = [], ritagli = []
    let altre = 0
    const c = new Proxy({
      fillText(testo, x, y) {
        if (x === 1152 && y === 150) titoli.push(testo)
        else if (x !== 1153.5 || y !== 151) altre++
      },
      rect(...r) { ritagli.push(r) },
    }, { get: (o, k) => o[k] ?? (() => {}) })
    return { getContext: () => c, titoli, ritagli, get altre() { return altre } }
  },
}
const mappa = JSON.parse(readFileSync(new URL('../public/racines/mappa.json', import.meta.url)))
const posti = mappa.rifugi.map(({ n, p: [x, z] }) => ({ nome: n, x, z, visto: 0, casa: 0, rot: 0, tu: [x, z] }))
const lavori = []
let insegna
const B = Object.assign(Object.create(Bancone.prototype), {
  posti, G: new THREE.Group(), segno: new THREE.Object3D(), arredo: -1, pronta: -1,
  insegna: { userData: { scrivi(testo) { insegna = testo } } },
  arreda(n, nome) {
    const p = Bancone.prototype.arreda.call(this, n, nome)
    lavori.push(p)
    return p
  },
})
const maglie = ['casa', 'dentro', 'vetri', 'carte', 'fuoco'].map(k => B[k] = new THREE.Mesh())
const pronta = async () => { await Promise.all(lavori.splice(0)) }
function controlla(nome) {
  assert.equal(insegna, nome)
  assert.equal(B.carte.material.map.image.titoli.at(-1), nome)
  assert.equal(B.pronta, posti.indexOf(B.qui) % STILI.length)
}

// Il generatore ha iniziato ma è ancora sospeso alla prima pausa.
B.sposta(posti[0])
B.sposta(posti[5])
B.sposta(posti[10])
assert.equal(B.pronta, -1)
await pronta()
controlla('Midls Kostn')
const mappa0 = B.carte.material.map, geometrie = maglie.map(o => o.geometry)
assert.deepEqual(mappa0.image.titoli, ['Midls Kostn'])
assert.equal(tele, 1)
const altre = mappa0.image.altre, versione = mappa0.version
B.sposta(posti[5])
await pronta()
controlla('Wasserfalleralm')
assert.equal(B.carte.material.map, mappa0)
assert.equal(mappa0.version, versione + 1)
assert.equal(mappa0.image.altre, altre)
assert.deepEqual(mappa0.image.ritagli, [[768, 0, 768, 232]])
for (const [i, o] of maglie.entries()) assert.equal(o.geometry, geometrie[i])

// Un rientro immediato annulla il nuovo cantiere e conserva l'arredo già pronto.
B.sposta(posti[4])
B.sposta(posti[0])
await pronta()
controlla('Flecknerhütte')
assert.equal(tele, 1)
for (const [i, o] of maglie.entries()) assert.equal(o.geometry, geometrie[i])

let smaltite = 0
mappa0.addEventListener('dispose', () => smaltite++)
B.sposta(posti[4])
await pronta()
controlla('Kalcheralm')
assert.equal(smaltite, 1)
const mappa4 = B.carte.material.map
B.sposta(posti[9])
await pronta()
controlla('Summit Mountain Club')
assert.equal(tele, 2)
assert.equal(B.carte.material.map, mappa4)
assert.equal(posti[9].nome, 'Bergrestaurant Rinneralm')
for (const o of maglie) { o.geometry.dispose(); o.material.dispose() }
mappa4.dispose()
console.log('Lavagna e insegna concordi, due cambi in preparazione, rientro immediato e due sole tele per due stili.')
