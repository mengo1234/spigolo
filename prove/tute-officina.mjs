// node prove/tute-officina.mjs
// Confronta il taglio diretto e il supplemento precalcolato. Nessun server.
import assert from 'node:assert/strict'
import * as corpo from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { readFile } from 'node:fs/promises'
import { atleta, persona } from '../strumenti/tute-officina.mjs'
import { foderaAtleta as taglia, foderaGente as cuci } from '../strumenti/tute-taglio.mjs'
import { caricaPezze, foderaAtleta, foderaGente } from '../src/tute-dettagli.js'

const rete = globalThis.fetch, decompressione = globalThis.DecompressionStream
const inizio = () => {
  const { user, system } = process.cpuUsage()
  return (user + system) / 1000
}
const stampa = x => Math.round(x * 100) / 100
let gente, giocatore
try {
  globalThis.fetch = async f => new Response(await readFile('public/' + f))
  assert.equal(await caricaPezze('assente/'), undefined)
  const t = inizio()
  ;[giocatore, gente] = await Promise.all(['atleti/', 'gente/'].map(caricaPezze))
  console.log('CPU Node, lettura e decompressione dei due file locali', stampa(inizio() - t), 'ms')
  assert.ok(giocatore.atleta && gente.giacca && gente.calzoni && gente.piumino)
  try {
    globalThis.DecompressionStream = undefined
    assert.deepEqual(await caricaPezze('atleti/'), giocatore)
  } finally { globalThis.DecompressionStream = decompressione }
  globalThis.fetch = async () => new Response(new Uint8Array([31, 139, 8]))
  assert.equal(await caricaPezze('troncato/'), undefined)
} finally { globalThis.fetch = rete }

function controllo(nome, n, base, I, m, vertice, tipi) {
  const pos = new Array(n), visti = new Set(), lati = new Map()
  for (let i = base; i < n; i++) {
    const { p, norma, tipo, peso } = vertice(i)
    assert.ok(p.every(Number.isFinite) && Math.abs(norma - 1) < .02 && Math.abs(peso - 1) < .0001)
    if (tipo === 4 || tipo === 5 || tipo === 6 || tipo === 7) {
      const l = lati.get(tipo) ?? [0, 0]
      l[p[0] < 0 ? 1 : 0]++
      lati.set(tipo, l)
    }
    visti.add(tipo)
    pos[i] = p
  }
  for (const [tipo, [a, b]] of lati) assert.equal(a, b, nome + ' pezzo ' + tipo + ' a sinistra/destra')
  assert.deepEqual([...visti].sort(), tipi)
  let max = 0
  for (let i = m; i < I.length; i++) {
    const a = pos[I[i]], b = pos[I[i % 3 === 2 ? i - 2 : i + 1]]
    assert.ok(a && b, 'triangolo fuori dal pannello')
    max = Math.max(max, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]))
  }
  assert.ok(max < .038, nome + ' triangolo troppo lungo')
  return { vertici: n - base, triangoli: (I.length - m) / 3, latoMaxMM: stampa(max * 1000) }
}

const dati = {}
{
  const { g, misure, indici, vertici } = atleta()
  foderaAtleta(g, undefined)
  assert.equal(g.attributes.paramento.count, vertici)
  assert.ok(g.attributes.paramento.array.every(x => x === 0))
  const diretto = atleta().g, t = inizio()
  taglia(diretto, misure)
  const taglioMs = stampa(inizio() - t)
  const p = inizio()
  foderaAtleta(g, giocatore.atleta)
  const aggiuntaMs = stampa(inizio() - p)
  const A = g.attributes
  assert.deepEqual(g.index.array, diretto.index.array)
  assert.deepEqual(A.paramento.array, diretto.attributes.paramento.array)
  for (const nome of ['position', 'disegno', 'skinIndex', 'skinWeight']) {
    const a = A[nome].array, b = diretto.attributes[nome].array
    const soglia = nome === 'skinWeight' ? .006 : .000031
    assert.ok(a.every((q, i) => Math.abs(q - b[i]) < soglia), nome)
  }
  dati.atleta = { taglioMs, aggiuntaMs, ...controllo('atleta', A.position.count, vertici, g.index.array, indici, i => ({
    p: [0, 1, 2].map(j => A.position.getComponent(i, j)),
    norma: Math.hypot(...A.normal.array.subarray(i * 3, i * 3 + 3)),
    peso: A.skinWeight.array.subarray(i * 4, i * 4 + 4).reduce((a, b) => a + b, 0),
    tipo: Math.floor(A.paramento.getX(i) * 8),
  }), [0, 1, 3, 4, 5, 6, 7]) }
}

