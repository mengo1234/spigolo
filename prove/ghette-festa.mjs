// node prove/ghette-festa.mjs. Le ghette mosse dal petto nel passaggio
// dal tetto alla terrazza, con le matrici che il gioco invia alla GPU.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { MathUtils as M, Matrix4, Vector3 } from 'three'
import { carica, cuci, datiOssa as D, materiale, POSTO } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo } from '../src/movimenti.js'
import { dalTetto } from '../src/follie.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await carica()
} finally { globalThis.fetch = rete }

// Colore ed ombra devono usare la stessa parte di stoffa per snodo e orlo.
for (const mat of Object.values(materiale())) {
  const sh = { uniforms:{}, vertexShader:'#include <common>', fragmentShader:'#include <common>' }
  mat.onBeforeCompile(sh)
  assert(sh.vertexShader.includes('chiV.x == ' + POSTO.gambe + '. ? 3. : strato'))
  assert.equal(sh.vertexShader.split('capoBase(mod(z, 16.))').length,3)
}
let d
dalTetto({ asta() {}, scatola() {}, tondo() {} }, {}, { uno: (...args) => { d = args.at(-1) } }, {
  cima: x => x<6?0:3.2-Math.abs(x-10.5)*.18
}, 8)
const A = { Q:{cose:18,casco:9}, cose:{metti(){}} }
const base = new Vector3(), tmp = base.clone(), punto = base.clone()
function riga(j) {
  return base.x*D[j] + base.y*D[j+1] + base.z*D[j+2] + D[j+3]
}
function pelle(g, j) {
  base.fromBufferAttribute(g.position,j)
  punto.setScalar(0)
  for(let b=0;b<4;b++) {
    const w=g.pesi4.getComponent(j,b)
    if(!w) continue
    const a=12*g.ossa4.getComponent(j,b)
    punto.addScaledVector(tmp.set(riga(a),riga(a+4),riga(a+8)),w)
  }
}
// La vecchia correzione del braccio sostituiva in parte la matrice della
// gamba con quella del busto. Calcolo isolato dal rilievo fine delle pieghe.
function prima() {
  const a=4*(196+ +(base.x<0)), x=Math.abs(base.x)
  const u=M.smoothstep(D[a+3],-.35,.6)
  if (x>=.27 || u<=.01) return 0
  const dx=x-Math.abs(D[a]), dy=base.y-D[a+1]
  const k=.85*u*M.smoothstep(-dy,.05,.13)*M.smoothstep(-dx-.12*Math.min(0,dy+.13),-.045,.02)
  assert(base.y<1.10)
  return k*punto.distanceTo(tmp.set(riga(120),riga(124),riga(128)))
}
for (const seme of [91,7,51]) {
  const spec = vesti('sciatore',seme,d)
  const capo = n => cuci([{ ...spec, capi:spec.capi.filter(q=>q.n===n), riga:0 }],0).attributes
  const calzoni=capo('calzoni'), scarpa=capo('scarponi')
  const inserti=[], suole=[]
  for(let j=0;j<calzoni.position.count;j++) {
    const strato=calzoni.chi.getZ(j)%16
    if (strato!==13) continue
    assert.equal(calzoni.chi.getX(j),POSTO.gambe)
    inserti.push(j)
  }
  assert(inserti.length>2000)
  for(let j=0;j<scarpa.position.count;j++) if(scarpa.position.getY(j)<.02) suole.push(j)
  assert(suole.length>0)
  for(const calza of [true,false]){
    const c=new Corpo(new Posa(spec.forma,spec.scala),seme)
    c.suolo=d.suolo
    c.x=calza?10.15:0
    c.z=-2.85
    c.y=c.suolo(c.x,c.z)
    c.giro=-Math.PI/2
    c.pianta()
    const p={ spec,seme,corpo:c,m:{st:calza?0:6,f:1},dist:1,t:4,
      gruppo:{G:{matrixWorld:new Matrix4()}},cose:[0,1].map(()=>({tipo:'scio',h:{v:{}}})) }
    let massimo=0, sospesa=0
    for(let n=-60;n<=Math.round(60*(calza?2.55:2.16));n++){
      if(!n){ p.m.st=calza?3:7; p.m.f=.0004 }
      if(!calza&&n<0){p.m.v=0;p.m.f=5.8}
      p.t+=1/60
      c.fermi=false
      d.recita(p,1/60,A)
      c.quadro(1/60,0)
      if(n<0)continue
      for(const j of inserti){
        pelle(calzoni,j)
        massimo=Math.max(massimo,prima())
      }
      const y=[10,10]
      for(const j of suole){
        pelle(scarpa,j)
        const i=+(base.x<0)
        y[i]=Math.min(y[i],punto.y-c.y)
      }
      // Al primo passo di svolta resta piantato soltanto il piede di perno.
      const svolta=!calza && p.m.f>=2.18
      sospesa=Math.max(sospesa,svolta ? Math.min(...y) : Math.max(...y))
    }
    console.log(seme,calza?'calza':'recupera',spec.scala,{inserti:inserti.length,massimo,sospesa})
    assert(massimo>.08)
    assert(sospesa<.003)
  }
}
