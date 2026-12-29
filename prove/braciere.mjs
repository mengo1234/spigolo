// node prove/braciere.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { STRATI } from '../src/disegni-misure.js'
import { braciere } from '../src/braciere.js'

const V = T.Vector3, giu = new V(0,-1,0), su = new V(0,1,0)
const ferro = STRATI.metallo, caldo = STRATI.luce
const M = materiali(), L = {...M,cenere:M.T('tinta',0x4d4a47,{neve:0}),nero:M.T('tinta',0x15171b,{neve:0})}
const vicino = (x,y)=>assert(Math.abs(x-y)<.00001,x+' diverso da '+y)
const punto = (r,a,y)=>new V(r*Math.sin(a),y,r*Math.cos(a))

function monta(x,z,costruttore) {
  const C = new Cantiere()
  costruttore(C,L,x,z)
  const {maglie,terra} = C.chiudi(), pezzi = [], costi = [0,0]
  assert.equal(terra.mobili?.length??0,0,'Il braciere è fisso')
  let degenere = 0, max = 0
  for (const {v,g,tipo} of maglie) {
    assert.equal(tipo,'muratura')
    assert(v.every(Number.isFinite))
    costi[g] += v.length/39
    const a = new V(), b = new V(), c = new V()
    const pos = []
    for (let k=0;k<v.length;k+=13) {
      pos.push(v[k]-x,v[k+1],v[k+2]-z)
      max = Math.max(max,Math.hypot(v[k]-x,v[k+2]-z))
      if (k%39===0) {
        a.fromArray(v,k); b.fromArray(v,k+13).sub(a); c.fromArray(v,k+26).sub(a)
        if (b.cross(c).lengthSq()<1e-18) degenere++
      }
    }
    const geo = new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3))
    const m = new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
    m.userData.strato = j=>v[j*39+12]
    pezzi.push(m)
  }
  const raggi = new T.Raycaster()
  function sonda(p,d,fine=false) {
    raggi.set(p,d)
    return raggi.intersectObjects(fine?pezzi:[pezzi[0]],false).map(q=>({ ...q, strato:q.object.userData.strato(q.faceIndex) }))
  }
  let visibili = 0, accese = 0, disco = 0
  for (const r of [.045,.081,.176,.221,.28,.323,.34,.355]) for (let i=0;i<64;i++) {
    const [s] = sonda(punto(r,Math.PI*i/32,.9),giu)
    if (s.strato===ferro) disco++
    if (s.strato===caldo) accese++
    if (s.point.y<.545) visibili++
  }
  return {sonda,pezzi,costi,degenere,max,visibili,accese,disco}
}

for (const [x,z] of [[-6.2,1.75],[1.2,2.75]]) {
  const {sonda,pezzi,costi,degenere,max,visibili,accese,disco} = monta(x,z,braciere)
  console.log({x,z,costi,degenere,max,visibili,accese,disco})
  assert.equal(degenere,0)
  assert(max<=.429)
  assert(costi[0]<5500&&costi[1]<1300)
  assert(visibili>240 && accese>=5 && disco===0,'Catino coperto')
  const B = new T.Box3()
  for (const p of pezzi) B.expandByObject(p)
  vicino(B.min.y,0)
  vicino(B.max.y,.722+.036*1.017) // la fenditura della corteccia supera il ceppo di 0,61 mm
  for (let k=0;k<3;k++) {
    const a = k*Math.PI*2/3
    vicino(sonda(punto(.34,a,-.1),su)[0].point.y,0)
    // La staffa e il fondo si incontrano a ciascun piede.
    const strati = sonda(punto(.265,a,.25),su).filter(s=>s.strato===ferro)
    assert(strati.length>=4)
  }
  let minimo = Infinity
  for (let i=0;i<48;i++) {
    const a = (i+.5)*Math.PI/24
    const [bordo] = sonda(punto(.415,a,.86),giu)
    assert.equal(bordo.strato,ferro)
    vicino(bordo.point.y,.578)
    const verso = punto(-1,a,0)
    const [fuori,dentro] = sonda(punto(.5,a,.539),verso)
    assert(fuori.strato===ferro&&dentro.strato===ferro)
    const spessore = dentro.distance-fuori.distance
    assert(spessore>.010&&spessore<.019)
    minimo = Math.min(minimo,spessore)
    const [finestra] = sonda(punto(.5,a,.464),verso)
    assert.equal(finestra.strato,i%4===1?caldo:ferro)
  }
  const [centro] = sonda(new V(0,.70,0),giu)
  assert(centro.point.y<.556,'Origine dello sbuffo dentro i ceppi')
  // Quota dei tre strati incrociati di legna. Giunti alle quote comuni.
  const legna = pezzi[0].geometry.attributes.position, quote = new Set()
  for (let i=0;i<legna.count;i++) if (pezzi[0].userData.strato(Math.floor(i/3))===STRATI.legno)
    quote.add(Math.round(legna.getY(i)*1000))
  for (const y of [504,604,602,688,686,758]) assert(quote.has(y),'Quota della legna '+y)
  console.log('Spessore minimo del catino',minimo)
}
