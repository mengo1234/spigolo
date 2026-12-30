// Node 24, senza renderer. Le matrici sono quelle di CorpiPista, riga zero.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Vector3 } from 'three'
import { createHash } from 'node:crypto'
import { foderaGente as generaPezze } from '../strumenti/tute-taglio.mjs'
import { persona } from '../strumenti/tute-officina.mjs'
import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'
const hook = registerHooks({load(url,ctx,next) {
  const m = next(url,ctx)
  if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { VICINI }'
  return m
}})
const { sciatore } = await import('./figurante-pista.mjs')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { VICINI, POSTO, cuci, datiOssa:D } = await import('../src/persone-corpo.js')
hook.deregister()
const rete = globalThis.fetch
let pezze
try {
  globalThis.fetch = async f => new Response(await readFile('public'+f))
  pezze = await caricaPezze('/gente/')
} finally { globalThis.fetch = rete }
const spec = vesti('sciatrice',43*7+3,{casco:true,cappello:true})
const S = (a,b,x) => {const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t)}
for (const nome of ['giacca','piumino']) {
  // Le pezze rigenerate su a4143035 differiscono già nei pesi dal binario
  // distribuito. Controllare che il taglio non introduca ulteriori differenze.
  const hash = nome==='giacca' ? 'c28e1640f6536c471560a1b914d5a595562e8c21cdef5b8eb7183975a0d95f0b'
    : '535e4528ede9912fd687bf822220754f788a6f99667f36896d99b76c8a5901ff'
  const base = persona(nome)
  if (process.argv.includes('--pezze')) {
    const q = persona(nome,generaPezze)
    assert.equal(createHash('sha256').update(q.u8.subarray(22*base.n)).digest('hex'),hash)
  }
  assert.equal(base.n,pezze[nome].base)
  VICINI[nome] = foderaGente(base,pezze[nome])
  const g = cuci([{...spec, riga:0, capi:[{n:nome,posto:POSTO.sopra,disegno:0}]}],0)
  const { position:A, ossa4:O, pesi4:W } = g.attributes
  const p = Array.from({length:base.n},(_,i)=>new Vector3().fromBufferAttribute(A,i))
  const zona = [], bordo = [], doppi = [], visti = new Map()
  for (const [i,v] of p.entries()) {
    if (v.y>1.25 || v.z>.04 || Math.abs(v.x)>.23) continue
    zona.push(i)
    if (v.y<.835) bordo.push(i)
    const k = v.toArray().join(',')
    if (visti.has(k)) doppi.push([i,visti.get(k)])
    visti.set(k,i)
  }
  assert(bordo.length>30 && doppi.length)
  const raggio = y=>Math.max(...zona.filter(i=>Math.abs(p[i].y-y)<.018).map(i=>Math.abs(p[i].x)))
  const vita=raggio(1.12), anca=raggio(.93)
  const { vai,n } = sciatore(304,2,false,'sciatrice')
  n.vc=9
  n.giu=0
  n.maglie=Array.from({length:3},()=>({parent:{},morphTargetInfluences:Array(32).fill(0)}))
  function osso(j,x,y,z) {
    const k=12*j
    const a=i=>x*D[k+i]+y*D[k+i+1]+z*D[k+i+2]+D[k+i+3]
    return new Vector3(a(0),a(4),a(8))
  }
  // Parte deterministica di orla, senza vento, molle e snoda.
  function posa(i) {
    const {x,y,z}=p[i], v=new Vector3()
    let somma=0
    for(let j=0;j<4;j++){
      const w=W.getComponent(i,j)
      somma+=w
      v.addScaledVector(osso(O.getComponent(i,j),x,y,z),w)
    }
    assert(Math.abs(somma-1)<.001 && Number.isFinite(v.lengthSq()))
    const ang=D[855]+(D[851]-D[855])*S(-.072,.072,x)
    const piega=S(.16,1.56,ang), b=1-S(.795,1.045,y), f=S(-.038,.106,z), c=1-S(-.116,.035,z)
    return v.lerp(osso(0,x*(1+b*(.021+.033*piega)),y+b*(.077*piega*f-.014*c-.007),
      z+b*(.039*piega*f+.008*f+.002*c)),b*(.29+.31*piega+.32*f))
  }
  for(const curva of [0,-.7,.7]){
    n.curva=curva
    AltriSciatori.prototype.muovi(n,curva,0,0,.55)
    for(let t=0;t<20;t++) vai(1/60)
    const v=[]
    for(const i of zona) v[i]=posa(i)
    const apertura=Math.max(...doppi.map(([i,j])=>v[i].distanceTo(v[j])))
    const tiro=Math.max(...bordo.map(i=>v[i].distanceTo(osso(0,...p[i].toArray()))))
    let salto=0
    for(let k=0;k<base.m;k++){
      const i=base.i[k], j=base.i[k%3===2?k-2:k+1]
      if(v[i] && v[j] && p[i].y<.93) salto=Math.max(salto,v[i].distanceTo(v[j])-p[i].distanceTo(p[j])*spec.scala*.96)
    }
    assert(apertura<.0001 && tiro<.047 && salto<.009)
    // Le corporature vere (figure-forme.js) hanno la vita più segnata e i fianchi più pieni: il rapporto scende a .777, l'allungamento sale a 8,5 mm.
    assert(vita/anca>.76 && vita/anca<.90)
    console.log(nome,curva,'mm vita, anca, apertura, tiro, allungamento',...[vita,anca,apertura,tiro,salto].map(x=>(1000*x).toFixed(2)))
  }
}
