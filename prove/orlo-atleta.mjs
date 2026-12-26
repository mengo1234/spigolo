// node prove/orlo-atleta.mjs — taglio, rinforzi e appoggio sulla ghetta.
// Confronto in posa della stessa tuta con e senza il taglio di orloAtleta.
import assert from 'node:assert/strict'
import { Matrix4, Vector3, Triangle } from 'three'
import { tu,posaIdeale } from './giocatore-nodo.mjs'
const {atleta}=await import('../strumenti/tute-officina.mjs')
const {caricaPezze,foderaAtleta}=await import('../src/tute-dettagli.js')
const {PENDE_SCI,CAVIGLIA_TAVOLA}=await import('../src/scarponi.js')
const {Posa}=await import('../src/tavola-posa.js')
const {Anima}=await import('../src/anima.js')
const {caratteri}=await import('../src/attrezzatura.js')
const {orloAtleta}=await import('../src/orlo-atleta.js')
const V=(...q)=>new Vector3(...q)
const A=tu.atleta,M=A.maglia,g=M.geometry
const {g:prima,vertici,misure}=atleta(), pezze=await caricaPezze('atleti/')
foderaAtleta(prima,pezze.atleta)
const base=prima.clone()
const cpu=performance.now()
orloAtleta(base)
const costo=performance.now()-cpu
console.log('Durata taglio condiviso',costo.toFixed(2),'ms')
assert.deepEqual(g.index.array,prima.index.array)
for(const [nome,a] of Object.entries(g.attributes)){
  assert.deepEqual(a.array,base.attributes[nome].array)
  if(nome!=='position' && nome!=='normal')assert.deepEqual(a.array,prima.attributes[nome].array)
}
const D=g.attributes.disegno, P=g.attributes.position
const primaP=prima.attributes.position, punta=V(), parte=V(), normale=V(), q=V()
let y0=Infinity, bassi=0, inserti=0
const campioni=[[],[]]
for(let j=0;j<D.count;j++){
  const delta=punta.fromBufferAttribute(P,j).distanceTo(parte.fromBufferAttribute(primaP,j))
  if(D.getW(j)>.5 || parte.y>=.302){assert.equal(delta,0);continue}
  assert(delta<.025)
  if(j<vertici)bassi++;else inserti++
  assert(Math.abs(normale.fromBufferAttribute(g.attributes.normal,j).length()-1)<1e-5)
  y0=Math.min(y0,D.getY(j))
  if(D.getY(j)<.219)campioni[D.getX(j)<0?1:0].push(j)
}
console.log('Vertici del taglio',bassi,'rinforzi',inserti)
assert(inserti>950 && bassi>1500)
const t0=new Triangle(), t1=new Triangle()
let orientamento=1, area=1, facce=0
for(let j=0;j<g.index.count;j+=3){
  const a=g.index.getX(j), b=g.index.getX(j+1), c=g.index.getX(j+2)
  if(primaP.getY(a)>.305 && primaP.getY(b)>.305 && primaP.getY(c)>.305)continue
  t0.setFromAttributeAndIndices(primaP,a,b,c)
  t1.setFromAttributeAndIndices(P,a,b,c)
  if(t0.getArea()<1e-12)continue
  area=Math.min(area,t1.getArea()/t0.getArea())
  orientamento=Math.min(orientamento,t0.getNormal(punta).dot(t1.getNormal(parte)))
  facce++
}
assert(area>.60 && orientamento>.70,'il taglio schiaccia o rivolta un triangolo')
console.log('Facce',facce,'rapporto minimo aree',area.toFixed(3),'minimo coseno',orientamento.toFixed(3))
// In caso di cache parziale lo stesso taglio deve vestire il capo semplice.
const sola=atleta().g
foderaAtleta(sola,undefined)
orloAtleta(sola)
assert.deepEqual(sola.attributes.position.array,P.array.subarray(0,vertici*3))

