// Dopo aver rubato il berretto torna a distanza di parola, senza voltarti le spalle e senza scatti. node prove/krampus-distanza.mjs
import { banco } from './gesti-nodo.mjs'
const B = await banco('.'), { Corpo } = await B.usa('movimenti'), { Posa } = await B.usa('persone-ossa'), { Mosse } = await B.usa('krampus-mosse'), { scosta, PARLA } = await B.usa('krampus-distanza'), DT = 1 / 60; let male = 0
for (const senza of [true, false]) for (const [nome, k] of [['vroni', .97], ['murl', 1.12], ['lumpi', .9]]) for (const gesto of ['berretto', 'spintone', 'rende']) {
  const c = new Corpo(new Posa({}, k), 3, .7); c.suolo = () => 0; const K = new Mosse(c, { seme: 3 }), tu = { x: 0, y: 0, z: 1.42, testa: { x: 0, y: 1.7, z: 1.42 }, petto: { x: 0, y: 1.35, z: 1.42 }, k: 1 }; let minimo = 9, spalle = 0, passo = 0
  for (let i = 0; i < 60; i++) K.passo(DT, { tu, vicini: [] }); K.chiedi(gesto, { tu }); for (let i = 0; i < 60 * 14; i++) { const x = c.x, z = c.z; if (!senza) scosta(K, tu); K.passo(DT, { tu, vicini: [] }); minimo = Math.min(minimo, Math.hypot(tu.x - c.x, tu.z - c.z)); passo = Math.max(passo, Math.hypot(c.x - x, c.z - z)); const g = Math.atan2(tu.x - c.x, tu.z - c.z) - c.giro; if (i > 60 * 7) spalle = Math.max(spalle, Math.abs(Math.atan2(Math.sin(g), Math.cos(g)))) }
  const l = Math.hypot(tu.x - c.x, tu.z - c.z), ok = l > 1.2 && l < 1.6 && spalle < .5 && passo < .05; if (!senza && !ok) male++; console.log(senza ? '  prima' : ok ? '✓' : '✗ NO', nome, gesto, `vicino fino a ${minimo.toFixed(2)}, poi parla da ${l.toFixed(2)} m, girato al massimo di ${(spalle * 57.3).toFixed(0)}°, passo ${passo.toFixed(3)}`)
}
console.log(male ? 'NON PASSA' : `Tutte passate (${PARLA} m)`); process.exit(male ? 1 : 0)
