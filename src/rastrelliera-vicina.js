// Sagome, leve e attacchi del giocatore riadattati agli ingombri delle rastrelliere.
// L'officina li monta solo quando ci si avvicina. Si riusa la grafica della versione lontana.
import { lunghezzaAsse } from './appoggio-rastrelliera.js'
import * as T from 'three'
import { coloriRastrelliera } from './sci-fermi.js'
import { SCI, TAVOLE } from './attrezzi-grafiche.js'
import { geometriaGente } from './attrezzi-gente.js'
import { geometriaBastone } from './attacchi.js'
import { COSA, Officina, unite } from './attrezzi-forme.js'

const aste = ['nerofumo', 'cristallo', 'brace']
const colori = [[0x17191e,0xff8a1c],[0xd9dde2,0x1f7fb8],[0xb3202a,0xf2efe6]]

function laccio(colore) {
  // La fettuccia è sospesa alla testa del manico, le due facce si torcono nel ritorno.
  const curva = new T.CatmullRomCurve3([
    [.021,.075,0],[.049,.056,.009],[.074,-.028,.018],[.073,-.097,.021],
    [.053,-.127,.02],[.037,-.108,.011],[.034,-.037,-.007],[.036,.05,-.005],[.021,.075,0]
  ].map(([x,y,z])=>new T.Vector3(x,y,z)))
  const o = new Officina(1)
  const punti=curva.getPoints(32), sezione=[[-.008,-.0013],[.008,-.0013],[.008,.0013],[-.008,.0013]]
  const pos=[],id=[]
  for(let i=0;i<punti.length;i++){
    const t=i/(punti.length-1)
    const asse=curva.getTangent(t)
    const corto=new T.Vector3().crossVectors(asse,new T.Vector3(0,0,1)).normalize().applyAxisAngle(asse,1.3*Math.sin(t*Math.PI)-.5)
    const largo=new T.Vector3().crossVectors(corto,asse)
    for(const [x,y] of sezione) pos.push(...punti[i].clone().addScaledVector(largo,x).addScaledVector(corto,y).toArray())
    if(i>0)for(let k=0;k<4;k++){
      const a=4*(i-1)+k, b=4*(i-1)+(k+1)%4
      id.push(a,a+4,b,b,a+4,b+4)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(id)
  g.computeVertexNormals()
  o.aggiungi(pos,g.attributes.normal.array,id,COSA.stoffa,0x262832)
  o.scatola(.014,.013,.024,COSA.gomma,0x191c21,.039,.043,.001)
  o.scatola(.002,.006,.02,COSA.vernice,colore,.046,.043,.001)
  return o.geometria()
}

function bastoncini(i) {
  const [colore,segno]=colori[i], v=new T.Color(colore), s=new T.Color(segno)
  const g=geometriaBastone(aste[i],0)
  const {color,position,strato}=g.attributes
  for(let j=0;j<position.count;j++){
    if(strato.getX(j)!==COSA.vernice) continue
    const y=position.getY(j)
    const c=y>-.20 || Math.abs(y+.66)<.02 ? s : v
    color.setXYZ(j,c.r,c.g,c.b)
  }
  return unite([-1,1].map(l=>{
    const a=unite([g,laccio(segno)])
    a.rotateY(l===1?0:Math.PI).rotateZ(.025*l)
    a.computeBoundingBox()
    a.translate(.036*l,-a.boundingBox.min.y,.013*l)
    return a
  }))
}

function lamina(tipo) {
  const tavola=tipo.startsWith('tavola') || tipo==='snow'
  const n=Number(tipo.at(-1))||0, larghezza=tavola ? .292:.124
  const lungo=lunghezzaAsse(tipo)
  // Clonare prima di cambiare: lo stesso stampo serve agli sciatori in movimento.
  const id=tavola?'t-cresta':'cristallo'
  const g=geometriaGente(id,'vicino').clone()
  // Si conservano solo due stampi nell'officina, indipendentemente dal numero di livree.
  const origine=(tavola ? TAVOLE : SCI)[id], tinte=coloriRastrelliera(n,tavola)
  const coppie=Object.keys(tinte).map(k=>[new T.Color(origine[k]),new T.Color(tinte[k])])
  const colore=g.attributes.color
  g.computeBoundingBox()
  const {position:p,normal,uv,strato}=g.attributes
  const {min,max}=g.boundingBox
  const mezza=lungo/2, inizio=tavola ? .5+n*.125:n*.0625, passo=tavola ? .125:.0625
  for(let i=0;i<p.count;i++){
    // Si allungano solo spatola e coda. La piastra resta centrata sullo scarpone.
    const z=p.getZ(i), a=Math.abs(z), rigido=tavola ? .42:.30
    const k=a<rigido?1:(mezza-rigido)/((z<0?-min.z:max.z)-rigido)
    const q=Math.sign(z)*(a<rigido?a:rigido+k*(a-rigido))
    p.setXYZ(i,p.getX(i),p.getY(i)-.020,q)
    const nx=normal.getX(i),ny=normal.getY(i),nz=normal.getZ(i)/k
    const f=Math.hypot(nx,ny,nz)||1
    normal.setXYZ(i,nx/f,ny/f,nz/f)
    const str=strato.getX(i)
    for (const [prima,dopo] of coppie) {
      if (Math.abs(colore.getX(i)-prima.r)+Math.abs(colore.getY(i)-prima.g)+Math.abs(colore.getZ(i)-prima.b)<.004) {
        colore.setXYZ(i,dopo.r,dopo.g,dopo.b)
        break
      }
    }
    if(str===COSA.grafica || str===COSA.soletta){
      const dorso=str===COSA.grafica
      const u=T.MathUtils.clamp(.5+(dorso?-1:1)*p.getX(i)/larghezza*.98,.02,.98)
      const v=T.MathUtils.clamp(.5+q/lungo,.004,.996)
      uv.setXY(i,inizio+passo*u,(dorso ? .5:0)+v*.5)
    }
  }
  g.computeBoundingBox()
  g.computeBoundingSphere()
  return g
}

export function costruisciRastrelliera(tipo) {
  const g=tipo.startsWith('bastoncini')?bastoncini(+tipo.at(-1)):lamina(tipo)
  g.userData.zone=[]
  g.morphAttributes={position:[],normal:[]}
  return g
}
