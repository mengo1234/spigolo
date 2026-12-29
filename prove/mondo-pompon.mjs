import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { cappello, CAPPELLI, QUALITA_CAPPELLI } from '../src/berretti.js'
import { LANE } from '../src/persone-guardaroba.js'
import { trame } from '../src/sostanze.js'

const immagine = (w,h) => ({data:new Uint8ClampedArray(w*h*4)})
const tela = new Proxy({getImageData:(_,__,w,h)=>immagine(w,h),createImageData:immagine},{get:(t,k)=>t[k]??(()=>{})})
globalThis.document = {createElement:()=>({getContext:()=>tela})}
const avviso=console.warn
console.warn=(...a)=>{if(a[0]!=='[sostanze]'||!String(a[1]).includes('BASE_URL'))avviso(...a)}
await trame().userData.pronto
console.warn=avviso
const hook = registerHooks({load(url,ctx,next) {
  if (!url.endsWith('/berretti.js?prima')) return next(url,ctx)
  return {format:'module',shortCircuit:true,source:execFileSync('git',['show','01fb7b9e:src/berretti.js'])}
}})
const {cappello:prima} = await import('../src/berretti.js?prima')
hook.deregister()

// Estensione in 96 direzioni della metà superiore e dei fianchi.
function profilo(punti) {
  return Array.from({length:96}, (_,i) => {
    const a=i*2.39996, h=i/96, w=Math.sqrt(1-h*h), x=w*Math.cos(a), z=w*Math.sin(a)
    let max=-Infinity
    for (const p of punti) max=Math.max(max,x*p[0]+h*p[1]+z*p[2])
    return max
  })
}
// Le sezioni dei nastri sono campionate a 0, 1/3, 2/3 e 1.
// La seconda differenza dei centri isola la piegatura quadratica.
function apertura(p,da,n) {
  const centro=(i,k)=>.5*(p.getComponent(i,k)+p.getComponent(i+1,k))
  const curva=(i,k)=>4.5*(centro(i,k)-2*centro(i+2,k)+centro(i+4,k))
  let somma=0
  for(let i=da;i<da+n*7;i+=35)
    somma+=Math.hypot(...[0,1,2].map(k=>curva(i,k)-curva(i+28,k)))
  return somma*5/n
}
function scarto(a,b) { return a.reduce((s,x,i)=>s+Math.abs(x-b[i]),0)*1000/a.length }
function punti(p, O, inizio, n, passo) {
  return Array.from({length:n},(_,i)=>O.map((x,k)=>p.getComponent(inizio+i*passo,k)-x))
}

for (const id of [0,1,3,5,7,9]) {
  const [tipo,base,secondo,terzo,seme]=LANE['berretto'+id]
  const colori={base,secondo,terzo,seme}, r=CAPPELLI[tipo].pompon
  let O
  const vecchi=[], nuovi=[]
  for (const d of [0,1,2]) {
    const a=prima(tipo,colori,d), b=cappello(tipo,colori,d)
    assert.deepEqual(b.userData.lanaMobile,a.userData.lanaMobile)
    if (!d) O=b.userData.lanaMobile.cima.map((x,k)=>x+(k===1 ? .72*r : 0))
    assert.equal(b.children.length,a.children.length)
    const n=QUALITA_CAPPELLI.pompon[d]
    for (const [j,pezzo] of b.children.entries()) {
      const g=pezzo.geometry, old=a.children[j].geometry
      assert.deepEqual(g.index.array,old.index.array)
      const p=g.attributes.position,q=old.attributes.position
      for (const [k,v] of Object.entries(g.attributes)) {
        assert.equal(v.count,old.attributes[k].count)
        assert(v.array.every(Number.isFinite))
      }
      if (n && !g.attributes.uv && p.count>=7*n) {
        const da=tipo==='norvegese'?(d?180:840)*7:0
        for (const [k,v] of Object.entries(g.attributes)) {
          const u=old.attributes[k].array
          assert.deepEqual(v.array.subarray(0,da*3),u.subarray(0,da*3))
          assert.deepEqual(v.array.subarray((da+n*7)*3),u.subarray((da+n*7)*3))
        }
        assert(apertura(q,da,n)<1e-6)
        const delta=apertura(p,da,n)
        assert(delta>.12*r && delta<.15*r)
        const punte=punti(p,O,da+6,n,7)
        for (const t of punte) assert(Math.hypot(...t)<1.55*r)
        for (let i=da;i<da+7*n;i+=7)
          for(let k=0;k<6;k++)assert.equal(p.array[i*3+k],q.array[i*3+k])
        nuovi.push(profilo(punte))
        vecchi.push(profilo(punti(q,O,da+6,n,7)))
      } else if (!n && p.count===117) {
        for (const k of ['position','normal','color']) {
          const v=g.attributes[k]
          for(const j of [0,104])for(let i=1;i<=12;i++)
            for(let c=0;c<3;c++) assert.equal(v.getComponent(j+i,c),v.getComponent(j,c))
        }
        const y=Array.from({length:13},(_,i)=>q.getY(i))
        assert(Math.max(...y)-Math.min(...y)>.006)
        nuovi.push(profilo(punti(p,O,0,117,1)))
        vecchi.push(profilo(punti(q,O,0,117,1)))
      } else for(const [k,v] of Object.entries(g.attributes))assert.deepEqual(v.array,old.attributes[k].array)
    }
    a.userData.libera()
    b.userData.libera()
  }
  assert.equal(nuovi.length,3)
  for(const d of [0,1]) {
    const x=scarto(vecchi[d],vecchi[2]),y=scarto(nuovi[d],nuovi[2])
    console.log('berretto'+id,d+'→2, scarto medio in mm',x.toFixed(3),y.toFixed(3))
    assert(y<x && y<3)
  }
}
