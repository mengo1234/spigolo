// node prove/mondo-stubn.mjs · maglie locali del padiglione, senza renderer
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { padiglione } from '../src/stubn-padiglione.js'

const C = new Cantiere(), M = materiali()
for (const _ of padiglione(C,M,{ambra:M.T('legno',0xf2bf80,{mosso:.05})})) {}
const {maglie,gente} = C.chiudi()
assert.equal(gente.length,5)
const fisso = new T.Group(), vicino = new T.Group(), mat = new T.MeshBasicMaterial({side:T.DoubleSide})
const costi = [0,0]
for (const {v,g,tipo} of maglie) {
  assert(v.every(Number.isFinite))
  costi[g] += v.length/39
  if (tipo!=='muratura') continue
  const geo = new T.BufferGeometry()
  geo.setAttribute('position',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(v,13),3,0))
  const mesh = new T.Mesh(geo,mat)
  ;(g ? vicino : fisso).add(mesh)
}
const raggi = new T.Raycaster()
const radiale = (w,y,r)=>new T.Vector3(r*Math.sin(w),y,r*Math.cos(w))
function distanza(da,verso,gruppo=fisso) {
  raggi.set(da,verso.normalize())
  return raggi.intersectObject(gruppo)[0]?.distance ?? Infinity
}
const su = new T.Vector3(0,1,0)
for (let i=0;i<6;i++) {
  const w = .3+i*Math.PI/3
  const h = distanza(radiale(w,4.35,1.6),su)
  assert(h>.03 && h<.12,'Cavo senza appoggio alla corona '+i+' '+h)
  assert(distanza(radiale(w,3.2,1.7),radiale(w,0,-1),vicino)<.11,'Cavo mancante')
}
for (let i=0;i<4;i++) {
  const w = .3+i*Math.PI/2
  assert(distanza(radiale(w,4.94,1.45),radiale(w,0,-1))<.14,'Tirante mancante')
}
for (let i=0;i<8;i++) {
  const w = i*Math.PI/4, fuori = radiale(w,0,-1)
  const raggio = h=>1-distanza(radiale(w,h,1),fuori)
  assert(raggio(7.2)>.48 && raggio(7.8)<.38 && raggio(9.4)<.2 && raggio(10.6)>.04,'Profilo guglia')
  const spigolo = w+Math.PI/8
  const trave = distanza(radiale(spigolo,3,2.7/Math.cos(Math.PI/8)),su)
  assert(trave>.8 && trave<1.17,'Puntone assente '+trave)
  assert(Math.abs(distanza(radiale(w,2,1.45),su.clone().negate())-.4)<1e-5,'Quota banco')
  assert(distanza(radiale(w,.55,2),fuori)>.42,'Zoccolo non arretrato')
  assert(distanza(radiale(w,.71,2),fuori,vicino)<.18,'Poggiapiedi mancante')
}
console.log('Stub’n · corona, sei cavi, quattro tiranti, otto puntoni, guglia e banco. Triangoli base e vicini',costi)
