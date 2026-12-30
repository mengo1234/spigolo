import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Vector3 } from 'three'
import { readFileSync } from 'node:fs'
// Applica i due inserimenti solo alla seconda copia in memoria.
const patch = readFileSync(new URL('./mondo-ascella.patch',import.meta.url),'utf8')
const [modulo,chiamata] = patch.split(/\r?\n/).filter(r=>r.startsWith('+')&&!r.startsWith('+++')).map(r=>r.slice(1))
const hook = registerHooks({load(url,ctx,next) {
  const m = next(url,ctx)
  if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { VICINI }'
  if (url.endsWith('/tute-officina.mjs?dopo')) m.source = String(m.source).replace('sartoria.js','sartoria.js?dopo')
  if (url.includes('/sartoria.js')) {
    const s = String(m.source).replaceAll('\r','').replace(modulo+'\n','').replace(chiamata+'\n','')
    const punto = '  yield; const X = [], agg'
    assert(s.includes(punto))
    m.source = url.endsWith('?dopo') ? modulo+'\n'+s.replace(punto,chiamata+'\n'+punto) : s
  }
  return m
}})
const { sciatore } = await import('./figurante-pista.mjs')
const { persona } = await import('../strumenti/tute-officina.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { VICINI, POSTO, cuci, datiOssa:D } = await import('../src/persone-corpo.js')
const { persona:proposta } = await import('../strumenti/tute-officina.mjs?dopo')
hook.deregister()
const base = VICINI.giacca = persona('giacca'), nuova = proposta('giacca')
assert.deepEqual(base.i,nuova.i)
assert.equal(base.n,nuova.n)
let max=0, mossi=0, verso=0
for(let i=0;i<base.n;i++){
  const h=i*11, b=i*22
  for(let k=9;k<22;k++) assert.equal(base.u8[b+k],nuova.u8[b+k])
  const delta=Math.hypot(...[0,1,2].map(k=>base.i16[h+k]-nuova.i16[h+k]))*base.scala
  const cambiaNormale=[6,7,8].some(k=>base.i8[b+k]!==nuova.i8[b+k])
  if(!delta && !cambiaNormale)continue
  if(delta)mossi++
  max=Math.max(max,delta)
  const [x,y,z]=Array.from(base.i16.slice(h,h+3),v=>v*base.scala)
  assert(Math.abs(x)>.114 && Math.abs(x)<.306 && y>1.172 && y<1.358 && Math.abs(z)<.116)
  if(delta)verso+=[6,7,8].reduce((r,k)=>r+base.i8[b+k]*nuova.i8[b+k],0)/127**2
}
assert(mossi>400 && max<.012 && verso/mossi>.95)
assert.deepEqual(base.str,nuova.str)
console.log({mossi,max,verso:verso/mossi})
const spec = vesti('sciatrice',304,{casco:true,cappello:true})
spec.scala*=.96
const cuce=()=>cuci([{...spec,riga:0,capi:[{n:'giacca',posto:POSTO.sopra,disegno:0}]}],0)
const g=cuce()
VICINI.giacca=nuova
const dopo=cuce()
const {position:A,ossa4:O,pesi4:W}=g.attributes
const p=Array.from({length:base.n},(_,i)=>new Vector3().fromBufferAttribute(A,i))
const r=p.map((_,i)=>new Vector3().fromBufferAttribute(dopo.attributes.position,i))
const S=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t)}
function osso(j,{x,y,z}){
  const k=12*j
  const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
  return new Vector3(a(0),a(4),a(8))
}
// Matrici del gioco e correzione dell'ala, prima delle pieghe dinamiche GPU.
function posa(v,i){
  const t=new Vector3()
  for(let j=0;j<4;j++) t.addScaledVector(osso(O.getComponent(i,j),v),W.getComponent(i,j))
  const x=Math.abs(v.x), y=v.y, k=v.x<0?788:784
  const u=S(-.35,.6,D[k+3]), q=y-D[k+1]
  if(x<.27 && u>.01) t.lerp(osso(10,v).lerp(osso(11,v),S(1.10,1.30,y)),
    u*.85*S(.88,1.08,y)*S(-.05,-.13,q)*S(.045,-.02,x-Math.abs(D[k])+.12*Math.min(0,q+.13)))
  assert(Number.isFinite(t.lengthSq()))
  return t
}
const {CorpiPista,QUALITA_PISTA}=await import('../src/corpi-pista.js')
const pista=Object.assign(Object.create(CorpiPista.prototype),{Q:QUALITA_PISTA.ultra})
const {n,o}=sciatore(304,2,false,'sciatrice')
const onda=27*6.283/(2*Math.PI)
Object.assign(n,{i:43,v:9,vc:9,onda,amp:.7*onda/(6.283*9*.24),fase:Math.PI-200*6.283/onda,blend:0,basso:0,plow:0,giu:0,frenata:0,ritmo:1,spinta:0,maglie:Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))})
const T=base.i
// Stessi spigoli indicizzati della superficie piena, senza i livelli semplificati.
function misura(P){
  const lati=new Map(), archi=[]
  for(let j=0;j<T.length;j+=3){
    const a=T[j],b=T[j+1],c=T[j+2]
    if(!p[a]||!p[b]||!p[c])continue
    const N=P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a]))
    if(!N.lengthSq())continue
    for(const [i,h] of [[a,b],[b,c],[c,a]]){
      const v=p[i]
      if(Math.abs(v.x)<.12||Math.abs(v.x)>.32||v.y<1.22||v.y>1.45)continue
      const k=Math.min(i,h)*base.n+Math.max(i,h)
      if(lati.has(k))archi.push(N.angleTo(lati.get(k))*180/Math.PI)
      lati.set(k,N)
    }
  }
  return [archi.length,...[90,140,165].map(t=>archi.filter(a=>a>t).length)]
}
function confronta(f,a,b){
  const prima=misura(a), dopo=misura(b)
  console.log(f,prima,dopo)
  assert(prima[0]>4000 && prima[0]===dopo[0])
  assert(dopo[1]<prima[1] && dopo[2]<=prima[2]*.5 && dopo[3]<prima[3])
}
confronta('riposo',p,r)
const viste=process.argv[2] ? JSON.parse(readFileSync(process.argv[2],'utf8')).viste.filter(v=>v[2]===4) : null
for(let f=0;f<=135;f++){
  n.s=200+9*f/60
  n.curva=-.7*Math.sin(f*Math.PI/90)
  if(viste){
    const v=viste.find(v=>v[1]===f)
    assert(v && v[10].length===4)
    const [x,z,y]=v[9][0]
    Object.assign(n,{x,y,z})
    n.g.position.set(x,y+.03,z)
    n.g.quaternion.fromArray(v[10])
  }
  AltriSciatori.prototype.muovi(n,n.curva,0,0,.55)
  pista.tempo=100+f/60
  pista.giro=6000+f
  for(let t=0;t<(f?1:30);t++) pista.anima(n,o,4,1/60)
  assert(o.X.every(Number.isFinite))
  if([45,90,135].includes(f)) confronta(f,p.map(posa),r.map(posa))
}
