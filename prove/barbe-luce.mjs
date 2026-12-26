// node prove/barbe-luce.mjs — radici sulla pelle, profilo delle fibre e selezione del materiale.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Triangle, Vector3 } from 'three'
import { SCALA, PASSO, MAGLIE, taglio } from '../src/capelli.js'
import { caricaCorpi, materiale, POSTO } from '../src/persone-corpo.js'

const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }

// Solo il gruppo da cinque tinte della barba riceve il filtro. L'assemblaggio
// avviene anche senza WebGL e mantiene gli altri peli sul percorso originale.
const programma = {vertexShader:'#include <common>',fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{}}
materiale().m.onBeforeCompile(programma)
const ramo = programma.fragmentShader.split('else if (tipo == 20)')[1]
const filtri = [...ramo.matchAll(/if \(gru == (\d+)\.\) \{([^{}]*)\}/g)]
assert.equal(filtri.length,2)
assert.match(filtri[0][2], /r = mix\(r,/)
assert.match(filtri[1][2], /gLuce \*=/)
assert.match(filtri[1][2], /gAlfa \*=/)
for (const [,gruppo] of filtri) {
  for (let i=0; i<60; i++) assert.equal(Math.floor(i/5)===+gruppo,i>=POSTO.barba && i<POSTO.barba+5)
}

// Ricerca del triangolo più vicino nella guancia, prima della deformazione
// del viso. I triangoli sono indicizzati per fasce orizzontali di 5 mm.
function pelle(testa) {
  const { V, T } = MAGLIE[testa]
  const fasce = new Map(), punto = new Vector3()
  for (let i=0; i<T.length; i+=3) {
    const [a,b,c] = [0,1,2].map(j=>new Vector3(...V[T[i+j]].p))
    const y0=Math.min(a.y,b.y,c.y), y1=Math.max(a.y,b.y,c.y)
    if (y1 < 1.53 || y0 > 1.70 || Math.max(a.z,b.z,c.z)<-.003) continue
    const t = new Triangle(a,b,c)
    for (let k=Math.floor((y0-.002)*200); k<=Math.floor((y1+.002)*200); k++) {
      if (!fasce.has(k)) fasce.set(k,[])
      fasce.get(k).push(t)
    }
  }
  return p => {
    let d=Infinity
    for (const t of fasce.get(Math.floor(p.y*200)) ?? []) d=Math.min(d,t.closestPointToPoint(p,punto).distanceTo(p))
    return d*1000
  }
}

function misura(nome, seme, distanza) {
  const g=taglio(nome,0,'tu',seme)
  const punto = i=>new Vector3().fromArray(g.i16,i*PASSO/2).multiplyScalar(SCALA)
  const centro = i=>punto(i).lerp(punto(i+1),.5)
  let attacco=0, baffi=0, incroci=0, guance=0, larghezza=0, n=0
  for (let k=0; k<g.i.length;) {
    const a=g.i[k]
    k+=6
    while (k<g.i.length && g.i[k]===g.i[k-6]+2) k+=6
    const b=g.i[k-1], radice=centro(a), cima=centro(b)
    const v=(g.i16[a*PASSO/2+6]&65535)*16/65535%1
    if (v>.02) continue // filo secondario partito dal centro di una ciocca
    n++
    attacco=Math.max(attacco,distanza(radice))
    if (Math.abs(radice.x)>.047 && radice.y>1.597) guance++
    if (radice.y>1.62 && radice.z>.093 && Math.abs(radice.x)<.022) {
      baffi++
      if (cima.x*radice.x<=0) incroci++
    }
    larghezza=Math.max(larghezza,punto(b).distanceTo(punto(b+1))*1000)
  }
  assert(n>3000 && guance>1300, nome+' troppo rada sulle guance')
  assert(baffi>150 && incroci===0, nome+' baffi sovrapposti')
  assert(attacco<.42 && larghezza<.16, nome+' radice o punta fuori misura')
  assert(g.i.length/3<=26500)
  console.log(nome,{n,guance,baffi,incroci,attacco,larghezza,triangoli:g.i.length/3})
}
const distanza = pelle('tu')
misura('barbalunga',0,distanza)
misura('barbapiena',2,distanza)
