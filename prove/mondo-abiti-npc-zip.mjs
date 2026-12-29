// Node 24, senza renderer. Le matrici sono quelle di CorpiPista, riga zero.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3, Triangle, Ray } from 'three'

import { persona } from '../strumenti/tute-officina.mjs'
import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'
const hook = registerHooks({load(url,ctx,next) {
  const m = next(url,ctx)
  if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { VICINI }'
  return m
}})
const { sciatore } = await import('./figurante-pista.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { VICINI, POSTO, cuci, datiOssa:D } = await import('../src/persone-corpo.js')
hook.deregister()
const rete = globalThis.fetch
let pezze
try {
  globalThis.fetch = async f => new Response(await readFile('public'+f))
  pezze = await caricaPezze('/gente/')
} finally { globalThis.fetch = rete }
const {divisa}=await import('../src/corpo-vero.js')
const basi={}
for (const [tipoPersona,seme] of [['sciatrice',304],['piumino',12],['divisa',5]]) {
  const spec=tipoPersona==='divisa'?divisa(seme)():vesti(tipoPersona,seme)
  const nome=spec.capi.find(c=>c.n==='giacca'||c.n==='piumino').n
  const base = basi[nome]??=persona(nome)
  assert.equal(base.n,pezze[nome].base)
  VICINI[nome] = foderaGente(base,pezze[nome])
  const g = cuci([{...spec, riga:0, capi:[{n:nome,posto:POSTO.sopra,disegno:0}]}],0)
  const { position:A, ossa4:O, pesi4:W } = g.attributes
  const p = Array.from({length:A.count},(_,i)=>new Vector3().fromBufferAttribute(A,i))
  const { vai,n } = sciatore(304,2,false,'sciatrice')
  n.vc=9
  n.giu=0
  n.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  function osso(j,x,y,z) {
    const k=12*j
    const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
    return new Vector3(a(0),a(4),a(8))
  }
  // Solo pesi e ossa del gioco. Esclusi vento, molle e snoda.
  function posa(i) {
    const {x,y,z}=p[i], v=new Vector3()
    let somma=0
    for(let j=0;j<4;j++){
      const w=W.getComponent(i,j)
      somma+=w
      v.addScaledVector(osso(O.getComponent(i,j),x,y,z),w)
    }
    assert(Math.abs(somma-1)<.001 && Number.isFinite(v.lengthSq()))
    return v
  }
  const u=new Uint16Array(base.u8.buffer)
  const tipo=i=>(base.str[i]&15)===13 ? Math.floor(8*u[11*i+5]/65535):-1
  const prese=[]
  for(let i=0;i<base.n;i++) if(tipo(i)===1 && tipo(i-1)!==1) prese.push(i)
  const hit=new Vector3(),ray=new Ray(),dir=new Vector3()
  function attraversa(a,b){
    for(const [x,y] of [[a.a,a.b],[a.b,a.c],[a.c,a.a]]){
      ray.set(x,dir.subVectors(y,x).normalize())
      if(ray.intersectTriangle(b.a,b.b,b.c,false,hit) && hit.distanceToSquared(x)<x.distanceToSquared(y))return true
    }
    return false
  }
  const dati=[]
  for(const curva of [null,0,-.7,.7]){
    n.curva=curva??0
    AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    for(let i=0;i<20;i++) vai(1/60)
    const v=[]
    const pos=i=>v[i]??=curva===null?p[i]:posa(i)
    for(const a of prese){
      const gruppi=[[],[],[],[],[],[]]
      for(let j=0;j<g.index.count;j+=3){
        const i=g.index.getX(j)
        if(p[i].distanceToSquared(p[a])>.065**2) continue
        const k=i>=a&&i<a+60?Math.floor((i-a)/20):i>=base.n?5:tipo(i)===0?4:3
        const tri=new Triangle(pos(i),pos(g.index.getX(j+1)),pos(g.index.getX(j+2)))
        tri.r=Math.max(tri.a.distanceTo(tri.b),tri.a.distanceTo(tri.c))
        gruppi[k].push(tri)
      }
      function contatto(i,j){
        let distanza=Infinity
        for(const x of gruppi[i]) for(const y of gruppi[j]){
          if(x.a.distanceToSquared(y.a)>(x.r+y.r+distanza)**2)continue
          if(attraversa(x,y)||attraversa(y,x)) return 0
          // Distanza campionata dai vertici del cursore alle facce del capo.
          for(const p of [x.a,x.b,x.c])
            distanza=Math.min(distanza,y.closestPointToPoint(p,hit).distanceTo(p))
        }
        return Math.round(distanza*1e5)/100
      }
      // Corpo sul binario e raccordi fra elementi, senza passare
      // attraverso il tessuto o i paraspruzzi precalcolati.
      const tela=[0,1,2].map(i=>contatto(i,3))
      const patta=[0,1,2].map(i=>contatto(i,5))
      const rail=[0,1,2].map(i=>contatto(i,4))
      const giunti=[contatto(0,1),contatto(1,2)]
      if(Math.min(...tela,...patta,...rail.slice(1))<=0 || rail[0] || giunti.some(Boolean))
        console.log('anomalia',nome,curva,a,tela,patta,rail,giunti)
      dati.push({tela,patta,rail,giunti})
    }
  }
  const min=fn=>Math.min(...dati.flatMap(fn))
  console.log(tipoPersona,nome,dati.length,'minimi in mm corpo, ponte, tiretto, patta, nastro',
    ...[0,1,2].map(i=>min(d=>d.tela[i])),min(d=>d.patta),min(d=>d.rail.slice(1)))
  assert.equal(dati.length,nome==='giacca'?16:12)
  assert(min(d=>d.tela.slice(1))>2)
  assert(min(d=>d.tela)>0 && min(d=>d.patta)>0 && min(d=>d.rail.slice(1))>0)
  assert(dati.every(d=>!d.giunti.some(Boolean) && d.rail[0]===0))
}
