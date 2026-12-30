// node strumenti/sfoltisci-armi.mjs [arma …] — dopo strumenti/armi.py: aggiunge in coda agli indici di ogni pezzo tre versioni sfoltite, per quando i dettagli sono più piccoli di un punto dello schermo.
// I vertici restano quelli. Nel .json `g` dice quanti indici ha ogni gradino: [intero, 0,4 mm, 1,5 mm, 5 mm] di errore al massimo. Rilanciarlo riparte sempre dall'intero. DOVE=cartella per provarlo altrove.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MeshoptSimplifier as M } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
import { ERRORI, scartoOmbra } from '../src/gradini-armi.js'
await M.ready
const LISCE = /^(lente|lente_r|scritte|quadrante|vetro_c|vetro_t|vernice_c|vernice_l|luce_r)$/ // vetri, scritte e vernice restano interi
const dir = process.env.DOVE ?? fileURLToPath(new URL('../public/armi', import.meta.url)), L = process.argv.slice(2)
for (const id of L.length ? L : readdirSync(dir).filter((f) => f.endsWith('.bin')).map((f) => f.slice(0, -4))) {
  const T = JSON.parse(readFileSync(`${dir}/${id}.json`)), f = readFileSync(`${dir}/${id}.bin`), pezzi = [], G0 = [], somma = [0, 0, 0, 0]; let o = 0
  for (const t of T.parti) {
    const corpo = f.subarray(o, o + t.v * 20), grande = t.v >= 65536 ? 4 : 2, b = f.subarray(o + t.v * 20, o + t.v * 20 + t.i * grande); o += t.v * 20 + t.i * grande; o = Math.ceil(o / 4) * 4
    const i0 = t.g?.[0] ?? t.i, I = Uint32Array.from({ length: i0 }, (_, k) => (grande === 4 ? b.readUInt32LE(k * 4) : b.readUInt16LE(k * 2))), P = Float32Array.from({ length: t.v * 3 }, (_, k) => T.min[k % 3] + corpo.readUInt16LE((k / 3 | 0) * 8 + k % 3 * 2) / 65535 * T.passo[k % 3]), N = Float32Array.from({ length: t.v * 4 }, (_, k) => (k % 4 < 3 ? corpo.readInt8(t.v * 8 + k) / 127 : corpo.readUInt8((k >> 2) * 8 + 7) / 255)) // la quarta è l'ombra delle fessure scritta nel vertice: senza, la fascia bianca del cannone da neve diventava grigia
    const G = [I]; if (!LISCE.test(t.m)) { const A = Float32Array.from({ length: t.v }, (_, k) => N[k * 4 + 3]); for (const e of ERRORI) { let buona = null; for (const w of [4 * e, 0.05, 0.3, 1, 4]) { const [q] = M.simplifyWithAttributes(I, P, 3, N, 4, [e, e, e, w], null, 0, e, ['ErrorAbsolute']); if (q.length >= i0 * 0.85) break; if (scartoOmbra(P, A, I, q) <= 0.06) { buona = q; break } } G.push(buona) } } // la libreria usa i pesi solo per scegliere da dove togliere: se l'ombra cambia si alza il peso, se non basta resta il gradino prima
    G.forEach((q, k) => { if (k && !q && i0 > 900) G0.push(`${t.m}${t.p ? '/' + t.p : ''}@${k}`) }); let u = I; for (let k = 0; k < 4; k++) { u = G[k] ?? u; somma[k] += u.length / 3 } delete t.g; if (G.some((q, k) => k && q)) t.g = G.map((q) => q?.length ?? 0)
    const J = G.flatMap((q) => (q ? [...q] : [])); t.i = J.length; const S = Buffer.concat([corpo, Buffer.from((grande === 4 ? new Uint32Array(J) : new Uint16Array(J)).buffer)]); pezzi.push(S, Buffer.alloc((4 - S.length % 4) % 4))
  }
  const B = Buffer.concat(pezzi); writeFileSync(`${dir}/${id}.bin`, B); writeFileSync(`${dir}/${id}.json`, JSON.stringify(T)); console.log(id.padEnd(14), 'triangoli', somma.join(' → '), '·', (f.length / 1024 | 0), '→', (B.length / 1024 | 0), 'KB', G0.length ? 'fermi: ' + G0.join(' ') : '')
}
