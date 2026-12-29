// node prove/mondo-ciglio.mjs · nessun renderer
import assert from 'node:assert/strict'
import * as T from 'three'
import { Grumi } from '../src/ciglio.js'
import { strade, Tela } from '../src/strade.js'
import { metti } from '../src/qualita.js'

metti('ultra')
const mat = new T.MeshBasicMaterial({side:T.DoubleSide})
const raggio = new T.Raycaster(), giu = new T.Vector3(0,-1,0)
const m = new T.Matrix4(), centro = new T.Vector3(), scala = new T.Vector3()
for (const tipo of ['piano','marciapiede','monte','valle']) {
  const A = new Tela(), W = new Tela(), neve = new Grumi(new T.Group(),mat)
  const p = Array.from({length:21},(_,i)=>[(i-10)*3, -1200+3*Math.sin(i*.48)])
  const quota = (x,z)=>12 + .04*x + .03*(z+1200)
  strade([{p,largo:7}],{
    margine:()=>-100, suolo:quota, grezza:quota, fianco:()=>tipo,
    piazza:()=>false, zona:()=>({A,W}), occupa(){}, palo(){}, steccato(){},
    grumo:(a,b)=>neve.passo(a,b)
  })
  const strada = A.maglia(mat)
  for (const z of [-1200,-1180,-1200]) {
    neve.aggiorna(0,z)
    let n=0, massimo=0, fuori=0
    for (const o of neve.maglie) for (let i=0;i<o.count;i++) {
      o.getMatrixAt(i,m)
      centro.setFromMatrixPosition(m)
      scala.setFromMatrixScale(m)
      raggio.set(centro,giu)
      raggio.ray.origin.y+=2
      const h = raggio.intersectObject(strada)[0]
      assert(h,'Neve fuori dalla maglia')
      // Il centro è sollevato del 12% del raggio, dato dalla scala locale Z.
      const errore = Math.abs(centro.y-h.point.y-.12*scala.z)
      massimo = Math.max(massimo,errore)
      if (errore>.001) fuori++
      n++
    }
    console.log({tipo,z,n,fuori,mm: +(massimo*1000).toFixed(3)})
    assert(n>100)
    assert.equal(fuori,0)
  }
}
