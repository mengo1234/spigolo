// node prove/continuita-animali.mjs [--rigoroso] [--json]
// Lettura dei .dat originali, prima dei ritocchi al muso e della posa.
// Con DATI si può indicare un'altra radice contenente public/animali.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { OSSA } from '../src/animali-corpo.js'

const cartella = resolve(process.env.DATI || '.', 'public/animali')
const modelli = readdirSync(cartella).filter(f => f.endsWith('.dat')).sort()
assert.ok(modelli.length, 'Nessun modello trovato')

// Stesso impacchettamento di scrivi in strumenti/animali.py. Nessun
// passaggio da scaricaAnimale, che modella il cranio e aggiunge vertici.
function leggi(file) {
  const blob = readFileSync(resolve(cartella, file))
  const b = blob.readUInt16LE() === 0x8b1f ? gunzipSync(blob) : blob
  let o = 4 + b.readUInt32LE()
  const { nome, n, lod, lodGusci = lod.length } = JSON.parse(b.subarray(4, o).toString())
  assert.equal(nome + '.dat', file)
  assert.ok(n > 0 && lodGusci >= 3 && lodGusci <= lod.length)
  function prendi(T, tot) {
    const v = new T(b.buffer, b.byteOffset + o, tot)
    o += (v.byteLength + 3) & ~3
    return v
  }
  const pos = prendi(Uint16Array, n * 3)
  prendi(Uint16Array, n * 2) // uv
  for (const w of [3, 3, 1, 1]) prendi(Uint8Array, n * w) // normali, verso, pelo, materiale
  const osso = prendi(Uint8Array, n * 4), peso = prendi(Uint8Array, n * 4)
  const indici = lod.map(q => prendi(Uint16Array, q * 3)).slice(0, lodGusci)
  assert.equal(o, b.byteLength)
  for (const I of indici) assert.ok(I.length && I.every(i => i < n), file)
  return { nome, n, pos, osso, peso, indici }
}

// xatlas duplica i vertici sulle cuciture. Le componenti connesse degli
// indici del livello 0 (senza saldare le posizioni) separano le isole.
// Una faccia che le unisce interpola la mappa attraverso zone estranee.
function isole(n, I) {
  const radice = Int32Array.from({ length: n }, (_, i) => i)
  function cerca(i) {
    while (radice[i] !== i) { radice[i] = radice[radice[i]]; i = radice[i] }
    return i
  }
  for (let i = 0; i < I.length; i += 3) {
    const a = cerca(I[i])
    radice[cerca(I[i + 1])] = a
    radice[cerca(I[i + 2])] = a
  }
  return radice.map((_, i) => cerca(i))
}

function misura(F, isola, livello) {
  const { nome, pos: p, osso, peso } = F, I = F.indici[livello]
  const totale = new Uint32Array(OSSA.length), massimo = new Uint8Array(OSSA.length)
  for (const i of new Set(I)) {
    let somma = 0
    for (let k = i * 4; k < i * 4 + 4; k++) {
      if (!peso[k]) continue
      const j = osso[k]
      assert.ok(j < OSSA.length, nome)
      totale[j] += peso[k]; massimo[j] = Math.max(massimo[j], peso[k]); somma += peso[k]
    }
    assert.equal(somma, 255, nome + ' vertice ' + i)
  }
  let ponti = 0, area = 0, estranea = 0
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3
    const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2]
    const u = p[c] - p[a], v = p[c + 1] - p[a + 1], w = p[c + 2] - p[a + 2]
    const doppia = Math.hypot(y * w - z * v, z * u - x * w, x * v - y * u)
    area += doppia
    if (isola[I[i]] !== isola[I[i + 1]] || isola[I[i]] !== isola[I[i + 2]]) {
      ponti++; estranea += doppia
    }
  }
  assert.ok(area > 0)
  return { totale, massimo, ponti, percentuale: +(estranea * 100 / area).toFixed(1) }
}

const esiti = []
for (const file of modelli) {
  const F = leggi(file), mappa = isole(F.n, F.indici[0]), base = misura(F, mappa, 0)
  assert.equal(base.ponti, 0)
  for (let livello = 1; livello < F.indici.length; livello++) {
    const { totale, massimo, ponti, percentuale } = misura(F, mappa, livello)
    const perse = OSSA.filter((_, j) => base.totale[j] && !totale[j])
    const ridotte = OSSA.filter((_, j) => base.massimo[j] >= 128 && totale[j] && massimo[j] < 128)
    const residui = ridotte.map(nome => nome + ' ' + totale[OSSA.indexOf(nome)] + '/255')
    esiti.push({ modello: F.nome, livello, facce: F.indici[livello].length / 3, ponti, percentuale,
      perse: perse.join(', '), senzaMaggioranza: residui.join(', ') })
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify(esiti, null, 2))
else {
  console.table(esiti)
  console.log('Ponti tra isole UV e loro percentuale di superficie. Per le ossa rimaste senza maggioranza, peso residuo sommato sui vertici distinti.')
}
if (process.argv.includes('--rigoroso') && esiti.some(r => r.ponti || r.perse || r.senzaMaggioranza)) process.exitCode = 1
