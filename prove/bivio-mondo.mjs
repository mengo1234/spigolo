// La montagna vera senza schermo, per le prove del bivio: rilievo, piste, spianate, torrenti, alberi del laser e percorsi segreti
// sono quelli del gioco, costruiti con le stesse classi. Non c'è disegno: massi e cose sfuse restano fuori (li toglie `spazi()` in partita).
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
const tela = () => ({ width: 0, height: 0, style: {}, getContext: () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'measureText' ? () => ({ width: 100 }) : k === 'getImageData' ? (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }) : /Gradient/.test(k) ? () => ({ addColorStop() {} }) : () => {}), set: (o, k, v) => ((o[k] = v), true) }) })
globalThis.document ??= { createElement: tela, createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }), fonts: { load: () => new Promise(() => {}) } }
const base = await import('./bivio-montagna.js'), { tracciati } = await import('../src/paese.js')
export { tracciati }

const file = (n) => readFileSync(new URL('../public/racines/' + n, import.meta.url)), apri = (n) => { const b = file(n); return b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b) : b }
export const montagna = () => base.montagna((n) => new Uint8Array(apri(n))), pianta = base.pianta
