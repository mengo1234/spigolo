// node --max-old-space-size=256 prove/mondo-bacino-curva.mjs
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Ray, Triangle, Vector3 } from 'three'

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
    ? execFileSync('git',['show','050e1d46:src/'+file],{encoding:'utf8'}) : m.source.toString()
  source = source.replace(/(\.\/(?:bacino-sagome|pantaloni-sagome|fianco-leggero)\.js)'/g,"$1"+search+"'")
  if (file === 'folla.js' && !search.endsWith('oggi')) for (const [a,b] of POSE) {
    assert(source.includes(a),'posa cambiata: '+a)
    source = source.replace(a,b)
  }
  if (file === 'folla.js') source += '\nexport { costruisci }'
  return {...m, source}
}})
const prima = await import('../src/folla.js?prima')
const ora = await import('../src/folla.js?ora')
const primaoggi = await import('../src/folla.js?primaoggi')
const oggi = await import('../src/folla.js?oggi')
hook.deregister()

function maglia(mod, corpo, k, fermo=false, lod=0) {
  const C = mod.officina.CORPI[corpo], m = mod.sarto.mosse(!!C.tavola,fermo)[k]
  const g = mod.costruisci(m,C,lod)
  g.anca = mod.sarto.giunti(m).anca
  return g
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
  function larghezza(y) {
    let minimo=Infinity, massimo=-Infinity
    for (const {a,b,c} of facce) for (const [v,w] of [[a,b],[b,c],[c,a]]) {
      if ((v.y>y)===(w.y>y)) continue
      const x = v.x+(w.x-v.x)*(y-v.y)/(w.y-v.y)
      minimo=Math.min(minimo,x)
      massimo=Math.max(massimo,x)
    }
    return massimo-minimo
  }
  // Spostamento del punto più arretrato di ciascun lato, rispetto al
  // centro e al bordo esterno. Campionamento ogni 2 mm sulla superficie.
  const lati = [-1,1].map(segno=>{
    let x = 0, z = Infinity
    for (let i=0;i<=110;i+=2) {
      const d = sonda((i||.1)*segno,-15)
      if (d<z) { z=d; x=i }
    }
    return x
  })
  // Evita la coincidenza del raggio con lo spigolo centrale a X=0.
  const piega = y => (sonda(-.1,y)+sonda(.1,y))/2-(sonda(-40,y)+sonda(40,y))/2
  return {lati, larghezza:larghezza(-40), gola:piega(-125), alto:piega(-15), rovesci}
}

for (const corpo of [0,2,5]) for (const deOggi of [false,true]) {
  const [a,b] = (deOggi ? [primaoggi,oggi] : [prima,ora]).map(mod=>[0,1,2,3].map(k=>maglia(mod,corpo,k)))
  for (let k=0;k<4;k++) {
    for (const attr of ['I','Z','U','L']) assert.deepEqual(b[k][attr],a[k][attr])
    for (let i=0;i<b[k].Z.length;i++) if ((b[k].Z[i]>>6)!==ora.sarto.PARTE.gamba) {
      for (const attr of ['P','N']) for (let j=i*3;j<i*3+3;j++)
        assert.equal(b[k][attr][j],a[k][attr][j])
    }
  }
  for (const [frame,pesi] of [[45,[.135,0,.7,.165]],[90,[.45,0,0,.55]],[135,[.135,.7,0,.165]]]) {
    const x = sezione(a,pesi), y = sezione(b,pesi)
    const nome = corpo+'/'+frame+(deOggi ? ' oggi' : '')
    assert.deepEqual(y.rovesci.filter(i=>!x.rovesci.includes(i)),[],nome)
    if (!deOggi) assert(y.larghezza < x.larghezza - 8 && y.alto > x.alto + 3,nome)
    assert(y.gola > 0 && y.gola < 30,nome)
    if (frame === 90) {
      assert(y.lati.every(r=>r>=30 && r<=55),nome)
      if (!deOggi) assert(y.gola>x.gola,nome)
    }
    const coppia = k => [x[k],y[k]].map(v=>+v.toFixed(2))
    console.log(nome,{alto:coppia('alto'),gola:coppia('gola'),larghezza:coppia('larghezza')})
  }
}
for (const corpo of [0,2,5,8,9]) for (const lod of [0,1,2])
  for (const [a,b] of [[prima,ora],[primaoggi,oggi]])
    assert.deepEqual(maglia(b,corpo,7,true,lod),maglia(a,corpo,7,true,lod))
