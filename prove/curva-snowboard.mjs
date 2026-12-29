// node prove/curva-snowboard.mjs — 60 corporature, due andature e saluto.
// In pista destra/sinistra e conduzione usano pose differenti.
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { PIEDI_TAVOLA, angoloPiede } from '../src/attrezzi-gente.js'
import { INDICE } from '../src/persone-corpo.js'

const V=()=>new Vector3(), Y=new Vector3(0,1,0), gradi=180/Math.PI
const picchi={},saluti={}
const massimo=(m,k,x)=>{m[k]=Math.max(m[k]||0,x)}
let appoggi=0,estensione=180,anticipo=0,uscita=0

function discesa(i,liv,saluto=false,fps=60) {
  const {o,n,vai}=sciatore(i,liv,true,i%3?'sciatore':'sciatrice')
  const {P}=o, w=n.maglie[0].morphTargetInfluences
  const prima={}, gomiti=[null,null], m=saluto?saluti:picchi
  n.vc=12
  let manoAlta=0,ditaAperte=false
  for(let f=0;f<(saluto?fps*3:148);f++) {
    const t=f/fps
    const c=n.curva=1.07*Math.sin(Math.PI*t)
    w.fill(0)
    w[(liv===2?14:0)+(c<0?1:0)]=Math.abs(c)
    w[16]=.6*(1-Math.abs(c))**2
    if(saluto) n.gesto=t>=.4 && t<2.1 ? {nome:'saluta',t:t-.4,dura:1.70} : null
    vai(1/fps,f%17<8?3:18)
    if(!saluto) {
      if(f===60&&o.anticipoTavola<-.6) anticipo++
      if(f===120&&o.anticipoTavola>.6) uscita++
    }
    for(let j=0;j<2;j++) {
      const lato=j?'R_':'L_', punto=nome=>P.punto(V(),INDICE[lato+nome])
      const [sp,go,ma,di,anca,gi,pi]=['UpperArm','Forearm','Hand','Finger2','Thigh','Calf','Foot'].map(punto)
      const quota=o.quotaSuola+P.L.caviglia*P.scala
      const s=j?1:-1
      const centro=V().set(0,quota,-.03*P.scala).applyAxisAngle(Y,angoloPiede(s))
      centro.z+=s*PIEDI_TAVOLA
      centro.applyMatrix4(o.tavola.m[0])
      massimo(m,'scarto',1000*centro.distanceTo(pi))
      appoggi++
      const avambraccio=ma.clone().sub(go), braccio=go.clone().sub(sp)
      assert(Math.abs(avambraccio.length()-P.L.avambraccio*P.scala)<1e-5)
      assert(Math.abs(braccio.length()-P.L.braccio*P.scala)<1e-5)
      const gomito=avambraccio.angleTo(braccio)*gradi
      if(!saluto) estensione=Math.min(estensione,gomito)
      massimo(m,'gomito',gomito)
      massimo(m,'polso',avambraccio.angleTo(di.sub(ma))*gradi)
      massimo(m,'ginocchio',gi.clone().sub(anca).angleTo(pi.sub(gi))*gradi)
      if(saluto&&j===1&&o.stile.w>.85) {
        manoAlta=Math.max(manoAlta,ma.y-sp.y)
        ditaAperte ||= P.M.R.f.filter(d=>d.k===2).every(d=>Math.abs(P.q[d.i*4+3])>.99)
      }
      if(f>2) massimo(m,'passoGomito',gomiti[j].distanceTo(go)*100*fps/60)
      gomiti[j]=go
      for(const osso of ['Hand','Calf','Forearm','Foot','UpperArm']) {
        const id=INDICE[lato+osso], q=new Quaternion().fromArray(P.R,4*id).normalize()
        if(f>2) massimo(m,osso,prima[id].angleTo(q)*gradi*fps/60)
        prima[id]=q
      }
    }
  }
  if(saluto) assert(manoAlta>.21&&ditaAperte,'saluto sopra la spalla a mano aperta')
}
for(const i of [4,18,41]) for(const fps of [30,60,90]) discesa(i,2,true,fps)
console.log('Saluto',saluti)
for(const liv of [1,2]) for(let i=0;i<60;i++) discesa(i,liv)
console.log('Curve',picchi,'gomito minimo',estensione,'appoggi',appoggi,'anticipi',anticipo,uscita)
assert(anticipo===120 && uscita===120)
assert(estensione>18 && picchi.gomito<120 && picchi.polso<12 && picchi.ginocchio<94)
assert(picchi.passoGomito<5 && picchi.Hand<10 && picchi.Forearm<8 && picchi.UpperArm<9)
assert(picchi.Calf<5 && picchi.Foot<3)
assert(saluti.polso<12 && saluti.Forearm<13 && saluti.UpperArm<14)
assert(saluti.passoGomito<9 && saluti.Hand<13)
assert(picchi.scarto<.1&&saluti.scarto<.1,'scarpone fuori sede')
