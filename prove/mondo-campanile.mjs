// Node 24, senza renderer. Confronta la chiesa montata per intero sui due gruppi di dettaglio.
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {registerHooks} from 'node:module'
import {Ray,Vector3} from 'three'
import {Cantiere} from '../src/edile.js'
import {chiesa,PIANTA} from '../src/chiesa.js'

// Il checkout Mac è superficiale e il workflow mette la base in prima/.
const percorso=new URL('../prima/src/chiesa.js',import.meta.url)
const hook=registerHooks({load(url,c,next){
  if (!url.endsWith('chiesa.js?prima')) return next(url,c)
  return {format:'module',shortCircuit:true,source:existsSync(percorso) ? readFileSync(percorso,'utf8') : execFileSync('git',['show','01fb7b9e:src/chiesa.js'],{encoding:'utf8'})}
}})
const prima=await import('../src/chiesa.js?prima')
hook.deregister()
assert.deepEqual(PIANTA,prima.PIANTA)
const {cu,cv,lato,ht}=PIANTA
function monta(fn){
  const c=new Cantiere()
  c.raccolto=true
  for (const _ of fn(c,{giu:2,muretti:[],croci:[]})) void _
  return c
}
const a=monta(prima.chiesa),b=monta(chiesa)
for(const k of ['muri','piani','sentieri','soglie','piedi']) assert.deepEqual(b[k],a[k],k)
assert.equal(b.n,a.n,'seme delle tinte degli edifici successivi')
assert.deepEqual([...b.maglie.keys()],[...a.maglie.keys()])
const conta=c=>[...c.maglie.values()].reduce((s,g)=>s+g.n/39,0)
const delta=conta(b)-conta(a)
console.log('Triangoli prima/dopo e differenza',conta(a),conta(b),delta)
assert(delta>0 && delta<1600)
for(const [k,g] of b.maglie) {
  assert(g.v.subarray(0,g.n).every(Number.isFinite))
  if (!k.startsWith('muratura')) assert.deepEqual(g.v.subarray(0,g.n),a.maglie.get(k).v.subarray(0,a.maglie.get(k).n))
}

// Raggi sulle superfici effettive del gruppo principale, senza pezzi minuti.
// Il filtro sulla quota elimina il resto dell'edificio.
function cella(c) {
  const {v,n}=c.maglie.get('muratura0'), T=[]
  for(let k=0;k<n;k+=39) {
    if(Math.max(v[k+1],v[k+14],v[k+27])<ht-5 || Math.min(v[k+1],v[k+14],v[k+27])>ht+2)continue
    T.push([0,13,26].map(j=>new Vector3().fromArray(v,k+j)))
  }
  const r=new Ray(), p=new Vector3()
  return (k,x,y)=>{
    const u=Math.cos(k*Math.PI/2),s=Math.sin(k*Math.PI/2),d=lato/2+1
    r.origin.set(cu+u*x+s*d,y,cv-s*x+u*d)
    r.direction.set(-s,0,-u)
    let z=-Infinity
    for(const t of T) if(r.intersectTriangle(...t,true,p)) z=Math.max(z,1-p.distanceTo(r.origin))
    return z
  }
}
const vecchia=cella(a), nuova=cella(b)
function quota(z,attesa){
  assert(Math.abs(z-attesa)<.0001,[z,attesa].join(' / '))
}
for(let k=0;k<4;k++){
  for(const x of [-.68,.68]){
    for(let i=0;i<8;i++){
      const y=ht-4.6+.07+.31*i
      quota(vecchia(k,x,y+.024),-.42)
      quota(nuova(k,x,y+.024),-.085)
      quota(nuova(k,x,y+.27),-.42)
    }
    quota(nuova(k,x,ht-1.55),.06)
    quota(nuova(k,x,ht-4.67),.17)
  }
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6
    quota(nuova(k,.61*Math.sin(t),ht+.95+.61*Math.cos(t)),.047)
  }
  quota(nuova(k,0,ht+.95),.125)
  quota(nuova(k,0,ht+1.31),.086)
  quota(nuova(k,.27,ht+.95-.0975),.116)
}
console.log('Verificate 8 aperture, 64 lamelle con fessure, 48 indici e 8 lancette')
