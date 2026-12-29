// La montagna vera (rilievo e piste) senza grafica, per le prove di calcolo. Chi ci scia sopra è in pilota.mjs.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { montagnaDa, partita } from './montagna-pura.js'

export function montagna() { const D = new URL('../public/racines/', import.meta.url), b = gunzipSync(readFileSync(new URL('rilievo.dat', D))); return montagnaDa(JSON.parse(readFileSync(new URL('mappa.json', D))), new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))) }
export { partita }
export { corpo, verso, sciatore } from './pilota.mjs'
