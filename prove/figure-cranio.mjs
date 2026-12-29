// Misura il cranio vero della gente (testa_tu, senza orecchie) dal centro dei berretti e stampa la tabella di src/berretti.js: node prove/figure-cranio.mjs
import { K } from './figure-tela.mjs'
import * as T from 'three'
const g = K.cuci([{ capi: [{ n: 'testa_tu', posto: 0, disegno: 8 }], forma: {}, riga: 0 }], 0), P = Float32Array.from(g.attributes.position.array), I = g.index.array, O = new T.Vector3(0, 1.706, .014), A = new T.Vector3(), B = A.clone(), C = A.clone(), H = A.clone(), R = new T.Ray(), righe = []
for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 1.62) P[i] = Math.sign(P[i]) * Math.min(Math.abs(P[i]), .0838)
for (let a = 0; a <= 180; a += 15) { const r = []; for (let s = 0; s <= 144; s += 9) { const x = a / 57.29578, y = Math.max(.01, s / 57.29578); R.set(O, new T.Vector3(Math.sin(y) * Math.sin(x), Math.cos(y), Math.sin(y) * Math.cos(x))); let m = 0; for (let t = 0; t < I.length; t += 3) { A.fromArray(P, I[t] * 3); B.fromArray(P, I[t + 1] * 3); C.fromArray(P, I[t + 2] * 3); if (R.intersectTriangle(A, B, C, false, H)) m = Math.max(m, H.distanceTo(O)) } r.push(Math.round(m * 1e4) / 10) } righe.push(r) }
console.log(righe.map((r) => '  [' + r.join(', ') + '],').join('\n')); process.exit(0)
