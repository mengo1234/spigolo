// node prove/orlo-atleta.mjs — taglio, rinforzi e appoggio sulla ghetta.
// Confronto in posa della stessa tuta con e senza il taglio di orloAtleta.
import assert from 'node:assert/strict'
import { Matrix4, Vector3, Triangle } from 'three'
import { stoffaInPosa } from './ghette-posa.mjs'
import { tu,posaIdeale } from './giocatore-nodo.mjs'
const {atleta}=await import('../strumenti/tute-officina.mjs')
const {caricaPezze,foderaAtleta}=await import('../src/tute-dettagli.js')
const {PENDE_SCI,CAVIGLIA_TAVOLA}=await import('../src/scarponi.js')
const {Posa}=await import('../src/tavola-posa.js')
const {Anima}=await import('../src/anima.js')
const {caratteri}=await import('../src/attrezzatura.js')
const {infittisci}=await import('../src/infittisci.js')
const {orloAtleta}=await import('../src/orlo-atleta.js')
const V=(...q)=>new Vector3(...q)
const A=tu.atleta,M=A.maglia,g=M.geometry
const {g:prima,vertici,misure}=atleta(), pezze=await caricaPezze('atleti/')
foderaAtleta(prima,pezze.atleta)
const base=prima.clone()
const cpu=performance.now()
orloAtleta(base)
const costo=performance.now()-cpu
// il gioco poi liscia e infittisce spalle e maniche: lo stesso sui due capi, così il confronto resta sull'orlo
infittisci(base); infittisci(prima)
console.log('Durata taglio condiviso',costo.toFixed(2),'ms')
// deepEqual su centomila numeri diversi riempie la memoria per scrivere il messaggio: si confronta a mano
const uguali=(a,b,e=0)=>{ if(a.length!==b.length)return false; for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>e)return false; return true }
assert(uguali(g.index.array,prima.index.array),'triangoli')
for(const [nome,a] of Object.entries(g.attributes)){
  assert(uguali(a.array,base.attributes[nome].array),nome)
  if(nome!=='position' && nome!=='normal')assert(uguali(a.array,prima.attributes[nome].array),nome+' prima')
}
const D=g.attributes.disegno, P=g.attributes.position
const primaP=prima.attributes.position, punta=V(), parte=V(), normale=V()
let bassi=0, inserti=0
const campioni=[[],[]]
for(let j=0;j<D.count;j++){
  const delta=punta.fromBufferAttribute(P,j).distanceTo(parte.fromBufferAttribute(primaP,j))
  if(D.getW(j)>.5 || parte.y>=.302){assert.equal(delta,0);continue}
  assert(delta<.025)
  if(j<vertici)bassi++;else inserti++
  assert(Math.abs(normale.fromBufferAttribute(g.attributes.normal,j).length()-1)<1e-5)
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
orloAtleta(sola); infittisci(sola)
assert(uguali(sola.attributes.position.array.subarray(0,vertici*3),P.array.subarray(0,vertici*3),2e-3),'il capo semplice ha un altro taglio') // 2 mm: senza fodera la spalla si liscia un filo diversa

const inPosa=stoffaInPosa(A,misure)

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
