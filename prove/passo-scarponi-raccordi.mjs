// node prove/passo-scarponi-raccordi.mjs
// Passi reali, stesso filmato prima e dopo l'orientamento della suola.
// Le quote sono quelle delle caviglie chieste al rig, prima della cinematica inversa.
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { neveSotto } from '../src/neve.js'
import { avanzaScarponi, passoScarponi } from '../src/passo-scarponi.js'
const { Passi, andatura, fotogramma, cadenza, aTerraPer } = await import(
  existsSync('src/posa-piedi.js') ? '../src/posa-piedi.js' : './uscite/posa-piedi.js')
const S = (a,b,x) => {
  const u = Math.max(0,Math.min(1,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
const stivale = { v: 99, resta: .75 } // Pedone in a-piedi.js
const picchi = () => ({ prima: 0, dopo: 0, giro: 0, cammino: 0, anca: 0, fermo: 0 })

function cammino(attrezzo,tipo,hz,fase) {
  const neve = (x,z) => .085*x-.041*z, dt = 1/hz
  const d = { attrezzo, x: 0, z: 0, giro: 0, v: 1.04, affondo: 0 }
  const o = { x: 0, z: 0, rotta: 0, vx: 0, vz: -d.v, v: d.v, alza: 0, suola: attrezzo==='tavola' ? .13 : undefined }
  const passi = new Passi(), pedone = { passi,d,neve }, F = fotogramma(), prima = fotogramma()
  passi.metti(o)
  passi.fase = fase
  const bordo = tipo==='bordo'
  const M = { gelo: () => bordo ? S(8.5,9.3,o.t)*(1-S(10.3,11.3,o.t)) : Number(tipo==='ghiaccio') }
  const P = { margine: tipo==='fresca' ? -4 : 3 }
  o.t = 0
  for (let i=0;i<180;i++) neveSotto(d,M,P,1/60,stivale)
  const m = picchi()
  function calcola(t) {
    if (bordo) {
      // Fuori pista, di nuovo in pista e infine sopra una lastra di ghiaccio.
      o.v = d.v = 1.47
      P.margine = 2.2-6.2*S(1,4,t)+6.2*S(5,8,t)
    } else {
      o.v = d.v = 1.04*(1-S(1.7,2.25,t))
      o.rotta = .51*Math.sin(1.8*t)*(1-S(1.55,2.27,t))
    }
    o.t = t
    o.vx = o.v*Math.sin(o.rotta)
    o.vz = -o.v*Math.cos(o.rotta)
    d.x = o.x += dt*o.vx
    d.z = o.z += dt*o.vz
    neveSotto(d,M,P,dt,stivale)
    o.alza = Math.min(.2,d.affondo*.75)
    avanzaScarponi(pedone,dt,o,null,cadenza,aTerraPer)
    o.y = neve(o.x,o.z)
    o.quota = Math.min(o.y,...passi.p.map(q=>neve(q.x,q.z)))
    andatura(prima,passi,o,neve)
    andatura(F,passi,o,neve)
    passoScarponi(F,pedone,o,aTerraPer(o.v))
    const y = o.quota-d.affondo
    return { prima: prima.p.map(p=>p[1]+y), dopo: F.p.map(p=>p[1]+y),
      q: F.fissi.map(q=>q.clone()), anca: F.a[1]+y }
  }
  let prec
  for (let i=0;i<=(bordo ? 12 : 3.3)*hz;i++) {
    const t = i/hz, a = calcola(t)
    if (bordo) {
      if (t===5) assert(d.fresca>.99 && d.affondo>.18)
      if (t===10) assert(d.gelo>.99 && d.affondo<.002)
      if (t===12) assert(d.gelo===0 && d.fresca===0)
    }
    if (t>1) for (let j=0;j<2;j++) {
      const dy = Math.abs(a.dopo[j]-prec.dopo[j])
      if (o.v<.16) {
        m.prima = Math.max(m.prima,Math.abs(a.prima[j]-prec.prima[j]))
        m.dopo = Math.max(m.dopo,dy)
        if (t>3) m.fermo = Math.max(m.fermo,dy)
      }
      m.giro = Math.max(m.giro,prec.q[j].angleTo(a.q[j]))
      m.cammino = Math.max(m.cammino,dy)
      m.anca = Math.max(m.anca,Math.abs(a.anca-prec.anca))
    }
    prec = a
  }
  return m
}
for (const a of ['sci','tavola']) for (const tipo of ['battuta','fresca','ghiaccio','bordo']) for (const hz of [30,60,120]) {
  const m = picchi()
  for (let i=0;i<16;i++) {
    const q = cammino(a,tipo,hz,i/16)
    for (const k in m) m[k] = Math.max(m[k],q[k])
  }
  assert(m.giro*hz<10.5 && m.anca*hz<1.28 && m.cammino*hz<4)
  if (tipo==='bordo') {
    console.log(a,hz,'Hz, cambio manto, velocità massima verticale del bacino in m/s',(m.anca*hz).toFixed(2))
  } else {
    assert(m.fermo<1e-5 && m.dopo<m.prima && m.dopo*hz<(tipo==='fresca' ? 1.9 : 1.10))
    console.log(a,tipo,hz,'Hz, arresto in mm prima e dopo',(m.prima*1000).toFixed(2),(m.dopo*1000).toFixed(2))
  }
}
