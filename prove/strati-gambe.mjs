// node prove/strati-gambe.mjs [--misura] anche sulla revisione precedente.
// Applica le quattro matrici reali della posa, prima di snoda() e orla().
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { carica, cuci, datiOssa as D, INDICE } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { calza } from '../src/scarpe-passo.js'
import { BPM } from '../src/schlager.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await carica()
} finally { globalThis.fetch=rete }

const solaMisura=process.argv.includes('--misura')
const V=()=>new Vector3(), a=V(), b=V()
const riga=(j,p)=> p.x*D[j] + p.y*D[j+1] + p.z*D[j+2] + D[j+3]
function muovi(v,id,p) {
  const j=id*12
  return v.set(riga(j,p),riga(j+4,p),riga(j+8,p))
}

function vestiGambe(spec,liv) {
  const capi=spec.capi.filter(c=>c.n==='calzoni')
  assert.equal(capi.length,1)
  const g=cuci([{...spec,capi,riga:0}],liv)
  const { position:p, ossa4:ossa, pesi4:pesi, chi }=g.attributes
  const rest=Array.from({length:p.count},(_,i)=>V().fromBufferAttribute(p,i))
  const deformata=rest.map(V)
  return function misura(m) {
    for(let i=0;i<rest.length;i++) {
      const v=rest[i], r=deformata[i].setScalar(0)
      let totale=0
      for(let j=0;j<4;j++) {
        const peso=pesi.array[4*i+j], id=ossa.array[4*i+j]
        if(!peso) continue
        totale+=peso
        r.addScaledVector(muovi(a,id,v),peso/255)
        // Quanto la flessione del ginocchio tira la parte alta del pantalone.
        if(v.y>.67&&(id===INDICE.L_Calf||id===INDICE.R_Calf)) {
          const femore=id===INDICE.L_Calf?INDICE.L_Thigh:INDICE.R_Thigh
          m.coscia=Math.max(m.coscia,1000*a.distanceTo(muovi(b,femore,v))*peso/255)
        }
      }
      assert.equal(totale,255)
      assert(Number.isFinite(r.lengthSq()))
      if(v.y>.212 && v.y<.27) {
        const tibia=v.x>0?INDICE.L_Calf:INDICE.R_Calf
        m.ghetta=Math.max(m.ghetta,1000*r.distanceTo(muovi(a,tibia,v)))
        m.cuffie++
        if(chi.getZ(i)%16===13) m.inserti++
      }
    }
    const idx=g.index.array
    for(let j=0;j<idx.length;j++) {
      const i=idx[j], k=idx[j%3===2?j-2:j+1]
      const v=rest[i]
      if(v.y<.66||v.y>=.78) continue
      const d=v.distanceTo(rest[k])
      if(d<.002) continue
      const rapporto=deformata[i].distanceTo(deformata[k])/d
      m.massimo=Math.max(m.massimo,rapporto)
      if(rapporto>2)m.stirati++
      m.lati++
    }
  }
}

const esiti={}
for(const [tipo,seme] of [['sciatore',91],['sciatrice',51],['montanaro',13],['anni80',7]]) {
  const spec=vesti(tipo,seme)
  const misure=[0,1,2,3].map(l=>vestiGambe(spec,l))
  for(const modo of ['siede','balla','piega']) {
    const m=esiti[modo]??={coscia:0,ghetta:0,stirati:0,lati:0,massimo:0,cuffie:0,inserti:0}
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme)
    calza(c,spec,{})
    const gesto={fa:'mangia'}
    for(let f=1;f<=120;f++) {
      const t=f/60
      gesto.b=t*BPM/60
      c.fermi=false
      if(modo==='piega') {
        c.riposo()
        c.T[B.ginocchia]=.28
        c.T[B.sx]=25
      } else AZIONI[modo](c,t,gesto)
      c.quadro(1/60,0)
      if(f>=45 && f%15===0)for(const misura of misure) misura(m)
    }
  }
}
console.table(esiti)
if(!solaMisura)for(const m of Object.values(esiti)) {
  assert(m.cuffie>10000&&m.inserti>1000&&m.lati>10000)
  assert(m.coscia<.01&&m.ghetta<.01,'peso perso su un altro osso')
  assert(m.massimo<2.1&&m.stirati/m.lati<.0001,'troppi lati allungati più del doppio')
}
