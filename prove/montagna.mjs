// La montagna vera (rilievo e piste) senza grafica, per le prove di calcolo. Chi ci scia sopra è in pilota.mjs.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Piste } from '../src/aperto.js'
import { vie } from '../src/vie.js'
import { Giro } from '../src/libero.js'

const limita = (x, a, b) => Math.min(b, Math.max(a, x))
export function montagna() {
  const D = new URL('../public/racines/', import.meta.url), M = JSON.parse(readFileSync(new URL('mappa.json', D))), b = gunzipSync(readFileSync(new URL('rilievo.dat', D))), d = new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), { w, h } = M, q = new Float32Array(w * h)
  for (let j = 0; j < h; j++) { let s = 0; for (let i = 0; i < w; i++) { s = (s + d[j * w + i]) & 0xffff; q[j * w + i] = s / 10 + 500 - M.h0 } }
  const quota = (x, z) => { const i = limita((x - M.x0) / M.passo, 0, w - 2), j = limita((z - M.z0) / M.passo, 0, h - 2), I = i | 0, J = j | 0, a = i - I, c = j - J; return (q[J * w + I] * (1 - a) + q[J * w + I + 1] * a) * (1 - c) + (q[(J + 1) * w + I] * (1 - a) + q[(J + 1) * w + I + 1] * a) * c }
  const mondo = { M, min: [M.x0, M.z0], max: [M.x0 + (w - 1) * M.passo, M.z0 + (h - 1) * M.passo], piste: new Piste(M.piste), altezza: quota, grezza: quota, urto: () => null, coperto: () => 0, impianti: [], mira: () => null }
  return { mondo, quota, vie: vie(M.piste, quota), rifugi: M.rifugi.map((r) => ({ nome: r.n, x: r.p[0], z: r.p[1] })) }
}

export function partita({ mondo }) { const g = new Giro(mondo); return { giro: g, d: g.d, demo: false, passi: null, fase: 'scia', m: null, fluida: null, R: { extra: { gare: {}, giochi: { percorsi: {} } } } } }
export { corpo, verso, sciatore } from './pilota.mjs'
