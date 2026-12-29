// node prove/attacco-tavola.mjs — stampi veri, senza renderer né rete.
import assert from 'node:assert/strict'
import { Ray, Vector3, Matrix4, Quaternion } from 'three'
import { attaccoTavola, SOTTOPIEDE } from '../src/attacchi.js'
import { TAVOLE } from '../src/attrezzi-grafiche.js'
import { DA_TAVOLA, geometriaScarpone } from '../src/scarponi.js'

const V=()=>new Vector3()
const raggio=new Ray(), colpo=V(), quota=SOTTOPIEDE+.0005
const budget=[[11000,17000],[4289,5734],[1555,2152]]

// Partizione spaziale da 9 mm. Sotto quota si permette l'impronta del
// battistrada nella gomma della pedana e si misura a parte l'appoggio.
function celle(a,b,c,leggi) {
  const passo=.009
  const x0=Math.floor(Math.min(a.x,b.x,c.x)/passo), x1=Math.floor(Math.max(a.x,b.x,c.x)/passo)
  const y0=Math.floor(Math.min(a.y,b.y,c.y)/passo), y1=Math.floor(Math.max(a.y,b.y,c.y)/passo)
  const z0=Math.floor(Math.min(a.z,b.z,c.z)/passo), z1=Math.floor(Math.max(a.z,b.z,c.z)/passo)
  for(let x=x0;x<=x1;x++) for(let y=y0;y<=y1;y++) for(let z=z0;z<=z1;z++) leggi(x*10000+y*100+z)
}

function superficie(g, rialzo=0,taglio=quota) {
  const {position:p}=g.attributes, punti=[], facce=[], griglia=new Map()
  for(let i=0;i<p.count;i++) {
    const v=V().fromBufferAttribute(p,i)
    v.y+=rialzo
    v.i=i
    punti.push(v)
  }
  for(let i=0;i<g.index.count;i+=3) {
    const a=punti[g.index.getX(i)], b=punti[g.index.getX(i+1)], c=punti[g.index.getX(i+2)]
    const f={a,b,c,ultimo:-1}
    facce.push(f)
    if(Math.max(a.y,b.y,c.y)<taglio) continue
    celle(a,b,c,key=>{
      let gruppo=griglia.get(key)
      if(!gruppo) griglia.set(key,gruppo=[])
      gruppo.push(f)
    })
  }
  return {facce,griglia}
}

let numero=0
function intersezioni({facce},{griglia}) {
  let n=0
  function lato(a,b) {
    if(Math.max(a.y,b.y)<quota) return
    const l=a.distanceToSquared(b)
    raggio.origin.copy(a)
    raggio.direction.subVectors(b,a).normalize()
    numero++
    celle(a,b,b,key=>{
      const gruppo=griglia.get(key)
      if(!gruppo)return
      for(const f of gruppo) {
        if(f.ultimo===numero) continue
        f.ultimo=numero
        if(raggio.intersectTriangle(f.a,f.b,f.c,false,colpo) && colpo.y>quota && colpo.distanceToSquared(a)<l) n++
      }
    })
  }
  for(const {a,b,c} of facce) { lato(a,b); lato(b,c); lato(c,a) }
  return n
}

// Raggi da dietro, attraverso i trafori. Chiede due aperture distinte
// per lato e la traversa piena fra loro, non un colore più scuro.
function finestre(g) {
  const dietro=g.facce.filter(({a,b,c})=>Math.max(a.y,b.y,c.y)>.13 && Math.max(a.z,b.z,c.z)>.07)
  for(const lato of [-1,1]) {
    let finestre=0,aperto=false,dentro=false
    for(let i=0;i<90;i++) {
      const y=.126+i*.002
      raggio.direction.set(0,0,-1)
      raggio.origin.set(.030*lato,y,.22)
      const pieno=dietro.some(f=>raggio.intersectTriangle(f.a,f.b,f.c,false,colpo)&&colpo.z>.07)
      if(pieno && aperto && dentro) finestre++
      dentro ||= pieno
      aperto=!pieno
    }
    assert.equal(finestre,2,'aperture con traversa')
  }
}

