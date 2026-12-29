// node prove/caschi-forme.mjs [cartella-immagini] [cartella-prima]
// La verifica geometrica usa Three.js. Solo i fogli richiedono @napi-rs/canvas.
import * as THREE from 'three'
import { createRequire } from 'node:module'
import { strict as assert } from 'node:assert'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { casco, occhiali, CASCHI, OCCHIALI, forma, testa } from '../src/caschi.js'

const [dove, prima] = process.argv.slice(2)
const finto = new Proxy({measureText: () => ({width:64}),createRadialGradient:()=>finto,createLinearGradient:()=>finto}, {get: (o,k) => o[k] ?? (()=>{})})
const canvas = dove && createRequire(import.meta.url)('@napi-rs/canvas')
if (dove) {
  mkdirSync(dove,{recursive:true})
  for (const stile of ['normal','italic']) canvas.GlobalFonts.registerFromPath('node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-'+stile+'.woff', 'Barlow Condensed')
}
globalThis.document = {createElement: () => canvas ? canvas.createCanvas(1,1) : {getContext:()=>finto}}
const costi = {}
function vetro(chi, d, g) {
  const {position:p,normal:n}=g.attributes
  let minimo=1, ns=1
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
    const r=Math.hypot(x,z)
    minimo=Math.min(minimo, r-testa(Math.atan2(x,-z),y))
    ns=Math.min(ns, -n.getZ(i))
  }
  if(dove && !prima) return
  assert(minimo>.010, chi+' vetro a meno di 10 mm dal profilo di appoggio')
  assert(ns>0, chi+' normale del vetro rivolta verso il viso, livello '+d)
}

for (const [elenco, crea] of [[CASCHI,casco],[OCCHIALI,occhiali]]) {
  for (const chi of Object.keys(elenco)) {
    const scatole = []
    costi[(elenco===CASCHI ? "casco " : "occhiali ")+chi] = [0,1,2].map(d => {
      const o = crea(chi,{},d)
      assert.equal(o.children.length,chi==='visiera' ? 4 : 2)
      const box = new THREE.Box3().setFromObject(o)
      scatole.push(box)
      let n = 0
      for (const {geometry:g} of o.children) {
        n += g.index.count/3
        if (g.attributes.orlo) vetro(chi,d,g)
        assert(g.index.array.every(i=>i<g.attributes.position.count))
        if (!dove || prima) for (const [k,a] of Object.entries(g.attributes)) assert(a.array.every(Number.isFinite), chi+' '+d+' '+k)
      }
      return n
    })
    for (const b of scatole.slice(1)) for (const e of ['min','max']) for (const a of ['x','y','z']) {
      const mm = 1000*Math.abs(scatole[0][e][a]-b[e][a])
      if (elenco===CASCHI) assert(mm<=5, chi+' cambio sagoma '+mm+' mm')
    }
  }
}
// Oltre ai due montaggi usati sulle piste si controllano la maschera alzata
// e quella appesa al collo. Vetro e telaio restano nei materiali originali.
for(const chi in OCCHIALI) for(const dove of ['casco','collo']) {
  const g=occhiali(chi,{},0,{casco:'monte',dove})
  for(const {geometry} of g.children) {
    for(const k of ['position','normal']) assert(geometry.attributes[k].array.every(Number.isFinite))
  }
}
for(const t in CASCHI) {
  const F=forma(t)
  assert(F.prese.length===2*F.T.prese.length)
  const c=casco(t,{mento:[0,-.148,-.058]},1)
  const g=c.children[1].geometry
  g.computeBoundingBox()
  assert(g.boundingBox.min.y<-.148 && g.boundingBox.min.y>-.16)
}
console.table(costi)
if (dove) writeFileSync(join(dove,'costi.json'), JSON.stringify(costi))

