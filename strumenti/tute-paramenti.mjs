// node strumenti/tute-paramenti.mjs
// Rigenerare se cambiano gli atlanti, le ossa, la tuta o il taglio della sartoria.
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { atleta, persona } from './tute-officina.mjs'
import { foderaAtleta, foderaGente } from './tute-taglio.mjs'

const blocchi = []
function aggiungi(id, inizio, vertici, indici, dati) {
  const intestazione = new Uint32Array([id, inizio, vertici, indici.length])
  const base = Uint16Array.from(indici, i => i - inizio)
  if (base.some(i => i >= vertici)) throw new Error('Un pannello è cucito al capo sbagliato')
  blocchi.push(Buffer.from(intestazione.buffer), dati, Buffer.from(base.buffer))
  if ((dati.length + base.byteLength) % 4) blocchi.push(Buffer.alloc(2))
}
function scrivi(nome) {
  const raw = Buffer.concat([Buffer.from('TUT1'), ...blocchi])
  const compatto = gzipSync(raw, { level: 9 })
  writeFileSync('public/' + nome + '/paramenti.bin', compatto)
  console.log(nome, raw.length, 'byte compressi in', compatto.length)
  blocchi.length = 0
}

const { g, misure, vertici, indici } = atleta()
console.time('Taglio atleta')
foderaAtleta(g, misure)
console.timeEnd('Taglio atleta')
// 32 byte per vertice. Le due posizioni usano unità di 1/16384 m.
// Normalizza i quattro pesi insieme così la somma è esattamente uno.
const A = g.attributes, n = A.position.count - vertici
const dati = Buffer.alloc(n * 32)
for (let j = 0; j < n; j++) {
  const i = j + vertici, b = j * 32
  for (let l = 0; l < 3; l++) {
    dati.writeInt16LE(Math.round(A.position.getComponent(i, l) * 16384), b + 2 * l)
    dati.writeInt16LE(Math.round(A.disegno.getComponent(i, l) * 16384), b + 6 + 2 * l)
    dati.writeInt8(Math.round(A.normal.getComponent(i, l) * 127), b + 12 + l)
  }
  dati[b + 15] = A.disegno.getW(i)
  let resto = 255
  for (let l = 3; l >= 0; l--) {
    dati[b + 16 + l] = A.skinIndex.getComponent(i, l)
    const w = l === 0 ? resto : Math.round(255 * A.skinWeight.getComponent(i, l))
    dati[b + 20 + l] = w; resto -= w
  }
  for (let l = 0; l < 2; l++) {
    dati.writeUInt16LE(Math.round(Math.min(1, Math.max(0, A.uv.getComponent(i, l))) * 65535), b + 24 + 2 * l)
    dati.writeUInt16LE(Math.round(A.paramento.getComponent(i, l) * 65535), b + 28 + 2 * l)
  }
}
aggiungi(0, vertici, n, g.index.array.subarray(indici), dati)
scrivi('atleti')

for (const [id, nome] of ['giacca', 'piumino', 'calzoni'].entries()) {
  let base
  const q = persona(nome, function* (...a) {
    base = a[0].length
    console.time('Taglio ' + nome)
    yield* foderaGente(...a)
    console.timeEnd('Taglio ' + nome)
  })
  const da = q.i.findIndex(x => x >= base)
  if (da < 0 || da % 3 !== 0 || q.str.subarray(base).some(s => s !== 141)) throw new Error('Attributi ' + nome)
  aggiungi(id + 1, base, q.n - base, q.i.subarray(da), Buffer.from(q.u8.subarray(base * 22)))
}
scrivi('gente')