function verificaForma(d,s,l) {
  const g=attaccoTavola(s,l,d.c1,d.c2,d.forma==='bimba')
  const {position:p}=g.attributes, mosse=g.morphAttributes.position
  assert(g.index.count/3<=budget[l][1] && p.count<=budget[l][0])
  assert(g.morphTargetsRelative && mosse.length===3)
  for(const a of [...Object.values(g.attributes),...mosse]) {
    assert(a.count===p.count && a.array.every(Number.isFinite))
  }
  const v=V(),delta=V()
  let mobili=0,altezza=0,tornite=0
  for(let i=0;i<p.count;i++) {
    v.fromBufferAttribute(p,i)
    const q=g.attributes.strato.getY(i)
    assert(Math.abs(q-20)<=1 || q===40) // la coordinata trasversale delle scatole va da −1 a 1
    if(q===40) {
      tornite++
      assert.equal(g.attributes.strato.getX(i),7)
      assert(Math.hypot(g.attributes.uv.getX(i),g.attributes.uv.getY(i))<.007)
    }
    delta.fromBufferAttribute(mosse[2],i)
    assert(v.y>=-1e-6 && v.y+delta.y>=-1e-6)
    assert(Math.abs(v.x)<.09 && Math.abs(v.z)<.165 && Math.abs(v.x+delta.x)<.25)
    if(delta.lengthSq()>1e-8) {
      mobili++
      assert(Math.min(Math.abs(delta.z),Math.abs(delta.z*Math.cos(.42)+delta.y*Math.sin(.42)))<1e-7,'rotazione perpendicolare al perno')
      if(v.y>.09) assert((v.x+delta.x)*s<-.04,'il piede deve passare nella fascia aperta')
    }
    altezza=Math.max(altezza,v.y)
  }
  if(l<2)assert(tornite>120)
  assert(mobili>250 && altezza>.235 && altezza<.31)
  return g
}

// Collega triangoli a contatto, inclusi quelli di pezzi distinti. Una
// vite, il rivestimento interno o una leva sospesa resterebbero isolati.
function connessa(g,apertura) {
  const {facce,griglia}=superficie(mossa(g,apertura),0,-Infinity)
  const punti=new Map(), padre=Array.from({length:g.attributes.position.count},(_,i)=>i)
  const capo=i=>padre[i]===i?i:(padre[i]=capo(padre[i]))
  const unisci=(a,b)=>{padre[capo(a)]=capo(b)}
  for(const {a,b,c} of facce) {
    unisci(a.i,b.i)
    unisci(b.i,c.i)
    for(const v of [a,b,c]) {
      const k=v.toArray().map(x=>Math.round(x*1e5)).join(',')
      if(punti.has(k)) unisci(v.i,punti.get(k))
      else punti.set(k,v.i)
    }
  }
  function lato(a,b) {
    const d=a.distanceToSquared(b)
    raggio.origin.copy(a)
    raggio.direction.subVectors(b,a).normalize()
    numero++
    celle(a,b,b,key=>{
      for(const f of griglia.get(key)??[]) {
        if(f.ultimo===numero || capo(a.i)===capo(f.a.i)) continue
        f.ultimo=numero
        if(raggio.intersectTriangle(f.a,f.b,f.c,false,colpo) && colpo.distanceToSquared(a)<=d) unisci(a.i,f.a.i)
      }
    })
  }
  for(const {a,b,c} of facce) { lato(a,b); lato(b,c); lato(c,a) }
  assert.equal(new Set(padre.map(capo)).size,1,'tutte le parti devono toccarsi')
}

