// Confronto della proposta a1f3fbf8 con le prese compensate.
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { appoggiaAste } from '../src/aste-folla.js'


const base=execFileSync('git',['show','390d9e29:src/folla.js'],{encoding:'utf8'})
const hook=registerHooks({load(url,c,next){
  const r=next(url,c)
  if(!url.includes('/src/folla.js?postura-'))return r
  let s=url.endsWith('-base')?base:String(r.source)
  if(url.endsWith('-claude')){
    const inizio=s.indexOf('      if (punta !== null) {')
    const fine=s.indexOf('asta.piantato = true',inizio)
    assert(inizio>=0 && fine>inizio)
    s=s.slice(0,inizio)+'      if (punta !== null) J.bastoni[punta].piantato = true'+s.slice(s.indexOf('}',fine)+1)
  }
  r.source=s+'\nexport {POSE}'
  return r
}})
const a=await import('../src/folla.js?postura-base')
const proposta=await import('../src/folla.js?postura-claude')
const b=await import('../src/folla.js?postura-presa')
hook.deregister()

function dati(J){
  appoggiaAste(J)
  const v=J.petto.clone().sub(J.anca)
  const busto=Math.atan2(v.z,v.y)*180/Math.PI
  const gambe=J.anche.map((p,i)=>{
    const g=J.ginocchia[i],c=J.cav[i]
    return [p.distanceTo(g),g.distanceTo(c),g.clone().sub(p).angleTo(c.clone().sub(g))*180/Math.PI]
  })
  const punte=J.bastoni.map(o=>o.p.clone().addScaledVector(o.d.clone().normalize(),1.1).y*1000)
  return {busto,gambe,punte}
}
const gruppi=m=>[m.POSE.scia,m.sarto.mosse(false,false),m.sarto.mosse(false,true)]
const prima=gruppi(a),dopo=gruppi(b),righe=[]
const fmt=x=>x.map(v=>+v.toFixed(2)).join(' / ')
for(const [k,gruppo] of prima.entries()){
  assert.equal(gruppo.length,dopo[k].length)
  for(const [j,mossa] of gruppo.entries()){
    const x=a.sarto.giunti(mossa),y=b.sarto.giunti(dopo[k][j])
    if(x.petto.distanceTo(y.petto)<1e-8)continue
    const z=proposta.sarto.giunti(gruppi(proposta)[k][j])
    const u=dati(x),v=dati(y),w=dati(z)
    assert.deepEqual(x.sci,y.sci)
    for(let i=0;i<2;i++){
      assert(Math.abs(u.gambe[i][0]-v.gambe[i][0])<1e-6)
      assert(Math.abs(u.gambe[i][1]-v.gambe[i][1])<1e-6)
      assert(y.mani[i].distanceTo(y.bastoni[i].p)<.06)
      if(y.bastoni[i].piantato){
        const angolo=J=>J.spalle[i].clone().sub(J.gomiti[i]).angleTo(J.mani[i].clone().sub(J.gomiti[i]))
        assert(Math.abs(angolo(y)-angolo(z))<1e-8)
        assert(Math.abs(y.mani[i].distanceTo(y.gomiti[i])-.25)<1e-8)
        assert(Math.abs(y.gomiti[i].distanceTo(y.spalle[i])-.285)<1e-8)
        console.log('Puntale in mm, attuale, proposta e raccordo',i,fmt([u.punte[i],w.punte[i],v.punte[i]]))
        assert(Math.abs(v.punte[i]+30)<.01)
      }
    }
    righe.push({gruppo:k,posa:j,busto:fmt([u.busto,v.busto]),ginocchia:fmt(v.gambe.map(g=>g[2])),
      altezzaMani:fmt(y.mani.map((p,i)=>1000*(p.y-x.mani[i].y))),punte:fmt(v.punte)})
  }
}
assert.deepEqual(righe.map(r=>[r.gruppo,r.posa]),[[0,0],[1,12],[1,13],[1,17]])
console.table(righe)
