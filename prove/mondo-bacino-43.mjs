// node --max-old-space-size=256 prove/mondo-bacino-43.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Quaternion, Ray, Triangle, Vector3 } from 'three'

// Costruisci le maglie con le UV vere. Solo il campo dei pantaloni cambia
// fra i due caricamenti. Anche i riferimenti interni usano la stessa versione.
// Il confronto coi pantaloni di prima (prima, ora) si fa sulle pose per cui
// quei pantaloni furono corretti, fissate qui sotto: b1d10a74 ha poi messo
// più dritto chi scia. I limiti assoluti valgono sulle pose di oggi
// (primaoggi, oggi).
const POSE = [
  ['const SPORT = { piega: 42, avanti: 17 }','const SPORT = { piega: 52, avanti: 30 }'],
  ['posaSci({ spigolo: 34, piega: 52, avanti: 22 })','posaSci({ spigolo: 34, piega: 58, avanti: 32 })'],
  ['posaSci({ spigolo: -34, piega: 52, avanti: 22 })','posaSci({ spigolo: -34, piega: 58, avanti: 32 })']
]
const hook = registerHooks({load(url, ctx, next) {
  const m = next(url, ctx)
  if (!/\/(folla|bacino-sagome|pantaloni-sagome|fianco-leggero)\.js\?(prima|ora|primaoggi|oggi)$/.test(url)) return m
  const { pathname, search } = new URL(url)
  const file = pathname.split('/').pop()
  let source = search.startsWith('?prima') && file === 'fianco-leggero.js'
    ? execFileSync('git',['show','9851413d:src/'+file],{encoding:'utf8'}) : m.source.toString()
  source = source.replace(/(\.\/(?:bacino-sagome|pantaloni-sagome|fianco-leggero)\.js)'/g,"$1"+search+"'")
  if (file === 'folla.js' && !search.endsWith('oggi')) for (const [a,b] of POSE) {
    assert(source.includes(a),'posa cambiata: '+a)
    source = source.replace(a,b)
  }
  if (file === 'folla.js') source += '\nexport { gamba, griglia, bacino, nuovoBanco, Z, uvQ, Q }'
  return {...m, source}
}})
const prima = await import('../src/folla.js?prima')
const ora = await import('../src/folla.js?ora')
const primaoggi = await import('../src/folla.js?primaoggi')
const oggi = await import('../src/folla.js?oggi')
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

function controlla(a,b) {
  for (const key of ['I','Z','U','L','fine']) assert.deepEqual(b[key], a[key])
  for (const key of ['P','N']) {
    assert(b[key].every(Number.isFinite))
    assert.deepEqual(b[key].slice(b.fine),a[key].slice(a.fine))
  }
  let massimo = 0
  for (let j=0;j<a.fine;j+=3) {
    const v = new Vector3().fromArray(a.P,j), w = new Vector3().fromArray(b.P,j)
    massimo = Math.max(massimo,v.distanceTo(w)*1000)
  }
  return massimo
}

// Stima del bordo inferiore in pixel nel ritaglio retro-90 del 52458583440.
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
  return Array.from({length:25},(_,j)=>{
    const x = 801+j
    let y = -Infinity
    for (let k=0;k<g.I.length;k+=3) for (let i=0;i<3;i++) {
      const [u,v] = punti[g.I[k+i]], [s,t] = punti[g.I[k+(i+1)%3]]
      if ((u>x)!==(s>x)) y=Math.max(y,v+(t-v)*(x-u)/(s-u))
    }
    assert(Number.isFinite(y))
    return Math.round(y*10)/10
  })
}

