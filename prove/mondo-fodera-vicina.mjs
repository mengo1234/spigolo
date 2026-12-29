// Node 24. Campionamento delle due superfici, senza renderer.
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Ray, Triangle } from 'three'
import { molleggia } from '../src/orli.js'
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
for(const nome of ['giacca','piumino']){
  const base=VICINI[nome]=persona(nome)
  const {n,o,vai}=sciatore(43,2,false,'sciatrice')
  Object.assign(n,{taglia:2,vc:9,v:9,giu:0,spinta:0,stoffa:{...officina.CORPI[2],piuma:nome==='piumino'}})
  n.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  o.C=n.stoffa
  const spec=o.spec=abito(n,panniPista(43,2),o.C)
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
    const p=V().fromBufferAttribute(A.position,attacchi.get(i-3))
    bordo.push({i,ancora:attacchi.get(i-3),a:Math.atan2(p.x,-p.z)})
  }
  bordo.sort((a,b)=>a.a-b.a)
  const h=createHash('sha256').update(base.i).update(base.str)
  for(let i=0;i<base.n;i++){
    const fodera=base.str[i]>=240 && A.position.getY(i)<.96
    h.update(base.u8.subarray(22*i+(fodera?9:0),22*i+22))
  }
  // Da 0eae5bc4 con il raccordo del giromanica. Solo posizione e normale delle tre file interne
  // sono libere. Anche lo spessore della prima fila resta identico.
  assert.equal(h.digest('hex'),nome==='giacca'
    ? 'e48ad4d78e0fe7169a2831fbdf1f6a9aaf916651fc828b8477aa7ea0a76ff04a'
    : '3629720d8cc62ed02c280c475a7980fe619539f3d55a9352d2c23cb0551233c4')
  assert.equal(bordo.length,104)
  const punto=i=>V().fromArray(base.i16,11*i).multiplyScalar(base.scala)
  for(let j=0;j<base.m;j+=3){
    const ind=base.i.subarray(j,j+3)
    if(!ind.some(i=>interno.has(i)&&base.str[i]>=240)) continue
    const tri=new Triangle(...Array.from(ind,punto))
    assert(tri.getArea()>1e-8)
    for(const i of ind)assert(tri.getNormal(V()).dot(V().fromArray(base.i8,22*i+6))>0)
  }
  let molla
  ora=0
  // Dopo la discesa, due pose FERMO assestate per mezzo secondo.
  for(let f=0;f<=137;f++){
    n.curva=-.7*Math.sin(f*Math.PI/90)
    n.s=200+9*f/60
    if(f<136) AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    else {
      n.forma='ferma'
      n.vc=n.v=0
      const w=n.maglie[0].morphTargetInfluences
      w.fill(0)
      w[(f===136?FERMO.seduto:FERMO.allaccia)-1]=1
    }
    for(let k=0;k<(f&&f<136?1:30);k++){
      vai(1/60,4)
      ora+=1/60
      molla=molleggia(molla,D,0,INDICE,ora)
    }
    if(![45,90,135,136,137].includes(f))continue

    const punti=Array.from({length:B.position.count},(_,i)=>B.position.getY(i)>.56?posa(B,i,false):null)
    const facce=[]
    for(let k=0;k<VICINI.calzoni.m;k+=3){
      const a=punti[t.index.getX(k)],b=punti[t.index.getX(k+1)],c=punti[t.index.getX(k+2)]
      if(a&&b&&c)facce.push(new Triangle(a,b,c))
    }
    const mm=x=>Math.round(x*1000)
    const ray=new Ray(), hit=V()
    function attraversa(a,b,mesh=facce){
      ray.set(a,b.clone().sub(a).normalize())
      const l=a.distanceToSquared(b)
      for(const {a:x,b:y,c:z} of mesh)
        if(ray.intersectTriangle(x,y,z,false,hit) && hit.distanceToSquared(a)<=l)return true
      return false
    }
    const guscio=[]
    const pos=[]
    const v=i=>pos[i]??=posa(A,i,true)
    for(let k=0;k<base.m;k+=3){
      const a=base.i[k],b=base.i[k+1],c=base.i[k+2]
      if(A.position.getY(a)>1.07||interno.has(a)||interno.has(b)||interno.has(c))continue
      guscio.push(new Triangle(v(a),v(b),v(c)))
    }
    // Stima sul piano a 1,34 m. La linea più vicina dell'orlo è il
    // riferimento. Non include lo scarto di profondità GPU dei calzoni.
    const X=p=>1.34*p.x/(1.34+p.z)
    const Y=p=>1.34*(p.y-.57)/(1.34+p.z)
    const bordoV=bordo.map(({ancora})=>posa(A,ancora,true))
    function sbordo(p){
      const x=X(p)
      let y=-Infinity, z=Infinity
      for(let j=0;j<bordoV.length;j++){
        const a=bordoV[j],b=bordoV[(j+1)%bordoV.length]
        const t=(x-X(a))/(X(b)-X(a))
        if(t>=0&&t<=1 && (1-t)*a.z+t*b.z<z){z=(1-t)*a.z+t*b.z;y=(1-t)*Y(a)+t*Y(b)}
      }
      return y-Y(p)
    }
    const lati=bordo.filter(({a})=>Math.abs(a)>.5 && Math.abs(a)<1.50)
    const righe=lati.map(({i,ancora})=>{
      const v=[3,2,1,0].map(j=>posa(A,i-j,true))
      const contatto=[posa(A,ancora,true),...v].findIndex((p,j)=>j<4 && attraversa(p,v[j]))
      const pro=v.map(sbordo)
      const buca=v.slice(1).some((p,j)=>attraversa(p,v[j],guscio))
      const camera=new Vector3(0,.57,-1.34)
      const esposte=v.map((p,j)=>pro[j]<=0 || attraversa(camera,p,guscio) || attraversa(camera,p,facce) ? 0 : pro[j])
      return {contatto,pro,buca,esposte}
    })
    const scarto=Math.max(...righe.flatMap(r=>r.pro.slice(1)))
    // Ogni vertice scuro che scende oltre la linea deve avere davanti
    // il guscio o un triangolo dei pantaloni. Nessun test su pixel GPU.
    const scoperto=Math.max(...righe.flatMap(r=>r.esposte.slice(1)))
    const contatti=righe.filter(r=>r.contatto>=0).length
    const fori=righe.filter(r=>r.buca).length
    const posaNome=f===136?'seduta':f===137?'allaccio':f
    console.log(nome,posaNome,'contatti',contatti,'attraversamenti guscio',fori,
      'scarto prima e dopo occlusione mm',mm(Math.max(0,scarto)),mm(Math.max(0,scoperto)))
    assert.equal(righe.length,32)
    assert.equal(contatti,righe.length)
    assert.equal(fori,0)
    assert(Number.isFinite(scarto))
    assert(scoperto<.001)
    if(f!==137)assert(scarto<.002)
  }
}
