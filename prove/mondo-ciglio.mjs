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
for (const tipo of process.argv[2] ? [process.argv[2]] : ['piano','marciapiede','monte','valle']) {
  const A = new Tela(), W = new Tela(), neve = new Grumi(new T.Group(),mat)
  const p = Array.from({length:21},(_,i)=>[(i-10)*3, -1200+3*Math.sin(i*.48)])
  const quota = (x,z)=>12 + .04*x + .03*(z+1200)
  strade([{p,largo:7}],{
    margine:()=>-100, suolo:quota, grezza:quota, fianco:()=>tipo,
    piazza:()=>false, zona:()=>({A,W}), occupa(){}, palo(){}, steccato(){},
    grumo:(a,b)=>neve.passo(a,b)
  })
  const strada = A.maglia(mat)
  for (const z of [-1200,-1180]) {
    for (let i=0;i<120;i++) neve.aggiorna(0,z) // l'argine fitto si riempie un passo per volta
    const terra = [strada, neve.argini.maglia], D = []
    let n=0
    for (const o of neve.maglie) for (let i=0;i<o.count;i++) {
      o.getMatrixAt(i,m)
      centro.setFromMatrixPosition(m)
      scala.setFromMatrixScale(m)
      raggio.set(centro,giu)
      raggio.ray.origin.y+=2
      const h = raggio.intersectObjects(terra)[0]
      assert(h,'Neve fuori dalla maglia')
      // quanto il centro sta sopra la neve o l'asfalto, in raggi del pezzo: mai staccato, mai sparito sotto
      const q = (centro.y-h.point.y)/scala.z
      if (Math.hypot(centro.x,centro.z-z)<26) D.push([q, centro.y-h.point.y, scala.z]), n++
    }
    // sul marciapiede mancano le lastre (marciapiedi.js), alte cinque centimetri sopra questa maglia
    const lastre_ = tipo==='marciapiede' ? .055 : 0, alti = D.filter(([q,m])=>q>.75&&m>.02+lastre_).length, sotto = D.filter(([q,m])=>q<-.9&&m<-.02).length
    console.log({tipo,z,n,staccati:alti,sepolti:sotto,cm:+(100*Math.max(...D.map(([q,m,g])=>m-g*.5))).toFixed(1)})
    assert(n>40)
    assert(alti<=n*(tipo==='marciapiede' ? .06 : .02),'Pezzi di neve per aria')
    assert(sotto<=n*.1,'Pezzi di neve sepolti')
  }
}
