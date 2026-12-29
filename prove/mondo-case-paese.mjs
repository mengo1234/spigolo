// Node 24, senza renderer. I quad sono quelli inviati a Cantiere, prima della suddivisione.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Ray, Vector3 } from 'three'
import { Cantiere, materiali, tetto } from '../src/edile.js'
import { CASE_VERE } from '../src/case-vere.js'
import { TOLTE } from '../src/case-segni.js'

import { execFileSync } from 'node:child_process'
const prima=process.argv.includes('--prima')
const hook=registerHooks({load(url,ctx,next){
  const m=next(url,ctx)
  if(url.endsWith('/casa.js')){
    if(prima) m.source=execFileSync('git',['show','01fb7b9e:src/casa.js'],{encoding:'utf8'})
    m.source+='\nexport { sulTetto }'
  }
  return m
}})
const { risolvi, sulTetto }=await import('../src/casa.js')
hook.deregister()
const tot={case:0,abbaini:0,aperti:0,oltreColmo:0,caminiDentro:0,raggi:0}
const M=materiali()
for(const [x,z,w,d,g,piani,tipo,parti] of CASE_VERE){
  if(TOLTE.some(([a,b])=>Math.hypot(a-x,b-z)<3))continue
  const c=risolvi({x,z,x0:x,z0:z,w,d,giro:g*Math.PI/180,piani,tipo,parti},()=>0)
  for(const p of c.parti){
    if(!p.abbaini || p.piatto)continue
    const [W,D]=p.colmo==='u'?[p.d,p.w]:[p.w,p.d]
    const h=p.n*p.hp
    const T=tetto(new Cantiere(),M,{w:W,d:D,y:h,pend:p.pend,neve:0,ghiaccio:0})
    const q=T.q
    const C=new Cantiere(), camini=[], abbaini=[]
    const entra=C.entro, quad=C.quad, scatola=C.scatola, tondo=C.tondo
    C.scatola=function(a,b,d,m,u,y,v,...rest){
      if(!this.pila.length && a===.72 && b>1) camini.push([u,v])
      return scatola.call(this,a,b,d,m,u,y,v,...rest)
    }
    C.tondo=function(a,b,r,...rest){
      if(!this.pila.length && r===.13) camini.push([a[0],a[2]])
      return tondo.call(this,a,b,r,...rest)
    }
    C.entro=function(u,y,v,ang,f){
      if(!this.pila.length && Math.abs(ang)===Math.PI/2) abbaini.push({u,y,v,facce:[]})
      return entra.call(this,u,y,v,ang,f)
    }
    C.quad=function(m,a,b,c,d,...rest){
      if(this.pila.length===1 && m===M[p.timpano??p.legno] && [a,b,c,d].some(r=>r[2]<-1))
        abbaini.at(-1).facce.push([a,b,c,d].map(r=>new Vector3(...r)))
      return quad.call(this,m,a,b,c,d,...rest)
    }
    sulTetto(C,M,c,p,T,h,W,D)
    assert.equal(camini.length,p.camini??Math.max(1,Math.min(3,Math.round(W*D/260))))
    assert.equal(abbaini.length,p.abbaini*(p.abbainiLato??[-1,1]).length)
    tot.case++
    for(const {u,y,v,facce} of abbaini){
      assert(facce.length>=2)
      const P=-Math.min(...facce.flat().map(a=>a.z))
      const limite=Math.abs(u)-P
      tot.abbaini++
      if(limite<0)tot.oltreColmo++
      if(!prima) assert(limite>=.19)
      if(camini.some(([a,b])=>Math.abs(b-v)<2.13 && a*Math.sign(u)>limite-.55 && a*Math.sign(u)<Math.abs(u)+1.15))tot.caminiDentro++
      let aperto=false
      function sonda(o,d){
        const r=new Ray(o,d)
        const tocca=(a,b,c)=>r.intersectTriangle(a,b,c,true,new Vector3())
        if(!facce.some(([a,b,c,d])=>tocca(a,b,c)||tocca(a,c,d))) aperto=true
        tot.raggi++
      }
      for(const s of [-1,1]){
        for(const t of [.03,.25,.5,.75,.98]){
          const basso=q(Math.abs(u)-P*t)-y
          for(const j of [.02,.5,.98]) sonda(new Vector3(2*s,basso+j*(1.35-basso),-P*t),new Vector3(-s,0,0))
        }
        for(const a of [.03,.35,.7,1.12]){
          const basso=q(limite)-y, alto=1.35+.42*(1.15-a)
          for(const j of [.02,.5,.98]) sonda(new Vector3(a*s,basso+j*(alto-basso),-P-1),new Vector3(0,0,1))
        }
      }
      if(aperto)tot.aperti++
    }
    console.log(c.nome??[x,z],abbaini.length,camini)
  }
}
console.log(tot)
assert.equal(tot.abbaini,19)
assert.equal(tot.raggi,1026)
assert.deepEqual([tot.aperti,tot.oltreColmo,tot.caminiDentro],prima?[19,13,1]:[0,0,0])
