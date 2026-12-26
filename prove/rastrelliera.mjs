import assert from 'node:assert/strict'
import { Euler, Matrix4, Scene, Vector3 } from 'three'
import { Cose } from '../src/persone-cose.js'
import { modella, chiModella } from '../src/folla.js'
import { appoggiaAsse, lunghezzaAsse } from '../src/appoggio-rastrelliera.js'
import { mettiSci } from '../src/sci-spalla.js'

const mano = new Matrix4().makeTranslation(0,1,1)
const zero = new Vector3(), lontano = new Vector3(0,1,21)
const tela = new Proxy({measureText: () => ({width:100}),createLinearGradient:()=>({addColorStop(){}})}, {get:(obj,k)=>obj[k] ?? (()=>{})})
globalThis.document = {createElement:()=>({getContext:()=>tela})}
let richieste = 0
chiModella((serie, tipo) => {
  richieste++
  assert.equal(serie,'rastrelliera')
  const g = modella(serie,tipo)
  assert.deepEqual(g.morphAttributes,{position:[],normal:[]})
  const dati = [...Object.values(g.attributes),g.index].map(a=>a.array)
  const copia = structuredClone(dati,{transfer:dati.map(a=>a.buffer)})
  copia.forEach((v,i)=>{ [...Object.values(g.attributes),g.index][i].array=v })
  return g
})
const scena = new Scene(), oggetti = new Cose(scena, 4)
let stacco=0,appoggi=0
for (const [famiglia, numero] of [['sci',8],['tavola',4],['bastoncini',3],['scio',1],['snow',1]]) {
  for (let i=0;i<numero;i++) {
    const tipo = famiglia+(numero===1?'':i)
    const h = oggetti.prendi(tipo), h2 = oggetti.prendi(tipo)
    oggetti.posa(h,mano)
    oggetti.posa(h2,new Matrix4().makeTranslation(0,0,20))
    const n = richieste
    oggetti.guarda(zero,0)
    assert.equal(richieste,n)
    for (let k=0;k<8;k++) oggetti.guarda(zero,4)
    await h.v.pronta
    assert.equal(richieste,n+1)
    oggetti.guarda(zero,4)
    assert.deepEqual([h.banda,h2.banda],[0,1])
    const m = h.v.maglie.find(q=>q.banda===0).o
    const g=m.geometry
    assert(m.material.map && m.visible)
    assert.deepEqual(g.morphAttributes,{})
    const {position:p,uv,strato}=g.attributes
    for(const a of Object.values(g.attributes)) {
      assert.equal(a.count,p.count)
      assert(a.array.every(Number.isFinite))
    }
    assert(g.index.array.every(k=>k<p.count))
    if (famiglia!=='bastoncini') {
      g.computeBoundingBox()
      assert(Math.abs(g.boundingBox.max.z-g.boundingBox.min.z-lunghezzaAsse(tipo))<1e-5)
      const tavola = famiglia==='tavola'||tipo==='snow', w=tavola ? 1/8 : 1/16, inizio=(tavola ? .5 : 0)+w*i
      for(let j=0;j<p.count;j++) if ([0,3].includes(strato.getX(j))) assert(uv.getX(j)>inizio && uv.getX(j)<inizio+w)
      if(numero>1) for (const pendenza of [-.08,0,.08]) for(const r of [-.065,0,.065]) {
        const suolo = (x,z)=>.4+pendenza*z
        const f=appoggiaAsse(tipo,0,0,suolo,1.38,r)
        const e=new Euler(f.su,f.giro,f.rollio,'YXZ')
        const v=new Vector3()
        let min=Infinity, legno=Infinity
        for(let j=0;j<p.count;j++){
          v.fromBufferAttribute(p,j).applyEuler(e).add(f)
          min=Math.min(min,v.y-suolo(v.x,v.z))
          legno=Math.min(legno,Math.hypot(v.y-1.38,v.z))
        }
        assert(min>-.016 && min<.005, tipo+' coda '+min)
        assert(Math.abs(legno-.065)<.013,tipo+' traversa '+legno)
        stacco=Math.max(stacco,min)
        appoggi++
      }
    }
    oggetti.guarda(lontano,4)
    assert.deepEqual([h.banda,h2.banda],[1,0])
    oggetti.lascia(h)
    oggetti.lascia(h2)
  }
}
oggetti.togli()
assert.equal(scena.children.length,0)
chiModella(null)
delete globalThis.document
console.log(richieste,'modelli trasferiti,',appoggi,'appoggi, stacco massimo in mm',Math.round(stacco*1000))

const c={x:1,y:0,z:1,giro:-Math.PI/2}
for(const i of [0,1]) for(const fps of [20,30,60,120]) {
  const presa={x:1,y:1.35,z:.77},f={x:1,y:0,z:i ? .88 : 1.12}
  let prima
  for(let k=0;k<=fps*2;k++) {
    const u=k/(fps*2)
    const q=mettiSci(c,i,presa,f,.16,u, {})
    if(prima) {
      assert(Math.hypot(q.x-prima.x,q.y-prima.y,q.z-prima.z)*fps < 2)
      assert(Math.abs(q.rollio-prima.rollio)*fps<8)
    }
    prima=q
  }
  assert(Math.hypot(prima.x-f.x,prima.y-.025,prima.z-f.z)<1e-5)
}
console.log('Sci dal braccio agli scarponi senza stacchi, 20/30/60/120 Hz')
