import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Persone } from '../src/persone.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { rialzo } from '../src/figure-forme.js'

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
        quota=Math.max(quota,Math.abs((c.posa.by+c.posa.L.bacino-.095-Math.max(.044,Math.min(.11,.065+(1-c.k)*.4)))*c.k-p.m.quota-rialzo(spec.forma))) // chi ha più fianchi siede più su, di quanto serve al suo corpo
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

// Chi siede più su tiene lo stesso le mani sul tavolo, il bicchiere alla bocca e i piedi a terra: si confronta con lo stesso corpo seduto alla quota di prima.
let provati=0,alto=0,mani=0,appoggiate=0,sorso=0,piedi=0
for(const tipo of ['sciatrice','sciatore','cameriera','nonna','bambina'])for(const seme of [3,7,43,10141,10192]){
  const spec=vesti(tipo,seme), su=rialzo(spec.forma)
  assert.ok(su>=0 && su<.045,'rialzo fuori misura')
  if(spec.forma.bambino)assert.equal(su,0)
  const siede=(quota,bicchiere)=>{
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme), m={fa:bicchiere<0?'ascolta':'beve',bicchiere,quota,tavolo:.783,centro:{x:0,y:1.25,z:.76}}, o=[]
    c.suolo=()=>0;c.pianta()
    for(let i=0;i<60*14;i++){
      AZIONI.siede(c,20+i/60,m);c.quadro(1/60,-1)
      if(i<120||i%6)continue
      const q=k=>{const u={x:0,y:0,z:0};c.posa.punto(u,k);return [u.x,u.y,u.z]}
      o.push({mani:[q('L_Hand'),q('R_Hand')],testa:q('Head'),piedi:c.piedi.map(p=>p.y)})
    }
    return o
  }
  const lontano=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
  for(const bicchiere of [-1,1]){
    const nuovo=siede(.472,bicchiere), prima=siede(.472-su,bicchiere)
    for(const [i,n] of nuovo.entries()){
      const v=prima[i]
      for(const p of n.piedi)piedi=Math.max(piedi,Math.abs(p))
      alto=Math.max(alto,Math.abs(n.testa[1]-v.testa[1]-su))
      for(const l of [0,1]){
        // la mano col bicchiere segue la testa; quella appoggiata resta sul tavolo, che non si è mosso; quella che gesticola in aria si sposta al massimo col corpo
        const d=lontano(n.mani[l],v.mani[l]), t=Math.abs(lontano(n.mani[l],n.testa)-lontano(v.mani[l],v.testa))
        if(bicchiere===l){if(v.mani[l][1]>1.0)sorso=Math.max(sorso,t)}
        else if(v.mani[l][1]<.825){mani=Math.max(mani,d);appoggiate++}
        else assert.ok(d<=su+.001)
      }
    }
  }
  provati++
}
console.log({provati,alto,appoggiate,mani,sorso,piedi})
assert.ok(alto<.001 && appoggiate>1000 && mani<.005 && sorso<.001 && piedi<.001)
