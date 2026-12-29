// node prove/scarponi-design.mjs — geometria, apertura, pesi e corrispondenza tra i due piedi.
import assert from 'node:assert/strict'
import { geometriaScarpone, DA_SCI, DA_TAVOLA } from '../src/scarponi.js'
import { attaccoTavola, geometriaAttrezzo } from '../src/attacchi.js'
import { SCI, TAVOLE } from '../src/attrezzi-grafiche.js'

let pezzi=0, massimo=0
function controlla(g, nome) {
  const { position:p, skinWeight:w } = g.attributes
  assert(g.index.count%3===0 && g.index.array.every(v=>v<p.count),nome)
  assert(p.count<65536,nome)
  assert.equal(g.groups.length,0,nome)
  for(const a of [...Object.values(g.attributes),...Object.values(g.morphAttributes).flat()]) {
    assert(a.count===p.count && a.array.every(Number.isFinite), nome)
  }
  if(w) for(let j=0;j<w.count;j++) {
    assert(w.getX(j)>=0 && w.getY(j)>=0 && Math.abs(w.getX(j)+w.getY(j)-1)<1e-6,nome)
  }
  for(const a of g.morphAttributes.position??[]) assert(g.morphTargetsRelative,nome)
  pezzi++
  massimo=Math.max(massimo,p.count)
}
for(const livello of [0,1,2]) {
  for(const id of Object.keys({...DA_SCI,...DA_TAVOLA})) {
    const d=geometriaScarpone(id,1,livello),s=geometriaScarpone(id,-1,livello)
    controlla(d,id)
    controlla(s,id)
    const p=d.attributes.position,q=s.attributes.position
    assert.equal(p.count,q.count)
    for(let i=0;i<p.count;i++) {
      assert(p.getX(i)===-q.getX(i) && p.getY(i)===q.getY(i) && p.getZ(i)===q.getZ(i),id)
    }
    if(livello<2 && id in DA_SCI) assert(d.morphAttributes.position[0].array.some(v=>Math.abs(v)>.015),id)
  }
  for(const id of Object.keys({...SCI,...TAVOLE})) {
    const g=geometriaAttrezzo(id,livello)
    controlla(g,id)
    assert.equal(g.morphAttributes.position.length,3,id)
  }
  for(const lato of [-1,1]) {
    const a=attaccoTavola(lato,livello,0x15181c,0xf08a12)
    controlla(a,'attacco da tavola')
    assert(a.morphAttributes.position.some(m=>m.array.some(v=>Math.abs(v)>.04)))
  }
}
console.log(pezzi,'maglie in tre livelli, massimo',massimo,'vertici per maglia')