if (!process.env.SOLO_MOVIMENTO) for (const l of [0,1,2]) {
  const scarponi=new Map()
  for(const id of Object.keys(DA_TAVOLA)) scarponi.set(id,superficie(geometriaScarpone(id,1,l),SOTTOPIEDE))
  let coppie=0
  for(const [id,d] of Object.entries(TAVOLE)) {
    const g=verificaForma(d,1,l), specchio=verificaForma(d,-1,l)
    for(const [a,b] of [[g.attributes.position,specchio.attributes.position],[g.morphAttributes.position[2],specchio.morphAttributes.position[2]]]) {
      assert.equal(a.count,b.count)
      for(let j=0;j<a.count;j++) assert(Math.hypot(a.getX(j)+b.getX(j),a.getY(j)-b.getY(j),a.getZ(j)-b.getZ(j))<1e-6)
    }
    if(id==='t-cresta') for(const w of [0,.5,1]) connessa(g,w)
    const attacco=superficie(g)
    if(l<2)finestre(attacco)
    // La sede di punta e tallone deve raggiungere il battistrada.
    for(const z of [-.094,.088]) {
      raggio.origin.set(.018,.04,z)
      raggio.direction.set(0,-1,0)
      let piano=0
      for(const f of attacco.facce) if(raggio.intersectTriangle(f.a,f.b,f.c,false,colpo)) piano=Math.max(piano,colpo.y)
      assert(Math.abs(SOTTOPIEDE-piano)<.0008,'piano di appoggio')
    }
    for(const [nome,scarpa] of scarponi) {
      const urti=intersezioni(scarpa,attacco)+intersezioni(attacco,scarpa)
      if(urti) console.log(id,l,nome,urti,'intersezioni')
      assert.equal(urti,0,'tomaia attraversata')
      coppie++
    }
    console.log(id,l,g.attributes.position.count,'vertici,',g.index.count/3,'triangoli')
    g.dispose()
    specchio.dispose()
  }
  console.log(coppie,'abbinamenti senza attraversamenti sopra la suola')
}

// La posa usa da Sciatore solo le braccia di riposo. Evita in Node
// l'avvio del caricatore GLTF dell'atleta, lasciando intatte le gambe.
import { registerHooks } from 'node:module'
import { INDIETRO, Tavola } from '../src/tavola-3d.js'
import { apriFasce } from '../src/attacco-snowboard.js'
const hook=registerHooks({load(url,c,next) {
  const file=next(url,c)
  return url.endsWith('/sciatore.js')?{...file,source:'export const BRACCIA={}'}:file
}})
const {Posa}=await import('../src/tavola-posa.js')
hook.deregister()

const Y=new Vector3(0,1,0), unita=new Vector3(1,1,1)
const stampi=new Map()
let controlli=0, appoggi=0, urti=0, corsa=0

function mossa(g,apertura) {
  const a=g.clone(), pesi=[]
  apriFasce(pesi,apertura)
  for(let r=0;r<3;r++) {
    const d=g.morphAttributes.position[r].array
    for(let k=0;k<d.length;k++) a.attributes.position.array[k]+=d[k]*pesi[r]
  }
  return a
}

function controllaPassaggio(i,l,apertura,locale) {
  const chiave=l*2+i
  if(!stampi.has(chiave)) {
    const s=i?1:-1
    stampi.set(chiave,[attaccoTavola(s,l,0,1),geometriaScarpone('m-duna',s,l)])
  }
  const [g,scarpa]=stampi.get(chiave)
  const rete=superficie(mossa(g,apertura)),piede=superficie(scarpa.clone().applyMatrix4(locale))
  const n=intersezioni(rete,piede)+intersezioni(piede,rete)
  if(n) console.log('Attraversamento',n, i,l, apertura, V().setFromMatrixPosition(locale).toArray())
  urti+=n
  controlli++
}

