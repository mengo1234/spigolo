import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/corpi-pista.js'))m.source+='\nexport {abito}'
  if(url.endsWith('/persone-corpo.js'))m.source+='\nexport {VICINI}'
  return m
}})
const {officina,panniPista}=await import('../src/folla.js')
const {sciatore}=await import('./figurante-pista.mjs')
const {abito}=await import('../src/corpi-pista.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
const {persona}=await import('../strumenti/tute-officina.mjs')
hook.deregister()
function figurante(id,taglia){
  const C=officina.CORPI[taglia]
  const {n,o,vai}=sciatore(id,2,!!C.tavola)
  Object.assign(n,{taglia,vc:9,v:9,giu:0,spinta:0,stoffa:C})
  n.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  o.C=C
  o.k=C.bimbo ? .73 : 1
  const spec=o.spec=abito(n,panniPista(id,taglia),C)
  o.P=new o.P.constructor(spec.forma,spec.scala)
  return {spec,n,o,vai}
}

const {MOTO_PISTA}=await import('../src/abiti-npc-moto.js')
const {ORLI}=await import('../src/orli.js')
const {indici}=await import('../src/ordine-triangoli.js')
assert(ORLI.includes(MOTO_PISTA))
const V=()=>new Vector3()
const normale=(p,i,j,k)=>p[j].clone().sub(p[i]).cross(p[k].clone().sub(p[i]))
function valuta(a,b,I){
  let inv=0,stira=1
  for(let j=0;j<I.length;j+=3){
    const l=I[j],m=I[j+1],n=I[j+2]
    if(!a[l]||!a[m]||!a[n])continue
    const u=normale(a,l,m,n),v=normale(b,l,m,n)
    if(u.lengthSq()>1e-14 && u.dot(v)<=0)inv++
    for(const [p,q] of [[l,m],[m,n],[n,l]]){
      const d=a[p].distanceTo(a[q])
      if(d>.004)stira=Math.max(stira,b[p].distanceTo(b[q])/d)
    }
  }
  return [inv,stira]
}
// Prova CPU della correzione aggiunta alle matrici di posa.
// Le pieghe comuni preesistenti e la luce finale restano da vedere sul Mac.
const smoothstep=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
function profilo(a,b,ingressi,uscita){
  const codice=MOTO_PISTA.slice(MOTO_PISTA.indexOf(a),MOTO_PISTA.indexOf(b))
  return Function(...ingressi.split(' '),'smoothstep','abs','max',codice.replaceAll('float ','const ')+'return '+uscita)
}
const spalla=profilo('float tiro','vec3 dp','sx sy gy alza angolo retro distanza pieno x y go','[dorso,tiro,piega,fine,braccio,asse,linea,presa]')
const pannello=profilo('float r = linea','float verso','linea presa fine tiro piega x y retro','[fiancoX,salita,pendenza]')
const gomito=profilo('float diagonale','dp +=','lungo retro tiro piega fine braccio asse','forza')
// Verifica indipendente delle due pendenze dove la maschera verticale
// è costante. Misura il profilo effettivo con differenze centrate.
for(const alza of [-.6,.15,.4])for(const x of [.09,.163]){
  function campione(y){
    const z=-.08,go={x:.4}
    const [h,t,k,f,,,linea,presa]=spalla(.18,1.46,1.2,alza,1.1,z,2,14,x,y,go,smoothstep,Math.abs)
    const [dx,sx,sz]=pannello(linea,presa,f,t,k,x,y,z,smoothstep,Math.abs,Math.max)
    return {h,dx,sx,sz}
  }
  const e=1e-6
  for(let y=1.135;y<1.46;y+=.003){
    const a=campione(y-e),b=campione(y+e),p=campione(y)
    assert(Math.abs((b.dx-a.dx)/(2*e)-p.sx)<1e-5)
    assert(Math.abs((b.h-a.h)/(2*e)-p.sz)<1e-5)
  }
}
const cella=k=>V().fromArray(D,k*4)
function delta(p,materiale,dist){
  const {y,z}=p,x=Math.abs(p.x),l=+(p.x<0)
  if(dist>=8||y<=1.07||y>=1.54||z>=-.02&&x<=.245&&!(x>.105&&z<.058&&y<1.38)||D[861]!==-5)return V()
  const s=cella(196+l),g=cella(192+l)
  const [h,t,k,f,b,a,linea,presa]=spalla(Math.abs(s.x),s.y,g.y,D[787+l*4],D[771+l*4],z,dist,materiale,x,y,g,smoothstep,Math.abs)
  const d=new Vector3(0,0,-h)
  if(x<.245){
    const [laterale,salita,pendenza]=pannello(linea,presa,f,t,k,x,y,z,smoothstep,Math.abs,Math.max)
    d.x=Math.sign(p.x)*laterale
    d.slope=Math.hypot(salita,pendenza)
  }
  if(b>0){
    const u=g.clone().sub(s).add(new Vector3(0,1e-6,0)).normalize()
    const q=p.clone().sub(g),l=q.dot(u)
    d.addScaledVector(q.addScaledVector(u,-l),gomito(l,z,t,k,f,b,a,smoothstep,Math.abs))
  }
  return d
}
for(const nome of ['giacca','piumino'])VICINI[nome]=persona(nome)
for(const [id,taglia] of [[43,2],[5,6],[3,8],[4,5]]){
  const {spec,n,o,vai}=figurante(id,taglia)
  const nome=o.C.piuma?'piumino':'giacca'
  const capi=spec.capi.map(q=>q.n===nome?q:{...q,da:1})
  const g=cuci([{...spec,capi,riga:0}],0)
  const {position:P,ossa4:O,pesi4:W,chi}=g.attributes
  const rest=Array.from({length:P.count},(_,i)=>V().fromBufferAttribute(P,i))
  const idx=indici(g)
  let inv=0,stira=1,braccio=0,dorso=0,moto=0
  let precedente,fianco=0,luce=0,scorre=0
  for(let f=0;f<=120;f++){
    n.y=300;n.s=200+9*f/60;n.curva=-.7*Math.sin(f*Math.PI/60)
    AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    for(let k=0;k<(f?1:25);k++)vai(1/60,4)
    if(f%10)continue
    assert.equal(D[861],-5)
    const a=[],b=[],cambio=[]
    for(let i=0;i<P.count;i++){
      const p=rest[i],tex=chi.getW(i)
      assert(chi.getX(i)===15 && tex<31.5 && [0,13].includes(chi.getZ(i)%16))
      const d=delta(p,tex,2)
      if(p.y<=1.07||p.y>=1.54)assert.equal(d.lengthSq(),0)
      if(p.y<1||p.y>1.6)continue
      if(f===0)assert.equal(delta(p,tex,8).lengthSq(),0)
      if(f===0&&d.lengthSq()>0){
        assert(delta(p,tex,6).distanceTo(d.clone().multiplyScalar(.5))<1e-8)
      }
      luce=Math.max(luce,d.slope??0)
      if(Math.abs(p.x)<.245){
        fianco=Math.max(fianco,Math.abs(d.x))
        if(precedente)scorre=Math.max(scorre,Math.abs(d.x-precedente[i].x))
        if(p.z>=.058)assert.equal(d.lengthSq(),0)
      }
      cambio[i]=d
      if(precedente)moto=Math.max(moto,d.distanceTo(precedente[i]))
      const v=V(),w=V()
      for(let j=0;j<4;j++){
        const peso=W.getComponent(i,j)
        if(peso<=.003)continue
        const base=12*O.getComponent(i,j)
        for(let l=0;l<3;l++){
          const r=base+4*l
          const prodotto=q=>q.x*D[r]+q.y*D[r+1]+q.z*D[r+2]
          v.setComponent(l,v.getComponent(l)+peso*(prodotto(p)+D[r+3]))
          w.setComponent(l,w.getComponent(l)+peso*prodotto(d))
        }
      }
      if(Math.abs(p.x)>.245)braccio=Math.max(braccio,w.length())
      else dorso=Math.max(dorso,w.length())
      a[i]=v;b[i]=v.clone().add(w)
    }
    precedente=cambio
    const [ni,k]=valuta(a,b,idx)
    inv+=ni;stira=Math.max(stira,k)
  }
  console.log({id,taglia,inv,stira,braccio,dorso,moto,luce,fianco,scorre})
  assert(fianco>.0005 && fianco<.004 && luce>.03 && luce<.25 && scorre>0)
  assert(inv===0 && stira<=1.10)
  assert(braccio>.001 && braccio<.004 && dorso>.002 && dorso<.006 && moto>.0005)
}
