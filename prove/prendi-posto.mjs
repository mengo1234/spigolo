import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Persone } from '../src/persone.js'
import { Corpo } from '../src/movimenti.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// Rientro da una fuga con panca spostata e ruotata, anche di mezzo giro.
let casi=0,vel=0,quota=0,stacco=0
for(const tipo of ['sciatore','sciatrice','nonno','maestro'])for(const hz of [20,30,60])for(const angolo of [-3.1,-.8,0,1.9,Math.PI]) {
  const d={x:.22,z:.09,y:.04,giro:angolo,fa:'siede'}
  const spec=vesti(tipo,7), c=new Corpo(new Posa(spec.forma,spec.scala),7), dt=1/hz
  const p={corpo:c,d,rientra:1.2,t:0,gruppo:{eroe:{x:12,y:0,z:13}},saluta:0,riposoSaluto:0,
    m:{fa:'parla',bicchiere:-1,quota:.472,tavolo:.82,panca:{u:.3,v:1,d:.62}}}
  c.suolo=()=>.04
  c.riposo(); c.quadro(dt,-1)
  let precX=0,precZ=0,seduto=false,prima=c.posa.by,inizio=0,finale=0
  for(let i=1;i<=3*hz;i++) {
    p.t=i*dt
    Persone.prototype.vive(p,dt)
    c.quadro(dt,-1)
    const x=c.x+Math.sin(c.giro)*c.posa.bz*c.k, z=c.z+Math.cos(c.giro)*c.posa.bz*c.k
    if(c.siede){
      assert.ok(Math.hypot(x-precX,z-precZ)*hz<1.6,'scatto al cambio del riferimento')
      assert.ok(Math.hypot(c.x-d.x,c.z-d.z)<.001 && Math.cos(c.giro-angolo)>.99999)
      if(!seduto) {inizio=p.t;seduto=true}
      vel=Math.max(vel,Math.abs(c.posa.by-prima)*c.k/dt)
      if(c.carico){
        finale=p.t
        assert.ok(Math.min(...c.piedi.map(f=>Math.abs(f.y-d.y)))<.005,'entrambe le suole sollevate')
      }
      else {
        quota=Math.max(quota,Math.abs((c.posa.by+c.posa.L.bacino-.095-Math.max(.044,Math.min(.11,.065+(1-c.k)*.4)))*c.k-p.m.quota))
        for(const f of c.piedi)stacco=Math.max(stacco,Math.abs(f.y-d.y))
      }
    }
    precX=x;precZ=z;prima=c.posa.by
  }
  assert.ok(seduto && !c.seduta && !c.carico && finale-inizio>.44)
  casi++
}
console.log({casi,vel,quota,stacco})
assert.ok(vel<1.6 && quota<.001 && stacco<.001)
