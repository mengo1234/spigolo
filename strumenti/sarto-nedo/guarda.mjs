// node strumenti/sarto-nedo/guarda.mjs: la tela e il corpo degli urti, a riposo e nelle tre pose (con le sole ossa, senza simulare)
import { tela, corpo, posa, verso, anima, POSE } from './scena.mjs'
import { Foglio } from './matita.mjs'
const T = tela(), C = corpo(); console.log('tela', T.pos.length / 3, T.F.length, 'corpo', C.pos.length / 3, C.F.length)
const nomi = Object.keys(POSE), W = 420, f = new Foglio(W * 4, W * 3)
nomi.concat('cucito').forEach((n, i) => { const Q = posa(n === 'cucito' ? 'inpiedi' : n), R = verso(Q, n === 'cucito' ? 0 : 1), a = anima(T.pos, T.pesi, R), b = anima(C.pos, C.pesi, R), m = [0, 0, 0]; for (let k = 0; k < a.length; k++) m[k % 3] += a[k] / (a.length / 3)
  f.disegna(i * W, 0, W, W, [{ pos: a, F: T.F, colore: [90, 130, 200] }], 180 + 35, m, 1.3); f.disegna(i * W, W, W, W, [{ pos: b, F: C.F, colore: [220, 180, 150] }], 215, m, 1.3); f.disegna(i * W, W * 2, W, W, [{ pos: a, F: T.F, colore: [90, 130, 200] }, { pos: b, F: C.F, colore: [220, 60, 50] }], 270, m, 1.3) })
f.salva('prove/uscite/sarto-nedo/guarda.png'); process.exit(0)
