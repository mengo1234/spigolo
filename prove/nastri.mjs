// Le registrazioni: solo i punti che servono, in numeri interi, compresse.
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
const SERVONO = [0, 2, 5, 7, 8, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32], Q = 6
const chiudi = (v, k) => Math.max(-32767, Math.min(32767, Math.round(v * k)))
export function scriviNastro(file, r) {
  const n = r.righe.length, largo = SERVONO.length * Q, d = new Int16Array(n * largo)
  r.righe.forEach((f, i) => SERVONO.forEach((p, j) => { const o = i * largo + j * Q; if (!f.l) { d[o] = -32768; return } const l = f.l[p], w = f.w[p]; d[o] = chiudi(l[0], 15000); d[o + 1] = chiudi(l[1], 15000); d[o + 2] = chiudi(l[3], 30000); for (let k = 0; k < 3; k++) d[o + 3 + k] = chiudi(w[k], 12000) }))
  const vero = r.righe.map((f) => Object.fromEntries(Object.entries(f.vero).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => +x.toFixed(3)) : +v.toFixed(2)])))
  const testa = Buffer.from(JSON.stringify({ n, aspetto: r.aspetto, passo: r.righe[1].t - r.righe[0].t, vero }))
  const lungo = Buffer.alloc(4); lungo.writeUInt32LE(testa.length); const z = gzipSync(Buffer.concat([lungo, testa, Buffer.from(d.buffer)]), { level: 9 }); writeFileSync(file, z); return Math.round(z.length / 1024)
}
export function leggiNastro(file) {
  const z = gunzipSync(readFileSync(file)), L = z.readUInt32LE(0), T = JSON.parse(z.subarray(4, 4 + L).toString()), d = new Int16Array(z.buffer.slice(z.byteOffset + 4 + L, z.byteOffset + z.length)), largo = SERVONO.length * Q
  const righe = T.vero.map((vero, i) => {
    if (d[i * largo] === -32768) return { t: i * T.passo, vero, punti: null, mondo: null }
    const punti = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 })), mondo = Array.from({ length: 33 }, () => ({ x: 0, y: 0, z: 0, visibility: 0 }))
    SERVONO.forEach((p, j) => { const o = i * largo + j * Q; punti[p] = { x: d[o] / 15000, y: d[o + 1] / 15000, z: 0, visibility: d[o + 2] / 30000 }; mondo[p] = { x: d[o + 3] / 12000, y: d[o + 4] / 12000, z: d[o + 5] / 12000, visibility: d[o + 2] / 30000 } })
    return { t: i * T.passo, vero, punti, mondo }
  })
  return { aspetto: T.aspetto, passo: T.passo, righe }
}
