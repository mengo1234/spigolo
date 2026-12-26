// node prove/attacchi-sci.mjs — distanze fra le superfici reali, non fra i centri dei pezzi.
import assert from 'node:assert/strict'
import { Ray, Triangle, Vector3 } from 'three'
import { geometriaAttrezzo } from '../src/attacchi.js'
import { geometriaScarpone } from '../src/scarponi.js'
import { SCI, formaSci } from '../src/attrezzi-grafiche.js'
import { COSA as C, taglio } from '../src/attrezzi-forme.js'

const t=new Triangle(), r=new Ray(), p=new Vector3()
function distanza(g,x,y,z,dx,dy,dz) {
  const pos=g.attributes.position,I=g.index.array
  r.origin.set(x,y,z)
  r.direction.set(dx,dy,dz)
  let d=Infinity
  for(let i=0;i<I.length;i+=3) {
    t.setFromAttributeAndIndices(pos,I[i],I[i+1],I[i+2])
    if(r.intersectTriangle(t.a,t.b,t.c,false,p)) d=Math.min(d,p.distanceTo(r.origin))
  }
  return d
}
const y=(g,z,da,s)=>da+s*distanza(g,0,da,z,0,s,0)
const mm=d=>(d*1000).toFixed(3)
const scarpe={gara:'s-cresta',pista:'s-laguna',libero:'s-brace',alpinismo:'s-fuorivia',bimbo:'s-folletto'}
const suole=new Map()
let peggiore=0,stretto=1,contatti=0,verifiche=0
function contatto(nome,d,max) {
  assert(d>=-.000085 && d<=max,nome+' '+mm(d)+' mm')
  peggiore=Math.max(peggiore,Math.abs(d))
  contatti++
}
function provaPiede(id,g,tipo) {
  if(!suole.has(tipo)) suole.set(tipo,geometriaScarpone(scarpe[tipo],1,0))
  const b=suole.get(tipo), pin=tipo==='alpinismo'
  for(const z of pin ? [-.128,.14] : [-.173,-.165,-.157,-.145,.14]) {
    const d=y(b,z,.045,1)-y(g,z,.062,-1)
    contatto(id+' appoggio '+z,d,z===-.165 || z===.14 || pin ? .0001 : .0005)
  }
  for (const i of [1,2,3]) {
    const z=(pin ? .142 : .128)-.009*i
    const d=y(b,z,.045,1)-y(g,z,.062,-1)
    assert(d>=-.00005,id+' intrusione del pedale '+mm(d))
  }
  if(pin) {
    for(const s of [-1,1]) {
      const bordo=.19-distanza(b,s*.0105,.074,.19,0,0,-1)
      const perno=.16+distanza(g,s*.0105,.074,.16,0,0,1)
      assert(bordo-perno>0 && bordo-perno<.003,id+' inserimento perno '+mm(bordo-perno))
    }
  } else {
    for(const z of [-.181,.15,.156]) contatto(id+' morso '+z,y(g,z,.066,1)-y(b,z,.093,-1),.0001)
    for(const s of [-1,1]) {
      const bordo=.057-distanza(b,s*.057,.066,-.1585,-s,0,0)
      const rullo=.023+distanza(g,s*.023,.066,-.1585,s,0,0)
      contatto(id+' rullo '+s,rullo-bordo,.00035)
    }
    // Il quadrante frontale non deve essere coperto dalla calotta.
    const q=tipo==='bimbo' ? .004 : 0
    assert(Math.abs(y(g,-.236,.11,-1)-(.0902-q))<.0002,id+' quadrante')
  }
}
function provaMoto(id,F,g,l) {
  const {position:v,strato:c}=g.attributes, m=g.morphAttributes.position[2]
  const pin=F.attacco==='alpinismo'
  let corsa=0,spinta=0,bracci=0,leva=0,perni=0
  for(let i=0;i<v.count;i++) {
    const x=v.getX(i), y=v.getY(i), z=v.getZ(i)
    const dx=m.getX(i), dy=m.getY(i), dz=m.getZ(i)
    if(z>.14 && z<.16 && Math.abs(x)<.022) corsa=Math.max(corsa,dy)
    if(z>.084 && z<.118 && Math.abs(x)<.02) spinta=Math.max(spinta,dy)
    if(pin && z<-.25) leva=Math.max(leva,-dy)
    if(pin && Math.abs(z+.168)<.004 && Math.abs(x)<.036 && y>.061) bracci=Math.max(bracci,Math.sign(x)*dx)
    if(pin && Math.abs(z-.1665)<.0001 && y>.07) perni=Math.max(perni,dz)
    if(Math.abs(x)<.023 || z<.11 || dy>=0 || c.getX(i)<C.plastica) continue
    // Se il vertice del braccio o pattino scende alla quota della lamina, deve restare fuori dal fianco.
    for(let k=0;k<=20;k++) {
      const u=k/20, quota=y+u*dy
      if(quota<0 || quota>F.alto*1.07) continue
      const d=Math.abs(x+u*dx)-taglio(F,z+u*dz).w
      assert(d>.0004,id+' L'+l+' freno '+k+' '+mm(d)+' mm')
      stretto=Math.min(stretto,d)
      verifiche++
    }
  }
  if(!pin) assert(corsa>.024,id+' morso fermo')
  else assert(bracci>.008 && leva>.022 && perni>.01,id+' sgancio '+[bracci,leva,perni].map(mm))
  if(!l) assert(spinta>.01,id+' pedale')
}
const massimi=[0,0,0]
for(const id of Object.keys(SCI)) {
  const F=formaSci(id)
  for(const l of [0,1,2]) {
    const g=geometriaAttrezzo(id,l)
    massimi[l]=Math.max(massimi[l],g.index.count/3)
    assert(g.index.count/3<=[16000,10250,3000][l] && !g.groups.length,id+' costo')
    assert(g.index.array.every(v=>v<g.attributes.position.count),id+' indici')
    assert(g.morphTargetsRelative && g.morphAttributes.position.length===3,id+' sgancio')
    for(const a of [...Object.values(g.attributes),...g.morphAttributes.position]) assert(a.array.every(Number.isFinite),id)
    if(!l) {
      provaPiede(id,g,F.attacco)
      // Le viti tornite hanno UV metriche, regione centrale cava e pareti smussate.
      const {strato,uv,color}=g.attributes
      let tornite=0, scure=0, bordo=0
      for(let j=0;j<strato.count;j++) {
        if(strato.getY(j)!==40) continue
        tornite++
        assert.equal(strato.getX(j),C.metallo)
        const r=Math.hypot(uv.getX(j),uv.getY(j))
        assert(r>.0005 && r<.011,id+' raggio vite')
        if(color.getX(j)<.04) scure++
        if(color.getX(j)>.25) bordo++
      }
      assert(tornite>500 && scure>80 && bordo>200,id+' viti')
    }
    provaMoto(id,F,g,l)
  }
}
assert(verifiche>1000,'campioni sui freni')
console.log(contatti,'appoggi, massimo',mm(peggiore),'mm. Freni',verifiche,'campioni, margine minimo',mm(stretto),'mm. Triangoli',massimi)
