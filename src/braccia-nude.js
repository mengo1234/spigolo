// Le braccia nude rifatte in Blender (strumenti/gente/braccia.py): nel file c'è la sinistra, da vicino e da qualche metro; la destra è il suo specchio.
// Prima i triangoli al gomito si accavallavano e, oltre i pochi metri, la mano era un pezzo più largo infilato sul braccio.
import { ricuci, leggiPezzo } from './corpo-nudo.js'
const PASSO = 22, DESTRA = (o) => (o >= 14 && o <= 32 ? o + 19 : o === 62 ? 63 : o)
let promessa = null
/** I due livelli nel formato di persone.bin, o null se il file non c'è. */
export function braccia(dove) {
  return promessa ??= fetch(dove + 'braccia.bin').then((r) => { if (!r.ok) throw new Error('braccia.bin'); return r.arrayBuffer() }).then(apri).catch((e) => { promessa = null; console.warn('[braccia]', e); return null })
}
export function apri(b) {
  const T = new Uint32Array(b, 0, 4), out = []; let o = 16
  for (let l = 0; l < 2; l++) { const n = T[l * 2], m = T[l * 2 + 1], c = new ArrayBuffer(n * 2 * PASSO), u8 = new Uint8Array(c), i16 = new Int16Array(c), u16 = new Uint16Array(c), i8 = new Int8Array(c), s = new Uint8Array(b, o, n * PASSO), I = new Uint16Array(b.slice(o + n * PASSO, o + n * PASSO + m * 2)), i = new Uint16Array(m * 2)
    u8.set(s); u8.set(s, n * PASSO); for (let k = n; k < n * 2; k++) { const q = k * PASSO, h = q >> 1; i16[h] = -i16[h]; i8[q + 6] = -i8[q + 6]; u16[h + 5] = Math.min(65535, Math.round(1.505 * 65535) - u16[h + 5]); for (let a = 14; a < 18; a++) u8[q + a] = DESTRA(u8[q + a]) }
    i.set(I); for (let k = 0; k < m; k += 3) { i[m + k] = I[k] + n; i[m + k + 1] = I[k + 2] + n; i[m + k + 2] = I[k + 1] + n }
    out.push({ i16, i8, u8, u16, i, v0: 0, n: n * 2, i0: 0, m: m * 2, strato: 6 }); o += n * PASSO + m * 2; o += o % 4 ? 4 - o % 4 : 0 }
  return out
}
/** Le braccia di media distanza e le mani di quella distanza, cucite sopra al polso. */
export function cucite(L, B, mani, scala) {
  const [v0, n, i0, m] = mani.liv[1], i16 = B.i16.slice(v0 * PASSO / 2, (v0 + n) * PASSO / 2), z = { i16, i8: new Int8Array(i16.buffer), u8: new Uint8Array(i16.buffer), i: B.i.slice(i0, i0 + m), v0: 0, n, i0: 0, m, strato: mani.strato }
  ricuci(z, { braccia: leggiPezzo(L[1], scala / 32767) }, scala, 'polso'); return { braccia: [undefined, L[1]], mani: [undefined, z] }
}