// Per i confronti si leggono le maglie, le stampe e le tinte reali del gioco.
// Luce direzionale e riflessione analitica semplificate, camera ortografica.
const V = (x,y,z)=>new THREE.Vector3(x,y,z)
const rit = x=>Math.max(0,Math.min(x,1))
function foto(oggetti, angolo, quota, campo, mira) {
  const W=1152,H=832,k=W/campo, Z=new Float32Array(W*H).fill(-10)
  const c=canvas.createCanvas(W,H), x=c.getContext('2d')
  const cielo=x.createLinearGradient(0,0,0,H)
  cielo.addColorStop(0,'#7096bc'); cielo.addColorStop(1,'#dfe9f3')
  x.fillStyle=cielo; x.fillRect(0,0,W,H)
  const im=x.getImageData(0,0,W,H), pix=im.data
  const ca=Math.cos(angolo), sa=Math.sin(angolo), d=Math.sin(quota), h=Math.cos(quota)
  const X=V(-ca,0,-sa), Y=V(-sa*d,h,ca*d), A=V(sa*h,d,-ca*h)
  const sole=V(.43,.62,.65).normalize(), riflesso=sole.clone().add(V(0,0,1)).normalize()
  const atlante = new Map()
  for (const {geometry:g, material:m} of oggetti.flatMap(o=>o.children)) {
    const {position:p,normal:n,uv,color:col,grana,orlo}=g.attributes, I=g.index.array
    const map=m.map?.image
    if (map && !atlante.has(map)) atlante.set(map,map.getContext('2d').getImageData(0,0,map.width,map.height).data)
    const tex=atlante.get(map), punti=[], q=V()
    const lente={uniforms:{},vertexShader:'',fragmentShader:''}
    if(orlo) m.onBeforeCompile(lente)
    const colori=orlo && ['uA','uB','uC'].map(n=>lente.uniforms[n].value.toArray())
    const smalto=m.isMeshPhysicalMaterial
    for(let i=0;i<p.count;i++){
      q.fromBufferAttribute(p,i).sub(mira)
      const x=W/2+k*q.dot(X), y=H/2-k*q.dot(Y), z=q.dot(A)
      q.fromBufferAttribute(n,i)
      punti.push({x,y,z,nx:q.dot(X),ny:q.dot(Y),nz:q.dot(A),
        u:uv ? uv.getX(i) : orlo.getX(i), v:uv ? uv.getY(i) : orlo.getY(i),
        w:orlo?.getZ(i), tinta:col && [col.getX(i),col.getY(i),col.getZ(i)], sost:grana?.getZ(i)})
    }
    const N=V()
    for(let i=0;i<I.length;i+=3){
      const a=punti[I[i]],b=punti[I[i+1]],c=punti[I[i+2]]
      const D=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
      if(!D) continue
      const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))), x1=Math.min(W-1,Math.max(a.x,b.x,c.x))
      const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))), y1=Math.min(H-1,Math.max(a.y,b.y,c.y))
      for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){
        const t=((x-a.x)*(c.y-a.y)-(y-a.y)*(c.x-a.x))/D, r=((y-a.y)*(b.x-a.x)-(x-a.x)*(b.y-a.y))/D, s=1-r-t
        if(s<0||t<0||r<0)continue
        const o=y*W+x,z=a.z*s+b.z*t+c.z*r
        if(z<=Z[o]) continue
        const u=a.u*s+b.u*t+c.u*r,v=a.v*s+b.v*t+c.v*r
        const off=map ? 4*(Math.floor(((u%1+1)%1)*map.width)+map.width*Math.min(map.height-1,Math.floor((1-v)*map.height))) : 0
        if(tex && tex[off+3]<128 && smalto) continue
        N.set(a.nx*s+b.nx*t+c.nx*r,a.ny*s+b.ny*t+c.ny*r,a.nz*s+b.nz*t+c.nz*r).normalize()
        if(N.z<0)N.negate()
        const ang=rit(N.dot(sole)), luc=rit(N.dot(riflesso)), fr=(1-N.z)**3
        const l=.34+.65*ang+.16*N.y
        let spec=(smalto ? luc**130*.9 : a.sost===3 ? luc**45*.7 : luc**27*.054)+fr*(smalto?.15:.04)
        let f=0,layer=0,env=0
        if(orlo) {
          const e=N.y*N.z*2, x=N.x*N.z*2, monte=.19+.07*Math.sin(x*17)+.055*Math.cos(x*7)
          env=e>monte ? .83-.38*e : .98-.17*Math.cos(21*x+e*5)
          f=2*rit(v*.62+.19+(1-N.z)*.75+.10*u*u)
          layer=f>.9999?1:0; f-=layer
          spec=luc**500*4+luc**65*.3+fr*.23
          if(a.w*s+b.w*t+c.w*r<1) env=.045
        }
        Z[o]=z
        for(let ch=0;ch<3;ch++){
          const albedo = orlo ? env*(colori[layer][ch]*(1-f)+colori[layer+1][ch]*f) :
            (tex[off+ch]/255)**2.2 * (smalto?1:a.tinta[ch]) * l
          pix[4*o+ch]=Math.min(255,255*Math.max(0,albedo+spec)**.4545)
        }
      }
    }
  }
  x.putImageData(im,0,0)
  const r=canvas.createCanvas(W/2,H/2), z=r.getContext('2d')
  z.imageSmoothingQuality='high'; z.drawImage(c,0,0,W/2,H/2)
  return r.toBuffer('image/png')
}
const monte={base:'#eef1f4',riga:'#f08a12',terzo:'#3b5573',finitura:'lucida',adesivi:1,usura:.4}
const bosco={base:'#2f3a34',riga:'#ff8a1f',terzo:'#7c8b6a'}
const rosso={base:'#b8141c',riga:'#f4f6f8',terzo:'#5e0a10'}
const viste={
  sci:['monte','sfera',monte,.86,.27,.39,V(0,0,-.008)],
  lente:[null,'cilindro',monte,.71,.55,.215,V(.043,.001,-.102)],
  nuca:['monte','sfera',monte,2.77,.16,.29,V(.016,-.016,.098)],
  prese:['bosco','calamita',bosco,-.7,.88,.29,V(-.011,.086,-.041)],
  orecchio:['monte','sfera',monte,1.79,-.08,.23,V(.09,-.054,-.01)],
  gara:['gara','gara',rosso,1.13,-.25,.36,V(.01,-.023,-.01)],
  visiera:['visiera',null,monte,.79,.05,.38,V(0,-.006,-.013)],
  interno:['monte',null,{...monte,mento:[0,-.148,-.058]},.3,-1.16,.41,V(0,-.02,0)],
  bianca:[null,'cilindro',monte,1.21,.86,.16,V(.064,-.006,-.077)],
  aviatori:['cuoio','aviatore',{base:'#7a4a26',riga:'#e6cd98'},.77,.16,.37,V(0,-.018,0)],
  parco:['parco','sopra',{base:'#1b7f86',riga:'#f4f6f8',terzo:'#ffb52e'},2.68,.37,.407,V(0,-.018,0)],
  aperta:[null,'aperta',monte,.58,.02,.28,V(.008,-.03,-.102)],
}
if (dove) for (const [nome,[t,o,C,a,b,c,p]] of Object.entries(viste)) {
  const g=[]
  if(t) g.push(casco(t,C))
  const tinta=nome==='bianca' ? {fascia:'#f1f3f5',scritta:'#16191e',filo:'#e8321f',telaio:'#f1f3f5'} : {filo:C.riga}
  if(o) g.push(occhiali(o,tinta,0,{casco:t??'monte'}))
  writeFileSync(join(dove,nome+'.png'),foto(g,a,b,c,p))
}
if (prima) {
  const confronti = {
    'caschi': {sci:'Monte e Belvedere', prese:'Bora · prese e regolazione', nuca:'Fermo e cursori', orecchio:'Paraorecchie e sottogola'},
    'maschere': {bianca:'Bora · feritoie', aperta:'Orizzonte · lente continua', visiera:'Visiera · perni e battuta', interno:'Fodera e cinturino degli sciatori in pista'},
  }
  for(const [nome, voci] of Object.entries(confronti)) {
    const foglio=canvas.createCanvas(1152,Object.keys(voci).length*456)
    const x=foglio.getContext('2d')
    x.fillStyle='#192c43'
    x.fillRect(0,0,foglio.width,foglio.height)
    x.font='20px sans-serif'
    x.fillStyle='white'
    x.textAlign='center'
    for(const [r,[id,tema]] of Object.entries(voci).entries()) for(const [i,d] of [prima,dove].entries()){
      x.fillText(tema+'    /    '+(i?'dopo':'prima'),288+i*576,456*r+27)
      x.drawImage(await canvas.loadImage(join(d,id+'.png')),576*i,456*r+40)
    }
    writeFileSync(join(dove,nome+'.jpg'),foglio.toBuffer('image/jpeg',93))
  }
}
