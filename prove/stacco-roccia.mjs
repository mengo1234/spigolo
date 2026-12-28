// Per aria ci si va solo se sotto c'è davvero una roccia: mai alla partenza, mai scendendo forte sul ripido a pochi fotogrammi. node prove/stacco-roccia.mjs   (un secondo, senza server)
import { Urti } from '../src/urti.js'
let male = 0; const vero = (c, t) => { console.log(c ? 'ok ' : 'NO ', t); if (!c) male++ }
const prova = ({ y, pietra = -Infinity, neve = -150 }) => {
  const d = { x: 0, z: -0.3, y, vy: 0, v: 13, rotta: 0, aria: 0 }, M = { paesaggio: { sagome: { prepara() {}, cima: () => pietra, dentro: () => null, fuori: () => false } } }
  const U = Object.assign(Object.create(Urti.prototype), { M, h: () => neve, passaggio: () => null }); U.sciatore(d, 0, 0); return d.aria > 0
}
vero(!prova({ y: null }), 'appena partiti, quota ancora da leggere: si resta sulla neve')
vero(!prova({ y: -149.6 }), 'la neve scende di 40 cm in un fotogramma e non c’è roccia: non si salta')
vero(!prova({ y: -149.6, pietra: -149.9 }), 'un sasso basso non fa saltare')
vero(prova({ y: -148.2, pietra: -148 }), 'in cima a una roccia ci si resta, e si ruzzola giù')
vero(!prova({ y: -149.9, pietra: -147 }), 'ai piedi di una roccia alta non si vola')
// Spostati di colpo: conta la spinta ricevuta, non la strada di un fotogramma lento
const passo = (strada, spinta) => { const d = { x: 0, z: -strada, y: -149.8, vy: 3, v: 12, rotta: 0, aria: 0 }, M = {}, U = Object.assign(Object.create(Urti.prototype), { M, h: () => -150, passaggio: (d) => { d.x += spinta; return null } }); U.sciatore(d, 0, 0); return d.vy }
vero(passo(12 / 60, 0) === 3 && passo(12 / 20, 0) === 3, 'sul trampolino si vola a 60 e a 20 fotogrammi al secondo')
vero(passo(12 / 60, 0.6) === 0, 'spinti via di 60 cm si resta sulla neve')
console.log(male ? `${male} da sistemare` : 'tutto giusto'); process.exit(male ? 1 : 0) // subito: qui i modelli delle persone, che urti.js si porta dietro, non si possono caricare
