// node --max-old-space-size=256 prove/mondo-cosce-curva.mjs [--pascal]
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Quaternion, Triangle, Vector3 } from 'three'

// Costruisci le maglie con le UV vere. Solo il taglio dei pantaloni cambia
// fra i due caricamenti. Anche i riferimenti interni usano la stessa versione.
// Integrazione facoltativa isolata con il campo di Pascal, sui due lati.
const pascal = process.argv.includes('--pascal') ?
  execFileSync('git',['show','fc079d02:src/fianco-leggero.js'],{encoding:'utf8'}) : null
const hook = registerHooks({load(url, ctx, next) {
  const m = next(url, ctx)
  if (!/\/(folla|bacino-sagome|pantaloni-sagome|fianco-leggero)\.js\?(prima|ora)$/.test(url)) return m
  const { pathname, search } = new URL(url)
  const file = pathname.split('/').pop()
  let source = search === '?prima' && file === 'pantaloni-sagome.js'
    ? execFileSync('git',['show','8c3e85d3:src/'+file],{encoding:'utf8'}) : m.source.toString()
  if (pascal && file==='fianco-leggero.js') source=pascal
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
  b.fine = b.I.length
  for (const i of [0,1]) mod.gamba(b,J,C,i,lod)
  return b
}

// Proiezione del retro 90 (52464832738) come in mondo-bacino-43.mjs.
// Camera relativa alla radice, focale e abbassamento della 43 approssimati.
function bordo(d) {
  const q = new Quaternion(-.011430432,-.993041872,.046315492,.107666429)
  const c = new Vector3(.286195465,.717755734,1.304321332)
  const r = new Quaternion(-.094640828,.107299637,.010261038,.989658836).invert()
  const g = d[0]
  const punti = g.Z.map((_,i)=>{
    const v = new Vector3().fromArray(g.P,3*i)
    v.lerp(new Vector3().fromArray(d[3].P,3*i),.55)
    v.y -= .1461*Math.min(1,Math.max(0,(g.P[3*i+1]-.35)/.557446))
    v.applyQuaternion(q).sub(c).applyQuaternion(r)
    return [800-812*v.x/v.z,450+812*v.y/v.z]
  })
  return Array.from({length:93},(_,j)=>{
    const x = 767+j
    let y = -Infinity
    for (let k=0;k<g.I.length;k+=3) for (let i=0;i<3;i++) {
      const [u,v] = punti[g.I[k+i]], [s,t] = punti[g.I[k+(i+1)%3]]
      if ((u>x)!==(s>x)) y=Math.max(y,v+(t-v)*(x-u)/(s-u))
    }
    assert(Number.isFinite(y))
    return Math.round(y*10)/10
  })
}

function profilo(d,pesi,lato){
  const g=d[0], inizio=g.fine+lato*13*12*6
  const v=(h,j)=>{
    const indice=g.I[inizio+(12*h+j)*6]
    return d.reduce((p,b,i)=>p.addScaledVector(new Vector3().fromArray(b.P,3*indice),pesi[i]*1000),new Vector3())
  }
  // Diametro antero-posteriore a .34, .50 e .55. Stessi indici nelle curve.
  return [3,6,7].map(h=>v(h,0).distanceTo(v(h,6)))
}
function rovesci(d,pesi){
  const g=d[0],n=new Vector3(),t=new Triangle(),q=new Vector3()
  for(let j=g.fine;j<g.I.length;j+=3){
    n.setScalar(0)
    for(const [k,v] of [t.a,t.b,t.c].entries()){
      v.setScalar(0)
      const off=3*g.I[j+k]
      for(const [i,p] of pesi.entries()){
        v.addScaledVector(q.fromArray(d[i].P,off),p)
        n.addScaledVector(q.fromArray(d[i].N,off),p)
      }
    }
    assert(t.getArea()>1e-8 && t.getNormal(q).dot(n)>0,'faccia '+j/3)
  }
}
for(const id of [0,2,5]){
  const [a,b]=[prima,ora].map(mod=>[0,1,2,3].map(k=>maglia(mod,mod.officina.CORPI[id],k,0,0)))
  for(const [k,g] of b.entries()){
    for(const key of ['I','Z','U','L','fine'])assert.deepEqual(g[key],a[k][key])
    assert.equal(g.I.length-g.fine,2*312*3)
  }
  for(const [frame,pesi] of [[45,[.135,0,.7,.165]],[90,[.45,0,0,.55]],[135,[.135,.7,0,.165]]]){
    rovesci(b,pesi)
    for(const lato of [0,1]){
      const [x,y]=[a,b].map(d=>profilo(d,pesi,lato))
      assert(y[0]>x[0] && y[1]<x[1]-6 && y[2]<x[2]-3)
      if(id===2)console.log(frame,lato,'diametri mm',x.map(Math.round),y.map(Math.round))
    }
  }
  if(id===2){
    const [primaPx,dopoPx]=[a,b].map(d=>{
      const p=bordo(d)
      return [368,372,378,385,395].map(y=>p.filter(v=>v<y).length)
    })
    console.log('apertura stimata in pixel',primaPx,dopoPx)
    assert(dopoPx[0]>=primaPx[0]+2 && dopoPx[2]>primaPx[2])
    assert(dopoPx.every((x,i)=>!i || x>dopoPx[i-1]))
  }
}
