// Chi se ne accorge, dove salta e come esce da un mezzo: solo conti.   node prove/scansa.mjs     (nel gioco vero: node prove/mezzi.mjs scansa g)
import { accorge, esce, salto } from '../src/scansa-gente.js'
let male = 0; const ok = (si, che) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', che) }, K = { largo: 0.56, su: 1.5, giu: -1.5 }
const a = (angolo, rumore, distratto = false) => accorge({ angolo, rumore, distratto })
ok(a(0, 0) > 0.9 && a(1.2, 1) > 0.9, 'chi ti ha davanti agli occhi se ne accorge'); ok(a(3, 0) < 0.3 && a(3, 1) > 0.5, 'di spalle: gli sci quasi non si sentono, un motore sì'); ok(a(3, 1, true) < a(3, 1) && a(0, 0, true) < 0.6, 'chi è distratto se ne accorge meno')
ok(!salto({ a: 10, l: 3, v: 10, K, svelto: 4 }) && !salto({ a: -2, l: 0, v: 10, K, svelto: 4 }) && !salto({ a: 60, l: 0, v: 10, K, svelto: 4 }), 'non si salta se passa largo, se è già passato, se è lontano')
{ const s = salto({ a: 12, l: 0.4, v: 10, K, svelto: 4 }); ok(s.lato === 1 && s.passo <= 4 && s.passo * s.t >= s.manca, 'salta dalla parte più corta, in tempo') } { const s = salto({ a: 3, l: 0, v: 12, K, svelto: 3 }); ok(s.passo * s.t < s.manca, 'troppo tardi: non fa in tempo, e l’urto resta vero') }
for (const [x, y] of [[0, 0], [1.4, 0.1], [-1.4, 0.2], [0.3, -0.5], [1.7, 0.8]]) { const e = esce(x, y, K); ok(e && !esce(x + e[0] * 1.001, y + e[1] * 1.001, K), `da ${x}, ${y} si esce del tutto`) } ok(!esce(0, 1, K) && !esce(3, 0, K), 'chi è fuori resta dov’è')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0)