function sezione(maglie,pesi) {
  const {I,Z} = maglie[0], punti = [], normali = [], facce = [], rovesci = []
  function punto(i) {
    if (punti[i]) return punti[i]
    const v = punti[i] = new Vector3(), n = normali[i] = new Vector3()
    for (const [j,peso] of pesi.entries()) if (peso) {
      const g = maglie[j]
      v.addScaledVector(new Vector3().fromArray(g.P,3*i).sub(g.anca),peso*1000)
      n.addScaledVector(new Vector3().fromArray(g.N,3*i),peso)
    }
    return v
  }
  for (let k=0;k<I.length;k+=3) {
    if ((Z[I[k]] >> 6) !== ora.sarto.PARTE.gamba) continue
    const ids = I.slice(k,k+3), t = new Triangle(...ids.map(punto))
    if (t.getArea()<.01) continue
    const n = ids.reduce((v,i)=>v.add(normali[i]),new Vector3())
    if (t.getNormal(new Vector3()).dot(n)<=0) rovesci.push(k)
    facce.push(t)
  }

  const r = new Ray(), q = new Vector3()
  function sonda(x,y) {
    r.origin.set(x,y,-500)
    r.direction.set(0,0,1)
    let z = Infinity
    for (const t of facce)
      if (r.intersectTriangle(t.a,t.b,t.c,false,q)) z = Math.min(z,q.z)
    assert(Number.isFinite(z))
    return z
  }
  // Copertura centrale e passaggio a entrambe le cosce, anche in torsione.
  for (const y of [-65,-90,-105]) for (let x=-80;x<=80;x+=5) sonda(x+.1,y)
  if (pesi.length===1) return {rovesci}
  const piega = y => (sonda(-.1,y)+sonda(.1,y)-sonda(-40,y)-sonda(40,y))/2
  return {gola:piega(-125),rovesci}
}
let max = 0
const basse = []
for (const deOggi of [false,true]) for (const [id,C] of ora.officina.CORPI.entries()) {
  const pose = [[],[]]
  for (const [k,giro,lod] of [[0,0,0],[1,0,0],[2,0,0],[3,0,0],[3,-25,0],[3,25,0],[3,0,1],[3,0,2]]) {
    const [a,b] = (deOggi ? [primaoggi,oggi] : [prima,ora]).map(mod=>maglia(mod,C,k,giro,lod))
    const mm = controlla(a,b)
    max = Math.max(max,mm)
    if (C.tavola || lod) assert.deepEqual(b,a)
    else confronto([[a],[b]],[1],[id,k,giro])
    if (!giro && !lod) { pose[0].push(a); pose[1].push(b) }
  }
  for (const [frame,pesi] of [[45,[.135,0,.7,.165]],[90,[.45,0,0,.55]],[135,[.135,.7,0,.165]]]) {
    const [a,b] = confronto(pose,pesi,[id,frame])
    if (id===2) {
      // Secondo anello della calotta, primo indice di ogni quad a 18 settori.
      const rilievo = d => {
        const z = j => pesi.reduce((s,p,k)=>s+p*d[k].P[3*d[k].I[(36+j)*6]+2],0)
        return (z(0)-(z(2)+z(16))/2)*1000
      }
      const [x,y] = pose.map(rilievo)
      console.log(deOggi ? 'oggi' : 'allora',frame,'rilievo e gola mm',...[x,y,a.gola,b.gola].map(n=>n.toFixed(2)))
      assert(y<5)
      if (!deOggi) assert(y>x+.5)
    }
    if (id===2 && frame===90) {
      if (!(b.gola>10)) basse.push((deOggi ? 'oggi ' : 'allora ')+b.gola.toFixed(2)) // si dice in fondo, dopo gli altri controlli
      if (deOggi) continue
      assert(a.gola-b.gola>6)
      const [x,y] = pose.map(bordo)
      const minimo = v => Math.min(...v)
      assert(minimo(y)-minimo(x)>3)
      assert.deepEqual(y.slice(0,6),x.slice(0,6))
      assert.deepEqual(y.slice(-6),x.slice(-6))
      console.log('Vertice V, y stimata in px',minimo(x),minimo(y))
    }
  }
}
assert(max<12)
console.log('Massimo mm',max)
assert.deepEqual(basse,[],'gola meno fonda di 10 mm')

function confronto(pose,pesi,nome) {
  const [a,b] = pose.map(d=>sezione(d,pesi))
  assert.deepEqual(b.rovesci.filter(i=>!a.rovesci.includes(i)),[],String(nome))
  return [a,b]
}
