// Node 24. Con --base confronta anche le maglie ricostruite con il solo
// modulo guanti della base Git. Nessun checkout e nessun renderer.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { Vector3, Triangle } from 'three'
import { modella, sarto } from '../src/folla.js'
import { guantoSagoma } from '../src/guanti-sagome.js'

let originale, vecchioGuanto
if (process.argv.includes('--base')) {
  const sorgente = execFileSync('git',['show','6a9b2a08:src/guanti-sagome.js'], {encoding:'utf8'})
  const hook = registerHooks({
    load(url, ctx, next) {
      const m = next(url,ctx)
      if (url.endsWith('/folla.js?prima'))
        m.source = String(m.source).replace("'./guanti-sagome.js'", "'./guanti-sagome.js?prima'")
      if (url.endsWith('/guanti-sagome.js?prima')) m.source = sorgente
      return m
    }
  })
  try {
    originale = (await import('../src/folla.js?prima')).modella
    vecchioGuanto = (await import('../src/guanti-sagome.js?prima')).guantoSagoma
  }
  finally { hook.deregister() }
}

// Nello spazio della presa (mm), controlla i tre appoggi interni e
// il solco fra le imbottiture. Il pollice si chiude sul lato opposto.
function locale(guanto,lato) {
  const griglie = []
  guanto(null,{ lato,radice:0,doppio:0,punto:(v,x,y,z)=>v.set(x,y,z) },
    (_,n,m,punto)=>{
      const righe = Array.from({length:n+1},(_,k)=>Array.from({length:m+1},(_,j)=>{
        const v = new Vector3()
        punto(k,j,v)
        return v
      }))
      for (const r of righe) assert(r[0].distanceTo(r[m])<1e-8)
      griglie.push(righe)
    },0,0)
  return griglie
}
for(const lato of [-1,1]) {
  const [mano,pollice] = locale(guantoSagoma,lato)
  const r = p=>Math.hypot(p.y,p.z)
  for(const k of [2,3,4]) assert(Math.abs(r(mano[k][2])-16)<1e-8)
  const dorso = mano[3]
  assert(Math.min(r(dorso[5]),r(dorso[7]))-r(dorso[6])>=1.99)
  assert(pollice[3][0].distanceTo(pollice[3][3])<=3.01)
  if(vecchioGuanto) {
    const [prima,opposto] = locale(vecchioGuanto,lato)
    for(let k=0;k<mano.length;k++) {
      for(const j of [1,2,3]) assert.deepEqual(mano[k][j],prima[k][j])
    }
    const vicino = p=>Math.min(...p.flat().map(r))
    console.log({lato, pollicePrima:vicino(opposto), polliceDopo:vicino(pollice)})
    assert.equal(vicino(pollice),vicino(opposto))
    assert.deepEqual(pollice[1],opposto[1])
  }
}

const totali = {maglie:0,pose:0,facce:0,modificate:0}
const V = ()=>new Vector3()
const tri = new Triangle(), normale=V(), media=V(), delta=V(), punto=V()
for (const corpo of [0,2,6,8,9]) for (const lod of [0,1,2]) {
  const g = modella('scia',corpo,lod), base = originale?.('scia',corpo,lod)
  const guanto = i=>(g.userData.zone[i]>>6)===sarto.PARTE.guanto
  const I = Array.from(g.index.array).filter(guanto)
  const indici = g.userData.zone.map((_,i)=>i).filter(guanto)
  assert.equal(indici.length,2*[127,63,40][lod])
  assert.equal(I.length,6*[164,72,40][lod])
  if(base) {
    assert.deepEqual(g.index.array,base.index.array)
    assert.deepEqual(g.userData.zone,base.userData.zone)
    for (const nome of ['uv','lucido']) assert.deepEqual(g.attributes[nome].array,base.attributes[nome].array)
  }
  totali.maglie++
  let mosse = 0
  for(let f=-1;f<g.morphAttributes.position.length;f++) {
    totali.pose++
    const leggi = (nome,i,v)=>{
      v.fromBufferAttribute(g.attributes[nome],i)
      if(f>=0) v.add(delta.fromBufferAttribute(g.morphAttributes[nome][f],i))
      assert(Number.isFinite(v.lengthSq()))
      return v
    }
    if(base) {
      const attr = m=>f<0 ? m.attributes.position : m.morphAttributes.position[f]
      const a=attr(g), b=attr(base)
      assert.equal(a.count,b.count)
      for(let i=0;i<a.count;i++) {
        if(punto.fromBufferAttribute(a,i).equals(delta.fromBufferAttribute(b,i))) continue
        assert(guanto(i) && !lod && corpo<8, 'Modificato un punto fuori dal guanto con asta')
        mosse++
      }
    }
    if(lod || corpo>=8) continue // mano libera e livelli lontani verificati per identità
    for(let k=0;k<I.length;k+=3) {
      const a=I[k], b=I[k+1], c=I[k+2]
      leggi('position',a,tri.a)
      leggi('position',b,tri.b)
      leggi('position',c,tri.c)
      leggi('normal',a,media).add(leggi('normal',b,punto)).add(leggi('normal',c,punto))
      assert(tri.getArea()>1e-10 && tri.getNormal(normale).dot(media)>0,
        'Faccia guanto '+[corpo,f,k/3])
      totali.facce++
    }
  }
  if(base && !lod && corpo<8) assert(mosse>0)
  if(mosse) totali.modificate++
  g.dispose()
  base?.dispose()
}
if (!originale) delete totali.modificate
console.log(totali)
