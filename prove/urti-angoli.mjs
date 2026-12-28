// node prove/urti-angoli.mjs — geometria, risoluzione e caduta reali, senza scena.
import assert from 'node:assert/strict'
import { toccaCerchio, datiUrto, LARGO } from '../src/urti-conti.js'
import { Urti } from '../src/urti.js'
import { atletiPronti } from '../src/atleta.js'
atletiPronti.catch(() => {}) // In Node manca BASE_URL per i GLTF, qui inutilizzati.
const vicino = (x, y, toll = 1e-8) => assert.ok(Math.abs(x - y) < toll, x + ' ≠ ' + y)
let n = 0
for (const r of [.32,.6,1]) for (let i=-99;i<=99;i++) for (const z of [1.01,2,3]) {
  const x = r*i/100, {nx,nz,pieno} = toccaCerchio(x,z,x,-.02,0,0,r)
  vicino(nx,x/r); vicino(nz, Math.sqrt(1-(i/100)**2)); vicino(pieno,nz)
  const u = datiUrto(nx,nz,0,-18,12)
  vicino(Math.hypot(u.vn,u.vt),18); vicino(u.vt,18*x/r); n++
}
assert.equal(toccaCerchio(.5,1,.5,-1,0,0,.5),null)
assert.equal(toccaCerchio(0,.1,0,1,0,0,.5),null)

const palo = z => ({x:0,z,r:.5-LARGO,e:{s:{nome:'porta'}}})
const vuoto = () => {}
function mondo(oggetti=[], urto=()=>null) {
  return Object.assign(Object.create(Urti.prototype), {
    t:1, giaPreso:new Map(), M:{urto}, S:{vicini:()=>oggetti}, giu:new Set(),
    conti:{piegati:0,sfiorati:0}, rami:{passa:vuoto}, sassi:{passa:vuoto},
    schegge:{calcia:vuoto}, suona:vuoto, piega:vuoto, ammacca:vuoto, h:()=>0, misure:()=>({alto:2})
  })
}
for (const attrezzo of ['sci','tavola']) {
  const rotta = attrezzo === 'sci' ? 0 : .8
  const nuovo = (x,z,v=18) => ({x,z,v,cade:true,eventi:[],attrezzo,rotta,moto:0})
  for (const x of [-.499,-.4,0,.4,.499]) {
    const d = nuovo(x,-.1), u=mondo([palo(-.55),palo(0)])
    u.sciatore(d,x,1.3)
    assert.ok(Math.hypot(d.x,d.z) >= .5 && d.v <= 18)
    if (Math.abs(x)>.49) { assert.ok(!d.caduta && d.v>17 && d.z<0); continue }
    const c=d.caduta
    vicino(c.urto.rotta,rotta); vicino(d.rotta,rotta); vicino(d.moto,0)
    vicino(c.urto.vt,36*x); vicino(c.urto.vn,18*Math.sqrt(1-4*x*x))
    if (x) assert.equal(Math.sign(c.direzione),Math.sign(x))
    else {
      vicino(Math.cos(c.direzione),-1)
      d.z=1.5; u.S.vicini=()=>[palo(1.7)]
      u.sciatore(d,0,.7)
      vicino(d.caduta.direzione,0); vicino(d.rotta,rotta); vicino(d.moto,0)
      assert.equal(d.eventi.length,1)
    }
  }
  const lento=nuovo(0,.4,1)
  mondo([palo(0)]).sciatore(lento,0,.7)
  assert.ok(!lento.caduta && lento.v < 1 && -Math.cos(attrezzo==='tavola'?lento.moto:lento.rotta)>0)
  const dentro=nuovo(0,0,0)
  mondo([palo(0)]).sciatore(dentro,0,0)
  assert.ok(Math.hypot(dentro.x,dentro.z)>.5 && !dentro.caduta && !dentro.v)
  for(const a of [-1.52,-.65,0,.65,1.52]) {
    const dx=Math.sin(a),dz=-Math.cos(a),d=nuovo(dx*.6,dz*.6)
    mondo([], (x,z)=>z<=0?[0,-1]:null).sciatore(d,-dx*.5,-dz*.5)
    assert.ok(d.z>0 && d.v<=18)
    if(Math.abs(a)>1.5) assert.ok(!d.caduta && Math.abs(d.x)>.57 && d.v>17)
    else { vicino(d.caduta.urto.vn,-18*dz,.2); vicino(d.rotta,rotta) }
  }
}
console.log(n,'contatti verificati, sci e tavola, oggetti consecutivi, doppio urto, muro e radenti.')
