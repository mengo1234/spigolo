// node prove/mondo-profilo-leggero.mjs — sezioni in millimetri, senza renderer.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { modella, officina, sarto } from '../src/folla.js'
import { pantalone } from '../src/pantaloni-sagome.js'

function tab(righe,u) {
  const i=Math.max(1,righe.findIndex(r=>r[0]>=u))
  const a=righe[i-1], b=righe[i], t=(u-a[0])/(b[0]-a[0])
  return [1,2].map(j=>a[j]+(b[j]-a[j])*t)
}

// Leggi il confine effettivamente assegnato da gamba() sulla maglia
// indicizzata. Riconverti la V dell'atlante Q.gamba nella quota del taglio.
const fascia=[0,1,2].map(lod=>{
  const g=modella('scia',2,lod), {uv}=g.attributes
  let inizio=Infinity
  for(const k of g.index.array){
    const zona=g.userData.zone[k]
    if((zona>>6)===sarto.PARTE.gamba && (zona&63)>=6)
      inizio=Math.min(inizio,((1-uv.getY(k))*1536-514)/252)
  }
  g.dispose()
  return inizio
})
const limiti=()=>({sci:[Infinity,Infinity,Infinity],tavola:[Infinity,Infinity,Infinity]})
const minimi=limiti(), pista=limiti()
const misure=[]
for(const n of [0,2,8]){
  const C=officina.CORPI[n]
  for(const ferma of [false,true])for(const [m,posa] of sarto.mosse(!!C.tavola,ferma).entries()){
    const J=sarto.giunti(posa)
    for(const i of [0,1])for(const lod of [0,1,2]){
      const {tagli,lati,punto}=pantalone(J,C,i,lod,tab)
      const f=J.piedi[i], tibia=J.ginocchia[i].clone().sub(f.p).normalize()
      const su=new Vector3(0,1,0).applyQuaternion(f.q).lerp(tibia,C.tavola?.92:.65).normalize()
      const tipo=C.tavola?'tavola':'sci'
      let orlo
      const sezioni=tagli.map((u,h)=>{
        const punti=Array.from({length:lati+1},(_,j)=>{
          const v=new Vector3()
          punto(h,j,v)
          assert(Number.isFinite(v.lengthSq()))
          return v
        })
        assert(punti[0].distanceTo(punti[lati])<1e-6,'cucitura aperta')
        // Il bordo esterno deve restare sopra la fodera su tutto
        // il giro, anche dove l'orlo obliquo scende dietro lo scarpone.
        if(h===tagli.length-2)orlo=punti
        if(u===1)for(let j=0;j<lati;j++){
          const mm=1000*(orlo[j].dot(su)-punti[j].dot(su))
          minimi[tipo][lod]=Math.min(minimi[tipo][lod],mm)
          if(!ferma && m<4)pista[tipo][lod]=Math.min(pista[tipo][lod],mm)
        }
        // Distanza tra i fianchi opposti del cartamodello, anche in curva.
        return lod===2 ? null : 1000*punti[lati/4].distanceTo(punti[3*lati/4])
      })
      if(n!==2 || ferma || lod!==0 || m>3)continue
      const mm=u=>sezioni[tagli.indexOf(u)]
      // Diretta, curve destra e sinistra, raccolta. Il passaggio tra
      // coscia e rotula non deve perdere due centimetri in un solo passo.
      const quote=[.34,.41,.46,.50,.55,.61,.72,.84,.92,.985]
      const r=quote.map(mm)
      const dove='posa '+m+' gamba '+i+' mm '+r.map(Math.round)
      for(let j=1;j<=5;j++){
        const calo=r[j-1]-r[j]
        assert(calo>=0 && calo<17,'raccordo coscia '+dove)
      }
      assert(mm(.72)>mm(.61)+11 && mm(.72)>mm(.84)+4,'polpaccio '+dove)
      assert(mm(.92)>mm(.84) && mm(.92)-mm(.84)<21,'salto sulla ghetta '+dove)
      assert(mm(.985)>=mm(.92)-1,'orlo a campana '+dove)
      misure.push(r.map(Math.round))
    }
  }
}
assert.equal(misure.length,8)
console.log({fascia,pistaMm:pista,minimiMm:minimi,dirittaMm:misure[0]})
for(const inizio of fascia)assert(Math.abs(inizio-.84)<1e-5,'inizio fascia '+inizio)
for(const margini of Object.values(minimi))for(const mm of margini)
  assert(Number.isFinite(mm) && mm>=.999,'margine orlo insufficiente '+mm+' mm')
