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

// Due urti nello stesso passo, inclusa la transizione fra geometrie diverse.
import { Group } from 'three'
import { Barriere } from '../src/barriere.js'
const bordo = [[-4,0],[4,0]], fianco = [[0,-4],[0,4]]
function prova(p, oggetti, attrezzo, x, z, vx, vz, dt, giu = true, urto) {
  const gruppo = new Group()
  gruppo.userData.muri = p.map(p => ({tipo:'ferro',p}))
  const B = new Barriere(gruppo,()=>0), U = mondo(oggetti, urto)
  U.M.barriere = B; B.urti = U
  const d = { x:x+dt*vx,z:z+dt*vz,v: Math.hypot(vx,vz),attrezzo,rotta:.7,moto:1.9,cade:true,eventi:[] }
  const direzione = Math.atan2(vx,-vz)
  if (giu) d.caduta = {direzione}
  else d.corsa = direzione
  const c = d.caduta
  U.sciatore(d,x,z)
  B.ferma(d,x,z,dt)
  if (giu) assert.equal(d.caduta,c)
  assert.equal(d.eventi.length, giu ? 0 : 1)
  assert.ok(d.v<=Math.hypot(vx,vz)+1e-8 && d.v>=0)
  assert.ok(Number.isFinite(d.caduta.direzione))
  vicino(d.rotta,.7); vicino(d.moto,1.9)
  return d
}
let casi = 0
for (const attrezzo of ['sci','tavola']) {
  for (const asse of [-1,1]) {
    const d = prova([bordo],[],attrezzo,0,.4,asse*18,-1,1/20)
    assert.ok(d.z>=.38 && d.x*asse>.88 && d.v>17.6)
    vicino(Math.sin(d.caduta.direzione), asse)
    const p = {...palo(.38),x:asse*1.1}
    const primaRete = prova([bordo],[p],attrezzo,0,.55,asse*18,-10,.065)
    assert.ok(primaRete.z>=.38 && Math.hypot(primaRete.x-p.x,primaRete.z-p.z)>=.5)
    assert.ok(primaRete.x*asse<.60 && Math.sin(primaRete.caduta.direzione)*asse<0)
    const lato = [[asse*1,-3],[asse*1,3]]
    const daPalo = prova([lato],[palo(0)],attrezzo,.4*asse,1,0,-18,.08)
    assert.ok(daPalo.x*asse<=.62 && Math.hypot(daPalo.x,daPalo.z)>=.5)
    vicino(Math.cos(daPalo.caduta.direzione),1)
    const m = prova([bordo],[],attrezzo,0,.55,asse*18,-10,.065,true,(x,z)=>x*asse>.72?[asse,.39]:null)
    assert.ok(m.z>=.38 && m.x*asse<=.72 && Math.sin(m.caduta.direzione)*asse<0)
    const coppia = [palo(0),{...palo(-.53),x:asse*.99}]
    const secondo = prova([],coppia,attrezzo,.4*asse,.8,0,-18,.09)
    for (const q of coppia) assert.ok(Math.hypot(secondo.x-q.x,secondo.z-q.z)>=.5)
  }
  for (const a of [10,15,20,25,30,40,45,60,90]) {
    const k=Math.sin(a*Math.PI/360), l=Math.cos(a*Math.PI/360)
    const lati=[[-5*k,5*l],[0,0],[5*k,5*l]]
    for (const p of [lati, [...lati].reverse()]) {
      const d = prova([p],[],attrezzo,0,.25/k,0,0,.05)
      assert.ok(d.z*k-Math.abs(d.x*l)>=.38 && d.v===0)
      casi++
    }
  }
  for(const ordine of [[bordo,fianco],[fianco,bordo]]) {
    for(const giu of [true,false]) for(const vx of [-18,-14,-11]) for(const vz of [-18,-14,-11]) {
      const d = prova(ordine,[],attrezzo,.64,.59,vx,vz,.058,giu)
      assert.ok(d.x>=.38 && d.z>=.38)
      if (giu) vicino(d.v,0)
      casi++
    }
    const fermo = prova(ordine,[],attrezzo,.28,.21,0,0,.05)
    assert.ok(fermo.x>=.38 && fermo.z>=.38 && fermo.v===0)
  }
}
console.log(casi,'angoli, scorrimento, doppio urto, muro, palo e barriera in un solo passo.')

// La presa elastica deve accompagnare la direzione anche durante il ritorno.
import { Mesh, PlaneGeometry } from 'three'
for (const attrezzo of ['sci','tavola']) {
  const gruppo = new Group(), maglia = new Mesh(new PlaneGeometry(4,1,6,2))
  gruppo.add(maglia)
  gruppo.userData.muri = [{tipo:'rete',p:bordo,maglia}]
  const B = new Barriere(gruppo,()=>0)
  const d = { x:.05,z:.31,v:Math.hypot(1,4),attrezzo,rotta:.7,moto:1.9,cade:true,eventi:[],caduta:{direzione:Math.atan2(1,4)} }
  B.ferma(d,0,.51,.05)
  assert.ok(B.presa)
  for(let i=0;i<240 && B.presa;i++) {
    B.ferma(d,d.x,d.z,1/60)
    if(B.presa) {
      vicino(Math.sin(d.caduta.direzione)*d.v,-B.presa.vt)
      vicino(Math.cos(d.caduta.direzione)*d.v,B.presa.vn)
    }
  }
  assert.ok(!B.presa && d.z>=.38 && d.v<=.6 && !d.eventi.length)
  vicino(d.rotta,.7); vicino(d.moto,1.9)
}
console.log('Presa e rilascio della maglia, sci e tavola.')
