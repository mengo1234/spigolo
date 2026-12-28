import assert from 'node:assert/strict'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { VisoMio } from '../src/viso-mio.js'
import { MOSSE as M } from '../src/volti.js'
tu.applica(posaIdeale(0))
for (const hz of [30,60,120]) {
  const v = new VisoMio(tu)
  v.comincia()
  const testa = v.teste[0]
  assert.equal(testa.morphTargetInfluences.length,9)
  let picco=0, discesa=0, chiuso=false, battiti=0, scatto=0, prima=0
  for (let i=0;i<hz*12;i++) {
    if (i%hz===0) v.fai(['apre','mastica',null,'sorride','beve',null][Math.floor(i/hz)%6])
    v.passo(1/hz)
    const w=testa.morphTargetInfluences
    assert(w.every(x=>Number.isFinite(x)&&Math.abs(x)<=1))
    const b=w[M.palpebre]
    if (b>.85&&!chiuso) battiti++
    chiuso=b>.85
    picco=Math.max(picco,b)
    discesa=Math.min(discesa,w[M.guardaY])
    scatto=Math.max(scatto,Math.abs(w[M.guardaY]-prima))
    prima=w[M.guardaY]
    for (const o of v.teste) assert.deepEqual(o.morphTargetInfluences,w)
  }
  v.finisce()
  for(let i=0;i<hz;i++) v.passo(1/hz)
  console.log({hz,picco,battiti,discesa,scatto})
  assert(v.fermo && Array.from(v.v).every(x=>Math.abs(x)<.001))
  if (!process.argv.includes('--base')) {
    assert(picco>.9 && battiti>=2 && battiti<=5)
    assert(discesa<-.2 && scatto<.19)
  }
  // Il banco riusa lo stesso rig. Non duplicare la bocca fra le prove.
  v.teste[1].removeFromParent()
}
