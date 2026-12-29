// Riproduce il cambio di orologio visto sul Mac 52436040048.
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {OROLOGIO} from './orologio.js'
const h=1000/60
function misura(scarto,ancora) {
  let prossimo
  const w={performance:{now:()=>2000+scarto},requestAnimationFrame:f=>{prossimo=f},__s:{scena:{disegna(){}}}}
  w.window=w
  runInNewContext('('+OROLOGIO.toString()+')()',w)
  const orari=[]
  function ciclo(t){orari.push([t,w.performance.now()]);w.requestAnimationFrame(ciclo)}
  w.requestAnimationFrame(ciclo)
  prossimo(2000)
  w.unPasso(ancora?orari[0][1]:undefined)
  w.corri(4)
  w.unPasso()
  assert.equal(orari.length,243)
  for(let i=1;i<orari.length;i++){
    const [frame,t]=orari[i], [f0,t0]=orari[i-1]
    assert(Math.abs(frame-f0-h)<1e-8)
    if(i>1||ancora)assert(Math.abs(t-t0-h)<1e-8)
    if(!ancora)assert.equal(frame,t)
  }
  return orari[1][1]-orari[0][1]
}
const ritardo=99.03333333338378+h
const vecchio=misura(ritardo,false)
assert(Math.abs(vecchio+99.03333333338378)<1e-8)
for(const ritardo of [0,1,16,30,85,200,750])misura(ritardo,true)
console.log('Passo iniziale in ms',vecchio,'con ancoraggio',misura(ritardo,true))
