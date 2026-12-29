import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Vector3, Ray } from 'three'
import { caricaCorpi, cuci, datiOssa as D } from '../src/persone-corpo.js'
import { vesti } from '../src/persone-guardaroba.js'
import { Posa } from '../src/persone-ossa.js'
import { Corpo, AZIONI } from '../src/movimenti.js'
import { levaSuola } from '../src/scarpe-passo.js'
import { Caduta } from '../src/cadere.js'
import { accanto, steso } from '../src/soccorso-vicino.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

function adulto(seme) {
  const spec = vesti(seme===7?'sciatore':'sciatrice',seme)
  const c = new Corpo(new Posa(spec.forma,spec.scala),seme)
  // Alterna pedula e scarpone indipendentemente dal costume.
  c.calzata = {rigida:seme===5}
  c.suolo = () => 0
  c.riposo()
  c.quadro(1/60,-1)
  return c
}

function palmo(c,l) {
  const {d,n} = c.posa.M[l]
  const p = new Vector3().fromArray(d).normalize().multiplyScalar(.085)
  p.addScaledVector(new Vector3().fromArray(n).normalize(),.022)
  return c.posa.punto(new Vector3(),l+'_Hand',p.x,p.y,p.z)
}

// Giacca dell'adulto al secondo livello di dettaglio, deformata una volta
// dopo la caduta. Raggio verticale per misurare anche le compenetrazioni.
function superficie() {
  const spec = vesti('sciatore',7)
  const capi = spec.capi.filter(c=>['giacca','piumino'].includes(c.n))
  assert.ok(capi.length)
  const g = cuci([{...spec,capi,riga:0}],1)
  const {position,ossa4,pesi4}=g.attributes
  const punti = Array.from({length:position.count},(_,i)=>{
    const {x,y,z}=new Vector3().fromBufferAttribute(position,i)
    const asse=k=>x*D[k]+y*D[k+1]+z*D[k+2]+D[k+3]
    const v=new Vector3()
    for(let j=0;j<4;j++){
      const k=12*ossa4.getComponent(i,j), w=pesi4.getComponent(i,j)
      if(w) v.addScaledVector(new Vector3(asse(k),asse(k+4),asse(k+8)),w)
    }
    return v
  })
  const I=g.index.array, raggio=new Ray(new Vector3(),new Vector3(0,-1,0)), urto=new Vector3()
  return p=>{
    raggio.origin.set(p.x,2,p.z)
    let y=-Infinity
    for(let j=0;j<I.length;j+=3){
      if(raggio.intersectTriangle(punti[I[j]],punti[I[j+1]],punti[I[j+2]],false,urto)) y=Math.max(y,urto.y)
    }
    return p.y-y
  }
}

let spalla=0, ginMin=1, ginMax=0, suola=0, manoSpalla=0, manoTorace=0, casi=0
for (const vz of [-2,2]) {
  const q = adulto(7)
  q.cade = new Caduta(q,{vz})
  for (let i=0;i<240;i++) q.cade.avanti(q,1/60,q.suolo)
  q.quadro(1/60,0)
  const scarto=superficie()
  assert.equal(q.cade.prono,vz>0)
  const F = steso(q)
  for (const lato of [-1,1]) for(const seme of [4,5]) for(const hz of [30,60]) {
    const c = adulto(seme), m = {ferito:q,lato}
    const A = accanto(q,c,m)
    Object.assign(c,A)
    c.giroPrima = c.giro // è già voltata: in gioco ci arriva girando un poco a ogni quadro
    c.pianta()
    const vicina = F.s.map(a=>new Vector3(...a)).sort((a,b)=>a.distanceTo(c)-b.distanceTo(c))[0]
    const capo = c.locale({},...F.t).x > c.locale({},F.x,F.y,F.z).x?'L':'R'
    const dietro = c.seme&1?'R':'L'
    casi++
    for (let i=-2*hz;i<9*hz;i++) {
      const t = (6-c.s)*9+i/hz
      AZIONI.soccorre(c,t,m)
      c.quadro(1/hz,-1)
      if (i<0) continue
      const p=palmo(c,capo), r=palmo(c,capo==='L'?'R':'L')
      const gin=c.posa.punto({},dietro+'_Calf')
      const piede=c.posa.punto({},(dietro==='L'?'R':'L')+'_Foot',0,-c.posa.L.caviglia,0)
      const punta=c.posa.punto({},dietro+'_Foot',0,-c.posa.L.caviglia,levaSuola(c,1))
      const fase=i/(9*hz)
      // La mano della spalla si alza per chiamare. L'altra resta in appoggio.
      if (fase > .67 && fase < .72) assert.ok(p.y > 1.05*c.k)
      if (i % (hz/10) === 0) {
        manoTorace=Math.max(manoTorace,Math.abs(scarto(r)))
        if (fase < .55 || fase > .86) manoSpalla=Math.max(manoSpalla,Math.abs(scarto(p)))
      }
      if (fase < .55 || fase > .86) spalla=Math.max(spalla,Math.abs(p.distanceTo(vicina)-.085*q.k))
      ginMin=Math.min(ginMin,gin.y/c.k)
      ginMax=Math.max(ginMax,gin.y/c.k)
      suola=Math.max(suola,Math.abs(piede.y),Math.abs(punta.y))
    }
  }
}
console.log({casi,spalla,ginMin,ginMax,suola,manoSpalla,manoTorace})
assert.ok(suola < .001, 'piede anteriore o punta posteriore fuori piano')
assert.ok(ginMin > .05 && ginMax < .085, 'appoggio del ginocchio rispetto al raggio di 65 mm')
assert.ok(spalla < .025, 'palmo lontano dalla spalla')
assert.ok(manoSpalla < .02 && manoTorace < .02, 'contatto con la giacca')
