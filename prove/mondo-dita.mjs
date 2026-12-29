// node prove/mondo-dita.mjs · ritorno del manico, due guanti in curva
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { tu, posaIdeale } from './giocatore-nodo.mjs'
const { PRESE } = await import('../src/prese.js')
const v = new Vector3(), prima = new Vector3()
let tempo = 0
function posa(k,dt) {
  tempo += dt
  tu.applica({...posaIdeale(42*Math.sin(2*Math.PI*k)),tempo,appeso:[k,k]})
  tu.gruppo.updateMatrixWorld(true)
}
posa(0,0)
const chiusa = tu.guanti.map(g=>g.P.slice())
const riferimento = new Map()
for (const hz of [60,30,120]) {
  const passo = 120/hz
  posa(1,1/hz)
  posa(0,0)
  tu.guanti.forEach((g,i)=>assert.deepEqual(g.P,chiusa[i]))
  for (let f=0;f<=44;f+=passo) {
    posa(f/120,1/hz)
    if (hz===60) riferimento.set(f,tu.guanti[0].P.slice())
  }
  for (let f=44;f>=0;f-=passo) {
    posa(f/120,1/hz)
    if (riferimento.has(f)) for (const g of tu.guanti) assert.deepEqual(g.P,riferimento.get(f))
  }
  tu.guanti.forEach((g,i)=>assert.deepEqual(g.P,chiusa[i]))
}
// Spostamento nel sistema della mano, distanza nel sistema del bastone.
// La rotazione del polso non entra nella velocità delle falangi.
for (const lod of [0,1]) {
  tu.dita.dettaglio(lod)
  const precedenti = tu.guanti.map(g=>new Float32Array(g.vera.maglia.geometry.attributes.position.count*3))
  let picco=0, finale=0, penetrazione=0
  for (let f=20;f>=0;f--) {
    posa(f/60,1/60)
    for (const i of [0,1]) {
      const g=tu.guanti[i].vera, b=tu.bastoni[i], vecchi=precedenti[i]
      g.scheletro.update()
      const M=b.matrixWorld.clone().invert().multiply(g.maglia.matrixWorld)
      const {position,skinWeight,skinIndex}=g.maglia.geometry.attributes
      const minimi=Array(6).fill(Infinity)
      for (let j=0;j<position.count;j++) {
        g.maglia.getVertexPosition(j,v)
        if (f<20) {
          const mm=1000*v.distanceTo(prima.fromArray(vecchi,3*j))
          picco=Math.max(picco,mm)
          if (!f) finale=Math.max(finale,mm)
        }
        v.toArray(vecchi,3*j)
        v.applyMatrix4(M)
        if (v.y<-.077 || v.y>.085) continue
        const mm=1000*PRESE.bastone.forma(v.x,v.y,v.z)
        penetrazione=Math.max(penetrazione,-mm)
        if (!f) {
          let a=0
          for (let n=1;n<4;n++) if (skinWeight.getComponent(j,n)>skinWeight.getComponent(j,a)) a=n
          const dito=Math.ceil(skinIndex.getComponent(j,a)/3)
          if (dito<6) minimi[dito]=Math.min(minimi[dito],mm)
        }
      }
      if (!f) assert(minimi.every(x=>Math.abs(x)<1),'contatto finale di palmo e cinque dita')
    }
  }
  console.log({lod,picco,finale,penetrazione})
  assert(picco<10 && finale<3 && penetrazione<1)
}
