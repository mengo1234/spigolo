// Modello scalare in grigio dei due filtri finali. Non simula il resto
// della ricostruzione né misura il tempo della GPU. node prove/nitido62.mjs
import assert from 'node:assert/strict'
import { Nitidezza } from '../src/nitidezza.js'
import { PerspectiveCamera } from 'three'
const r = { getContext: () => ({ getExtension: () => null }), shadowMap: {}, info: {}, setRenderTarget() {}, render() {} }
const N = new Nitidezza(r), camera = new PerspectiveCamera()
N.misura(320,180,480,270,false)
for (const prima of [true,false,true]) {
  N.prima62 = prima
  N.sposta(camera)
  N.mostra(camera,N.foto.texture,N.foto.depthTexture)
  for (const m of [N.mFilo,N.mFiloRete]) {
    assert.equal(m.uniforms.uTratto.value, prima ? 0 : 1)
    assert.equal(m.uniforms.uRecupero.value,.6)
  }
}
N.libera()

const { min, max, abs, sin, cos, tanh } = Math
const limita = (x,l,h) => min(h,max(l,x))
function filtra([e,b,d,f,h], rete, nuovo) {
  const mn=min(b,d,f,h), mx=max(b,d,f,h), somma=b+d+f+h, diff=e-somma/4
  const asse=nuovo ? abs(abs(f-d)-abs(h-b)) : 0
  if (!rete) {
    const t=min(1,asse/max(.035,mx-mn)), limite=max(0,min(mx-e,e-mn))
    const delta=limita(diff*.52*(1+.8*t),-limite,limite)
    return e*(1+limita(delta/max(e,.04),-.105,.105))
  }
  const lo=min(mn,e), hi=max(mx,e), t=min(1,asse*12)
  const k=max(-.1875,-lo/(4*max(mx,.0001)),(1-hi)/min(4*mn-4,-.0001))*(1-abs(diff)/(hi-lo+.01))
  let netto=limita((k*somma+e)/(4*k+1),0,1)
  netto+=(limita(netto,lo,hi)-netto)*.26*t
  const spazio=max(0,min(mx-netto,netto-mn))
  return netto+limita(diff*.6*(1+.08*t),-spazio,spazio)
}

for (const rete of [false,true]) {
  const bordi=[0,0], alone=[0,0], frange=[0,0]
  for (const i of [0,1]) {
    for (const angolo of [0,.15,.4,.6,.7854,1.57]) for (let j=0;j<64;j++) {
      const bordo=x=>.5+.25*tanh((x-j/64)*.83)
      const duro=x=>x>j/64?.75:.25
      const passo=(x,profilo)=>{
        const u=cos(angolo),v=sin(angolo)
        return filtra([x,x-v,x-u,x+u,x+v].map(profilo),rete,i)
      }
      bordi[i]+=passo(1,bordo)-passo(0,bordo)
      for(let x=-3;x<=3;x++) {
        const q=passo(x,duro), b=passo(x,bordo)
        alone[i]+=max(0,q-.75,.25-q)
        frange[i]+=max(0,b-.75,.25-b)
      }
    }
  }
  console.log(rete?'Qualità, forza unitaria':'Nativa', { pendenza: bordi[1]/bordi[0]-1, alone, frange })
  assert.ok(bordi[1]>bordi[0] && alone[1]<=alone[0] && frange[1]<=frange[0])
}
