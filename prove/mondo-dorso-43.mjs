// Node 24. Campionamento delle due superfici, senza renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Ray, Triangle } from 'three'
import { molleggia } from '../src/orli.js'
import { MOTO_PISTA } from '../src/abiti-npc-moto.js'
import { persona } from '../strumenti/tute-officina.mjs'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  if(url.endsWith('/corpi-pista.js')) m.source+='\nexport { abito,cavallo }'
  return m
}})
const {sciatore}=await import('./figurante-pista.mjs')
const {abito,cavallo}=await import('../src/corpi-pista.js')
const {officina,panniPista,FERMO}=await import('../src/folla.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
const {VICINI,cuci,datiOssa:D,INDICE}=await import('../src/persone-corpo.js')
hook.deregister()

const V=()=>new Vector3()
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function osso(j,x,y,z) {
  const k=12*j
  const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
  return new Vector3(a(0),a(4),a(8))
}
let ora=0
// Esegue le stesse espressioni scalari del pannello nel modulo di produzione.
const profilo=Function('anca','altra','vVia','chi','position','x','y','smoothstep','clamp','max','abs',
  MOTO_PISTA.slice(MOTO_PISTA.indexOf('float carico ='),MOTO_PISTA.indexOf('vec3 scarto ='))
    .replaceAll('float ','const ')+'return [dy,dz,derivata]')
function sposta(A,i,distanza=2){
  const p=V().fromBufferAttribute(A.position,i),x=Math.abs(p.x)
  if(A.chi.getX(i)!==15||A.chi.getW(i)>=31.5||D[861]!==-5||p.z>=-.02||p.y>=1.35||x>=.215||distanza>=8)return V()
  const [dy,dz,n]=profilo({x:D[848],w:D[851]},D[855],distanza,{w:A.chi.getW(i)},p,x,p.y,S,
    (v,a,b)=>Math.max(a,Math.min(v,b)),Math.max,Math.abs)
  assert(Number.isFinite(dy+dz+n)&&Math.abs(n)<.16)
  return new Vector3(0,dy,dz)
}
function posa(A,i,giacca,nuova=false){
  const {position:p,ossa4:O,pesi4:W}=A
  const x=p.getX(i), y=p.getY(i), z=p.getZ(i), v=V()
  const d=nuova?sposta(A,i):V()
  for(let j=0;j<4;j++) v.addScaledVector(osso(O.getComponent(i,j),x+d.x,y+d.y,z+d.z),W.getComponent(i,j))
  if(giacca){
    const ang=D[855]+(D[851]-D[855])*S(-.072,.072,x)
    const piega=S(.16,1.56,ang), b=1-S(.795,1.045,y), f=S(-.038,.106,z), c=1-S(-.116,.035,z)
    v.lerp(osso(0,x*(1+b*(.021+.033*piega)),y+b*(.077*piega*f-.014*c-.007),
      z+b*(.039*piega*f+.008*f+.002*c)),b*(.29+.31*piega+.32*f))
    // Parte dinamica di orla. Aria relativa della persona, vento esterno nullo.
    const peso=.40*(1-S(.80,1.06,y))**2
    const r=v.clone().sub(osso(0,0,.9,0))
    const aria=V().fromArray(D,207*4), velocita=Math.min(16,aria.length())
    const m=V().fromArray(D,216*4)
    m.y*=.5
    m.addScaledVector(new Vector3(r.z,0,-r.x),.52*D[867]).addScaledVector(aria,.0007)
    m.multiplyScalar(peso).clampLength(0,.014)
    const an=Math.atan2(x,z)
    const h=peso*.58*Math.min(.0095,.0004+velocita*.00085)*
      (Math.sin(4*an+ora*(3+.75*velocita))+.55*Math.sin(7*an-ora*(4.5+1.1*velocita)))
    const radiale=V()
    for(let j=0;j<4;j++){
      const k=12*O.getComponent(i,j), f=a=>x*D[k+a]+z*D[k+a+2]
      radiale.addScaledVector(new Vector3(f(0),f(4),f(8)),W.getComponent(i,j))
    }
    radiale.normalize()
    return v.add(m).addScaledVector(radiale,Math.max(h,-.002-m.dot(radiale)))
  }
  if(y>.57 && z>-.06){
    const k=S(.18,1.35,D[x<0?855:851])*S(.57,.85,y)*S(-.06,.105,z)
    v.lerp(osso(0,.94*x,y,.94*z),.54*k)
  }
  return v
}
VICINI.calzoni=persona('calzoni')
for(const [taglia,id,nome] of [[2,43,'giacca'],[8,28,'giacca'],[0,12,'giacca'],[5,31,'piumino']]){
  const tavola=!!officina.CORPI[taglia].tavola
  const base=VICINI[nome]??=persona(nome)
  const {n,o,vai}=sciatore(id,2,tavola,taglia===2?'sciatrice':'sciatore')
  Object.assign(n,{taglia,vc:9,v:9,giu:0,spinta:0,stoffa:{...officina.CORPI[taglia],piuma:nome==='piumino'}})
  n.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  o.C=n.stoffa
  const spec=o.spec=abito(n,panniPista(id,taglia),o.C)
  o.P=new o.P.constructor(spec.forma,spec.scala)
  const capo=k=>cuci([{...spec,riga:0,capi:spec.capi.filter(c=>[nome,'calzoni'].includes(c.n)).map(c=>c.n===k?c:{...c,da:1})}],0)
  const g=capo(nome), t=capo('calzoni')
  cavallo(t)
  const A=g.attributes, B=t.attributes
  const bordo=[]
  const interno=new Set()
  for(let i=3;i<base.n;i++)if(base.str[i]>=240 && base.str[i+1]<240 && A.position.getY(i)<.96)
    for(let k=i-3;k<=i;k++) interno.add(k)
  // Il secondo indice sulla prima faccia è l'attacco alla stoffa.
  const attacchi=new Map()
  for(let j=0;j<base.m;j+=3){
    const [a,b,c]=base.i.subarray(j,j+3)
    if(!interno.has(a)&&!interno.has(b)&&interno.has(c))attacchi.set(c,b)
  }
  for(let i=3;i<base.n;i++) if(base.str[i]>=240 && base.str[i+1]<240 && A.position.getY(i)<.96){
    assert(attacchi.has(i-3))
    // Settori fissati sulla base per confrontare gli stessi vertici.
    const p=V().fromBufferAttribute(A.position,attacchi.get(i-3))
    bordo.push({i,ancora:attacchi.get(i-3),a:Math.atan2(p.x,-p.z)})
  }
  bordo.sort((a,b)=>a.a-b.a)
  assert.equal(bordo.length,104)
  let molla
  ora=0
  // Dopo la discesa, tre pose FERMO assestate per mezzo secondo.
  for(let f=0;f<=138;f++){
    n.curva=-.7*Math.sin(f*Math.PI/90)
    n.s=200+9*f/60
    if(f<136) AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    else {
      n.forma='ferma'
      n.vc=n.v=0
      const w=n.maglie[0].morphTargetInfluences
      w.fill(0)
      w[(f===136?FERMO.seduto:f===137?FERMO.allaccia:FERMO.appoggiato)-1]=1
    }
    for(let k=0;k<(f&&f<136?1:30);k++){
      vai(1/60,4)
      ora+=1/60
      molla=molleggia(molla,D,0,INDICE,ora)
    }
    if(![45,90,135,136,137,138].includes(f))continue


    assert.equal(D[861],-5)
    const punti=Array.from({length:B.position.count},(_,i)=>B.position.getY(i)>.52?posa(B,i,false):null)
    const facce=[]
    for(let k=0;k<VICINI.calzoni.m;k+=3){
      const a=punti[t.index.getX(k)],b=punti[t.index.getX(k+1)],c=punti[t.index.getX(k+2)]
      if(a&&b&&c)facce.push(new Triangle(a,b,c))
    }
    // Indice spaziale dei pantaloni in celle da 4 cm.
    const griglia=new Map(),cell=x=>Math.floor(25*x)
    function visita(a,b,c,fn){
      for(let x=cell(Math.min(a.x,b.x,c.x));x<=cell(Math.max(a.x,b.x,c.x));x++)
        for(let y=cell(Math.min(a.y,b.y,c.y));y<=cell(Math.max(a.y,b.y,c.y));y++)
          for(let z=cell(Math.min(a.z,b.z,c.z));z<=cell(Math.max(a.z,b.z,c.z));z++)
            if(fn((x*512+y)*512+z))return true
      return false
    }
    for(const tri of facce)visita(tri.a,tri.b,tri.c,k=>{
      if(!griglia.has(k))griglia.set(k,[])
      griglia.get(k).push(tri)
    })
    const hit=V(),ray=new Ray()
    function attraversa(a,b){
      ray.set(a,b.clone().sub(a).normalize())
      const l=a.distanceToSquared(b)
      return visita(a,b,b,k=>griglia.get(k)?.some(t=>ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceToSquared(a)<=l))
    }
    let precedenti
    const misure=[]
    for(const nuova of [false,true]){
      const pos=[],v=i=>pos[i]??=posa(A,i,true,nuova)
      let contatti=0,fori=0
      const centro=[],lati=[],distanze=[]
      for(const {a,ancora,i} of bordo){
        if(Math.abs(a)>=1.50)continue
        const p=v(ancora)
        if(Math.abs(a)<.5){
          centro.push(p.y)
          let d=Infinity
          for(const tri of facce){
            tri.closestPointToPoint(p,hit)
            d=Math.min(d,hit.distanceToSquared(p))
          }
          distanze.push(Math.sqrt(d))
        }
        if(Math.abs(a)>1.1)lati.push(p.y)
        const r=[p,v(i-3),v(i-2),v(i-1),v(i)]
        if(r.slice(1).some((q,j)=>attraversa(r[j],q)))contatti++
      }
      // Spigoli esterni del retro basso, su entrambe le versioni.
      const esterni=new Set()
      for(let k=0;k<base.m;k+=3){
        const ids=base.i.subarray(k,k+3)
        if(ids.some(i=>interno.has(i)))continue
        for(let j=0;j<3;j++){
          const a=ids[j],b=ids[(j+1)%3]
          if(A.position.getY(a)>.94||A.position.getZ(a)>-.02)continue
          esterni.add(Math.min(a,b)*base.n+Math.max(a,b))
        }
      }
      const incroci=new Set()
      for(const k of esterni)if(attraversa(v(Math.floor(k/base.n)),v(k%base.n))){
        incroci.add(k)
        if(nuova)for(const i of [k%base.n,Math.floor(k/base.n)])assert.equal(sposta(A,i).lengthSq(),0,'contatto su tratto mosso')
        fori++
      }
      if(!nuova) precedenti=incroci
      else assert.deepEqual(incroci,precedenti)
      const media=r=>1000*r.reduce((s,x)=>s+x,0)/r.length
      misure.push([media(distanze),media(centro)-media(lati),contatti,fori])
    }
    const [prima,dopo]=misure
    assert.equal(dopo[2],45)
    assert.equal(prima[2],45)
    if(taglia===2&&f<=135){
      assert(dopo[0]<prima[0]-7&&dopo[0]>35)
      assert(Math.abs(dopo[1])<7)
    }
    if(taglia===2&&[136,137].includes(f))assert.deepEqual(prima,dopo)
    let inv=0,stira=1,spinta=0
    const a=[],b=[]
    for(let i=0;i<base.n;i++){
      const p=V().fromBufferAttribute(A.position,i)
      if(p.z>0||p.y>1.36||Math.abs(p.x)>.25)continue
      const d=sposta(A,i)
      assert.equal(sposta(A,i,8).lengthSq(),0)
      if(p.y>1&&Math.abs(p.x)<.06)spinta=Math.max(spinta,-d.z)
      a[i]=posa(A,i,true); b[i]=posa(A,i,true,true)
    }
    if(taglia===2&&f<=135)assert(spinta>.006&&spinta<.012)
    const normale=(g,i,j,k)=>V().subVectors(g[j],g[i]).cross(V().subVectors(g[k],g[i]))
    for(let k=0;k<base.m;k+=3){
      const i=base.i[k],j=base.i[k+1],l=base.i[k+2]
      if(!a[i]||!a[j]||!a[l])continue
      const n=normale(a,i,j,l)
      if(n.lengthSq()>1e-14&&n.dot(normale(b,i,j,l))<=0)inv++
      for(const [m,r] of [[i,j],[j,l],[l,i]]){
        const d=a[m].distanceTo(a[r])
        if(d>.004)stira=Math.max(stira,b[m].distanceTo(b[r])/d)
      }
    }
    assert.equal(inv,0)
    assert(stira<1.10)
    console.log('inversioni/allungamento/mm',inv,stira.toFixed(3),Math.round(1000*spinta))
    console.log(taglia,f,...misure.map(m=>m.map(x=>+x.toFixed(2)).join('/')))
  }
}
