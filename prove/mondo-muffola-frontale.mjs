// Node 24, proiezione matematica della vista leggera-43-2 di mondo-zip-npc.
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { modella, sarto } from '../src/folla.js'
const camera=new PerspectiveCamera(32,1,.04,100)
const az=15*Math.PI/180
camera.position.set(2*Math.sin(az),1.06,.1+2*Math.cos(az))
camera.lookAt(0,1.06,.1)
camera.updateMatrixWorld()
function proietta(g,i) {
  const indici=Array.from(g.userData.zone.keys()).filter(k=>g.userData.zone[k]>>6===sarto.PARTE.guanto)
  assert.equal(indici.length,254)
  return Array.from({length:6},(_,k)=>Array.from({length:9},(_,j)=>{
    const a=indici[i*127+45+(k<2 ? 2*j+k : 9*k+j)]
    const v=new Vector3().fromBufferAttribute(g.attributes.position,a)
    v.addScaledVector(new Vector3().fromBufferAttribute(g.morphAttributes.position[2],a),.35).project(camera)
    return [540*(1+v.x),540*(1-v.y)]
  }))
}

// Importa il modulo originale solo nella seconda copia di folla.
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
const src=execFileSync('git',['show','390d9e29:src/guanti-sagome.js'],{encoding:'utf8'})
const curva=execFileSync('git',['show','ba6025cc:src/guanti-sagome.js'],{encoding:'utf8'})
const hook=registerHooks({load(url,ctx,next){
  const m=next(url,ctx)
  if(url.endsWith('/folla.js?base')) m.source=String(m.source).replace("'./guanti-sagome.js'","'./guanti-sagome.js?base'")
  if(url.endsWith('/guanti-sagome.js?base')) m.source=src
  if(url.endsWith('/folla.js?curva')) m.source=String(m.source).replace("'./guanti-sagome.js'","'./guanti-sagome.js?curva'")
  if(url.endsWith('/guanti-sagome.js?curva')) m.source=curva
  return m
}})
const originale=await import('../src/folla.js?base')
const intermedia=await import('../src/folla.js?curva')
hook.deregister()

// Sull'inviluppo inferiore misuriamo quanto cambia direzione nel punto
// più angoloso tra l'esterno delle nocche e il bordo sotto il mignolo.
function profilo(g,i) {
  const a=proietta(g,i)
  const inizio=i?a[2][7]:a[4][5], fine=i?a[4][4]:a[3][0]
  const bordo=[]
  const direzione=([x,y],[u,v])=>Math.atan2(v-y,u-x)*180/Math.PI
  for(const p of a.flat().filter(([x])=>x>=inizio[0] && x<=fine[0]).sort((a,b)=>a[0]-b[0])){
    if(bordo.at(-1)?.[0]===p[0] && bordo.at(-1)[1]===p[1]) continue
    while(bordo.length>=2 && direzione(bordo.at(-2),bordo.at(-1))<=direzione(bordo.at(-1),p)) bordo.pop()
    bordo.push(p)
  }
  assert(bordo.length>=3)
  const angoli=bordo.slice(1).map((p,j)=>direzione(bordo[j],p))
  return Math.max(...angoli.slice(1).map((a,j)=>angoli[j]-a))
}

for(const serie of ['scia','fermo']){
  const a=originale.modella(serie,2,0), b=intermedia.modella(serie,2,0), attuale=modella(serie,2,0)
  // Isola la prima modifica del profilo dalle successive varianti del palmo e del polsino.
  assert.deepEqual(attuale.index.array,b.index.array)
  assert.deepEqual(attuale.userData.zone.map(z=>z>>6),b.userData.zone.map(z=>z>>6))
  assert.deepEqual(b.index.array,a.index.array)
  assert.deepEqual(b.userData.zone,a.userData.zone)
  const guanti=Array.from(b.userData.zone.keys()).filter(k=>b.userData.zone[k]>>6===sarto.PARTE.guanto)
  const attributi=g=>[g.attributes.position,...g.morphAttributes.position]
  const prima=attributi(a), dopo=attributi(b)
  assert.equal(prima.length,dopo.length)
  let cambiati=0
  for(const [f,pos] of dopo.entries()) for(const [j,id] of guanti.entries()){
    if(new Vector3().fromBufferAttribute(pos,id).equals(new Vector3().fromBufferAttribute(prima[f],id))) continue
    // Manicotto 45, muffola 54, pollice 28. Solo esterno anelli 2,3,4.
    const k=j%127-45
    assert(k>=18 && k<45 && (k%9===0 || k%9>=4))
    cambiati++
  }
  assert(cambiati>0)
  console.log(serie,prima.length,'pose')
  if(serie==='scia') for(const i of [0,1]){
    const x=profilo(a,i), y=profilo(b,i)
    console.log('Mano',i,'deviazione massima in gradi',x,y)
    assert(y<x)
    const oggi=profilo(attuale,i)
    console.log('Profilo integrato',oggi)
    assert(oggi<=y+1e-6)
  }
  a.dispose()
  b.dispose()
  attuale.dispose()
}
