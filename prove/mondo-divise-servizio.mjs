// node prove/mondo-divise-servizio.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { indici } from '../src/ordine-triangoli.js'
import { execFileSync } from 'node:child_process'
import { registerHooks } from 'node:module'
import { persona } from '../strumenti/tute-officina.mjs'
import { dotazione } from '../src/divisa.js'
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/divisa.js?base'))m.source=execFileSync('git',['show','050e1d46:src/divisa.js'],{encoding:'utf8'})
  if(url.endsWith('/persone-corpo.js'))m.source+='\nexport {VICINI,NUOVI,prendi1}'
  return m
}})
const K=await import('../src/persone-corpo.js')
const {dotazione:prima}=await import('../src/divisa.js?base')
hook.deregister()
const { divisa, CorpiVeri, puntiDi, COLORI_DIVISA }=await import( '../src/corpo-vero.js')
const {Posa}=await import('../src/persone-ossa.js')
const {P,mosseServizio}=await import('../src/figure-azione.js')

const rete=globalThis.fetch, base=[]
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
  K.VICINI.giacca=persona('giacca')
  K.NUOVI.dotazione=[]
  for(const [l,z] of [K.VICINI.giacca,K.prendi1({n:'giacca'},1)].entries()){
    base[l]=prima(z,l)
    K.NUOVI.dotazione[l]=dotazione(z,l)
  }
} finally { globalThis.fetch=rete }
const c=new CorpiVeri({}), mosse=puntiDi(mosseServizio())
const G=()=>new T.Group(), V=()=>new T.Vector3(), t=new T.Triangle()
const mm=d=>Math.round(d*10000)/10
function pelle(g) {
  const {position,ossa4,pesi4}=g.attributes, D=K.datiOssa
  const v=Array.from({length:position.count},V)
  return ()=>{
    for (let i=0;i<position.count;i++) {
      const x=position.getX(i), y=position.getY(i), z=position.getZ(i), a=v[i]
      a.set(0,0,0)
      for (let j=0;j<4;j++) {
        const s=pesi4.array[4*i+j]/255
        if (!s) continue
        const k=12*ossa4.array[4*i+j]
        a.x+=s*(D[k]*x+D[k+1]*y+D[k+2]*z+D[k+3])
        a.y+=s*(D[k+4]*x+D[k+5]*y+D[k+6]*z+D[k+7])
        a.z+=s*(D[k+8]*x+D[k+9]*y+D[k+10]*z+D[k+11])
      }
    }
    return v
  }
}

// Facce esterne del cinturone tra le due smussature.
// Distanza con segno dei vertici davanti, ai due lati della cerniera.
function controllo(g,giacca,l){
  const A=pelle(g),B=pelle(giacca),ix=[]
  // Gli indici del gioco sono riordinati e contengono anche fasce ridotte.
  const pieno=indici(g),esterno=i=>i<(l?27:53)*7&&i%7>=2&&i%7<=4
  for(let j=0;j<pieno.length;j+=3){
    const faccia=pieno.subarray(j,j+3)
    if(faccia.every(esterno))ix.push(...faccia)
  }
  assert.equal(ix.length,(l?26:52)*12)
  const p=giacca.attributes.position, candidati=[]
  for(let i=0;i<p.count;i++){
    const a=Math.atan2(p.getX(i),p.getZ(i))
    if(Math.abs(p.getY(i)-1.005)<.019&&Math.abs(a)>.45&&Math.abs(a)<1.17)candidati.push(i)
  }
  const q=V(),norm=V()
  return ()=>{
    const cintura=A(),stoffa=B(),min=[Infinity,Infinity]
    for(const i of candidati){
      const v=stoffa[i],s=+(p.getX(i)>0)
      let distanza=Infinity,segno
      for(let j=0;j<ix.length;j+=3){
        const a=cintura[ix[j]]
        if(a.distanceToSquared(v)>.012)continue
        t.set(a,cintura[ix[j+1]],cintura[ix[j+2]])
        t.closestPointToPoint(v,q)
        const d=q.distanceTo(v)
        if(d<distanza){
          distanza=d
          segno=Math.sign(q.sub(v).dot(t.getNormal(norm)))
        }
      }
      if(segno*distanza<min[s]){
        min[s]=segno*distanza
      }
    }
    return min
  }
}
for(const seme of [5,12,23]) {
  const spec=divisa(seme)(),o={spec,mosse,X:new Float32Array(mosse[0].length),P:new Posa(spec.forma,spec.scala),riga:0,
    g:G(),mix:1,L:1,maglie:[{},{}],sci:[G(),G()],aste:[G(),G()]}
  const w=new Float32Array(mosse.length), n={ossuto:o,maglie:[{parent:{}}]}
  const capo=(nome,l)=>K.cuci([{...spec,capi:spec.capi.filter(c=>c.n===nome),riga:0}],l)
  for(const l of [0,1]) {
    const g=capo('dotazione',l), giacca=capo('giacca',l)
    const nuova=K.NUOVI.dotazione[l]
    K.NUOVI.dotazione[l]=base[l]
    const vecchia=capo('dotazione',l)
    K.NUOVI.dotazione[l]=nuova
    assert.deepEqual(indici(g),indici(vecchia))
    console.log('Triangoli pieno e indici complessivi base/nuova',indici(g).length/3,vecchia.index.count,g.index.count)
    for(const k in g.attributes)if(k!=='position'||l)assert.deepEqual(g.attributes[k].array,vecchia.attributes[k].array)
    const p=g.attributes.position,q=vecchia.attributes.position
    for(let i=0;i<p.count;i++){
      const d=V().fromBufferAttribute(p,i).distanceTo(V().fromBufferAttribute(q,i))
      if(i>=52*7||i%7===0||i%7===6)assert.equal(d,0)
      assert(d<.0035)
    }
    const leggi=controllo(g,giacca,l),riferimento=controllo(vecchia,giacca,l)
    let minimo=Infinity,minBase=Infinity
    for(const nome of ['fermo','radio','alt','indicaD','indicaS','destra','sinistra']){
      w.fill(0);w[P[nome]]=1
      c.veste(n,{colori:COLORI_DIVISA},w,l ? 9 : 2,1/60)
      assert.equal(o.L,l)
      const m=leggi(),b=riferimento()
      for(const i of [0,1]){
        assert(Number.isFinite(m[i]))
        if(l)assert.equal(m[i],b[i]) // rischio preesistente segnalato sotto
        else assert(m[i]>0)
        assert(m[i]>=b[i]-.0001)
      }
      if(nome==='fermo'&&!l&&seme===5){
        console.log('Macro tasca, mm',b.map(mm),'→',m.map(mm))
        assert(m[0]>b[0]+.001)
      }
      minimo=Math.min(minimo,...m)
      minBase=Math.min(minBase,...b)
    }
    if(minimo<0)console.warn('Possibile interferenza già nella base, verificare su Mac')
    console.log(seme,l,'minimo mm',mm(minBase),'→',mm(minimo))
  }
}
