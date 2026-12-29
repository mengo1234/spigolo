// Node 24. Campionamento delle due superfici, senza renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3, Ray, Triangle } from 'three'
import { persona } from '../strumenti/tute-officina.mjs'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/persone-corpo.js')) m.source+='\nexport { VICINI }'
  if(url.endsWith('/corpi-pista.js')) m.source+='\nexport { abito,cavallo }'
  return m
}})
const {sciatore}=await import('./figurante-pista.mjs')
const {abito,cavallo}=await import('../src/corpi-pista.js')
const {officina,panniPista}=await import('../src/folla.js')
const {AltriSciatori}=await import('../src/gente-pista.js')
const {VICINI,cuci,datiOssa:D}=await import('../src/persone-corpo.js')
hook.deregister()
const V=()=>new Vector3()
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function osso(j,x,y,z) {
  const k=12*j
  const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
  return new Vector3(a(0),a(4),a(8))
}
function posa(A,i,giacca){
  const {position:p,ossa4:O,pesi4:W}=A
  const x=p.getX(i), y=p.getY(i), z=p.getZ(i), v=V()
  for(let j=0;j<4;j++) v.addScaledVector(osso(O.getComponent(i,j),x,y,z),W.getComponent(i,j))
  if(giacca){
    const ang=D[855]+(D[851]-D[855])*S(-.072,.072,x)
    const piega=S(.16,1.56,ang), b=1-S(.795,1.045,y), f=S(-.038,.106,z), c=1-S(-.116,.035,z)
    return v.lerp(osso(0,x*(1+b*(.021+.033*piega)),y+b*(.077*piega*f-.014*c-.007),
      z+b*(.039*piega*f+.008*f+.002*c)),b*(.29+.31*piega+.32*f))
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
  for(let i=3;i<base.n;i++) if(base.str[i]>=240 && base.str[i+1]<240 && A.position.getY(i)<.96){
    const p=V().fromBufferAttribute(A.position,i-3)
    bordo.push({i,a:Math.atan2(p.x,-p.z)})
  }
  assert.equal(bordo.length,104)
  for(let f=0;f<=135;f++){
    n.curva=-.7*Math.sin(f*Math.PI/90)
    n.s=200+9*f/60
    AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
    for(let k=0;k<(f?1:30);k++) vai(1/60,4)
    if(![45,90,135].includes(f))continue
    const centro=osso(0,0,.90,0)
    const punti=Array.from({length:B.position.count},(_,i)=>B.position.getY(i)>.48?posa(B,i,false):null)
    const facce=[]
    for(let k=0;k<VICINI.calzoni.m;k+=3){
      const a=punti[t.index.getX(k)],b=punti[t.index.getX(k+1)],c=punti[t.index.getX(k+2)]
      if(a&&b&&c)facce.push(new Triangle(a,b,c))
    }
    // Linee di vista oblique verso il retro, camera bassa come nel
    // taglio 1,36 m. Confronto di profondità nel riferimento del corpo.
    // La maggiorazione di profondità di 143 mm è un limite conservativo.
    // Esclusi vento, molle, snoda, proiezione e rasterizzazione GPU.
    const camera=new Vector3(0,.57,-1.34)
    const ray=new Ray(), hit=V()
    function scarto(p){
      ray.set(camera,p.clone().sub(camera).normalize())
      let min=Infinity
      for(const {a,b,c} of facce)
        if(ray.intersectTriangle(a,b,c,false,hit)) min=Math.min(min,hit.distanceTo(camera))
      return min-p.distanceTo(camera)
    }
    const mm=x=>Math.round(x*1000)
    let profondi=0, esterni=0, limite=-1, aperti=0, interno=-Infinity, basso=0,punta=0,aria=0,centroSotto=0,fuori=0
    for(const {a,i} of bordo){
      const ext=posa(A,i-3,true),int=posa(A,i,true)
      let d=Infinity,sd=0
      for(const tri of facce){
        tri.closestPointToPoint(int,hit)
        const dist=hit.distanceToSquared(int)
        if(dist<d){d=dist;sd=tri.getNormal(V()).dot(int.clone().sub(hit))}
      }
      if(sd>0) esterni++
      if(sd<-.01) profondi++
      limite=Math.max(limite,sd)
      const delta=scarto(int)
      if(!Number.isFinite(delta)) aperti++
      else interno=Math.max(interno,delta)
      const e=scarto(ext)
      const lato=Math.abs(a)*180/Math.PI
      if(lato<30)aria=Math.max(aria,e)
      if(lato>70&&lato<140) {
        fuori=Math.max(fuori,Math.abs(ext.x-centro.x))
        if(e>-.143)basso=Math.max(basso,centro.y-ext.y)
        if(delta>-.143)punta=Math.max(punta,centro.y-int.y)
      }
      if(lato>140&&delta>-.143) centroSotto=Math.max(centroSotto,centro.y-int.y)
    }
    console.log(nome,f,{aperti,esterni,profondi},'mm normale, profondità, agio, fianco, orlo, punta, centro',
      ...[limite,interno,aria,fuori,basso,punta,centroSotto].map(mm))
    assert.equal(aperti,0)
    assert.equal(esterni,0)
    assert(limite<0 && interno<-.02)
    assert(punta<.04 && centroSotto<.035 && fuori<.18)
    assert(aria>.05 && aria<.14)
  }
}
