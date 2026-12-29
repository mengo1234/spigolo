import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Triangle } from 'three'
import { persona } from '../strumenti/tute-officina.mjs'
// Rende leggibile la cache dei capi vicini nel solo processo di prova.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  return m
}})
await import('./figurante-pista.mjs')
const {Persona}=await import('../src/persone.js')
const {AZIONI}=await import('../src/movimenti.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
hook.deregister()
const { PERSONALE } = await import('../src/abiti-npc-personale.js')
const { ORLI } = await import('../src/orli.js')
assert(ORLI.includes(PERSONALE))
// Esegui le espressioni scalari del capo con le celle reali di posa.
function smoothstep(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
function profilo(args,inizio,fine,risultato){
  const s=PERSONALE.slice(PERSONALE.indexOf(inizio),PERSONALE.indexOf(fine))
  return Function(...args.split(' '),'smoothstep','abs',s.replaceAll('float ','const ')+'return '+risultato)
}
const costa=profilo('anca dietro x y','float presa','dp = vec3(-','presa')
const manica=profilo('angolo seno x y lungo','float piega','dp = piega','[piega,lana,sbuffo,ritiro]')
const cella=k=>new Vector3().fromArray(D,k*4)
function taglio(p,strato){
  const x=Math.abs(p.x),y=p.y,lato=+(p.x<0)
  if(strato===2 && y<.99 && x<.24 && p.z<-.049){
    const t=smoothstep(-.075,.075,p.x)
    const k=costa(D[855]*(1-t)+D[851]*t,p.z,x,y,smoothstep,Math.abs)
    return new Vector3(-.059*p.x,.004,-.082*p.z).multiplyScalar(k)
  }
  if(x<=.25||y<=1.04||y>=1.46)return V()
  const g=cella(192+lato),a=g.clone().sub(cella(196+lato)).add(new Vector3(0,1e-6,0)).normalize()
  const q=p.clone().sub(g),l=q.dot(a),r=q.addScaledVector(a,-l)
  r.divideScalar(Math.max(.001,r.length()))
  const [k,h,b,u]=manica(D[771+4*lato],r.dot(cella(208+lato)),x,y,l,smoothstep,Math.abs)
  return (strato===2?r.multiplyScalar(h):r.multiplyScalar(.003*b).addScaledVector(a,-u)).multiplyScalar(k)
}
const V=()=>new Vector3()
VICINI.maglione=persona('maglione')
VICINI.calzoni=persona('calzoni')
// Solo skinning lineare e delta del capo. Non esegue snoda, vento o rendering.
const gruppo={suolo:()=>0, nome:'Saxnerhütte'}
for(const [tipo,seme,fa,u] of [['nonna',10107,'siede',.45],['nonno',10090,'siede',-.5],['cameriere',123,'parla',0],['cameriere',123,'vassoio',0],['cameriera',10396,'vassoio',0]]){
  const m={fa:'mangia',quota:.472,tavolo:.783,panca:{u,v:-1,d:.78},centro:{x:0,y:1.25,z:0}}
  const p=new Persona(gruppo,{tipo,fa,x:0,z:0,m},seme)
  const {spec,corpo:c}=p
  const mesh=nome=>cuci([{...spec,riga:0,capi:spec.capi.map(q=>q.n===nome?q:{...q,da:1})}],0)
  const pantalone=fa==='siede'?mesh('calzoni'):null
  const g=mesh(tipo==='cameriera'?'dirndl':'maglione')
  const {position:P,ossa4:O,pesi4:W,chi}=g.attributes
  const rest=i=>V().fromBufferAttribute(P,i)
  function pelle(i,{position:P,ossa4:O,pesi4:W}=g.attributes,dp=V()){
    const v=V(),{x,y,z}=V().fromBufferAttribute(P,i).add(dp)
    for(let j=0;j<4;j++){
      const k=12*O.getComponent(i,j), f=a=>x*D[k+a]+y*D[k+a+1]+z*D[k+a+2]+D[k+a+3]
      v.addScaledVector(new Vector3(f(0),f(4),f(8)),W.getComponent(i,j))
    }
    return v
  }
  for(let f=0;f<=120;f++){
    AZIONI[fa](c,p.t+f/60,p.m)
    c.quadro(1/60,0)
    if(f%60)continue
    c.posa.scrivi(0)
    const I=Array.from({length:P.count},(_,i)=>i),mm=x=>Math.round(x*1000)
    const prima=[],dopo=[],braccia=[0,0]
    for(const i of I){
      const strato=chi.getZ(i)%16
      assert(chi.getX(i)===15 && chi.getW(i)<31.5 && strato===(tipo==='cameriera'?5:2))
      const q=rest(i),dp=taglio(q,strato)
      prima.push(pelle(i))
      dopo.push(pelle(i,g.attributes,dp))
      const d=dp.length()
      assert(d<.018)
      if(strato===5 && q.y<1.04)assert.equal(d,0)
      if(q.y>1.04){
        assert(d<.007)
        const j=+(q.x<0)
        braccia[j]=Math.max(braccia[j],d)
      }
    }
    const normale=(v,a,b,c)=>v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a]))
    let invertite=0
    for(let j=0;j<g.index.count;j+=3){
      const abc=[0,1,2].map(k=>g.index.getX(j+k))
      const n=normale(prima,...abc)
      if(n.lengthSq()>1e-14 && n.dot(normale(dopo,...abc))<=0)invertite++
    }
    assert.equal(invertite,0,tipo+' '+fa+' '+f)
    assert(Math.max(...braccia)>.001)
    console.log(tipo,fa,f,'maniche mm',braccia.map(mm),'invertite',invertite)

    if(pantalone){
      const B=pantalone.attributes
      const vp=Array.from({length:B.position.count},(_,i)=>B.position.getY(i)>.64?pelle(i,B):null)
      const F=[]
      for(let j=0;j<pantalone.index.count;j+=3){
        const [a,b,c]=[0,1,2].map(k=>vp[pantalone.index.getX(j+k)])
        if(a&&b&&c)F.push(new Triangle(a,b,c))
      }
      const hit=V()
      const distanza=p=>Math.sqrt(F.reduce((m,t)=>Math.min(m,t.closestPointToPoint(p,hit).distanceToSquared(p)),Infinity))
      const bordo=I.filter(i=>P.getY(i)<.92 && chi.getZ(i)>=240 && P.getZ(i)<-.035)
      const dist=v=>bordo.map(i=>distanza(v[i])*1000)
      const media=a=>a.reduce((s,n)=>s+n,0)/a.length
      const dati=a=>[Math.min(...a),media(a),Math.max(...a)].map(n=>n.toFixed(1))
      const a=dist(prima),b=dist(dopo)
      assert(bordo.length>=45 && Math.min(...b)>5 && Math.max(...b)<35)
      assert(media(a)-media(b)>5)
      console.log(bordo.length,'retro mm min/media/max',dati(a),dati(b))
    }
  }
}
