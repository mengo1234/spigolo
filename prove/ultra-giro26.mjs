// Verifica anche il ritorno alla qualità precedente senza ricaricare il gioco.
import assert from 'node:assert/strict'
import { geometriaAttrezzo } from '../src/attacchi.js'
import { metti } from '../src/qualita.js'
import { DISEGNI, geometriaGente } from '../src/attrezzi-gente.js'
for(const id of [...DISEGNI.sci,...DISEGNI.tavole]){
  const forma=livello=>geometriaGente(id,livello,{},true)
  metti('media')
  const a=forma('vicino'), b=forma('medio')
  metti('ultra')
  const g=forma('vicino')
  assert(g.index.count>a.index.count,id)
  assert.equal(forma('medio'),b)
  metti('estrema')
  assert.equal(forma('vicino'),g)
  assert.equal(forma('medio'),b)
  if (DISEGNI.sci.includes(id)) {
    // Tarare la piastra non deve stirare i perni o tagliare una scatola a metà.
    const libero=geometriaGente(id,'vicino')
    const prima=geometriaAttrezzo(id,0).attributes.position, dopo=libero.attributes.position
    const indici=libero.index.array
    for(let i=0;i<indici.length;i+=3)for(let k=0;k<3;k++){
      const q=indici[i+k], r=indici[i+(k+1)%3]
      const lato=v=>Math.hypot(v.getX(q)-v.getX(r),v.getY(q)-v.getY(r),v.getZ(q)-v.getZ(r))
      assert(Math.abs(lato(prima)-lato(dopo))<1e-6,id+' spigolo deformato')
    }
  }
  for(const k of ['position','normal','color','strato']) assert(g.attributes[k].array.every(Number.isFinite),id)
  metti('media')
  assert.equal(forma('vicino'),a)
}
metti('ultra')
await import('./contatto-aggancio.mjs')
