// node --max-old-space-size=256 prove/mondo-coscia-43.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Quaternion, Ray, Triangle, Vector3 } from 'three'

// Costruisci le maglie con le UV vere. Solo il campo dei pantaloni cambia
// fra i due caricamenti. Anche i riferimenti interni usano la stessa versione.
const hook = registerHooks({load(url, ctx, next) {
  const m = next(url, ctx)
  if (!/\/(folla|bacino-sagome|pantaloni-sagome|fianco-leggero)\.js\?(prima|ora)$/.test(url)) return m
  const { pathname, search } = new URL(url)
  const file = pathname.split('/').pop()
  let source = search === '?prima' && file === 'fianco-leggero.js'
    ? execFileSync('git',['show','8c3e85d3:src/'+file],{encoding:'utf8'}) : m.source.toString()
  source = source.replace(/(\.\/(?:bacino-sagome|pantaloni-sagome|fianco-leggero)\.js)'/g,"$1"+search+"'")
  if (file === 'folla.js') source += '\nexport { gamba, griglia, bacino, nuovoBanco, Z, uvQ, Q }'
  return {...m, source}
}})
const prima = await import('../src/folla.js?prima')
const ora = await import('../src/folla.js?ora')
hook.deregister()

function maglia(mod, C, k, giro, lod) {
  const J = mod.sarto.giunti(mod.sarto.mosse(!!C.tavola, false)[k])
  // Torsione supplementare, ginocchia ferme. Prima di calcolare il campo.
  if (giro) J.assB.applyAxisAngle(J.su, giro * Math.PI / 180)
  const b = mod.nuovoBanco()
  mod.bacino(b, J, C, lod, mod.griglia, mod.Z('gamba'), (i,j) => mod.uvQ(mod.Q.gamba, .12 + .10*Math.abs(Math.sin(j)), .93))
  b.fine = b.P.length
  for (const i of [0,1]) mod.gamba(b,J,C,i,lod)
  b.anca = J.anca
  return b
}

// Campioni di profondità nel ritaglio retro-90 del 52458583440, stessa vista di 52464832738.
// Camera relativa alla radice, focale e abbassamento della 43 approssimati.
function proiezione(d) {
  const q = new Quaternion(-.011430432,-.993041872,.046315492,.107666429)
  const c = new Vector3(.286195465,.717755734,1.304321332)
  const r = new Quaternion(-.094640828,.107299637,.010261038,.989658836).invert()
  const g = d[0]
  const punti = g.Z.map((_,i)=>{
    const v = new Vector3().fromArray(g.P,3*i)
    v.lerp(new Vector3().fromArray(d[3].P,3*i),.55)
    v.y -= .1461*Math.min(1,Math.max(0,(g.P[3*i+1]-.35)/.557446))
    v.applyQuaternion(q).sub(c).applyQuaternion(r)
    return new Vector3(800-812*v.x/v.z,450+812*v.y/v.z,-1000*v.z)
  })
  // Interpolare 1/profondità sul piano immagine e correggere i pesi delle normali.
  for(const p of punti) p.z=1/p.z
  const facce=[]
  for(let k=0;k<g.I.length;k+=3) {
    const ids=g.I.slice(k,k+3)
    const t=new Triangle(...ids.map(i=>punti[i]))
    if (t.getArea()>1e-6) facce.push({t,ids,k})
  }
  const ray=new Ray(new Vector3(),new Vector3(0,0,1)),v=new Vector3()
  return (x,y)=>{
    ray.origin.set(x,y,0)
    let z=Infinity, id, n
    for(const {t,ids,k} of facce) if(ray.intersectTriangle(t.a,t.b,t.c,false,v) && 1/v.z<z) {
      z=1/v.z
      id=ids[0]*3<g.fine?'B'+Math.floor(k/108):'G'
      const w=t.getBarycoord(v,new Vector3()).toArray()
      n=new Vector3()
      for(let j=0;j<3;j++)for(const p of [0,3]) n.addScaledVector(new Vector3().fromArray(d[p].N,3*ids[j]),w[j]*punti[ids[j]].z*z*(p ? .55 : .45))
      n.normalize()
    }
    return {z,id,n}
  }
}
function scatta(mod) {
  const d=[0,1,2,3].map(k=>maglia(mod,mod.officina.CORPI[2],k,0,0))
  return proiezione(d)
}

const [a,b]=[prima,ora].map(scatta)
// Il centro arretra rispetto alle due radici delle cosce.
function arco(sc,y) {
  const z=x=>sc(x,y).z
  return z(814)-(z(770)+z(858))/2
}
for(const y of [335,340,345,350]) {
  const x=arco(a,y), z=arco(b,y)
  assert(z>x+1 && z<9)
  console.log('Arco mm',y,x.toFixed(2),z.toFixed(2))
}
function salto(sc){
  let max=0, dove
  for(let x=710;x<=915;x+=2) for(let y=310;y<=353;y+=2) {
    const p=sc(x,y),q=sc(x,y+2)
    if(!p.n || !q.n) continue
    const angolo=p.n.angleTo(q.n)*180/Math.PI
    if(angolo>max){max=angolo;dove=[x,y,p.id,q.id]}
  }
  console.log('Massimo cambio della normale in due pixel',max,dove)
  return max
}
const primaGradi=salto(a), dopoGradi=salto(b)
assert(dopoGradi<primaGradi && dopoGradi<18)

let massimo=0
for(const [id,C] of ora.officina.CORPI.entries()){
  for(const [k,giro,lod] of [[0,0,0],[1,0,0],[2,0,0],[3,0,0],[3,25,0],[3,-25,0],[3,0,1],[3,0,2],[7,0,0],[25,0,0]]){
    const [primaG,dopoG]=[prima,ora].map(mod=>maglia(mod,C,k,giro,lod))
    if(lod || C.tavola || k===7) assert.deepEqual(dopoG,primaG)
    for(const attr of ['I','Z','U','L','fine']) assert.deepEqual(dopoG[attr],primaG[attr])
    for(const attr of ['P','N']){
      assert(dopoG[attr].every(Number.isFinite))
      assert.deepEqual(dopoG[attr].slice(dopoG.fine),primaG[attr].slice(primaG.fine))
    }
    for(let i=0;i<primaG.fine;i+=3){
      const mm=1000*new Vector3().fromArray(primaG.P,i).distanceTo(new Vector3().fromArray(dopoG.P,i))
      massimo=Math.max(massimo,mm)
      assert(mm<9,[id,k,giro,i,mm].join('/'))
    }
  }
}
console.log('Massimo spostamento mm',massimo)
