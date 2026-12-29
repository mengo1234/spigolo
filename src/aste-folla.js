// Sagome leggere di folla.js. L'asta misura 1,10 m dal pugno, il puntale
// resta sul riferimento delle pose anche quando si orienta il manico.
import { Quaternion, Vector3 } from 'three'
import { BASTONI } from './attacchi.js'
import { chiudiManopola } from './guanti-sagome.js'

const V=(x,y,z)=>new Vector3(x,y,z), SU=V(0,1,0)
const {PI, sin, cos, sqrt, min, max}=Math, ASTA=1.1

/** Solo per le sagome disegnate, prima del raccordo ai guanti. Le aste
 * sganciate, sul sedile o sollevate in aria conservano la traiettoria. */
export function appoggiaAste(J) {
  const aste=J.bastoni
  if(!aste)return
  if(J.spalla && !J.sciFuori && aste[0]){
    // In marcia i manici sono all'altezza del fianco. Riuniamo i bastoni
    // nella sinistra, con i puntali all'indietro e sollevati da terra.
    const b=aste[0], dx=.105, dy=(.044+.042*b.d.z-b.p.y)/ASTA
    b.d=V(dx,dy,-sqrt(1-dy*dy-dx*dx))
    if(aste[1]){
      const avanti=V(0,0,1).addScaledVector(b.d,-b.d.z).normalize()
      aste[1].p=b.p.clone().addScaledVector(avanti,.035)
      aste[1].d=b.d.clone()
      aste[1].coppia=b.coppia=true
    }
    return
  }
  for(const b of aste){
    if(!b?.piantato || b.d.y>=0)continue
    // Regola solo l'inclinazione. Una piccola apertura impedisce che
    // l'asta si sovrapponga al braccio quando il pugno è molto alto.
    const d=b.d.clone().normalize(), y=max(-1.093,-b.p.y-(b.rialzoPista ?? .020))
    const r=sqrt(ASTA*ASTA-y*y), x=d.x*r/(Math.hypot(d.x,d.z)||1)
    // In coda la corsia vicina deve restare libera.
    const lato=Math.max(-.116,Math.min(.116,x))
    b.d=V(lato,y,Math.sign(d.z||1)*sqrt(max(0,r*r-lato*lato))).normalize()
  }
}

// Nastro da 12,5 mm come il laccio di mani-addosso. La chiusura abbraccia
// il manicotto anche quando il pugno si gira. Sulla neve ricade in un'asola.
function fettuccia(B,b,J,i,lod,griglia,zona) {
  const s=b.coppia ? 0:i, w=J.mani[s], d=b.d.clone().normalize(), N=lod?6:10
  const p=b.p.clone().addScaledVector(d,-.073)
  const punti=[], lati=[], a=V(), r=V(), u=V()
  if(b.presa || b.coppia) {
    u.subVectors(J.gomiti[s],w).normalize()
    const c=w.clone().addScaledVector(u,b.coppia && i?.040:.022)
    r.subVectors(p,c)
    r.addScaledVector(u,-r.dot(u))
    if(r.lengthSq()<1e-6)r.copy(J.sx).addScaledVector(u,-J.sx.dot(u))
    r.normalize()
    a.crossVectors(r,u).normalize()
    const uscita=c.clone().sub(p)
    uscita.addScaledVector(d,-d.dot(uscita)).normalize()
    for(let j=0;j<=N;j++){
      if(j===0 || j===N){
        punti.push(p.clone().addScaledVector(uscita,.017).addScaledVector(a,j ? -.003:.003))
        lati.push(d.clone())
      }else{
        const t=2*PI*j/N
        punti.push(c.clone().addScaledVector(r,.059*cos(t)).addScaledVector(a,.059*sin(t)))
        lati.push(u.clone().multiplyScalar(u.dot(d)<0?-1:1))
      }
    }
  }else{
    // Manico lasciato. La larghezza e il numero di vertici non cambiano.
    r.set(0,0,1).addScaledVector(d,-d.z)
    if(r.lengthSq()<.001)r.set(1,0,0).addScaledVector(d,-d.x)
    r.normalize()
    a.crossVectors(d,r)
    for(let j=0;j<=N;j++){
      const t=2*PI*j/N
      punti.push(p.clone().addScaledVector(r,.016+.061*(1-cos(t))/2).addScaledVector(d,.084*(1-cos(t))).addScaledVector(a,.026*sin(t)))
      lati.push(r)
    }
  }
  griglia(B,N,1,(k,j,v)=>v.copy(punti[k]).addScaledVector(lati[k],j?.00625:-.00625),zona,null,0,false)
}

/** Quote in millimetri, positive verso il puntale. Profilo ridotto di
 * bastoni-forme, stesso colore dell'asta scelto da coloriGente. */
export function astaSagoma(B,b,J,i,C,lod,griglia,Z) {
  const d=b.d.clone().normalize(), q=new Quaternion().setFromUnitVectors(SU,d.clone().negate())
  const vernice=Z('bastone'), nero=Z('bastone',1), D=C.bimbo?BASTONI.bimbo:BASTONI.pista
  const punto=(v,x,h,z)=>v.set(.001*x,-.001*h,.001*z).applyQuaternion(q).add(b.p)
  function profilo(file,n,col,luce) {
    griglia(B,file.length-1,n,(k,j,v)=>{
      const [h,r]=file[k], t=PI*(2*j/n-.5)
      punto(v,r*cos(t),h,r*sin(t))
    },col,null,luce)
  }
  if(lod===2){
    profilo([[1100,6],[-60,9.5]],3,vernice,2)
    return
  }
  const lati=lod ? 3:5, n=lod ? 5:7
  // La porzione verniciata finisce nel puntale di acciaio brunito.
  profilo([[1050,5.2],[58,D.r*1000]],lati,vernice,1)
  profilo([[1100,1.55],[1050,5.2]],lati,nero,2)
  // Una gola sotto l'indice, un arresto per il palmo e una testa smussata.
  // Nella coppia da trasporto le due teste hanno il fermo più stretto.
  const spalla=b.coppia?17.4:22.2, sommo=b.coppia?15:17
  const manico=lod ? [[81,8],[60,15.35],[-60,17.35],[-81,spalla],[-89,sommo]] :
    [[86,8],[77,16.5],[60,15],[-60,16.65],[-74,spalla],[-85,spalla*.96],[-90,sommo]]
  profilo(manico,n,k=>k===0||k===manico.length-2?vernice:nero,z=>z===nero?0:1)
  chiudiManopola(B,n,d)
  const R=D.rotella*1000
  if(lod){
    // Una coppetta piena tra fusto e bordo evita anelli sospesi da lontano.
    const scarto=b.coppia && i ? 14:0
    profilo([[1008-scarto,5],[1000-scarto,R+3]],5,nero,1)
  }else{
    // Tre razze, mozzo e bordo stampato. Il bordo è largo 7 mm.
    profilo([[1022,5],[1000,11],[978,5.5]],4,nero,1)
    profilo([[1004,R-4],[1006,R+3],[999,R-4]],9,nero,1)
    for(let j=0;j<3;j++){
      const t=2*PI*j/3-PI/2
      griglia(B,1,1,(k,l,v)=>{
        const x=k?R:6, z=(l?1:-1)*(k?5:3.7)
        punto(v,x*cos(t)-z*sin(t),k?1002:1000,x*sin(t)+z*cos(t))
      },vernice,null,1,false)
    }
  }
  fettuccia(B,b,J,i,lod,griglia,nero)
}
