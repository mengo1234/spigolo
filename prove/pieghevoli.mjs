// node prove/pieghevoli.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali, tavolo } from '../src/edile.js'
import { Mobili } from '../src/mobili.js'
import { terrazza } from '../src/terrazza.js'
import { atletiPronti } from '../src/atleta.js'
import { STRATI } from '../src/disegni-misure.js'

await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElement:()=>({getContext:()=>ctx})}

const V=T.Vector3, opaco=new T.MeshBasicMaterial({side:T.DoubleSide})
const M=materiali(), lati=[-1,1]
const vicino=(a,b)=>Math.abs(a-b)<2e-6
let sonde=0, mobili=0, rotti=0
function quote(p,x,z) {
  sonde++
  return new T.Raycaster(new V(x,1.3,z),new V(0,-1,0)).intersectObject(p,true).map(f=>f.point.y)
}
function misura(p,panca,dettaglio) {
  const H=panca ? .466 : .783, n=panca ? 2 : 3, P=panca ? .25 : .52
  const t=panca ? .032 : .035
  for(let k=0;k<n;k++) for(const x of [-1.08,-.43,.025,.345,.9,1.08]) {
    const y=quote(p,x,P*((k+.5)/n-.5))[0]
    assert(vicino(y,H),'Asse fuori quota '+y)
  }
  for(const s of lati) for(const l of lati) {
    const x=l*(panca ? .8 : .82)
    const piede=quote(p,x,s*(panca ? .11 : .22)).at(-1)
    assert(vicino(piede,0),'Piedino a quota '+piede)
    const punti=[x]
    if(dettaglio) punti.push(x-l*(panca ? .22 : .34))
    for (const u of punti) {
      const q=quote(p,u,s*.043)
      assert(q.filter(v=>vicino(v,H-t)).length>=2,'Staffa staccata '+q)
    }
    const testa=quote(p,x,s*P*(.5-.5/n))[0]
    assert(testa>H&&testa<H+.001,'Vite staccata o incassata '+testa)
  }
}
// Un gruppo per ciascun materiale della fabbrica. L'ombra a terra rimane
// in sede. Invertiamo l'ordine quando spacchiamo il mobile in tre parti.
function prova(dettaglio,seme,panche,giro,rompi) {
  const C=new Cantiere()
  C.in=function(g,f){if(g!==1)Cantiere.prototype.in.call(this,g,f)}
  if(dettaglio) C.fini=2
  tavolo(C,M,{x:seme-900,z:4.3,y:0,tipo:'birra',panche,giro,gente:0,seme})
  const {maglie,terra}=C.chiudi(), R=new T.Group()
  R.userData.terra=terra
  let teste=0, totale=0
  for(const {v,tipo} of maglie) if(tipo==='muratura') {
    assert(v.every(Number.isFinite))
    const a=new V(), b=new V(), c=new V()
    for(let i=0;i<v.length;i+=39) {
      a.fromArray(v,i); b.fromArray(v,i+13).sub(a); c.fromArray(v,i+26).sub(a)
      assert(b.cross(c).lengthSq()>1e-17,'Triangolo degenere a '+a.toArray())
      if(v[i+12]===STRATI.testa) teste++
      for(let j=i+1;j<i+39;j+=13) assert(v[j]>=-1e-6,'Attraversamento del pavimento')
    }
    const inter=new T.InterleavedBuffer(v,13), g=new T.BufferGeometry()
    for (const [nome,n,da] of [['position',3,0],['normal',3,3],['uv',2,6]])
      g.setAttribute(nome,new T.InterleavedBufferAttribute(inter,n,da))
    g.setIndex(Array.from({length:v.length/13},(_,i)=>i))
    R.add(new T.Mesh(g,opaco))
    totale+=v.length/39
  }
  assert.equal(R.children.length,dettaglio ? 1 : 2)
  assert(totale<=(dettaglio ? 2010 : 652))
  if(dettaglio) assert.equal(teste,4*(panche===2 ? 7 : 5))
  const m=new Mobili({scena:new T.Scene()})
  m.aggiungi(R)
  const lista=m.gruppi[0].pezzi
  assert.equal(lista.length,panche===2 ? 3 : 2)
  let presi=0
  for(const q of rompi ? lista.reverse() : lista) {
    const panca=q.o.tipo==='panca'
    assert(q.o.birra)
    assert.equal(q.T.massa(q.o),panca ? 9 : 26)
    const {pezzi,giri}=m.estrai(q,rompi ? q.T.parti(q.o) : null)
    presi+=giri.reduce((s,[,f])=>s+f.length/5,0)
    assert.equal(pezzi.length,rompi ? 3 : 1)
    if(rompi) rotti++
    else { misura(pezzi[0],panca,dettaglio); mobili++ }
  }
  assert.equal(presi,totale,'Facce staccate dal telaio')
  for(const o of R.children) assert(o.geometry.index.array.every(k=>k===0))
  return totale
}
const costi=new Set()
for (const dettaglio of [false,true]) for (const seme of [894.7,905.3]) {
  for (const panche of [2,-1,1]) for(const rotto of [false,true]) {
    const n=prova(dettaglio,seme,panche,panche===2 ? 0 : .47,rotto)
    if (panche===2) costi.add(n)
  }
}

const {S}=terrazza("Ratschingser Stub'n",15.5,12.5,()=>-.18)
const fondo={casco0:.128,casco1:.128,casco2:.128,boccale:.063,bombardino:.051,grappino:.031,guanti0:0,guanti1:0,posacenere:0,piatto:0}
const tavoli=S.piani.filter(q=>q.w===2.2&&q.d===.52&&q.z===4.3)
assert.equal(tavoli.length,2)
let posati=0
for(const p of tavoli) {
  assert.equal(p.y,.783)
  const fermi=S.fermi.filter(q=>Math.abs(q.x-p.x)<p.w/2&&Math.abs(q.z-p.z)<p.d/2)
  assert.equal(fermi.filter(q=>q.tipo.startsWith('guanti')).length,1)
  for(const q of fermi) {
    assert(vicino(q.y-fondo[q.tipo],p.y),'Posa '+q.tipo+' a '+q.y)
    posati++
  }
}
assert.equal(posati,19)
console.log({mobili,rotti,sonde,posati,triangoli:[...costi]})
