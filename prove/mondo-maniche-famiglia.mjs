import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { persona } from '../strumenti/tute-officina.mjs'
// Rende leggibile la cache dei capi vicini nel solo processo di prova.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  return m
}})
await import('./figurante-pista.mjs')
const {Persona,QUALITA}=await import('../src/persone.js')
const {AZIONI}=await import('../src/movimenti.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
hook.deregister()
function smoothstep(a,b,x){
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const V=()=>new Vector3()
for(const n of ['giacca','piumino'])VICINI[n]=persona(n)

// Replica locale di snoda e pSnodo al gomito. Nessuna modifica al gioco.
const S=smoothstep,mix=(a,b,t)=>a+(b-a)*t
const cella=k=>V().fromArray(D,k*4)
function pieghe(p,l,interno,ang,mor){
  const r=.058
  if(ang<.06||Math.abs(l)>r*3.2)return 0
  const st=.5*Math.sin(p.x*31+p.y*19+1)+.5*Math.sin(p.y*43-p.z*37+p.x*11)
  const giro=(1-interno)*r,rag=Math.hypot(l,giro)/r
  const u=Math.atan2(l,giro+r*.62)/3.14159*5.4/mor+.30+.34*st+.12*rag
  const c=.5-.5*Math.cos(6.28318*(u+.055*Math.sin(6.28318*u)))
  const e=S(-.95,.45,interno)*Math.exp(-rag*rag*.30)*(.72+.55*st)
  return S(.1,1.5,ang)*(1-S(2.3,3.2,Math.abs(l)/r))*r*
    (.30*e*(c*c*(1.45-.45*c)-.36)+.035*S(.2,1,interno)*Math.exp(-rag*rag*1.4))
}
function snoda(p,n,base,rig,wa,wb,scala,mor){
  const {A,B,a,b,g,asse,de,ang}=rig
  const q=p.clone().sub(g),l=q.dot(asse)
  const interno=q.clone().addScaledVector(asse,-l).addScalar(.00001).normalize().dot(de)
  const t=base.clone()
  const w=wb/(wa+wb)
  const trasforma=(v,k)=>new Vector3(...A.map((r,j)=>mix(r.dot(v),B[j].dot(v),k)))
  let nn=trasforma(n,w)
  if(wa>.004&&wb>.004&&ang>.02){
    const k=mix(w,S(.16,.84,w),.8)
    const h=new Vector3(...[0,1,2].map(j=>{
      const u=(j+1)%3,v=(j+2)%3
      return (B[v].dot(A[u])-B[u].dot(A[v]))/A[0].lengthSq()
    }))
    const sn=h.length(),co=.5*(A.reduce((s,r,j)=>s+r.dot(B[j]),0)/A[0].lengthSq()-1)
    h.divideScalar(Math.max(sn,.0001))
    let st=1/Math.max(.22,Math.sqrt(Math.max(0,1-2*k*(1-k)*(1-co))))
    st=mix(Math.min(st,1.05),st,1-S(-.35,.55,interno))
    const entro=S(.55,.95,wa+wb)*S(.01,.06,sn)
    function gira(v){
      const d=trasforma(v,k)
      if(sn>=.01)d.addScaledVector(h,-d.dot(h)).multiplyScalar(st).addScaledVector(h,h.dot(trasforma(v,k)))
      return d
    }
    const d=gira(q).addScaledVector(trasforma(de,k),-st*S(.3,1.7,ang)*Math.exp(-l*l/(.058*.058*.8))*Math.min(0,interno)**2*.058*.20)
    t.lerp(trasforma(g,k).add(a.clone().lerp(b,k)).add(d),entro)
    nn.lerp(gira(n),entro)
  }
  return t.addScaledVector(nn.normalize(),scala*pieghe(p,l,interno,ang,mor))
}
function braccio(s){
  const i=15+19*s,r=k=>[0,1,2].map(j=>cella(3*k+j))
  const tr=k=>new Vector3(...[3,7,11].map(j=>D[k*12+j]))
  const g=cella(192+s)
  return {A:r(i),B:r(i+1),a:tr(i),b:tr(i+1),g,asse:g.clone().sub(cella(196+s)).normalize(),de:cella(208+s),ang:D[771+4*s]}
}
const { MANICHE_FAMIGLIA:profilo }=await import('../src/abiti-npc-maniche.js')
const { ORLI }=await import('../src/orli.js')
const { indici }=await import('../src/ordine-triangoli.js')
assert(ORLI.includes(profilo))
const calcola=Function('quota','angolo','distanza','x','y','raggio','smoothstep','mix',
  profilo.slice(profilo.indexOf('float adulto'),profilo.indexOf('t = mix')).replaceAll('float ','const ')+'return raccolta')
for(const quota of [1.18,1.23]){
  const risposta=(ang,d)=>Math.abs(calcola(quota,ang,d,.4,1.22,.04,S,mix))
  assert.equal(risposta(.5,1),0)
  assert.equal(risposta(2,2.5),risposta(2,1))
  assert.equal(risposta(2,3.75),.5*risposta(2,1))
  assert.equal(risposta(2,5),0)
  assert.equal(risposta(2,QUALITA.ultra.d0),0)
}
const mm=x=>Math.round(x*1000)
const gruppo={suolo:()=>0, nome:'Saxnerhütte'}
for(const [tipo,seme,u,v,fa2] of [['bambina',10124,-.45,1,'mangia'],['sciatrice',10141,.5,1,'parla'],['sciatore',10158,-.45,-1,'mangia'],['piumino',10175,.5,-1,'ride'],['sciatrice',10192,0,1,'mangia']]){
  const m={quota:.472,tavolo:.783,panca:{u,v,d:.78},centro:{x:0,y:1.25,z:0}}
  const cose=fa2==='mangia'?[['R','forchetta'],['L','coltello']]:[]
  const fa='siede'
  const p=new Persona(gruppo,{tipo,fa,fa2,x:u,z:v*.76,giro:v>0?Math.PI:0,m,cose},seme)
  const {spec,corpo:c}=p
  const mesh=nome=>cuci([{...spec,riga:0,capi:spec.capi.map(q=>q.n===nome?q:{...q,da:1})}],0)

  const capo=spec.capi.find(q=>['giacca','piumino'].includes(q.n)).n
  const g=mesh(capo)
  const {position:P,ossa4:O,pesi4:W,chi}=g.attributes
  const rest=i=>V().fromBufferAttribute(P,i)
  function pelle(i){
    const v=V(),{x,y,z}=V().fromBufferAttribute(P,i)
    for(let j=0;j<4;j++){
      const k=12*O.getComponent(i,j), f=a=>x*D[k+a]+y*D[k+a+1]+z*D[k+a+2]+D[k+a+3]
      v.addScaledVector(new Vector3(f(0),f(4),f(8)),W.getComponent(i,j))
    }
    return v
  }
  const idx=indici(g)
  let a0=0,a1=0,corsa=0,limite=Infinity,lettureMax=0
  for(let f=0;f<=360;f++){
    AZIONI[fa](c,p.t+f/60,p.m)
    c.quadro(1/60,0)
    if(f%60)continue
    c.posa.scrivi(0)
    const I=Array.from({length:P.count},(_,i)=>i)
    const rigs=[braccio(0),braccio(1)]
    const prima=[],dopo=[],attivi=[]
    let letture=0,app=Infinity,app2=Infinity,max=0
    for(const i of I){
      const p=rest(i),x=Math.abs(p.x)
      if(x<.26||p.y<.95)continue
      const s=+(p.x<0),rig=rigs[s],base=pelle(i)
      const peso=k=>[0,1,2,3].reduce((r,j)=>r+(O.getComponent(i,j)===k?W.getComponent(i,j):0),0)
      const wa=peso(15+19*s),wb=peso(16+19*s)
      const zona=x>.27&&x<.57&&p.y>1.035&&p.y<1.38
      if(zona){
        assert(chi.getX(i)===15 && [0,15,16].includes(chi.getW(i)) && [0,13].includes(chi.getZ(i)%16))
        letture+=2
      }
      const n=V().fromBufferAttribute(g.attributes.normal,i)
      const row=rig.A[0].clone().multiplyScalar(wa).addScaledVector(rig.B[0],wb)
      const t=wa+wb<.5?base:snoda(p,n,base,rig,wa,wb,row.length(),chi.getW(i)===15?1.8:1)

      const nuovo=t.clone()
      if(zona){
        const centro=V()
        for(let j=0;j<4;j++){
          const k=12*O.getComponent(i,j),r=h=>cella((k+h)/4).dot(rig.g)+D[k+h+3]
          centro.addScaledVector(new Vector3(r(0),r(4),r(8)),W.getComponent(i,j))
        }
        const d=calcola(rig.g.y,rig.ang,1,x,p.y,t.distanceTo(centro),S,mix)
        nuovo.lerp(centro,d)
        attivi[i]=true
      }
      prima[i]=t
      dopo[i]=nuovo
      max=Math.max(max,t.distanceTo(nuovo))
      if(Math.abs(t.z)<.41&&Math.abs(t.x)<1)app=Math.min(app,t.y-.783)
      if(Math.abs(nuovo.z)<.41&&Math.abs(nuovo.x)<1)app2=Math.min(app2,nuovo.y-.783)
    }
    const normale=(v,a,b,c)=>v[b].clone().sub(v[a]).cross(v[c].clone().sub(v[a]))
    let invertite=0,strette=0,strette2=0,facce=0
    for(let j=0;j<idx.length;j+=3){
      const abc=[0,1,2].map(k=>idx[j+k])
      if(!abc.some(i=>attivi[i])||!abc.every(i=>prima[i]))continue
      const n=normale(prima,...abc),m=normale(dopo,...abc)
      const r=normale(abc.map(rest),0,1,2).length()*c.k*c.k
      if(n.lengthSq()>1e-14&&n.dot(m)<=0)invertite++
      if(n.length()<.25*r)strette++
      if(m.length()<.25*r)strette2++
      facce++
    }
    assert.equal(invertite,0,seme+' fotogramma '+f)
    assert(max<.005 && facce>0)
    assert(app2>=app-.0001)
    limite=Math.min(limite,app2)
    a0+=strette
    a1+=strette2
    corsa=Math.max(corsa,max)
    lettureMax=Math.max(lettureMax,letture)
  }
  assert(a1<=a0 && corsa>.001 && limite>=0)
  console.log(seme,capo,'area <25%',a0,a1,'max mm',mm(corsa),'piano mm',(limite*1000).toFixed(2),'letture',lettureMax)
}
