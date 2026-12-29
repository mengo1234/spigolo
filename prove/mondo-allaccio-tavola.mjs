// node prove/mondo-allaccio-tavola.mjs
import assert from 'node:assert/strict'
import { Box3, Ray, Triangle, Vector3 } from 'three'
import { FERMO, modella, sarto } from '../src/folla.js'

const J = sarto.giunti(sarto.mosse(true, true)[FERMO.allaccia])
const punto = new Vector3(), raggio = new Ray()
function attraversa(a, b) {
  for (let i = 0; i < 3; i++) {
    raggio.origin.copy(a[i])
    const lunghezza = raggio.direction.subVectors(a[(i+1)%3], a[i]).length()
    if (lunghezza < 1e-7) continue
    raggio.direction.normalize()
    if (raggio.intersectTriangle(...b, false, punto) && punto.distanceTo(a[i]) < lunghezza) return true
  }
  return false
}
function incroci(A, B) {
  let n = 0
  for (const a of A) for (const b of B)
    if (a.box.intersectsBox(b.box) && (attraversa(a,b) || attraversa(b,a))) n++
  return n
}
function distanza(guanti, attacco, lato) {
  const vertici = new Set(guanti.flat().filter(v => lato*v.x > 0))
  let minimo = Infinity
  const punte = new Set(attacco.flat().filter(v => lato*v.x > 0 && v.y > .04))
  for (const f of attacco) {
    if (f.box.max.y < .04 || lato*f[0].x < 0) continue
    const t = new Triangle(...f)
    for (const v of vertici) minimo = Math.min(minimo, t.closestPointToPoint(v,punto).distanceTo(v))
  }
  for (const f of guanti) {
    if (lato*f[0].x < 0) continue
    const t = new Triangle(...f)
    for (const v of punte) minimo = Math.min(minimo, t.closestPointToPoint(v,punto).distanceTo(v))
  }
  return minimo*1000
}
export function misura(g, peso, lod) {
  const pesi=typeof peso==='number' ? [[FERMO.allaccia-1,peso]] : Array.from(peso.entries()).filter(([,k])=>k!==0)
  const d=new Vector3()
  const pos=Array.from(g.userData.zone,(_,i)=>{
    const v=new Vector3().fromBufferAttribute(g.attributes.position,i)
    for(const [j,k] of pesi)v.addScaledVector(d.fromBufferAttribute(g.morphAttributes.position[j],i),k)
    return v
  })
  const parti = {}
  for (let k = 0; k < g.index.count; k += 3) {
    const i = g.index.getX(k), zona = g.userData.zone[i] >> 6
    const f = [pos[i],pos[g.index.getX(k+1)],pos[g.index.getX(k+2)]]
    f.box = new Box3().setFromPoints(f)
    const gruppo = parti[zona] ??= []
    gruppo.push(f)
  }
  const {busto, braccio, guanto, gamba, scarpa, tavola, viso, casco, maschera} = sarto.PARTE
  const mani = parti[guanto], arti = mani.concat(parti[braccio])
  const testa = [viso,casco,maschera].flatMap(k => parti[k] ?? [])
  // Piano tangente di A.posa nello scatto 52443198552. Scarto verticale, in mm.
  const quota = (k, ny = .9840744508825751) => 65 + 1000*Math.min(...parti[k].flat().map(v => v.y))/ny
  return {
    gambe: incroci(arti,parti[gamba]), scarpe: incroci(arti,parti[scarpa]),
    attacchi: incroci(arti,parti[tavola]), testa: incroci(arti,testa),
    mani: incroci(arti.filter(f=>f[0].x>0),arti.filter(f=>f[0].x<0)),
    contatti: lod === 0 && (peso === 1 || typeof peso !== "number") ? [1,-1].map(l => distanza(mani,parti[tavola],l)) : [],
    tavola: quota(tavola), piano: quota(tavola,1), seduta: quota(gamba), orlo: quota(busto)
  }
}
for (const i of [0,1]) {
  const presa = J.mani[i]
  assert(presa.distanceTo(J.braccia[i].m) < 1e-6)
  assert(J.gomiti[i].distanceTo(J.ginocchia[i]) > .30)
  const f = J.piedi[i]
  const centro = new Vector3(0,-.13,.03).applyQuaternion(f.q).add(f.p)
  assert(centro.distanceTo(J.tavola.p.clone().setX(i ? -.27 : .27)) < 1e-6)
}
if(import.meta.main)for (const id of [8,9]) for (const lod of [0,1,2]) {
  const g = modella('fermo',id,lod)
  for (const peso of [.25,.5,.75,.9,.96,1]) {
    const m = misura(g,peso,lod)
    for (const k of ['gambe','scarpe','attacchi','testa','mani'])
      assert.equal(m[k],0,[id,lod,peso,k].join('/'))
    if (peso !== 1) continue
    assert(Math.abs(m.tavola) < 5 && Math.abs(m.piano) < 5)
    assert(Math.abs(m.seduta) < [5,20,27][lod])
    // Solo la sagoma vicina ha le due cinghie modellate.
    if (!lod) assert(m.contatti.length === 2 && m.contatti.every(d => d < 4))
    console.log({id,lod,mm:m})
  }
  g.dispose()
}
