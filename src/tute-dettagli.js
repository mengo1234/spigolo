// Supplementi generati da strumenti/tute-paramenti.mjs. Se la copia in
// cache è incompleta o incompatibile resta il capo originale. Le pezze
// condividono scheletro, materiale e chiamata di disegno con il capo.
import { BufferAttribute } from 'three'
import { GRUPPI } from './rifiniture-pista.js'

const NOMI = ['atleta', 'giacca', 'piumino', 'calzoni']
export async function caricaPezze(cartella, file = 'paramenti.bin', nomi = NOMI) {
  try {
    const risposta = await fetch(cartella + file)
    if (risposta.ok === false) return
    let b = await risposta.arrayBuffer()
    if (new Uint8Array(b)[0] === 31) {
      if (typeof DecompressionStream === 'function') {
        const stream = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))
        b = await new Response(stream).arrayBuffer()
      } else {
        const { gunzipSync } = await import('three/addons/libs/fflate.module.js')
        b = gunzipSync(new Uint8Array(b)).slice().buffer
      }
    }
    const vista = new DataView(b), pezze = {}
    if (vista.getUint32(0) !== 0x54555431) return
    for (let o = 4; o < b.byteLength;) {
      const [id, base, n, m] = new Uint32Array(b, o, 4)
      if (!nomi[id] || n < 3 || n > 16000 || m % 3 || m > 100000) return
      const passo = id || nomi !== NOMI ? 22 : 32
      o += 16
      const dati = new Uint8Array(b, o, n * passo)
      o += n * passo
      const i = new Uint16Array(b, o, m)
      if (i.some(j => j >= n)) return
      o += m * 2; o += o % 4
      pezze[nomi[id]] = { base, n, m, dati, i }
    }
    return pezze
  } catch { return undefined }
}

/** Le rifiniture che non toccano a tutti: ogni gruppo diventa un capo a sé, nel formato di persone-corpo.js. Senza il file ci si veste lo stesso. */
export async function caricaRifiniture(cartella) {
  const pezze = await caricaPezze(cartella, 'rifiniture.bin', GRUPPI), capi = {}
  for (const n in pezze) {
    const { n: quanti, m, dati, i } = pezze[n], b = dati.slice().buffer
    capi[n] = { i16: new Int16Array(b), i8: new Int8Array(b), u8: new Uint8Array(b), i: i.slice(), v0: 0, n: quanti, i0: 0, m, strato: 13, str: new Uint8Array(quanti).fill(13 + 16 * 8) }
  }
  return capi
}

function indici(vecchi, p) {
  const i = p.base + p.n <= 65535 ? new Uint16Array(vecchi.length + p.m) : new Uint32Array(vecchi.length + p.m)
  i.set(vecchi)
  for (let j = 0; j < p.m; j++) i[vecchi.length + j] = p.base + p.i[j]
  return i
}

export function foderaGente(q, p) {
  if (!p || p.base !== q.n) return q
  const n = q.n + p.n, u8 = new Uint8Array(n * 22)
  u8.set(q.u8); u8.set(p.dati, q.n * 22)
  const str = new Uint8Array(n)
  str.set(q.str); str.fill(13 + 16 * 8, q.n)
  return { ...q, i16: new Int16Array(u8.buffer), i8: new Int8Array(u8.buffer), u8, str,
    i: indici(q.i, p), n, m: q.m + p.m }
}

export function foderaAtleta(g, p) {
  const A = g.attributes, base = A.position.count
  if (!p || p.base !== base) {
    g.setAttribute('paramento', new BufferAttribute(new Uint16Array(base * 2), 2, true))
    return
  }
  const n = base + p.n, segni = new Uint16Array(n * 2)
  for (const [nome, a] of Object.entries(A)) {
    const nuovo = new a.array.constructor(n * a.itemSize)
    nuovo.set(a.array)
    g.setAttribute(nome, new BufferAttribute(nuovo, a.itemSize, a.normalized))
  }
  const b = p.dati, s = new Int16Array(b.buffer, b.byteOffset, b.length / 2)
  const u = new Uint16Array(s.buffer, b.byteOffset, s.length), v = new Int8Array(s.buffer, b.byteOffset, b.length)
  for (let j = 0; j < p.n; j++) {
    const i = j + base, h = j * 16, o = h * 2
    A.position.setXYZ(i, s[h] / 16384, s[h + 1] / 16384, s[h + 2] / 16384)
    A.disegno.setXYZW(i, s[h + 3] / 16384, s[h + 4] / 16384, s[h + 5] / 16384, b[o + 15])
    A.normal.setXYZ(i, v[o + 12] / 127, v[o + 13] / 127, v[o + 14] / 127)
    A.skinIndex.setXYZW(i, b[o + 16], b[o + 17], b[o + 18], b[o + 19])
    A.skinWeight.setXYZW(i, b[o + 20] / 255, b[o + 21] / 255, b[o + 22] / 255, b[o + 23] / 255)
    A.uv.setXY(i, u[h + 12] / 65535, u[h + 13] / 65535)
    segni[2 * i] = u[h + 14]; segni[2 * i + 1] = u[h + 15]
  }
  g.setAttribute('paramento', new BufferAttribute(segni, 2, true))
  g.setIndex(new BufferAttribute(indici(g.index.array, p), 1))
}
