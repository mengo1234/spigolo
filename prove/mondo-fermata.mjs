// Node 24, senza renderer. Confronta la fermata completa.
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {Ray,Vector3} from 'three'
import {Cantiere} from '../src/edile.js'
import {fermata,FERMATA,tettoFermata} from '../src/fermata.js'

// Il checkout Mac è superficiale e il workflow mette la base in prima/.
const percorso=new URL('../prima/src/fermata.js',import.meta.url)
const hook=registerHooks({load(url,c,next){
  if (!url.endsWith('fermata.js?prima')) return next(url,c)
  return {format:'module',shortCircuit:true,source:existsSync(percorso) ? readFileSync(percorso,'utf8') : execFileSync('git',['show','01fb7b9e:src/fermata.js'],{encoding:'utf8'})}
}})
const prima=await import('../src/fermata.js?prima')
hook.deregister()
assert.deepEqual(FERMATA,prima.FERMATA)
assert.deepEqual(prima.tettoFermata(.34),tettoFermata(.34))
function monta(fn){
  const c=new Cantiere()
  c.raccolto=true
  for (const _ of fn(c)) void _
  return c
}
const a=monta(prima.fermata),b=monta(fermata)
for(const k of ['muri','piani','sentieri','soglie','piedi']) assert.deepEqual(b[k],a[k],k)
assert.equal(b.n,a.n,'seme delle tinte degli edifici successivi')
assert.deepEqual([...b.maglie.keys()],[...a.maglie.keys()])
const conta=c=>[...c.maglie.values()].reduce((s,g)=>s+g.n/39,0)
const delta=conta(b)-conta(a)
console.log('Triangoli prima/dopo e differenza',conta(a),conta(b),delta)
assert.equal(delta,31*28)
for(const [k,g] of b.maglie) {
  const f=a.maglie.get(k)
  assert.equal(g.n-f.n,k==='muratura0' ? delta*39 : 0)
  assert.deepEqual(g.v.subarray(0,f.n),f.v.subarray(0,f.n),k)
}
const {v,n}=b.maglie.get('muratura0'), inizio=a.maglie.get('muratura0').n
assert(v.subarray(inizio,n).every(Number.isFinite))
function soffitto(fine) {
  const T=[]
  for(let k=0;k<fine;k+=39) {
    const tri=[0,13,26].map(j=>new Vector3().fromArray(v,k+j))
    if(k>=inizio){
      const [A,B,C]=tri
      assert(B.clone().sub(A).cross(C.clone().sub(A)).dot(new Vector3().fromArray(v,k+3))>1e-7)
      for(const p of tri)assert(Math.abs(p.x)<5.55 && Math.abs(p.z)<3.05 && p.y>2.56 && p.y<2.81)
    }
    if(tri.some(p=>p.y>2.5)) T.push(tri)
  }
  const r=new Ray(new Vector3(),new Vector3(0,1,0)), p=new Vector3()
  return (x,z)=>{
    r.origin.set(x,2.4,z)
    let y=Infinity
    for(const t of T)if(r.intersectTriangle(...t,true,p))y=Math.min(y,p.y)
    return y
  }
}
const da=soffitto(inizio), dopo=soffitto(n)
let raggi=0
function quota(x,z,y) {
  assert(Math.abs(da(x,z)-2.78)<.001,[x,z,da(x,z)])
  assert(Math.abs(dopo(x,z)-y)<.001,[x,z,dopo(x,z),y])
  raggi++
}
for(const s of [-1,1]){
  for(let i=-5;i<=5;i++) for(const z of [2.26,2.65,2.97]){
    quota(i*.8,s*z,2.59)
    quota(i*.8+.29,s*z,2.78)
  }
  for(let i=-2;i<=2;i++) for(const x of [4.78,5.2,5.47])quota(s*x,i*.8,2.59)
  for(const t of [-1,1]) for(const z of [2.3,2.7,2.95])quota(s*(2.5+z),t*z,2.575)
}
for(let i=1;i<=5;i++)for(const z of [-1,0,1])quota(i*.8,z,2.59)
console.log(raggi,'raggi dal basso, geometria preesistente identica')

// Linee di vista sulle teste reali, compreso il frontalino che può coprirle.
// Modello isolato, marciapiede piano. Nessuna ipotesi sugli ostacoli del mondo.
const facce=[]
for(let k=0;k<n;k+=39) {
  const tri=[0,13,26].map(j=>new Vector3().fromArray(v,k+j))
  if(tri.some(p=>p.y>1.55)) facce.push({tri,nuova:k>=inizio})
}
function visibili(occhio,bersagli) {
  const o=new Vector3(...occhio), r=new Ray(), p=new Vector3()
  let viste=0
  for(const punto of bersagli){
    r.set(o,new Vector3(...punto).sub(o).normalize())
    let d=Infinity, nuova=false
    for(const f of facce) if(r.intersectTriangle(...f.tri,true,p) && p.distanceTo(o)<d) {
      d=p.distanceTo(o)
      nuova=f.nuova
    }
    if(nuova)viste++
  }
  assert(viste>0,'Nessuna trave da '+occhio)
  return viste
}
const fronte=Array.from({length:11},(_,i)=>[(i-5)*.8,2.66,3.038])
const fianco=Array.from({length:5},(_,i)=>[5.538,2.66,(i-2)*.8])
const strada=visibili([0,1.72,15],fronte), piazzola=visibili([-5,1.72,9],fronte)
const lato=visibili([10,1.72,6],fianco)
const studio=Array.from({length:16},(_,i)=>visibili([-.4+4.4*i/15,1.58,5.6],fronte.slice(8,10)))
console.log({strada,piazzola,lato,minimoStudio:Math.min(...studio)})
assert.deepEqual([strada,piazzola,lato,Math.min(...studio)],[11,11,5,2])
