import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { aTerra, cadi, posaCaduta, stileDi } from '../src/caduta.js'
import { sopraNeve } from '../src/contatto-arto.js'
import { cadutaTavola } from '../src/tavola-cade.js'

function discesa(modo,pendenza,{hz=60,stop=99,fresca=0,fermo=false,rotta=0}={}) {
  const d={v:17,rotta,spigolo:0,cade:true,eventi:[],modo,x:0,z:0,fresca,mondo:{altezza:(x,z)=>pendenza*z}}
  const prima=Math.random
  try { Math.random=()=>.4; cadi(d,'veloce',1) } finally { Math.random=prima }
  const c=d.caduta, stile=stileDi(c)
  let picco=0,passo=0,arresto,angolo=0,metri=0,spinta=0
  for(let i=0;d.caduta && i<hz*15;i++) {
    if(i===Math.round(stop*hz)){arresto=angolo; d.v=0}
    aTerra(d,1/hz)
    if(!d.caduta)break
    const C=posaCaduta({},c).caduto
    if(C){
      const su=new Vector3(...C.su).normalize(), fronte=new Vector3(...C.fr).normalize()
      // Coricati il bacino è spesso 18 cm; seduti la maglia vera tocca la neve già con C.a a 6 cm (prove/contatto-cadute.mjs).
      assert(C.a[1]>=(su.y<.4?.14:.06)-1e-8, modo+' bacino '+C.a[1])
      assert(C.a[1]+.8*su.y+.05*fronte.y>=.128)
      for(const punto of [...C.m,...C.p])assert(punto[1]>=.059)
    }
    const tavola=cadutaTavola(c,1)
    assert(Math.abs(tavola.gira)<=95)
    const giri=c.giriFatti??0
    picco=Math.max(picco,giri)
    passo=Math.max(passo,Math.abs(giri-angolo)*hz)
    angolo=giri
    if(!fermo){
      d.x+=Math.sin(c.direzione??rotta)*d.v/hz
      d.z-=Math.cos(c.direzione??rotta)*d.v/hz
    }
    if(c.t<stile.a)metri=Math.hypot(d.x,d.z)
    if(c.t<1.6)spinta=-d.z
  }
  assert(!d.caduta)
  assert.equal(angolo,Math.round(angolo))
  assert(passo<4.2,modo+' '+passo)
  if(fermo)assert.equal(picco,0)
  if(arresto!==undefined)assert(Math.abs(angolo-arresto)<.6)
  return {metri,giri:angolo,picco,spinta}
}
for(const hz of [30,60,120]){
  for(const modo of ['tronco','stella','rotola','spalla','capriola','volo']){
    discesa(modo,.48,{hz,fermo:true})
    for(const stop of [.1,.45,.82,.9,1.1,1.52])discesa(modo,.48,{hz,stop})
    const ripido=discesa(modo,.48,{hz}), piano=discesa(modo,0,{hz}), fresca=discesa(modo,.48,{hz,fresca:1})
    assert(ripido.giri>=1,modo)
    assert(ripido.metri>piano.metri && ripido.metri>fresca.metri)
    if(modo==='tronco'){
      assert(ripido.giri>piano.giri)
      console.log(hz,'Hz, pendio 48%',ripido)
    }
  }
  assert(discesa('tronco',.48,{hz,rotta:Math.PI/2}).spinta>1)
}
// Il vincolo del gomito deve lasciare intatti gli assi ortogonali
// e non cambiare un appoggio che rispettava già la quota minima.
for(let i=0;i<720;i++){
  const d=new Vector3(Math.sin(i),Math.cos(i*.47),Math.sin(i*.18)).normalize()
  const n=d.clone().cross(new Vector3(1,.03,.2)).normalize()
  const prima=n.clone()
  sopraNeve(d,n,.14,.27,.075)
  assert(Math.abs(n.dot(d))<1e-8 && Math.abs(n.length()-1)<1e-8)
  assert(.14+.27*n.y>=.075-1e-9)
  if(.14+.27*prima.y>=.075)assert(n.equals(prima))
}

// La stessa botta contro una parete laterale può sfociare in un
// ruzzolone a valle. Verso monte o contro il muro di fronte no.
function contro(vx,vz){
  const u={nx:1,nz:0,vx,vz,vn:-vx,vt:-vz,persa:-vx}
  const d={x:0,z:0,rotta:Math.atan2(vx,-vz),v:Math.abs(vz)*.8,spigolo:0,cade:true,eventi:[],mondo:{altezza:(x,z)=>z*.5}}
  const prima=Math.random
  try {Math.random=()=>.96;cadi(d,'urto',1,undefined,u)} finally {Math.random=prima}
  const c=d.caduta
  c.direzione=vz>0?Math.PI:0
  for(let i=0;d.caduta&&i<900;i++){
    aTerra(d,1/60)
    d.z-=Math.cos(c.direzione)*d.v/60
  }
  assert(!d.caduta)
  return c.giriFatti??0
}
assert(contro(-10,-17)>=1)
assert.equal(contro(-10,17),0)
assert.equal(contro(-17,0),0)

// Passa dal vero posa() della pista, che azzera la rotazione locale.
import { AltriSciatori } from '../src/gente-pista.js'
import { Group } from 'three'
import { rotoloPersona } from '../src/ruzzolone.js'
const pista = Object.assign(Object.create(AltriSciatori.prototype), { altezza:(x,z)=>-.4*z, muovi(){} })
for (const hz of [30,60,120]) {
  for (const v of [0,10]) {
    const n = { x:0,z:0,fx:0,fz:v,yawGiu:0,giu:.001,lato:1,g:new Group(),corpo:new Group(),
      cade:{ via:1.25, dura:1.2, rotoli:1, giri:.25 } }
    let massimo = 0
    for (let i=0;i<2*hz;i++) {
      pista.caduto(n,1/hz,{x:1,z:0})
      massimo = Math.max(massimo,Math.abs(n.corpo.rotation.z))
      assert(Math.abs(n.yaw)<=1.45)
    }
    assert(v ? massimo>5 : massimo===0)
    assert.equal(n.corpo.position.length(),0)
    assert.equal(n.corpo.rotation.z,0)
    if (!v) assert.equal(n.yaw,0)
  }
  for (const stop of [0,.71,3]) {
    const a = {}
    for (let i=0;i<3*hz;i++) {
      const t = i/hz
      rotoloPersona(a,t,1/hz,2,Math.min(stop,t)*9,0)
    }
    assert.equal(a.rotolamento.giriFatti,stop===0 ? 0 : stop<1 ? 1 : 2)
  }
}
function spazioNpc(fz) {
  const n = { x:0,z:0,fx:0,fz,yawGiu:0,giu:.001,lato:1,g:new Group(),corpo:new Group(),
    cade:{ via:1.4,dura:1.4,giri:1.5 } }
  for (let i=0;i<150;i++) {
    pista.caduto(n,1/60,{x:1,z:0})
    assert(Math.abs(n.yaw)<=1.45)
  }
  return Math.abs(n.z)
}
assert.equal(spazioNpc(0),0)
assert(spazioNpc(9)>spazioNpc(-9))