for (const nome of ['giacca', 'piumino', 'calzoni', 'maglione']) {
  const base = persona(nome)
  assert.equal(foderaGente(base, undefined), base)
  assert.equal(foderaGente(base, { base: 0 }), base)
  if (nome === 'maglione') continue
  let taglioMs
  const diretto = persona(nome, function* (...a) {
    const t = inizio()
    yield* cuci(...a)
    taglioMs = stampa(inizio() - t)
  })
  const p = inizio()
  const q = foderaGente(base, gente[nome])
  const aggiuntaMs = stampa(inizio() - p)
  for (const k of ['u8', 'str', 'i']) assert.deepEqual(q[k], diretto[k], nome + ' ' + k)
  dati[nome] = { taglioMs, aggiuntaMs, ...controllo(nome, q.n, base.n, q.i, base.m, i => ({
    p: [0, 1, 2].map(j => q.i16[11 * i + j] * q.scala),
    peso: q.u8.subarray(i * 22 + 18, i * 22 + 22).reduce((a, b) => a + b, 0) / 255,
    norma: Math.hypot(...q.i8.subarray(i * 22 + 6, i * 22 + 9)) / 127,
    tipo: Math.floor((q.i16[i * 11 + 5] & 65535) / 65535 * 8),
  }), nome === 'calzoni' ? [5, 6, 7] : [3, 4]) }
}
console.log('CPU Node in ms, escluso il taglio del capo di partenza')
console.table(dati)

// Montaggio vero, dal file dei corpi al BufferGeometry completo. Ripeti
// anche con il solo capo preesistente, come in una cache incompleta.
const giacche = ['giacca', 'piumino']
async function indossa(conPezze) {
  const { carica, cuci, triangoli } = conPezze ? corpo : await import('../src/persone-corpo.js?base')
  try {
    globalThis.fetch = async f => {
      if (!conPezze && f.endsWith('/paramenti.bin')) throw new Error('offline')
      return new Response(await readFile('public' + f))
    }
    await carica()
  } finally { globalThis.fetch = rete }
  const capi = giacche.map(n => [{ n, posto: 15 }, { n: 'calzoni', posto: 25 }])
  const altri = capi.map(a => [1, 2, 3].map(l => triangoli(a, l)))
  const corpi = [{ robusto: .94 }, { donna: .95, petto: .97 }, { bambino: .92 }]
  const persone = corpi.map((forma, riga) => ({ forma, riga, capi: capi[riga % 2] }))
  const g = cuci(persone, 0), { position, chi } = g.attributes
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(g.index.array.every(i => i < position.count))
  const n = persone.reduce((n, p) => n + p.capi.reduce((v, c) => v + gente[c.n].n, 0), 0)
  let dettagli = 0
  for (let i = 0; i < chi.count; i++) if (chi.getZ(i) % 16 === 13 && g.attributes.uvp.getX(i) * 8 >= 3) dettagli++
  assert.equal(dettagli, conPezze ? n : 0)
  if (conPezze) postura(g, persone)
  return altri
}
assert.deepEqual(await indossa(true), await indossa(false))
console.log('Montaggio su tre corporature con file locale e senza. Livelli 1, 2, 3 invariati.')

// Legge le stesse righe di ossa che lo shader riceve in partita. Il
// pannello deve seguire il corpo anche col ginocchio e il polso flessi.
function postura(g, persone) {
  const { position, chi, uvp, ossa4, pesi4 } = g.attributes, D = corpo.datiOssa
  const p = new Float32Array(position.count * 3), I = g.index.array
  const pezze = i => chi.getZ(i) % 16 === 13 && uvp.getX(i) * 8 >= 3
  for (const { forma, riga } of persone) {
    const c = new Corpo(new Posa(forma), 71 + riga)
    c.pianta()
    for (let j = 0; j < 60; j++) {
      AZIONI.siede(c, j / 30, { fa: 'parla', tavolo: .786, quota: .472 })
      c.quadro(1 / 30, riga)
    }
  }
  for (let i = 0; i < position.count; i++) if (pezze(i)) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    for (let k = 0; k < 4; k++) {
      const w = pesi4.getComponent(i, k)
      let o = chi.getY(i) * corpo.RIGA + ossa4.getComponent(i, k) * 12
      for (let a = 0; a < 3; a++, o += 4) {
        p[3 * i + a] += (x * D[o] + y * D[o + 1] + z * D[o + 2] + D[o + 3]) * w
      }
    }
  }
  let max = 0
  for (let j = 0; j < I.length; j++) if (pezze(I[j])) {
    const i = I[j] * 3, k = I[j % 3 === 2 ? j - 2 : j + 1] * 3
    max = Math.max(max, Math.hypot(p[i] - p[k], p[i + 1] - p[k + 1], p[i + 2] - p[k + 2]))
  }
  console.log('Lato massimo a ginocchia piegate', stampa(1000 * max), 'mm')
  assert.ok(max > .01 && max < .055)
}
