// node prove/tecnica-gesti.mjs — tecnica di base e raccordo sui tre livelli
import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { Cervello } from '../src/cervello.js'
import { tecnica, corpo } from '../src/tecnica.js'
import { tecnicaGesti } from '../src/tecnica-gesti.js'
import { INDICE } from '../src/persone-corpo.js'

const c=new Cervello(null,null)
const asse=new Vector3(), q=new Quaternion()
const gradi=180/Math.PI
let rotazione=0,velocita=0,contatti=0,errore=0
for(const liv of [0,1,2]) {
  const caratteristiche=new Set()
  for(const i of [0,1,2,5]) {
    const {o,n,vai}=sciatore(i,liv)
    vai(1/60)
    const posa=o.X.slice(), a={k:1}, b={k:1}
    // In assenza di gesti e piegamenti forzati, stessa identica posa.
    // Nella curva carica resta una parte misurabile dell'apporto personale.
    for(const fase of ['piano','curva','sbilico','rientro','fermo']) {
      n.curva=['curva','sbilico'].includes(fase) ? .9 : 0
      n.sbilico=fase==='sbilico'?{nome:'lamina',lato:-1,w:1}:null
      if(fase==='fermo') n.stato='fermo'
      const X=posa.slice(), Y=posa.slice()
      corpo(a,X,n,1/60)
      tecnicaGesti(b,Y,n,1/60)
      assert.deepEqual(a.tecnica,b.tecnica,'la tecnica procede una sola volta')
      if(fase==='curva') {
        const distanza=(A,B)=>Math.hypot(...A.map((v,j)=>v-B[j]))
        const frazione=distanza(Y,posa)/distanza(X,posa)
        assert(frazione>.3 && frazione<.95,'curva individuale ancora presente')
        caratteristiche.add(Y[1])
      } else assert.deepEqual(Y,X,fase)
    }
  }
  assert.equal(caratteristiche.size,4)
  // Piede sinistro o destro avanti in volo. Il cambio di distanza scambia le due maglie.
  const lati=new Set()
  for(const i of [0,1,2,5]) {
    const {o,n,vai}=sciatore(i,liv,true,i%2?'sciatrice':'sciatore')
    const {P}=o, w=n.maglie[0].morphTargetInfluences
    n.vc=9
    lati.add(tecnica(n).goffo)
    let gomito,spalla,presa=false
    const prima=new Vector3()
    for(let f=-60;f<99;f++) {
      if(!f) n.salto={t:0,su:.91,giro:(i%3)-1,posa:'afferra'}
      if(n.gesto&&(n.gesto.t+=1/60)>n.gesto.dura)n.gesto=null
      if(n.salto)c.salta(n,1/60)
      w[2]=n.molla??0
      vai(1/60,f%17<8?3:18)
      const g=P.punto(new Vector3(),INDICE.R_Forearm)
      const h=new Quaternion().fromArray(P.R,4*INDICE.R_UpperArm).normalize()
      if(f>=0) {
        rotazione=Math.max(rotazione,spalla.angleTo(h)*gradi)
        velocita=Math.max(velocita,g.distanceTo(gomito)*60)
      }
      if(o.presaTavola>.99999) {
        const mano=P.punto(new Vector3(),INDICE.R_Hand)
        q.fromArray(o.X,79).normalize().invert()
        mano.sub(asse.fromArray(o.X,76)).applyQuaternion(q)
        if(presa) errore=Math.max(errore,mano.distanceTo(prima))
        prima.copy(mano)
        presa=true
        contatti++
      }
      gomito=g
      spalla=h
    }
    assert(presa)
  }
  assert.equal(lati.size,2)
}
console.log({rotazione,velocita,contatti,scartoMm:errore*1000})
assert(errore<.0001,'mano ferma sul bordo')
assert(rotazione<19 && velocita<4.7,'spalla e gomito senza salti')
