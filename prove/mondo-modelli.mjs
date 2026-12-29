// node prove/mondo-modelli.mjs
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { pantalone } from '../src/pantaloni-sagome.js'

const V=(...a)=>new Vector3(...a)
// Le due sezioni misurate sono campioni esatti della tabella.
function tab(T,t){
  const b=T.findIndex(r=>r[0]>=t), a=Math.max(0,b-1)
  const k=b ? (t-T[a][0])/(T[b][0]-T[a][0]) : 0
  return [1,2].map(j=>T[a][j]+k*(T[b][j]-T[a][j]))
}

// Tibie verticali e anche arretrate. Compensa i 15 mm del gambale
// per isolare la flessione dalla rotazione dello scarpone.
function misura(gradi,tavola,lod,i){
  const a=gradi*Math.PI/180, coscia=V(0,-Math.cos(a),Math.sin(a))
  const su=V(0,1,0), ginocchia=[.1,-.1].map(x=>V(x,.46,0))
  const anche=ginocchia.map(p=>p.clone().addScaledVector(coscia,-.45).addScaledVector(su,-.03))
  const piedi=ginocchia.map(p=>({p:V(p.x,0,.015),q:new Quaternion()}))
  const J={su,assB:V(1,0,0),ginocchia,anche,piedi,anca:anche[0].clone().lerp(anche[1],.5)}
  const {tagli,lati,punto}=pantalone(J,{tavola},i,lod,tab)
  function scarto(u,asse){
    const est=V(), int=V(), j=lati/4
    punto(tagli.indexOf(u),i ? 3*j : j,est)
    punto(tagli.indexOf(u),i ? j : 3*j,int)
    return 1000*est.sub(int).dot(asse)
  }
  return [scarto(.5,coscia),scarto(.61,V(0,-1,0))]
}

for(const tavola of [false,true])for(const lod of [0,1])for(const i of [0,1]){
  const serie=[0,30,60,90,120].map(a=>misura(a,tavola,lod,i))
  if(!i && !lod)console.log(tavola?'tavola':'sci',serie.map(r=>r.map(x=>+x.toFixed(2))))
  for(const x of serie[0])assert(Math.abs(x)<.01,'Piega obliqua a riposo, mm '+x)
  for(let k=1;k<serie.length;k++){
    const [sopra,sotto]=serie[k]
    assert(sopra>serie[k-1][0] && sotto<serie[k-1][1],'La piega deve convergere sul fianco esterno')
    assert(sopra<14 && sotto> -19,'Escursione eccessiva')
  }
}
