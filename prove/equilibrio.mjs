// node prove/equilibrio.mjs : quando si cade e quando no, a 120, 60, 30 e 20 fotogrammi. Solo calcolo, niente browser.
import { equilibrio, aTerra } from '../src/caduta.js'
const base = { piegaS: 45, piegaD: 45, busto: 0, bustoAvanti: 28, caricoD: 0.5, visto: 1 }
const prova = (m, d0, hz, sec = 6) => { const d = { cade: true, v: 13, spigolo: 0, eventi: [], ...d0 }; for (let k = 1; k <= sec * hz; k++) if (equilibrio(d, { ...base, ...m }, 1 / hz)) return [d.caduta.causa, k / hz]; return ['in piedi', sec] }
const casi = [
  ['peso sull’interno in curva', { caricoD: 0.95 }, { spigolo: 45 }, 'interno'],
  ['peso sull’interno, altra curva', { caricoD: 0.05 }, { spigolo: -45 }, 'interno'],
  ['busto buttato di lato', { busto: 35 }, {}, 'busto'],
  ['tutto avanti a gambe dritte', { bustoAvanti: 75, piegaS: 10, piegaD: 10 }, {}, 'avanti'],
  ['curva giusta, peso sull’esterno', { caricoD: 0.2 }, { spigolo: 45 }, 'in piedi'],
  ['in posizione', {}, {}, 'in piedi'],
  ['peso sull’interno ma piano', { caricoD: 0.95 }, { spigolo: 45, v: 5 }, 'in piedi'],
]
let male = 0; const dico = (ok, t) => { if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', t) }
for (const [nome, m, d, vuole] of casi) { const r = [120, 60, 30, 20].map((hz) => prova(m, d, hz)); dico(r.every((x) => x[0] === vuole), `${nome} → ${r.map((x) => x[0] + (x[0] === 'in piedi' ? '' : ' ' + x[1].toFixed(2) + ' s')).join(' · ')}`) }
{ const d = { cade: true, v: 13, spigolo: 45, giro: 1.2, piega: 30, sbando: 0.4, eventi: [] }; for (let k = 0; !d.caduta && k < 999; k++) equilibrio(d, { ...base, caricoD: 0.95 }, 1 / 60)
  let t = 0; aTerra(d, 1 / 60); dico(d.giro === 0 && d.piega === 0 && d.sbando === 1, `a terra non si gira e non si piega più · giro ${d.giro}, piega ${d.piega}, sbando ${d.sbando}`)
  while (d.caduta && t < 10) { aTerra(d, 1 / 60); t += 1 / 60 } dico(!d.caduta && t < 4, `ci si rialza dopo ${t.toFixed(1)} s`) }
console.log(male ? `${male} DA GUARDARE` : 'TUTTO BENE'); process.exitCode = male ? 1 : 0
