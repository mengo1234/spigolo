import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Vector3 } from 'three'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/dorso-sagome.js?scapole'))
    m.source=execFileSync('git',['show','9851413d:src/dorso-sagome.js'],{encoding:'utf8'})
  if(url.endsWith('?original')){
    const f=url.split('/').pop().split('?')[0]
    m.source=execFileSync('git',['show','31238c81:src/'+f],{encoding:'utf8'})
  }
  if(url.endsWith('/folla.js'))m.source+='\nexport {tab,tubo,nuovoBanco,tagliBusto,BANDE_BUSTO,lineaBusto}'
  if(url.endsWith('/corpi-pista.js'))m.source+='\nexport {abito}'
  if(url.endsWith('/persone-corpo.js'))m.source+='\nexport {VICINI}'
  return m
}})
const {sarto,officina,tab,tubo,nuovoBanco,tagliBusto,BANDE_BUSTO,lineaBusto,panniPista}=await import('../src/folla.js')
const {sciatore}=await import('./figurante-pista.mjs')
const {abito}=await import('../src/corpi-pista.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
const {persona}=await import('../strumenti/tute-officina.mjs')
const iniziale=await import('../src/maniche-sagome.js?original')
const vecchio=await import('../src/dorso-sagome.js?original')
const scapole=await import('../src/dorso-sagome.js?scapole')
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

const {manicaSagoma}=await import('../src/maniche-sagome.js')
const {sezioniGiacca}=await import('../src/dorso-sagome.js')
const {orloGiacca}=await import('../src/bacino-sagome.js')
const {MOTO_PISTA}=await import('../src/abiti-npc-moto.js')
const {ORLI}=await import('../src/orli.js')
const {indici}=await import('../src/ordine-triangoli.js')
assert(ORLI.includes(MOTO_PISTA))
const V=()=>new Vector3()
function leggera(J,C,lod,prima){
  const A=nuovoBanco()
  const {tagli}=sezioniGiacca(tagliBusto(lod),BANDE_BUSTO[lod],lod)
  const L=lineaBusto(J,C),lati=[18,10,6][lod]
  const raggi=prima==='scapole' ? scapole.dorsoSagoma(J,C,tab) : prima ? vecchio.dorsoSagoma(J,C,tab) : L.raggi
  const zona=k=>k,uv=(u,t)=>[u,t]
  tubo(A,{tagli,lati,centro:L.centro,assi:L.assi,raggi,zona,uv,posa:(t,a,v,c)=>orloGiacca(J,C,t,a,v,c)})
  const limite=A.Z.length
  for(const i of [0,1]){
    const m=(prima?iniziale.manicaSagoma:manicaSagoma)(J,C,i,lod,tab)
    // Misura la sola trazione a parità di calotta. Il confronto della
    // calotta con 8c3e85d3 è in mondo-spalle-leggere, anche nei morph.
    if(prima)m.posa=manicaSagoma(J,C,i,lod,tab).posa
    tubo(A,{...m,zona,uv})
  }
  return {v:A.Z.map((_,j)=>V().fromArray(A.P,3*j)),A,limite}
}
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
const interp=(a,b)=>a.map((v,i)=>v.clone().lerp(b[i],.5))
const {SERIE}=await import('../src/figure-azione.js')
const {S}=await import('../src/figure-soccorso.js')
const corpi=officina.CORPI
const campioni=[
  ...corpi.map(C=>[C,sarto.mosse(C.tavola,false),[1,0,2,3]]),
  ...[0,2,1].map(i=>[{...corpi[i],zaino:false},SERIE.servizio(),[32,33,40,41]]),
  ...[0,1,2,3,4,5,8,9].map(i=>[corpi[i],SERIE.soccorso(corpi[i]),[S.piedi,S.croceA,S.croceB,S.porge]])
]
for(const lod of [0,1,2]){
  let inv=0,stira=1,dorso=0,manica=0,casi=0
  for(const [C,mosse,ordine] of campioni){
    const serie=ordine.map(k=>{
      const J=sarto.giunti(mosse[k])
      const a=leggera(J,C,lod,true),b=leggera(J,C,lod,false)
      const storico=leggera(J,C,lod,'scapole')
      for(const f of ['I','Z','U'])assert.deepEqual(a.A[f],b.A[f])
      for(let i=0;i<b.v.length;i++){
        const d=b.v[i].distanceTo(a.v[i]),t=b.A.U[2*i+1]
        assert(Number.isFinite(d))
        if(i<b.limite){
          // Le scapole conservano la finestra originale. La nuova piega
          // si sovrappone solo fra .48 e .55 e non muove il bordo inferiore.
          if(t<=.48||t>=.89)assert.equal(storico.v[i].distanceTo(a.v[i]),0)
          if(t<=.21||t>=.55)assert.equal(b.v[i].distanceTo(storico.v[i]),0)
          dorso=Math.max(dorso,d)
        }else{
          if(t<=.14||t>=.72)assert.equal(d,0)
          manica=Math.max(manica,d)
        }
      }
      return {a:a.v,b:b.v,I:b.A.I}
    })
    for(let i=0;i<serie.length;i++){
      const {a,b,I}=serie[i],p=serie[i-1]
      for(const [u,v] of p?[[a,b],[interp(p.a,a),interp(p.b,b)]]:[[a,b]]){
        const [n,k]=valuta(u,v,I)
        inv+=n;stira=Math.max(stira,k);casi++
      }
    }
  }
  console.log({lod,casi,inv,stira,dorso,manica})
  assert(inv===0 && stira<=1.10)
  assert(casi===147 && dorso>.001 && dorso<.012 && manica>.001 && manica<.005)
}

// Prova CPU della correzione aggiunta alle matrici di posa.
// Le pieghe comuni preesistenti e la luce finale restano da vedere sul Mac.
const smoothstep=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
function profilo(a,b,ingressi,uscita){
  const codice=MOTO_PISTA.slice(MOTO_PISTA.indexOf(a),MOTO_PISTA.indexOf(b))
  return Function(...ingressi.split(' '),'smoothstep','abs',codice.replaceAll('float ','const ')+'return '+uscita)
}
const spalla=profilo('float tiro','vec3 dp','sx sy gy alza angolo retro distanza pieno x y go','[dorso,tiro,piega,fine,braccio,asse]')
const gomito=profilo('float diagonale','dp +=','lungo retro tiro piega fine braccio asse','forza')
const cella=k=>V().fromArray(D,k*4)
function delta(p,materiale,dist){
  const {y,z}=p,x=Math.abs(p.x),l=+(p.x<0)
  if(dist>=8||y<=1.07||y>=1.54||z>=-.02&&x<=.245||D[861]!==-5)return V()
  const s=cella(196+l),g=cella(192+l)
  const [h,t,k,f,b,a]=spalla(Math.abs(s.x),s.y,g.y,D[787+l*4],D[771+l*4],z,dist,materiale,x,y,g,smoothstep,Math.abs)
  const d=new Vector3(0,0,-h)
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
  let precedente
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
  console.log({id,taglia,inv,stira,braccio,dorso,moto})
  assert(inv===0 && stira<=1.10)
  assert(braccio>.001 && braccio<.004 && dorso>.002 && dorso<.006 && moto>.0005)
}
