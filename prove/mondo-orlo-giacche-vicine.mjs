// Node 24. Campionamento delle due superfici, senza renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Ray, Triangle } from 'three'
import { molleggia } from '../src/orli.js'
import { execFileSync } from 'node:child_process'
import { persona } from '../strumenti/tute-officina.mjs'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  if(url.endsWith('/corpi-pista.js')) m.source+='\nexport { abito,cavallo }'
  if(url.endsWith('/tute-officina.mjs?base'))m.source=m.source.toString().replace('sartoria.js','sartoria.js?base')
  if(url.endsWith('/sartoria.js?base'))m.source=m.source.toString().replace('abiti-npc-giacca.js','abiti-npc-giacca.js?base')
  if(url.endsWith('/abiti-npc-giacca.js?base'))m.source=execFileSync('git',['show','8c3e85d3:src/abiti-npc-giacca.js'],{encoding:'utf8'})
  return m
}})
const {sciatore}=await import('./figurante-pista.mjs')
const {abito,cavallo}=await import('../src/corpi-pista.js')
const {officina,panniPista,FERMO}=await import('../src/folla.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
const {VICINI,cuci,datiOssa:D,INDICE}=await import('../src/persone-corpo.js')
const {persona:precedente}=await import('../strumenti/tute-officina.mjs?base')
hook.deregister()
const vecchi={}
const V=()=>new Vector3()
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function osso(j,x,y,z) {
  const k=12*j
  const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
  return new Vector3(a(0),a(4),a(8))
}
let ora=0
function posa(A,i,giacca){
  const {position:p,ossa4:O,pesi4:W}=A
  const x=p.getX(i), y=p.getY(i), z=p.getZ(i), v=V()
  for(let j=0;j<4;j++) v.addScaledVector(osso(O.getComponent(i,j),x,y,z),W.getComponent(i,j))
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
  const prima=vecchi[nome]??=precedente(nome)
  assert.equal(base.n,prima.n)
  assert.deepEqual(base.i,prima.i)
  assert.deepEqual(base.str,prima.str)
  for(let i=0;i<base.n;i++){
    const j=22*i
    // Identici UV, pesi e ossa. Sopra la fascia rimangono anche posizione e normale.
    const da=prima.i16[11*i+1]*prima.scala>.881?0:9
    for(let k=da;k<22;k++)assert.equal(base.u8[j+k],prima.u8[j+k])
  }
  // Orientamento delle stesse facce prima e dopo il taglio, a riposo.
  const punto=(g,i)=>V().fromArray(g.i16,11*i).multiplyScalar(g.scala)
  const normale=(g,a,b,c)=>new Triangle(punto(g,a),punto(g,b),punto(g,c)).getNormal(V())
  for(let k=0;k<base.m;k+=3){
    const abc=base.i.subarray(k,k+3)
    if(!abc.some(i=>prima.i16[11*i+1]*prima.scala<.88))continue
    const n=normale(prima,...abc), m=normale(base,...abc)
    if(n.lengthSq())assert(n.dot(m)>0,'faccia ruotata '+nome+' '+k)
    for(const i of abc){
      const a=V().fromArray(prima.i8,22*i+6), b=V().fromArray(base.i8,22*i+6)
      if(n.dot(a)>0)assert(m.dot(b)>0,'normale '+nome+' '+i)
    }
  }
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
  VICINI[nome]=prima
  const old=capo(nome).attributes
  VICINI[nome]=base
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
    const p=V().fromBufferAttribute(old.position,attacchi.get(i-3))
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

    const punti=Array.from({length:B.position.count},(_,i)=>B.position.getY(i)>.56?posa(B,i,false):null)
    const facce=[]
    for(let k=0;k<VICINI.calzoni.m;k+=3){
      const a=punti[t.index.getX(k)],b=punti[t.index.getX(k+1)],c=punti[t.index.getX(k+2)]
      if(a&&b&&c)facce.push(new Triangle(a,b,c))
    }
    const hit=V(), ray=new Ray()
    function misura(A){
      const campioni=bordo.filter(({a})=>Math.abs(a)<1.50).map(({a,ancora,i})=>{
        const p=posa(A,ancora,true)
        let d=Infinity
        for(const tri of facce){
          tri.closestPointToPoint(p,hit)
          d=Math.min(d,hit.distanceToSquared(p))
        }
        const q=posa(A,i,true)
        ray.set(p,q.clone().sub(p).normalize())
        const contatto=facce.some(t=>ray.intersectTriangle(t.a,t.b,t.c,false,hit)&&hit.distanceToSquared(p)<=p.distanceToSquared(q))
        return {a,y:p.y,mm:Math.sqrt(d)*1000,contatto}
      })
      const centro=campioni.filter(c=>Math.abs(c.a)<.5)
      const lati=campioni.filter(c=>Math.abs(c.a)>=.5)
      const media=r=>r.reduce((n,q)=>n+q.mm,0)/r.length
      const dati=[media(centro),media(lati),Math.max(...campioni.map(c=>c.mm)),campioni.filter(c=>c.contatto).length,campioni.length]
      // Quota del centro rispetto alle due estremità in posa.
      const quota=r=>1000*r.reduce((n,q)=>n+q.y,0)/r.length
      dati.push(quota(centro)-quota(lati.filter(q=>Math.abs(q.a)>1.1)))
      return dati
    }
    const a=misura(old), b=misura(A)
    const mm=v=>v.slice(0,3).map(x=>x.toFixed(1)).join('/')
    console.log(taglia,f,'centro/lati/max mm',mm(a),'->',mm(b),'rialzo mm',a[5].toFixed(1),b[5].toFixed(1),'segmenti verso la cintura',a[3],b[3],b[4])
    assert.equal(b[4],45)
    assert(b[3]>=a[3])
    assert(b[0]<a[0] && b[1]<a[1])
    assert(b[0]>18 && b[2]<a[2])
  }
}
