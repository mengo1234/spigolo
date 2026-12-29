// node prove/mondo-profilo-leggero.mjs — sezioni in millimetri, senza renderer.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { officina, sarto } from '../src/folla.js'
import { pantalone } from '../src/pantaloni-sagome.js'

function tab(righe,u) {
  const i=Math.max(1,righe.findIndex(r=>r[0]>=u))
  const a=righe[i-1], b=righe[i], t=(u-a[0])/(b[0]-a[0])
  return [1,2].map(j=>a[j]+(b[j]-a[j])*t)
}

const misure=[]
for(const n of [0,2,8]){
  const C=officina.CORPI[n]
  for(const ferma of [false,true])for(const [m,posa] of sarto.mosse(!!C.tavola,ferma).entries()){
    const J=sarto.giunti(posa)
    for(const i of [0,1])for(const lod of [0,1,2]){
      const {tagli,lati,punto}=pantalone(J,C,i,lod,tab)
      const sezioni=tagli.map((u,h)=>{
        const punti=Array.from({length:lati+1},(_,j)=>{
          const v=new Vector3()
          punto(h,j,v)
          assert(Number.isFinite(v.lengthSq()))
          return v
        })
        assert(punti[0].distanceTo(punti[lati])<1e-6,'cucitura aperta')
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
console.log('43, larghezze in mm dalla coscia al fondo',misure)
