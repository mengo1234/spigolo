// Node 24. --prima ripristina in memoria la chiusura di da295061. Espone in memoria il rialzo di pista
// e il banco dei capi per usare lo stesso passaggio del gioco senza renderer.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { Matrix4, Vector3 } from 'three'

import { caricaPezze, foderaGente } from '../src/tute-dettagli.js'

const prima = process.argv.includes('--prima')
const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx)
    if (url.endsWith('/persone-corpo.js')) m.source += '\nexport { B, VICINI }'
    if (url.endsWith('/corpi-pista.js')) m.source += '\nexport { cavallo }'
    if (url.endsWith('/ghetta-vicina.js') && prima)
      m.source = 'export const chiudiGhetta = (z,t) => z - (z + .010) * .18 * t'
    return m
  },
})
const { cuciCapo } = await import('../src/sartoria.js')
const { AltriSciatori } = await import('../src/gente-pista.js')
const { sciatore } = await import('./figurante-pista.mjs')
const { cavallo, calzaturaPista } = await import('../src/corpi-pista.js')
const { vesti } = await import('../src/persone-guardaroba.js')
const { B, VICINI, POSTO, caricaCorpi, cuci, datiOssa: D } = await import('../src/persone-corpo.js')
hook.deregister()
const d = await caricaCorpi()
const taglio = cuciCapo(B, d.pezzi.calzoni, 'calzoni', d.scala)
let r
do { r = taglio.next() } while (!r.done)
const base = r.value
const rete = globalThis.fetch
let pezze
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  pezze = await caricaPezze('/gente/')
} finally { globalThis.fetch = rete }
assert.equal(pezze.calzoni.base, base.n)
VICINI.calzoni = foderaGente(base, pezze.calzoni)
const id = 43, seme = id*7+3
const spec = vesti('sciatrice', seme, { cappello:true, casco:true })
spec.scala *= .96
const pantalone = { n:'calzoni', posto:POSTO.gambe, disegno:0, stringi:[.82,.87,-.026], cima:.95 }
const capo = c => cuci([{ ...spec, riga:0, capi:[c] }],0)
const tela = capo(pantalone), scarpa = capo(calzaturaPista(spec.forma,spec.scala,1,false))
cavallo(tela)
assert.equal(tela.attributes.position.count,base.n+pezze.calzoni.n)

// Deforma con i pesi del capo. Nel riferimento della tibia misura il retro
// dei triangoli di entrambi i capi lungo gli stessi raggi paralleli a z.
function osso(i) {
  return new Matrix4().set(...D.slice(i*12,i*12+12),0,0,0,1)
}
function retro(g, lato, limite) {
  const { position:p, ossa4:o, pesi4:w } = g.attributes
  const inv = osso(lato>0 ? 3 : 7).invert(), ossa = new Map()
  const v = [], q = new Vector3()
  for(let i=0;i<p.count;i++) {
    if(p.getX(i)*lato<=0 || p.getY(i)>.23 || p.getZ(i)>.01) continue
    const a = v[i] = new Vector3()
    for(let j=0;j<4;j++) {
      const peso=w.getComponent(i,j), k=o.getComponent(i,j)
      if(!peso) continue
      if(!ossa.has(k)) ossa.set(k,inv.clone().multiply(osso(k)))
      a.addScaledVector(q.fromBufferAttribute(p,i).applyMatrix4(ossa.get(k)),peso*1000)
    }
    a.x*=lato
  }
  const fondo = new Map(), I=g.index.array
  for(let i=0;i<limite;i+=3) {
    const a=v[I[i]], b=v[I[i+1]], c=v[I[i+2]]
    if(!a || !b || !c) continue
    const dx=b.x-a.x, dy=b.y-a.y, ex=c.x-a.x, ey=c.y-a.y
    const det=dx*ey-dy*ex
    if(Math.abs(det)<1e-8) continue
    const xmax=Math.min(170,Math.max(a.x,b.x,c.x))
    const ymax=Math.min(152,Math.max(a.y,b.y,c.y))
    for(let x=Math.max(60,Math.ceil(Math.min(a.x,b.x,c.x)));x<=xmax;x++)
      for(let y=Math.max(80,Math.ceil(Math.min(a.y,b.y,c.y)));y<=ymax;y++) {
        const u=((x-a.x)*ey-(y-a.y)*ex)/det, t=((y-a.y)*dx-(x-a.x)*dy)/det
        if(u<0 || t<0 || u+t>1) continue
        const z=a.z+u*(b.z-a.z)+t*(c.z-a.z), k=x*1000+y
        fondo.set(k,Math.min(z,fondo.get(k)??Infinity))
      }
  }
  return fondo
}
for(const arco of [false,true]) for(const curva of [0,-.7,.7]) {
  const {n,vai,o}=sciatore(seme,2,false,'sciatrice')
  Object.assign(n,{ i:id, v:9, vc:9, curva })
  if(arco) Object.assign(n,{s:0,onda:24,amp:.7*24/(6.283*9*.24),fase:Math.asin(curva/.7),blend:0})
  n.maglie.push(...Array.from({length:2},()=>({morphTargetInfluences:new Float32Array(28)})))
  AltriSciatori.prototype.muovi(n,curva,0,0,.55)
  for(let t=0;t<30;t++) vai(1/60)
  assert.equal(!!o.passo.arco,arco)
  for(const lato of [1,-1]) {
    const a=retro(tela,lato,base.m), b=retro(scarpa,lato,scarpa.index.count)
    let minimo=Infinity, dove, urti=0, raggi=0
    for(const [k,z] of b) {
      if(!a.has(k)) continue
      raggi++
      const spazio=z-a.get(k)
      if(spazio<0) urti++
      if(spazio<minimo) { minimo=spazio; dove=k }
    }
    console.log({arco,curva,lato,raggi,urti},minimo.toFixed(2), Math.floor(dove/1000),dove%1000)
    assert(raggi>4500)
    if(prima) assert(urti>0)
    else assert(minimo>1)
  }
}
tela.dispose()
scarpa.dispose()
