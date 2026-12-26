// Esercita gli stessi scheletri usati sulla pedana, anche a frequenza ridotta.
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { caricaCorpi } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI, B } from '../src/movimenti.js'
import { fotoRicordo } from '../src/foto-ricordo.js'
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

function coppia(seme) {
  const chi = ['sciatrice','leopardo'].map((tipo,i)=>{
    const spec = vesti(tipo, seme + i)
    const c = new Corpo(new Posa(spec.forma, spec.scala), seme + i)
    Object.assign(c, { x: 3.55 + .45 * i, z: 5.45 - .07 * i, giro: i ? -.15 : .1 })
    c.pianta()
    return c
  })
  return chi.map((c,i) => [c,{ tiene: 1 - i, vicino: chi[1-i], obiettivo: {x:3.3,y:1.75,z:6.1} }])
}
const distanza = (a,b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z)
for (const prima of [true,false]) for (const fps of [20,30,60]) {
  const dt = 1/fps
  let vmax=0, piede=0, escursione=Infinity, scatti=0
  for (const seme of [2,17,81]) {
    const due = coppia(seme), [chi] = due[0]
    let prec, min=Infinity, max=-Infinity, su=false
    let inizio
    for (let i=-fps; i<46*fps; i++) {
      const t = 46 + i*dt - chi.s*3
      for (const [c,m] of due) {
        if(prima) AZIONI.selfie(c,t+c.seme*37%100,m)
        else fotoRicordo(c,t,m)
        c.quadro(dt,-1)
        assert(c.posa.P.every(Number.isFinite) && c.posa.R.every(Number.isFinite))
      }
      if(i<0)continue
      if (i===0) inizio=due.flatMap(([c])=>c.piedi.map(f=>({...f}))) // dopo pianta() con la larghezza della posa
      const mano=chi.posa.punto({},'R_Hand')
      const y=mano.y / chi.k
      if(y>1.55 && !su) { scatti++; su=true }
      if(y<1.38)su=false
      if(prec)vmax=Math.max(vmax,distanza(prec,mano)*fps)
      min=Math.min(min,y);max=Math.max(max,y)
      prec=mano
      for (const [j,[c]] of due.entries()) for(const [k,f] of c.piedi.entries())piede=Math.max(piede,distanza(inizio[2*j+k],f))
    }
    escursione=Math.min(escursione,max-min)
  }
  console.log(prima?'base':'scatto',fps,'Hz', {scatti,escursione,vmax,piede})
  if (!prima) {
    assert.equal(scatti,12)
    assert(escursione>.38)
    assert(vmax<1.75)
    assert(piede<.005)
  }
}

// Subito dopo la posa i due guardano di nuovo l'altra persona.
const amici = coppia(17)
for (let i=0; i<90; i++) for (const [c,m] of amici) {
  fotoRicordo(c,46 + 10 + i/90 - amici[0][0].s*3,m)
  c.quadro(1/60,-1)
}
for (const [i,[c]] of amici.entries()) {
  const lato = i ? -1 : 1
  assert(c.T[B.gx] * lato > 0, 'gli occhi tornano al compagno')
}
