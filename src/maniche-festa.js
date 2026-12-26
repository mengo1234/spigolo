// Posizioni nella posa di riposo comune, prima delle differenze di statura.
// L'asse della manica va dal gomito al polso sinistro, specchiato a destra.
import { Vector3 } from 'three'
import { PASSO, SCALA } from './capelli.js'

const sale=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const polso=new Vector3(), asse=new Vector3()
const alto=new Vector3(), lato=new Vector3()

// L'inserto elastico copre l'apertura della manica. Profilo in mm
// lungo l'avambraccio e sui due assi del polso, con risvolto verso l'interno.
const vicino=[
  [-36,26,34],[-29,30,40],[-17,29,39],[-11,28,38],
  [-9,28.8,38.8],[-6.5,28.7,38.7],[-5,27,37],[-5.5,23,32],[-10,18,24]
]
const medio=[vicino[0],vicino[2],vicino[5],vicino[8]]
// Il piumino intermedio ha l'orlo aperto: il risvolto si allarga
// all'interno sotto la trapunta, come una cucitura di unione.
const trapunta=[[-33,42,49],vicino[2],vicino[5],vicino[8]]
function forma(guanto,liv,profilo=liv?medio:vicino) {
  const m=liv?9:16
  const n=2*(m+1)*profilo.length, ind=[]
  const buffer=new ArrayBuffer(n*PASSO), i16=new Int16Array(buffer), u8=new Uint8Array(buffer), i8=new Int8Array(buffer)
  const p=new Vector3(),norm=new Vector3()
  let k=0
  for(const s of [1,-1]) {
    const br=s>0?16:35
    for(let j=0;j<profilo.length;j++) {
      const [d,a,b]=profilo[j], dr=guanto?4:0
      const prima=profilo[Math.max(0,j-1)],dopo=profilo[Math.min(profilo.length-1,j+1)]
      const lungo=dopo[0]-prima[0],da=dopo[1]-prima[1],db=dopo[2]-prima[2]
      for(let z=0;z<=m;z++,k++) {
        const t=z/m*Math.PI*2, x=Math.cos(t), y=Math.sin(t)
        p.copy(polso).addScaledVector(asse,d*.001)
          .addScaledVector(alto,(a+dr)*x*.001)
          .addScaledVector(lato,((b+dr)*y-3)*.001)
        norm.copy(asse).multiplyScalar(-da*x*x-db*y*y)
          .addScaledVector(alto,largo(a,b,dr)*x*lungo)
          .addScaledVector(lato,y*lungo).normalize()
        p.x*=s
        norm.x*=s
        const o=k*PASSO,h=o>>1
        for(let l=0;l<3;l++) {
          i16[h+l]=Math.round(p.getComponent(l)/SCALA)
          i8[o+6+l]=Math.round(norm.getComponent(l)*127)
        }
        // Strato 13, pezzo 4. La stessa trama a coste dei polsi della tuta.
        i16[h+5]=Math.round((4+.02+.96*z/m)/8*65535)
        i16[h+6]=Math.round((d+45)*65535/2000)
        u8[o+14]=br; u8[o+15]=br+1
        u8[o+19]=Math.round(180*sale(-58,7,d))
        u8[o+18]=255-u8[o+19]
        if(z&&j){
          const a=k-1,b=k-m-1,c=b-1
          if(s>0)ind.push(c,b,k,c,k,a)
          else ind.push(c,k,b,c,a,k)
        }
      }
    }
  }
  return {i16,i8,u8,i:new Uint16Array(ind),n,m:ind.length,v0:0,i0:0,strato:13}
}
const largo=(a,b,d)=>(b+d)/(a+d)
export function polsini(riposo,nessuno) {
  polso.fromArray(riposo[17])
  asse.fromArray(riposo[16]).sub(polso).negate().normalize()
  alto.set(0,0,1).cross(asse).normalize()
  lato.crossVectors(asse,alto)
  const sottile=forma(false,0)
  return {
    sottoTrapunta:[sottile,forma(false,1,trapunta),nessuno,nessuno],
    sottoGuanto:[forma(true,0),forma(true,1),nessuno,nessuno],
    sottoManica:[sottile,forma(false,1),nessuno,nessuno]
  }
}

// La mano trascina un po' l'orlo e il polso, mai la cerniera col pollice.
// Anche i vertici della linguetta si muovono come quelli sotto di loro.
export function pesaManica(x,y,z,id,w,j) {
  if(Math.abs(x)<.31) return
  const u=(Math.abs(x)-polso.x)*asse.x+(y-polso.y)*asse.y+(z-polso.z)*asse.z
  if(u<-.31) return
  const br=x<0?35:16
  let omero=0, extra=0, aiuto=0
  for(let i=j;i<j+4;i++) {
    if(id[i]===br-1)omero+=w[i]
    else if(id[i]!==br&&w[i]>extra){extra=w[i];aiuto=id[i]}
  }
  const curva=255*(1-sale(-.368,-.167,u))
  const piega=sale(-.31,-.207,u)
  omero=Math.round(omero+(curva-omero)*piega)
  extra=Math.min(255-omero,Math.round(extra*(1-piega)))
  const mano=Math.round(91*sale(-.104,-.010,u))
  id[j]=br; id[j+1]=br+1; id[j+2]=br-1
  id[j+3]=aiuto
  w[j]=255-mano-omero-extra; w[j+1]=mano; w[j+2]=omero; w[j+3]=extra
}
