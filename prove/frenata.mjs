// Frenata e spazzaneve: la fisica da sola, con misure note. node prove/frenata.mjs
import { Discesa } from '../src/fisica.js'
const base = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1, lato: 0, largo: 1 }
let male = 0
const prova = (nome, pendenza, m, sec = 6) => {
  const d = new Discesa({ pendenza }); d.v = 14; let fermo = null
  for (let t = 0; t < sec; t += 1 / 60) { d.passo({ ...base, ...m }, 1 / 60); if (fermo === null && d.v < 0.5) fermo = t }
  console.log(`${nome.padEnd(34)} pendio ${pendenza}°: ${Math.round(d.v * 3.6)} km/h dopo ${sec} s${fermo === null ? '' : `, fermo in ${fermo.toFixed(1)} s`}, rotta ${Math.round(d.rotta * 180 / Math.PI)}°`)
  return { d, fermo }
}
const attesa = (ok, cosa) => { if (!ok) { male++; console.log('NO ', cosa) } }
const dritto = prova('dritto', 14, {})
const poco = prova('girato di 30°', 14, { lato: 30 }), tanto = prova('girato di 60°', 14, { lato: 60 }), altro = prova('girato di 60° dall’altra parte', 14, { lato: -60 })
const spazza = prova('spazzaneve pieno', 14, { largo: 1.8 }), muro = prova('spazzaneve sul muro', 30, { largo: 1.8 })
const muroLato = prova('di traverso sul muro', 30, { lato: 70 })
attesa(dritto.d.v > 12, 'dritto si va')
attesa(poco.d.v < dritto.d.v - 2, 'girarsi un po’ rallenta')
attesa(tanto.fermo !== null && tanto.d.v < 0.5, 'girarsi del tutto ferma')
attesa(Math.sign(tanto.d.rotta) === -Math.sign(altro.d.rotta), 'ci si gira dalle due parti')
attesa(spazza.fermo !== null, 'lo spazzaneve ferma sul facile')
attesa(muro.d.v > 1, 'lo spazzaneve da solo non ferma sul muro')
attesa(muroLato.fermo !== null, 'di traverso ci si ferma anche sul muro')
const r = prova('e poi si riparte', 14, { lato: 60 }, 4).d; for (let t = 0; t < 6; t += 1 / 60) r.passo(base, 1 / 60)
attesa(r.v > 5, 'lasciata la frenata si riparte')
console.log(male ? `${male} controlli falliti` : 'tutto ok'); process.exit(male ? 1 : 0)
