import {registerHooks} from 'node:module'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
// Dalla copia su 8c3e85d3, un solo profilo Git per processo.
// Diagnosi del buffer, senza sostituire la verifica originale.
const rev=process.argv[2]??'8c3e85d3'
assert(['9851413d','8c3e85d3'].includes(rev))
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'})
const files=git('diff','--name-only',rev,'--','src').trim().split('\n').filter(Boolean)
assert(files.every(f=>['src/divisa.js','src/abiti-npc-lombare.js','src/dorso-sagome.js','src/bacino-sagome.js','src/fianco-leggero.js'].includes(f)))
assert.equal(git('diff','--name-only',rev,'--','public/gente'),'')
// Comparare le prove storiche tra loro. La copia contiene la verifica aggiornata.
assert.equal(git('diff','--name-only',rev,'8c3e85d3','--','prove/divisa.mjs'),'')
const hook=registerHooks({load(url,c,next){
 const f=files.find(f=>url.endsWith('/'+f))
 if(f)return {shortCircuit:true,format:'module',source:git('show',rev+':'+f)}
 return next(url,c)
}})
if(process.argv[3]==='--verifica'){
  try { await import('./divisa.mjs') } finally { hook.deregister() }
} else await diagnostica()

async function diagnostica(){
const {readFile}=await import('node:fs/promises')
const T=await import('three')
const K=await import('../src/persone-corpo.js')
const {divisa}=await import('../src/corpo-vero.js')
const {fasceDi,indici,fascia}=await import('../src/ordine-triangoli.js')
const rete=globalThis.fetch
try{
 globalThis.fetch=async f=>new Response(await readFile('public'+f))
 await K.carica()
}finally{globalThis.fetch=rete;hook.deregister()}
// Solo L1 a riposo. Salda per posizione, cerca componenti chiuse
// e conta i triangoli interamente interni ai loro semispazi.
// Non stabilisce se restino nascosti in animazione.
function interne(ix,pts,num){
  const vicini=new Map(),facce=[]
  for(let i=0;i<ix.length;i+=3){
    const t=[ix[i],ix[i+1],ix[i+2]]
    facce.push(t)
    for(const j of t){
      if(!vicini.has(num[j]))vicini.set(num[j],[])
      vicini.get(num[j]).push(t)
    }
  }
  const viste=new Set(),dentro=new Set()
  let chiuse=0
  for(const t of facce){
    if(viste.has(t))continue
    const gruppo=new Set([t]),spigoli=new Map(),centro=new T.Vector3()
    for(const f of gruppo){
      viste.add(f)
      for(let k=0;k<3;k++){
        const a=num[f[k]],b=num[f[(k+1)%3]],key=a<b?[a,b].join():[b,a].join()
        spigoli.set(key,(spigoli.get(key)??0)+1)
        centro.add(pts[f[k]])
        for(const q of vicini.get(a))gruppo.add(q)
      }
    }
    if([...spigoli.values()].some(n=>n!==2))continue
    chiuse++
    centro.divideScalar(3*gruppo.size)
    const piani=[...gruppo].map(([a,b,c])=>{
      const p=new T.Plane().setFromCoplanarPoints(pts[a],pts[b],pts[c])
      return p.distanceToPoint(centro)>0?p.negate():p
    })
    for(const f of facce)if(!gruppo.has(f)&&f.every(i=>piani.every(p=>p.distanceToPoint(pts[i])<-.0001)))dentro.add(f)
  }
  return {chiuse,candidate:dentro.size}
}
for(const seme of [5,12,23]){
 const spec=divisa(seme)()
 for(const l of [0,1]){
  const g=K.cuci([{...spec,capi:spec.capi.filter(c=>c.n==='dotazione'),riga:0}],l)
  const p=g.attributes.position, ix=g.index.array
  const pts=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i))
  const ids=new Map(),num=pts.map(v=>{const a=v.toArray().join(',');if(!ids.has(a))ids.set(a,ids.size);return ids.get(a)})
  const f=fasceDi(g)??[[0,ix.length,0]]
  const tri=new T.Triangle()
  const diagnostica=f.map(([start,n])=>{
    let dup=0,zero=0
    const seen=new Set()
    for(let i=start;i<start+n;i+=3){
      const a=ix[i],b=ix[i+1],c=ix[i+2]
      const k=[num[a],num[b],num[c]].sort((a,b)=>a-b).join(',')
      if(seen.has(k))dup++
      seen.add(k)
      if(tri.set(pts[a],pts[b],pts[c]).getArea()<=1e-10)zero++
    }
    return [n/3,dup,zero]
  })
  console.log(rev,seme,l,'intero',g.index.count/3,'piena',indici(g).length/3,'fasce/dup/zero',JSON.stringify(diagnostica),'soglia',l?1500:6100)
  const limite=l?1500:6100
  assert.equal(f.reduce((n,r)=>n+r[1],0),g.index.count)
  assert.equal(f[0][1],indici(g).length)
  assert.equal(diagnostica[0][1],0)
  for(const [n,,zero] of diagnostica)assert(n<=limite&&zero===0)
  if(l){
    console.log('L1',interne(ix,pts,num))
    assert(g.index.count/3<=limite)
  }else{
    const conti=[600,220,130,60].map(k=>{fascia(g,k);return g.drawRange.count/3})
    assert.deepEqual(conti,diagnostica.map(q=>q[0]))
    console.log('Una fascia alla volta',conti,'esito storico riga 90',g.index.count/3<=limite)
  }
 }
}
}
