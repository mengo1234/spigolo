// node prove/scarponi-giocatore.mjs — geometrie caricate nel gioco e nel negozio.
import assert from 'node:assert/strict'
import * as T from 'three'
import { DA_SCI, DA_TAVOLA, SUOLA_SCI, geometriaScarpone } from '../src/scarponi.js'
import { Scarpa } from '../src/attrezzatura.js'
import { geometriaPaio } from '../src/attrezzi-gente.js'
import { Officina, COSA } from '../src/attrezzi-forme.js'
import { fibbia, occhiello } from '../src/fibbie-scarponi.js'

// Prova una leva distesa e un passalaccio con lo stesso stampo del gioco.
// Il raggio attraversa l'apertura e deve incontrare i due fianchi e il dorso.
function meccanica(livello) {
  const o = new Officina(livello), p = new Officina(livello)
  const L = Array.from({length:9},(_,i)=>[i*.0054,0,0])
  fibbia(o,L,.021,new T.Vector3(0,0,1),0xc9ced4,0xee7d14)
  occhiello(p,{qui:()=>({p:new T.Vector3(),a:new T.Vector3(1,0,0),n:new T.Vector3(0,1,0)})},0,0,0x888888,.0021)
  const m = new T.MeshBasicMaterial({side:T.DoubleSide})
  const leva = new T.Mesh(o.geometria(),m), anello = new T.Mesh(p.geometria(),m)
  const raggi = new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0))
  function colpi(oggetto,x,z) {
    raggi.ray.origin.set(x,.02,z)
    return raggi.intersectObject(oggetto).length
  }
  for(const x of [.012,.018,.024]) {
    assert.equal(colpi(leva,x,0),0)
    for(const s of [-1,1]) assert(colpi(leva,x,s*.006)>=2)
  }
  assert(colpi(leva,.033,0)>=4)
  assert.equal(colpi(anello,0,0),0)
  for(let i=0;i<24;i++) assert(colpi(anello,.00418*Math.cos((i+.27)*Math.PI/12),.00418*Math.sin((i+.27)*Math.PI/12))>=2)
}
meccanica(0)
meccanica(1)

const massimi = {sci:[0,0,0],tavola:[0,0,0]}
let n = 0, errore = 0
for(const id of Object.keys({...DA_SCI,...DA_TAVOLA})) for(const lato of [-1,1]) {
  const morbido = id.startsWith('m-'), tipo = morbido ? 'tavola' : 'sci'
  const scarpa = new Scarpa(lato,undefined,morbido)
  for(let l=0;l<=2;l++) {
    const g = geometriaScarpone(id,lato,l), q = geometriaScarpone(id,lato,l,false)
    const {position:P,skinWeight:W,strato:S} = g.attributes
    for(const [k,a] of Object.entries(g.attributes)) {
      assert.equal(a,q.attributes[k])
      assert(a.array.every(Number.isFinite),id+' '+k)
    }
    assert.equal(q.morphAttributes,g.morphAttributes)
    assert.equal(q.index.count,g.userData.senzaGhetta)
    assert.equal(q.index.array.buffer,g.index.array.buffer)
    assert.equal((g.index.count-q.index.count)/3,[640,480,224][l])
    const inUso = new Set(q.index.array)
    let basso = Infinity
    for(const i of inUso) {
      basso = Math.min(basso,P.getY(i))
      assert(Math.abs(W.getX(i)+W.getY(i)-1)<1e-6)
      assert(W.getY(i)>=0 && W.getY(i)<=1)
    }
    for(const i of g.index.array.subarray(q.index.count)) {
      assert.equal(S.getX(i),COSA.stoffa)
      assert(!inUso.has(i))
    }
    const scarto = Math.abs(basso-(morbido ? 0 : SUOLA_SCI))
    assert(scarto<.0004,id+' '+basso)
    errore = Math.max(scarto,errore)
    scarpa.forma(id,l)
    assert.equal(scarpa.maglia.geometry,g)
    scarpa.ganci(.67)
    scarpa.forma(id,l,false)
    assert.equal(scarpa.maglia.geometry,q)
    const apertura = !morbido && l<2
    assert.equal(scarpa.maglia.morphTargetInfluences?.[0],apertura ? .67 : undefined)
    scarpa.forma(id,l)
    assert.equal(scarpa.maglia.geometry,g)
    assert.equal(scarpa.maglia.morphTargetInfluences?.[0],apertura ? .67 : undefined)
    massimi[tipo][l] = Math.max(massimi[tipo][l],g.index.count/3)
    assert(g.index.count/3<=[35500,13800,5900][l],id+' '+g.index.count/3)
    n++
  }
}
// I due oggetti uniti sulla rastrelliera condividono la geometria della
// vetrina. Su quel materiale il marchio in trasparenza viene già escluso.
for(const id of ['s-cresta','m-duna']) {
  const oggetto = geometriaScarpone(id,1,0,false)
  const A = oggetto.attributes
  const p = A.position.array.slice()
  let indici = 0
  for(let i=0;i<oggetto.index.count;i+=3) {
    if(A.strato.getX(oggetto.index.getX(i))!==COSA.stampa) indici+=3
  }
  const paio = geometriaPaio(id,'vicino')
  assert.equal(paio.index.count,2*indici)
  assert.deepEqual(A.position.array,p)
}
assert.equal(n,60)
console.log(n,'stampi, scarto massimo della suola in mm',errore*1000,'triangoli',massimi)