// Parte di piega() che interessa gli ultimi centimetri del tessuto
// asciutto, senza vento. Il disegno conserva le coordinate prima del taglio.
const liscio=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const gob=(d,w)=>Math.exp(-((d/w)**2))
const cresta=a=>Math.sin(a)*(1.35-.35*Math.abs(Math.sin(a)))
const calfo=M.skeleton.boneInverses[14].clone().invert().elements[14]
function inPosa(j,G,W){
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
  return M.applyBoneTransform(j,q).applyMatrix4(W)
}

const misurePer={}
const direzioni=Array.from({length:24},(_,j)=>[Math.cos(j*Math.PI/12),Math.sin(j*Math.PI/12)])
function misura(nome,tavola=null){
  tu.gruppo.updateMatrixWorld(true)
  for(const i of [0,1]){
    const scarpa=tavola ? tavola.scarponi[i] : tu.piedi[i].userData.scarpa
    const W=scarpa.gamba.matrixWorld.clone()
    if(tavola) W.multiply(new Matrix4().makeTranslation(0,.186-CAVIGLIA_TAVOLA.y,.055-CAVIGLIA_TAVOLA.z))
    else W.multiply(new Matrix4().makeRotationX(-PENDE_SCI))
    W.invert().multiply(M.matrixWorld)
    for(const G of [prima,g]){
      const chi=nome+(G===g?' dopo':' prima')
      const R=misurePer[chi]??={gambe:0,sbalzo:0,quotaBassa:99,quotaAlta:-99,anteriore:0,laterale:0,copertura:99}
      const settori=new Array(24).fill(-1)
      for(const j of campioni[i]){
        const v=inPosa(j,G,W)
        assert(Number.isFinite(v.x+v.y+v.z))
        const f=Math.atan2(v.z,v.x)
        const r=Math.hypot(v.x,v.z)
        // Sezione di riferimento della ghetta a 4 cm sopra il perno.
        const atteso=1/Math.hypot(Math.cos(f)/.082,Math.sin(f)/(v.z<0 ? .096 : .086))
        R.sbalzo=Math.max(R.sbalzo,r-atteso)
        R.anteriore=Math.max(R.anteriore,-v.z)
        R.laterale=Math.max(R.laterale,Math.abs(v.x))
        if(D.getY(j)<.193){
          for(let k=0;k<direzioni.length;k++){
            const [x,z]=direzioni[k]
            settori[k]=Math.max(settori[k],x*v.x+z*v.z)
          }
          R.quotaBassa=Math.min(R.quotaBassa,v.y)
          R.quotaAlta=Math.max(R.quotaAlta,v.y)
        }
      }
      R.copertura=Math.min(R.copertura,...settori)
      R.gambe++
    }
  }
}

for(const e of [0,-15,15,-32,32,-48,48,-55,55]){
  tu.applica(posaIdeale(e))
  misura('sci')
}
const tavola=new Posa(tu)
await caratteri
for(const guardia of ['regular','goofy']){
  const a=new Anima()
  a.gioco=true
  for(let i=0;i<80;i++){
    const e=50*Math.sin(i*Math.PI/36)
    const d={guardia,attrezzo:'tavola',spigolo:e,piega:e*.8,aria:0,vy:0,y:0,terreno:()=>0,v:11,trav:0}
    const p={...a.passo(posaIdeale(e),d,1/60),tempo:i/60}
    tavola.applica(p,d,1/60)
    if(i%5===0)misura(guardia,tavola.T)
  }
}
console.log('Distanze in mm')
console.table(Object.fromEntries(Object.entries(misurePer).map(([nome,r])=>[nome,
  Object.fromEntries(Object.entries(r).map(([k,v])=>[k,k==='gambe'?v:+(1000*v).toFixed(2)]))
])))
for(const nome of ['sci','regular','goofy']){
  const a=misurePer[nome+' prima'], b=misurePer[nome+' dopo']
  assert(a.gambe===b.gambe && b.gambe>16)
  assert(a.sbalzo-b.sbalzo>.016 && b.sbalzo<(nome==='sci' ? .031 : .05))
  assert(a.anteriore-b.anteriore>.015 && a.laterale-b.laterale>.01)
  assert(b.quotaAlta<.065 && b.quotaBassa>-.025)
  assert(b.copertura>.05)
}
