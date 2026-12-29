// node prove/consolle-festa.mjs
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { consolle, diffusore } from '../src/consolle-festa.js'

const M=materiali()
const materialiPalco=Object.assign(Object.create(M),{
  nero:M.T('tinta',0x15171b,{neve:0}), cono:M.T('tinta',0x34383f,{neve:0})
})
function verifica(costruisci,budget){
  const C=new Cantiere()
  costruisci(C,materialiPalco)
  const {maglie,terra}=C.chiudi(), p=[], totale=[0,0]
  assert.equal(maglie.length,2)
  for(const {v,g,tipo} of maglie){
    assert.equal(tipo,'muratura')
    assert.ok(v.every(Number.isFinite))
    assert.equal(v.length%39,0)
    totale[g]+=v.length/39
    for(let j=0;j<v.length;j+=39){
      const [a,b,c]=[0,13,26].map(i=>new Vector3().fromArray(v,j+i))
      p.push(a,b,c)
      const n=b.clone().sub(a).cross(c.clone().sub(a))
      assert.ok(n.lengthSq()>1e-16,'triangolo degenere')
      for(const i of [3,16,29]){
        const normale=new Vector3().fromArray(v,j+i)
        assert.ok(Math.abs(normale.length()-1)<1e-5)
        assert.ok(n.dot(normale)>0,'normale rovesciata')
      }
    }
  }
  assert.ok(totale.every((n,i)=>n>0 && n<=budget[i]),totale.join(','))
  console.log('Triangoli base e particolari',totale)
  return {p,terra}
}
const {p}=verifica(consolle,[2000,6400])
// Il passacavo rimane sopra il piano e dietro ai controlli del DJ.
for (const s of [-1,1]) {
  const arco = p.filter(a => a.x*s > .19 && a.x*s < .48 && a.z > .264 && a.y > .965 && a.y < 1.01 && a.z < .32)
  assert.ok(arco.length > 0)
  const fondo = Math.min(...arco.map(a => a.y))
  assert.ok(fondo >= .970 && fondo < .9705, 'contatto della guaina col piano')
  for (const x of [.21,.455]) assert.ok(arco.some(a => Math.abs(a.x*s-x) < .005 && a.z < .27), 'presa scollegata')
}
for(const x of [-.24,.26]){
  const tasti=p.filter(a=>Math.abs(a.x-x)<.066 && a.z<-.06 && Math.abs(a.y-1.037)<1e-6)
  assert.equal(new Set(tasti.map(a=>a.x)).size,8)
  assert.equal(new Set(tasti.map(a=>a.z)).size,4)
}
for(const s of [.8,1]){
  const {p,terra}=verifica((C,M)=>diffusore(C,M,0,0,0,0,s),[1900,1200])
  assert.equal(terra.mobili.length,1)
  assert.equal(terra.mobili[0].tipo,'cassa')
  assert.equal(terra.mobili[0].s,s)
  for(const a of p){
    assert.ok(Math.abs(a.x)<.35*s && Math.abs(a.z)<.31*s && a.y>=0 && a.y<=1.04*s+.000001)
  }
  for(let i=0;i<p.length;i+=3){
    const [a,b,c]=p.slice(i,i+3)
    if(Math.max(a.y,b.y,c.y)<.027)assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).y< -1e-7,'pezzo rimasto a terra')
  }
}
