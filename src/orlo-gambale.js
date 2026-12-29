// La tavola trattiene il gambale contro lo spoiler. Quando il ginocchio
// avanza, la tibia e il centro del collare non coincidono più. L'orlo
// scorre di questa differenza, lasciando intatte caviglia e ginocchio.
import { Vector3, Matrix3 } from 'three'

const centro=new Vector3(), asse=new Vector3(), spazio=new Matrix3()

// Il punto che preme di più è l'anello per tirare su lo scarpone.
// Cerchiamo una sola volta l'estremo della fascetta sul modello indossato
// e leggiamo i pesi effettivi della sua flessione.
const tiranti=new WeakMap()
function tirante(forma) {
  if(!tiranti.has(forma)) {
    const {position:p,skinWeight:w}=forma.attributes
    let j=0
    for(let i=1;i<p.count;i++) if(p.getZ(i)>p.getZ(j)) j=i
    tiranti.set(forma,{p:new Vector3().fromBufferAttribute(p,j),w:w.getY(j)})
  }
  return tiranti.get(forma)
}

export function appoggiaOrlo(A,i,P,scarpa) {
  if(!A?.dentro || !A.snodi?.uOrlo || !scarpa.maglia.geometry.attributes.position) return
  const g=A.gambe[i],u=A.snodi.uOrlo.value,delta=u[i],retro=u[2+i],verso=u[4+i]
  const {perno,gamba}=scarpa
  // Centro del collare sei centimetri sopra l'elastico, nello spazio
  // del personaggio. Le due rotazioni includono guardia e flessione.
  centro.set(0,.246,.055).sub(perno).applyQuaternion(gamba.quaternion).add(gamba.position)
    .applyQuaternion(P.quaternion).add(P.position)
  asse.subVectors(g.ginocchio,g.caviglia).normalize()
  delta.subVectors(centro,g.caviglia)
  delta.addScaledVector(asse,-delta.dot(asse)).clampLength(0,.057)
    .applyMatrix3(spazio.setFromMatrix4(A.dentro))
  const {p,w}=tirante(scarpa.maglia.geometry)
  retro.copy(p).sub(perno).applyQuaternion(gamba.quaternion).add(gamba.position)
    .lerp(p,1-w).applyQuaternion(P.quaternion).add(P.position).applyMatrix4(A.dentro)
  verso.set(0,0,1).applyQuaternion(gamba.quaternion).applyQuaternion(P.quaternion)
    .applyMatrix3(spazio).normalize()
}

export function liberaOrlo(A) {
  const d=A?.snodi?.uOrlo?.value
  if(d)for(const v of d)v.set(0,0,0)
}

// Soltanto i pantaloni scendono sotto queste quote nel modello a riposo.
// Stessa operazione sul materiale e sulla sua ombra, subito dopo le ossa.
export const ORLO_GAMBALE=`
if(position.y<.406 && dot(uOrlo[4],uOrlo[4])>.5){
  int latoOrlo=position.x<0.?1:0;
  transformed+=(1.-smoothstep(.256,.406,position.y))*uOrlo[latoOrlo];
  vec3 dOrlo=transformed-uOrlo[2+latoOrlo], dietroOrlo=uOrlo[4+latoOrlo];
  float hOrlo=dot(dOrlo,dietroOrlo);
  vec3 distOrlo=dOrlo-dietroOrlo*hOrlo;
  float presaOrlo=(1.-smoothstep(.00054,.0045,dot(distOrlo,distOrlo)))*smoothstep(-.075,-.04,hOrlo);
  transformed+=dietroOrlo*presaOrlo*clamp(.007-.87*hOrlo,0.,.037);
}
// Il bordo rigido dello scarpone preme sul fianco quando la tibia si
// inclina di lato e in avanti. La tavola ha il proprio appoggio sopra.
if(position.y>.216 && position.y<.37 && dot(uOrlo[4],uOrlo[4])<.5){
  mat3 tibia=mat3(bindMatrixInverse)*mat3(boneMatX);
  float lato=sign(position.x);
  float y=position.y;
  float x=abs(position.x)-.112;
  float z=position.z;
  float carico=smoothstep(.30,.52,lato*tibia[0].y)*smoothstep(.20,.42,-tibia[2].y);
  float fascia=smoothstep(.216,.244,y)*(1.-smoothstep(.266,.304,y));
  float collare=smoothstep(.226,.301,y)*(1.-smoothstep(.327,.37,y));
  float laterale=smoothstep(.002,.047,x);
  float agio=.006*fascia*smoothstep(.0,.034,-z)+.019*collare*carico*laterale;
  transformed+=tibia*vec3(lato*x,0.,z)*agio/max(.065,length(vec2(x,z)));
}
`