function provaPercorso(id,guardia,fps,modo) {
  const T={id,misure:Tavola.prototype.misure, metti(){},segui(){}}
  T.misure()
  const posa=Object.assign(Object.create(Posa.prototype),{T,tu:{applica(){}},F:1,testa:-62,apre:24,salti:0,o:{}})
  const p={spigolo:0,piega:40,tempo:0}, passo=modo==='spinta', davanti=guardia==='regular'?0:1
  const n=Math.round(fps*.7), precedente=[], attacco=[], fuori=[]
  for(let j=0;j<=(passo?n*2:n);j++) {
    const w=1-Math.abs(j/n-1)
    if(passo) posa.applica(p,{spigolo:0,piedeFuori:w,passata:.23,guardia},1/fps)
    else if(!j) posa.applica(p,null,0,{guardia,seduto:0,cammina:modo==='passeggiata'?{k:1,fase:2,posa:1}:null})
    else posa.applica(p,null,1/fps,{guardia})
    const o=posa.o,C=posa.C
    for(let i=0;i<2;i++) {
      const base=new Vector3(INDIETRO*Math.sin(o.gira[i]),T.dorso,o.z[i]+INDIETRO*Math.cos(o.gira[i])).applyQuaternion(o.q).add(o.centro)
      const q=o.q.clone().multiply(new Quaternion().setFromAxisAngle(Y,o.gira[i]))
      const suola=V().fromArray(C.p[i]).sub(new Vector3(0,.13,.055).applyQuaternion(C.fissi[i]))
      const locale=new Matrix4().compose(base,q,unita).invert().multiply(new Matrix4().compose(suola,C.fissi[i],unita))
      const a=o.aperti[i]
      assert(locale.elements.every(Number.isFinite) && a>=0 && a<=1)
      if(!j && !passo) assert.equal(a,modo==='seggiola' && i===davanti?0:1)
      if(j) {
        const velocita=suola.distanceTo(precedente[i])*fps
        corsa=Math.max(corsa,velocita)
        assert(velocita<4.2,'salto della pianta')
        const verso=passo && j<=n?1:-1
        assert(verso*(a-attacco[i])>=-1e-8,'inversione della cinghia')
      }
      attacco[i]=a
      precedente[i]=suola
      if(passo) {
        if(j<=n) (fuori[i]??=[]).push(locale.elements)
        else assert(locale.elements.every((x,k)=>Math.abs(x-fuori[i][n*2-j][k])<1e-6),'rientro e uscita simmetrici')
      }
      if(a<.99999) {
        assert(V().setFromMatrixPosition(locale).distanceTo(new Vector3(0,SOTTOPIEDE,0))<.001,'si stringe solo a piede inserito')
        appoggi++
      }
      if(id==='t-cresta' && guardia==='regular' && fps===30) {
        if(modo==='passeggiata') controllaPassaggio(i,2,a,locale)
        if(modo==='seggiola' && i!==davanti && j%2===0) controllaPassaggio(i,1,a,locale)
        if(passo && i!==davanti && j<=n && j%2===0) controllaPassaggio(i,0,a,locale)
      }
    }
  }
  assert.deepEqual(attacco,[0,0])
}

for(const id of Object.keys(TAVOLE)) for(const guardia of ['regular','goofy']) for(const fps of [30,60,90]) {
  for(const modo of ['passeggiata','seggiola','spinta']) provaPercorso(id,guardia,fps,modo)
}
console.log(controlli,'incroci fra maglie in movimento,',appoggi,'appoggi, picco',corsa.toFixed(3),'m/s',urti,'attraversamenti')
assert.equal(urti,0)

// Con la tibia inclinata la linguetta rischiava di passare attraverso
// la fascia, il contrafforte attraverso lo spoiler. Esegui lo skinning
// di entrambe le ossa come nel disegno, in coordinate dell'attacco.
import { Scarpa } from '../src/attrezzatura.js'
import { gambaleAllacciato, piegaGambale } from '../src/gambe-tavola.js'
let piegati=0
for(const l of [0,1,2]) {
  const lato=l===1?-1:1, rete=superficie(attaccoTavola(lato,l,0,1))
  for (const id of Object.keys(DA_TAVOLA)) {
    const s=new Scarpa(lato,undefined,true)
    s.forma(id,l)
    const m=s.maglia, base=m.geometry, originale=base.attributes.skinWeight
    m.geometry=gambaleAllacciato(base)
    assert.equal(base.attributes.skinWeight,originale)
    assert.equal(m.geometry.attributes.position,base.attributes.position)
    assert.equal(gambaleAllacciato(base),m.geometry)
    assert.notEqual(m.geometry.attributes.skinWeight,originale)
    s.position.y=SOTTOPIEDE
    const g=base.clone(), p=g.attributes.position
    for(const [x,y,z] of [[-.31,.95,.1],[0,.8,-.6],[.31,.45,-.84]]) {
      piegaGambale(s.gamba,new Vector3(x,y,z).normalize(),s.perno)
      s.updateMatrixWorld(true)
      m.skeleton.update()
      const v=V()
      for(let i=0;i<p.count;i++) {
        m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld)
        if(base.attributes.position.getY(i)<.09) assert(Math.abs(v.y-SOTTOPIEDE-base.attributes.position.getY(i))<1e-6)
        p.setXYZ(i,v.x,v.y,v.z)
      }
      const scarpa=superficie(g)
      const n=intersezioni(rete,scarpa)+intersezioni(scarpa,rete)
      assert.equal(n,0,`livello ${l} scarpone ${id} inclinato ${x} ${y} ${z}`)
      piegati++
    }
  }
}
console.log(piegati,'gambali piegati senza attraversamenti')
