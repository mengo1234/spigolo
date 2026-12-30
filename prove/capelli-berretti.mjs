// node prove/capelli-berretti.mjs
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import * as T from 'three'
import { cappello } from '../src/berretti.js'
import { sottopelo } from '../src/sottopelo.js'
import { trame } from '../src/sostanze.js'
import { vesti, LANE } from '../src/persone-guardaroba.js'
import { misuraCapo } from '../src/persone.js'
import * as K from '../src/persone-corpo.js'
const rete = globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
} finally { globalThis.fetch=rete }
const immagine = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
const tela = new Proxy({ getImageData: (_, __, w, h) => immagine(w, h), createImageData: immagine }, { get: (t, k) => t[k] ?? (() => {}) })
globalThis.document = { createElement: () => ({ getContext: () => tela }) }
const avviso = console.warn
console.warn = (...a) => { if (a[0] !== '[sostanze]' || !String(a[1]).includes('BASE_URL')) avviso(...a) }
await trame().userData.pronto
console.warn = avviso

// Sezioni orizzontali della lana vera. La misura riguarda l'esterno
// della maglia, con un margine di 4 mm per i bordi arrotolati.
const v=()=>new T.Vector3(), a=v(),b=v(),c=v(),hit=v(),ray=new T.Ray()
function misura(g){
  const pos=g.attributes.position, ind=g.index.array
  const p=(u,k)=>u.fromBufferAttribute(pos,ind[k])
  const livello=y=>Math.floor(y*200)
  // Raggruppa i triangoli per angolo e quota, così si possono
  // provare tutti i vertici delle ciocche senza campionamento.
  const spicchio=(x,z)=>Math.floor(Math.atan2(x,z)*96/Math.PI)
  const strati=new Map()
  for(let i=0;i<ind.length;i+=3){
    p(a,i);p(b,i+1);p(c,i+2)
    const lo=livello(Math.min(a.y,b.y,c.y)),hi=livello(Math.max(a.y,b.y,c.y))
    const angoli=[a,b,c].map(q=>spicchio(q.x,q.z))
    for(let o=lo;o<=hi;o++)for(let j=Math.min(...angoli);j<=Math.max(...angoli);j++){
      const id=o*200+j
      if(!strati.has(id))strati.set(id,[])
      strati.get(id).push(i)
    }
  }
  return (x,y,z)=>{
    const l=Math.hypot(x,z), f=spicchio(x,z)
    ray.direction.set(x/l,0,z/l)
    function bordo(h){
      let r=0
      ray.origin.set(0,h,0)
      for(const i of strati.get(livello(h)*200+f)??[]){
        p(a,i);p(b,i+1);p(c,i+2)
        if(h<Math.min(a.y,b.y,c.y)||h>Math.max(a.y,b.y,c.y)) continue
        if(ray.intersectTriangle(a,b,c,false,hit))r=Math.max(r,Math.hypot(hit.x,hit.z))
      }
      return r
    }
    const r=bordo(y)
    if(r>0 && bordo(y-.004)>0 && bordo(y+.004)>0)return l-r
    return null
  }
}
function prova(spec,limite){
  const capi=spec.capi.filter(c=>c.lana&&c.posto===K.POSTO.capelli) // anche la testa ha lana, per le orecchie schiacciate: qui si misurano solo i capelli
  const g=K.cuci([{...spec,capi,riga:0}],0)
  const p=g.attributes.position, [su,k]=misuraCapo(spec.forma)
  const [x,y,z]=K.scheletro(spec.forma).slice(K.INDICE.Head*3,K.INDICE.Head*3+3)
  let fermi=0,liberi=0,alti=0,fuori=0,visti=0,mm=0,peggio=[]
  for(let j=0;j<p.count;j++){
    // Trasformazione inversa di Persone.posaCose e persone-cose.testa.
    const u=(x-p.getX(j))/k,w=(z-p.getZ(j))/k+.006,h=(p.getY(j)-y-su)/k-.004
    if(h<-.08||Math.hypot(u,w)<.025)continue
    const strato=g.attributes.chi.getZ(j)
    assert.equal(strato%16,7)
    if(strato>=240)fermi++
    if(strato<16)liberi++
    alti++
    const d=limite(u,h,w)
    if(d==null) continue
    visti++
    if(d>.0001)fuori++
    if(1000*d>mm){mm=d*1000;peggio=[u,h,w].map(v=>Math.round(1000*v))}
  }
  console.log(spec.lana,spec.tipo,spec.seme,spec.chioma,p.count,alti,visti,fuori,mm.toFixed(2),peggio)
  g.dispose()
  assert(visti>20 && fermi>0 && liberi>0)
  return fuori
}
const {m,d}=K.materiale()
for(const materiale of [m,d]){
  const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>',uniforms:{}}
  materiale.onBeforeCompile(shader)
  assert.match(shader.vertexShader,/floor\(chiV?.z \/ 16.\) \/ 15./)
  assert.match(shader.vertexShader,/\+ soffia\(\)|\+= soffia\(\)/)
}
let errori=0
for(const nome of ['berretto2','berretto8','fascia0','berretto3','colbacco1']){
  const [tipo,base,secondo,terzo,seme=1]=LANE[nome]
  const G=cappello(tipo,{base,secondo,terzo,seme},0)
  const limite=misura(G.children[0].geometry)
  if(tipo==='colbacco'){
    const base=G.children[0].material
    assert.equal(base,sottopelo())
    assert.equal(base.map,base.bumpMap)
    assert.equal(base.map.image.data.byteLength,16384)
    assert(base.map.generateMipmaps)
  }
  for(const persona of tipo==='colbacco'?['montanaro']:['sciatore','sciatrice']){
    let conta=0
    for(let seme=0;seme<2000&&conta<2;seme++){
      const spec=vesti(persona,seme)
      if(spec.lana!==nome||!spec.chioma)continue
      errori+=prova(spec,limite)
      conta++
    }
    assert.equal(conta,2)
  }
  G.userData.libera()
}
assert.equal(errori,0,'Capelli fuori dalla maglia')
