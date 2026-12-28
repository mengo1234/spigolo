// node prove/panca-calzoni.mjs
// Misura le maglie dei pantaloni fra la seduta e la faccia inferiore del tavolo.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { carica, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'

import { calza } from '../src/scarpe-passo.js'
import { terrazza } from '../src/terrazza.js'
import { atletiPronti } from '../src/atleta.js'
await atletiPronti.catch(e=>{ if (!e.message.includes('BASE_URL')) throw e })
globalThis.Worker = class { postMessage() {} }
const dati = (w,h)=>({data:new Uint8ClampedArray(w*h*4)})
const ctx = new Proxy({
  measureText:()=>({width:200}), createImageData:dati, getImageData:(x,y,w,h)=>dati(w,h),
},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document = {createElementNS:()=>({addEventListener(){},removeEventListener(){}}),createElement:()=>({getContext:()=>ctx})}
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }
const a = new Vector3(), p = new Vector3(), asse = (k) => p.x * D[k] + p.y * D[k + 1] + p.z * D[k + 2] + D[k + 3]


let minimo=1,massimo=-1,spazio=1,n=0
for (const nome of ["Ratschingser Stub'n", 'Saxnerhütte', 'Kalcheralm']) {
  const birra = nome.startsWith('Rat')
  const { S } = terrazza(nome, birra ? 15.5 : 10.5, birra ? 12.5 : 8.5, () => -.18)
  for (const [i, d] of S.gente.entries()) {
    if (d.fa !== 'siede') continue
    const seme = nome.length * 7 * 131 + i * 17 + 3
    const spec = vesti(d.tipo, seme, d)
    const c = new Corpo(new Posa(spec.forma, spec.scala * (d.scala ?? 1)), seme)
    calza(c, spec, {})
    c.x = d.x; c.z = d.z; c.giro = d.giro
    const m = { fa: d.fa2, b: 0, coro: false, bicchiere: -1, ...d.m }

    const capi=spec.capi.filter(q=>q.n==='calzoni')
    if(!capi.length)continue
    let basso=Infinity, alto=-Infinity
    for(const l of [0,1,2,3]){
      const g=cuci([{...spec,capi,riga:0}],l)
      const {position,ossa4,pesi4}=g.attributes
      for(let j=0;j<90;j++){
        AZIONI.siede(c,j/20,m)

        c.quadro(1/20,0)
        if(j<30||j%20)continue
        for(let i=0;i<position.count;i++){
           p.fromBufferAttribute(position,i)
           a.setScalar(0)
           for(let q=0;q<4;q++){
             const w=pesi4.getComponent(i,q);if(!w)continue
             const k=ossa4.getComponent(i,q)*12
             a.x+=w*asse(k);a.y+=w*asse(k+4);a.z+=w*asse(k+8)
           }
           const avanti=(a.z-c.z)*Math.cos(c.giro)+(a.x-c.x)*Math.sin(c.giro)
           if(avanti<.145 && avanti>-.18)basso=Math.min(basso,a.y)
           if(avanti>(birra ? .29 : .35))alto=Math.max(alto,a.y)
        }
      }
    }
    const mm=x=>Math.round(x*1000)
    console.log(d.tipo,c.k.toFixed(3),mm(basso-.472),mm((birra ? .732 : .717)-alto))
    n++; spazio=Math.min(spazio,(birra ? .732 : .717)-alto)
    minimo=Math.min(minimo,basso-.472);massimo=Math.max(massimo,basso-.472)
  }
}
console.log({minimo,massimo,n,spazio})
assert.ok(n>=23 && minimo>-.02 && massimo<.012 && spazio>.01)
