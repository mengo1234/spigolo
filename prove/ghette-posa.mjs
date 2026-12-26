// Parte di piega() che interessa gli ultimi centimetri del tessuto
// asciutto, senza vento. Il disegno conserva le coordinate prima del taglio.
import { Vector3 } from 'three'
export function stoffaInPosa(A,misure,appoggia=false) {
  const M=A.maglia,D=M.geometry.attributes.disegno
  const q=new Vector3(),normale=new Vector3(),d=new Vector3()
  let y0=Infinity
  for(let i=0;i<D.count;i++) if(D.getW(i)<.5)y0=Math.min(y0,D.getY(i))
  const liscio=(a,b,x)=>{
    const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)
  }
  const gob=(d,w)=>Math.exp(-((d/w)**2))
  const cresta=a=>Math.sin(a)*(1.35-.35*Math.abs(Math.sin(a)))
  const calfo=M.skeleton.boneInverses[14].clone().invert().elements[14]
  return function inPosa(j,G,W){
    const x=D.getX(j), y=D.getY(j), z=D.getZ(j), ax=Math.abs(x), s=x<0?-1:1
    const n=1.7*Math.sin(x*27+z*19)*Math.sin(y*17+z*11+1.3)
    const l=x<0?1:0, g=A.gin.value.getComponent(l), u=A.fletti.value.getComponent(l)
    const o=y-y0+.005*Math.sin(x*61+1.1*s)+.004*Math.sin(z*47+s)
    const dv=liscio(-.03,.06,z-calfo)
    const h=(.35+.65*g)*.0042*cresta((y-s*z*.35)*128+n)*gob(y-misure.caviglia-.2,.05)
      +dv*(.62+.5*u+.25*g)*(.0095*gob(o-.088,.018)-.0072*gob(o-.056,.013)+.0082*gob(o-.030,.014)-.004*gob(o-.008,.01))
      +(1-dv)*.0058*cresta(o*96+1.4*n+ax*30)*gob(o-.055,.045)
      +.0042*Math.sin(Math.atan2(z-calfo-.01,ax-.112)*5+2*s)*(1-liscio(0,.055,o))
    q.fromBufferAttribute(G.attributes.position,j).addScaledVector(normale.fromBufferAttribute(G.attributes.normal,j),h)
    q.y+=(1-liscio(0,.11,y-y0))*(-.017+.022*liscio(-.05,.07,z-calfo))
    M.applyBoneTransform(j,q)
    const correzione=A.snodi.uOrlo?.value
    if(appoggia && correzione && correzione[4].lengthSq()>.5 && G.attributes.position.getY(j)<.406) {
      q.addScaledVector(correzione[l],1-liscio(.256,.406,G.attributes.position.getY(j)))
      const dietro=correzione[4+l]
      d.subVectors(q,correzione[2+l])
      const h=d.dot(dietro)
      d.addScaledVector(dietro,-h)
      const presa=(1-liscio(.00054,.0045,d.lengthSq()))*liscio(-.075,-.04,h)
      q.addScaledVector(dietro,presa*Math.min(.037,Math.max(0,.007-.87*h)))
    }
    return q.applyMatrix4(W)
  }
}
