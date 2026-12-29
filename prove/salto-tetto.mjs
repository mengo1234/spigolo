import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Matrix4, Vector3 } from 'three'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { dalTetto } from '../src/follie.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

let opzioni
const S={uno(...args){opzioni=args.at(-1)}}
const suolo = Object.assign(()=>0, {cima:(x)=> x<7 ? 0 : 4-Math.abs(x-12)*.35})
dalTetto({asta(){},scatola(){},tondo(){}},{},S,suolo,10)
assert(opzioni)
for(const fps of [20,30,60,120]) {
  const spec = vesti('sciatore', 7)
  const c = new Corpo(new Posa(spec.forma,spec.scala),7)
  const dt=1/fps
  Object.assign(c,{x:11.65,z:-2.85,y:opzioni.suolo(11.65,-2.85),giro:-Math.PI/2,suolo:opzioni.suolo})
  c.pianta()
  const eng={Q:{cose:30,casco:9},cose:{metti(h,M,p,l){h.M.copy(M);h.banda=+l}}}
  const p={m:{st:3,f:dt*2},t:4,dist:2,corpo:c,gruppo:{G:{matrixWorld:new Matrix4()}},cose:[0,1].map(()=>({tipo:'scio',h:{v:{},M:new Matrix4()}}))}
  const ultimi=[new Vector3(),new Vector3()]
  let max=0, errore=0, min=20
  for(let k=0;k<fps*3;k++) {
    p.t+=dt
    opzioni.recita(p,dt,eng)
    c.quadro(dt,-1)
    assert(c.posa.P.every(Number.isFinite))
    for (const [i,{h}] of p.cose.entries()){
      assert.equal(h.banda,0)
      const pos=new Vector3().setFromMatrixPosition(h.M)
      if(k>3)max=Math.max(max,pos.distanceTo(ultimi[i])*fps)
      ultimi[i].copy(pos)
      if(p.m.f>2.05) errore=Math.max(errore,pos.distanceTo(new Vector3(c.piedi[i].x,c.piedi[i].y+.025,c.piedi[i].z)))
      if(p.m.f>.7 && p.m.f<1.15) {
        const mano = new Vector3()
        c.posa.punto(mano,i?'R_Hand':'L_Hand')
        min=Math.min(min,mano.distanceTo(pos))
      }
    }
  }
  console.log(fps,'Hz, massimo m/s',max.toFixed(2),'appoggio mm',Math.round(errore*1000),'polso mm',Math.round(min*1000))
  assert(max<5 && errore<.001 && min<.18)
}
