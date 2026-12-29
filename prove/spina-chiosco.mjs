// node prove/spina-chiosco.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { STILI, SPINA, leva, costruisci } from '../src/chiosco.js'
import { spinaChiosco } from '../src/spina-chiosco.js'
import { fondiMaterie } from '../src/scultura.js'
import { Oste } from '../src/oste.js'
import { atletiPronti } from '../src/atleta.js'

await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
const V=T.Vector3, opaco=new T.MeshBasicMaterial({side:T.DoubleSide})
const {x,y,z}=SPINA
const vicino=(a,b)=>Math.abs(a-b)<.00001
assert.deepEqual(SPINA,{x:.93,y:1.052,z:-.05})
const rubinetti=[x-.085,x,x+.085]
let sonde=0
function prima(m,a,b,c,s=1) {
  sonde++
  const f=new T.Raycaster(new V(a,b,c),new V(0,s,0),0,.09).intersectObject(m,false)
  assert(f.length>0,'Nessuna superficie a '+[a,b,c])
  return f[0].point.y
}
function sezione(m) {
  for(const a of rubinetti) {
    // Alla massima larghezza del getto di oste.js il foro resta aperto.
    // Alla periferia deve iniziare il becco e non la parete del collettore.
    for(let i=0;i<24;i++) {
      const t=2*Math.PI*i/24
      const quota=r=>prima(m,a+r*Math.cos(t),1.26,-.152+r*Math.sin(t))
      assert(vicino(quota(.0052),1.322),'Foro ostruito')
      assert(vicino(quota(.0071),1.304),'Orlo interrotto')
    }
    const fondo=prima(m,a,1.10,-.152,-1)
    assert(vicino(fondo,1.05705),'Apertura fra le barre della vasca')
    assert(vicino(prima(m,a+.0085,1.10,-.152,-1),1.067),'Barra inox')
    // Un anello di gomma a contatto col piede della leva. La testa della
    // valvola arriva al perno anche dietro la leva che si inclina.
    assert(vicino(prima(m,a+.004,1.399,-.112,-1),1.388),'Leva sospesa')
  }
}
const costi=[], attivi=STILI.map((S,n)=>S.cose.includes('spina')?n:-1).filter(n=>n>=0)
assert.deepEqual(attivi,[0,3,4,9,12,16]) // gli ultimi tre: bombardino, panorama, pizzeria (src/gazebi-altri.js)
for(const [fine,primaDelLavoro] of [[.4,6988],[.52,8322],[.7,11146],[1,17352]]) {
  for(const n of attivi) {
    const d=[]
    spinaChiosco(d,STILI[n],fine)
    const g=fondiMaterie(d), tris=g.index.count/3
    assert(tris<=primaDelLavoro,'Superato il costo alla densità '+fine)
    if(!n) costi.push([fine,tris,primaDelLavoro])
    assert.deepEqual(Object.keys(g.attributes).sort(),['color','grana','normal','position'])
    for(const a of Object.values(g.attributes)) assert(a.array.every(Number.isFinite))
    const {position:p}=g.attributes, I=g.index.array
    const a=new V(), b=new V(), c=new V()
    for(let i=0;i<I.length;i+=3) {
      a.fromBufferAttribute(p,I[i]); b.fromBufferAttribute(p,I[i+1]).sub(a); c.fromBufferAttribute(p,I[i+2]).sub(a)
      assert(b.cross(c).lengthSq()>1e-22,'Triangolo degenere a '+a.toArray())
    }
    g.computeBoundingBox()
    assert(vicino(g.boundingBox.min.y,1.051))
    assert(g.boundingBox.max.y<1.511)
    assert(g.boundingBox.min.x>.765&&g.boundingBox.max.x<1.095)
    assert(g.boundingBox.min.z>-.24&&g.boundingBox.max.z<.02)
    sezione(new T.Mesh(g,opaco))
  }
}

// Il chiosco assemblato, come in Bancone.arreda. Il ripiano è formato da
// tre tavole sfalsate. La vasca è sulla tavola posteriore.
const U={}
for(const _ of costruisci(0,U,.4)){}
sezione(new T.Mesh(U.dentro,opaco))
const casa=new T.Mesh(U.casa,opaco)
assert(vicino(prima(casa,x,1.09,-.174,-1),1.0515))
assert(vicino(prima(casa,x,1.09,-.03,-1),1.051))

// Esegui il copione vero per un servizio completo. Le mani di prova
// registrano la richiesta di presa e lasciano libero il corpo dell'oste.
const spina=new T.Mesh(leva(),opaco)
assert.equal(spina.geometry.index.count/3,1536)
spina.position.set(x-.085,y+.335,z-.062)
spina.rotation.x=-.25
let maxScarto=0, attivo=0, tirata=0, prese=0, richiesta
const K={
  mani:[{},{}],vuole(){},va(){},lascia(){},stringe(){},
  per(l,tipo,M) { if(l===0&&tipo==='collo') richiesta=new V().setFromMatrixPosition(M) }
}
const O=Object.assign(Object.create(Oste.prototype),{
  t:0,K,G:new T.Group(),Mc:{q:new T.Quaternion(),p:new V()},appoggia(){},spina,
})
O.cambiaGesto('spilla')
for(let i=0;i<=444;i++) {
  O.t=i/60
  richiesta=null
  O.ozio({}, {guarda(){}},new Float32Array(200),false)
  spina.updateMatrixWorld()
  assert(spina.rotation.x>=-.87001&&spina.rotation.x<=-.24999)
  if(spina.rotation.x<-.869)tirata++
  if(richiesta) {
    prese++
    maxScarto=Math.max(maxScarto,richiesta.distanceTo(spina.localToWorld(new V(0,.03,0))))
  }
  if(O.getto.visible) {
    attivo++
    assert(O.getto.position.distanceTo(new V(.845,1.304,-.152))<1e-6)
    assert(O.getto.scale.y>0)
  }
}
assert(attivo>145&&tirata>135&&prese>230)
assert(maxScarto<.002,'Scarto fra la presa richiesta e il perno')
assert(vicino(spina.rotation.x,-.25)&&!O.getto.visible)
console.log({costi,sonde,attivo,tirata,prese,scartoMm:(maxScarto*1000).toFixed(3)})
