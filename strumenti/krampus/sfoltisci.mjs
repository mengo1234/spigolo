// Le maschere da vicino con meno triangoli: gli stessi vertici, la stessa pittura, un elenco più corto dove il legno è liscio. node strumenti/krampus/sfoltisci.mjs [quanti=18000]   Riscrive .bin e .json sul posto; chi è già sotto la cifra non si tocca.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { MeshoptSimplifier as S } from 'three/examples/jsm/libs/meshopt_simplifier.module.js'
await S.ready; const quanti = +(process.argv[2] ?? 18000), D = 'public/krampus/'
for (const f of readdirSync(D).filter((x) => x.endsWith('.json'))) {
  const n = f.slice(0, -5), J = JSON.parse(readFileSync(D + f, 'utf8')); if (J.stretta) { console.log(n, 'già stretta: per rifarla si riparte da fai.sh'); continue } const B = readFileSync(D + n + '.bin'), b = B.buffer.slice(B.byteOffset, B.byteOffset + B.length), tot = Object.values(J.pezzi).reduce((a, q) => a + q.i[1] / 3, 0); if (tot <= quanti * 1.02) { console.log(n, tot, 'già a posto'); continue }
  for (const k in J.pezzi) { const q = J.pezzi[k], P = Float32Array.from(new Int16Array(b, ...q.p), (x) => x / 1000), N = new Int8Array(b, ...q.n), U = new Uint16Array(b, ...q.uv), nv = P.length / 3, A = new Float32Array(nv * 5), I = Uint32Array.from(new Uint16Array(b, ...q.i))
    for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) A[i * 5 + j] = N[i * 3 + j] / 127; A[i * 5 + 3] = U[i * 2] / 65535; A[i * 5 + 4] = U[i * 2 + 1] / 65535 }
    const [E, err] = S.simplifyWithAttributes(I, P, 3, A, 5, [.35, .35, .35, .8, .8], null, Math.round(I.length / 3 * quanti / tot) * 3, .05, []); new Uint16Array(b, ...q.i).set(E); console.log(n, k, I.length / 3, '→', E.length / 3, 'errore', err.toFixed(4)); q.i[1] = E.length }
  writeFileSync(D + n + '.bin', Buffer.from(b)); writeFileSync(D + f, JSON.stringify(J))
}
