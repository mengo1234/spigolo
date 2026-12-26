// La fisica del vento (src/flusso.js): node prove/flusso.mjs
import { Aria } from '../src/flusso.js'
const L = 41, m = 2.5, P = new Float32Array(L * L * 3); let male = 0
const ok = (che, si, note = '') => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che, note) }, f = (v) => +v.toFixed(2)
const dosso = (x, z, giu = 0) => { const u = x * 0.8 - z * 0.6; return giu * u + 3 * Math.exp(-u * u / 60) } // una cresta di traverso al vento
const prova = (giu, ostacoli = []) => { const A = new Aria({ min: [0, 0], piloni: [] }, L, m); for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) { const x = (a - 20) * m, z = (b - 20) * m; P.set([x, dosso(x, z, giu), z], (b * L + a) * 3) } A.rifai(P); A.passo(0.016, 1, 0.5, () => 0.8, { x: 0, z: 0 }); A.vicini.push(...ostacoli); return A }
const in_ = (A, q, u) => A[q][A.dove(u * 0.8, -u * 0.6)]
for (const giu of [0, -0.3]) { const A = prova(giu), n = giu ? 'su un pendio, ' : ''
  ok(n + 'sul ciglio l’aria corre più che in piano', in_(A, 'corsa', 0) > 1.2 * in_(A, 'corsa', -30), [f(in_(A, 'corsa', -30)), f(in_(A, 'corsa', 0))])
  ok(n + 'sottovento si calma', in_(A, 'corsa', 11) < 0.75 && in_(A, 'riparo', 11) > 0.3, [f(in_(A, 'corsa', 11)), f(in_(A, 'riparo', 11))])
  ok(n + 'la neve portata cresce sul ciglio e ricade dietro', in_(A, 'carico', 0) > in_(A, 'carico', -20) && in_(A, 'carico', 18) < in_(A, 'carico', 2), [-20, 0, 2, 10, 18, 30].map((u) => f(in_(A, 'carico', u))))
  ok(n + 'ci sono creste che fumano e posti dove si posa', A.creste.length > 5 && A.posa.length > 5, [A.creste.length, A.posa.length]) }
const A = prova(0, [[-24, 18, 0.5]]), v = (a, b, h = 1) => { const x = -24 + a * 0.8 + b * 0.6, z = 18 - a * 0.6 + b * 0.8, o = A.soffio(x, z, h); return [o[0] * 0.8 - o[2] * 0.6, o[0] * 0.6 + o[2] * 0.8] }
const lib = v(-8, 0)[0]; ok('davanti a un palo l’aria frena, ai fianchi accelera, dietro è lenta', v(-0.6, 0)[0] < 0.5 * lib && v(0, 0.75)[0] > 1.2 * lib && v(1.5, 0)[0] < 0.6 * lib, [f(lib), f(v(-0.6, 0)[0]), f(v(0, 0.75)[0]), f(v(1.5, 0)[0])])
ok('e si apre di lato', v(-0.6, 0.4)[1] > 0.3 && v(-0.6, -0.4)[1] < -0.3, [f(v(-0.6, 0.4)[1]), f(v(-0.6, -0.4)[1])])
ok('rasoterra va più piano che in alto', v(-8, 0, 0.03)[0] < 0.65 * v(-8, 0, 1.5)[0], [f(v(-8, 0, 0.03)[0]), f(v(-8, 0, 1.5)[0])])
let t0 = performance.now(); for (let i = 0; i < 20; i++) A.rifai(P); const r = (performance.now() - t0) / 20; t0 = performance.now(); for (let i = 0; i < 260000; i++) A.soffio(i % 40, i % 30, 0.5); const s = (performance.now() - t0) / 100
ok('costa poco', r < 4 && s < 1.2, `${f(r)} ms a rifare il reticolo, ${f(s)} ms per 2600 particelle`)
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
