// node prove/pedone-scarponi.mjs — percorso completo con il rig del giocatore.
import assert from 'node:assert/strict'
import { tu } from './giocatore-nodo.mjs'
const { Pedone } = await import('../src/a-piedi.js')
const vuoto = () => {}
const scena = { tu, t: 0, fxAp: { zolle: { aggiorna: vuoto }, sp: { lancia: vuoto } },
  allarga: vuoto, inquadra: vuoto, molleggia: vuoto, scuoti: vuoto }
for (const attrezzo of ['sci','tavola']) {
  const d = { attrezzo, x: 0, z: 0, rotta: 0 }
  const terreno = { altezza: (x,z) => .04*x-.02*z, urto: () => null,
    piste: { vicina: (x,z) => ({ margine: z < -2 && z > -6 ? -6 : 12 }) }, gelo: (x,z) => z < -7 ? .95 : 0 }
  const p = new Pedone(terreno,{ d })
  p.scendi()
  const dt = 1/60
  let aria = 0, fresca = 0, ghiaccio = 0
  for (let i=0;i<540;i++) {
    scena.t += dt
    p.passo({ passo: { x: 0, y: i < 480 ? .81 : 0, salto: i === 167 } },dt)
    p.disegna(scena,dt)
    if (p.volo) { aria++; assert.equal(p.F.fissi,null) }
    else for (const q of p.F.fissi) assert(Math.abs(q.length()-1)<1e-5)
    if (d.affondo > .1) fresca++
    if (d.gelo > .8) ghiaccio++
    for (const piede of tu.piedi) assert(piede.matrixWorld.elements.every(Number.isFinite))
  }
  console.log(attrezzo,{aria,fresca,ghiaccio,orme:p.toccati})
  assert(aria>5 && fresca>30 && ghiaccio>30 && p.toccati>8)
  p.monta()
  assert.equal(d.piedi,null)
  p.scendi(Math.PI)
  assert.equal(p.rilascioPasso,null)
}
