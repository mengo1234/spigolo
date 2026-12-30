// Le versioni leggere di una testa: node strumenti/volti-nuovi/leggere.mjs <cartella> <nome>   scrive <nome>.liv.bin/.json (solo indici: punti, pelle e mosse restano quelli)
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
await S.ready; const [dove, nome] = process.argv.slice(2), J = JSON.parse(readFileSync(join(dove, nome + '.json'))), f = readFileSync(join(dove, nome + '.bin')), b = f.buffer.slice(f.byteOffset, f.byteOffset + f.length)
const QUOTE = [{ pelle: 9000, bocca: 1800, occhio: 500, cornea: 300 }, { pelle: 2600, bocca: 0, occhio: 160, cornea: 0 }], somme = [0, 0, 0], fuori = [], liv = []; let o = 0
/** Le strisce: si saltano gli anelli in mezzo (ogni quanti) e, da lontano, una striscia ogni tante. */
const strisce = (I, passo, ogni) => { const R = []; let k = 0, n = 0; while (k < I.length) { const a = [I[k], I[k + 2]]; let z = k + 6; while (z < I.length && I[z] === a.at(-1)) { a.push(I[z + 2]); z += 6 } if (n++ % ogni === 0) { const c = a.filter((_, i) => i % passo === 0 || i === a.length - 1); for (let i = 0; i + 1 < c.length; i++) R.push(c[i], c[i] + 1, c[i + 1], c[i] + 1, c[i + 1] + 1, c[i + 1]) } k = z } return new Uint32Array(R) }
for (const p of J.pezzi) {
  const pos = new Float32Array(b, o, p.v * 3), nor = new Float32Array(b, o + p.v * 12, p.v * 3), uv = new Float32Array(b, o + p.v * 24, p.v * 2), I = new Uint32Array(b, o + p.v * 60, p.i); o += p.v * 60 + p.i * 4 + (p.m ?? 0) * p.v * 12 * (1 + (p.mn ?? 0)); somme[0] += p.i / 3; const q = []
  for (const l of [0, 1]) {
    let R; const meta = QUOTE[l][p.n]
    if (p.n === 'capelli') R = strisce(I, l ? 5 : 2, l ? 2 : 1); else if (p.n === 'ciglia') R = l ? new Uint32Array(0) : strisce(I, 5, 2)
    else if (!meta) R = new Uint32Array(0)
    else { const A = new Float32Array(p.v * 5); for (let i = 0; i < p.v; i++) A.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5); const [r, e] = S.simplifyWithAttributes(I, pos, 3, A, 5, [.25, .25, .25, .6, .6], null, Math.min(I.length, meta * 3), .05, []); R = r; if (p.n === 'pelle') console.log(nome, 'pelle, livello', l + 1, r.length / 3, 'triangoli, scarto', (e * 380).toFixed(2), 'mm') }
    q.push(R.length); fuori.push(Buffer.from(R.buffer, R.byteOffset, R.byteLength)); somme[l + 1] += R.length / 3
  }
  liv.push(q)
}
writeFileSync(join(dove, nome + '.liv.bin'), Buffer.concat(fuori)); writeFileSync(join(dove, nome + '.liv.json'), JSON.stringify(liv)); console.log(nome, 'triangoli per livello', somme.join(' / '))
