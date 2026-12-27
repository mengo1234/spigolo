// node prove/volo-sci.mjs [folletto|cresta|…] [fianco|rotola|…]
// Sci e scarponi del giocatore a 60 Hz. Misura l'orientamento reale della
// lamina anche durante lo sgancio e la ripresa sotto lo scarpone.
import { tu, posaIdeale } from './giocatore-nodo.mjs'
import { Quaternion, Vector3 } from 'three'
import { aTerra, cadi, posaCaduta } from '../src/caduta.js'
import { flette, FLETTE, taglio } from '../src/attrezzi-forme.js'
import assert from 'node:assert/strict'

const id=process.argv[2]||'folletto', dt=1/60
tu.attrezzi.veste({sci:id,scarponi:id==='folletto'?'s-folletto':'s-cresta'})
assert.equal(tu.attrezzi.id,id)
const F=tu.attrezzi.F, pezzo=new Vector3()
if(id==='folletto')assert(Math.abs(F.avanti+F.dietro-1.55)<1e-6)
const mondo={altezza:()=>0,normale:()=>new Vector3(0,1,0)}
const modi=process.argv[3]?[process.argv[3]]:['fianco','capriola','volo','schiaffo','rotola','trottola','stella','schienata']
let massimo=0, fotogrammi=0, minimo=0
for(const modo of modi){
  let salto=0, sotto=0, dove='', liberi=0
  for(const lato of [-1,1]){
    const d={modo,mondo,cade:true,v:19,rotta:0,spigolo:0,x:0,z:0,eventi:[],
      tonfo:{t:0,vn:10,soffice:0,storto:.7,gambe:.7}}
    const caso=Math.random
    try { Math.random=()=>.06; cadi(d,'atterraggio',lato) }
    finally { Math.random=caso }
    assert.equal(d.caduta.sci.length,2)
    const prima=[new Quaternion(),new Quaternion()], via=[0,0]
    for(let j=1;j<=600&&d.caduta;j++){
      aTerra(d,dt)
      const p=posaCaduta(posaIdeale(0),d.caduta)
      p.tempo=++fotogrammi*dt
      tu.applica(p)
      tu.colloca(d.x,d.z,mondo,d.rotta)
      for(let i=0;i<2;i++){
        const w=p.caduto?.sganci[i]??0
        const lama=tu.piedi[i].userData.lama
        const q=lama.getWorldQuaternion(new Quaternion())
        if(j>1 && (w>0 || via[i]>0)){
          const gradi=q.angleTo(prima[i])*180/Math.PI
          assert(Number.isFinite(gradi))
          if(gradi>salto){
            salto=gradi
            dove=`lato ${lato}, piede ${i}, fotogramma ${j}, sgancio ${w.toFixed(3)}`
          }
          // I pattini dei freni possono affondare. Controlla la sola lamina.
          for(const z of [-F.avanti,-F.tocca[0],0,F.tocca[1],F.dietro]){
            const t=taglio(F,z)
            const y=t.y+FLETTE*flette(F,z)*lama.morphTargetInfluences[+(z>0)]
            for(const x of [-t.w,t.w]){
              pezzo.set(x,y,z).applyMatrix4(lama.matrixWorld)
              sotto=Math.min(sotto,pezzo.y-mondo.altezza(pezzo.x,pezzo.z))
            }
          }
        }
        if(w===1)liberi++
        prima[i].copy(q)
        via[i]=w
      }
    }
    assert(!d.caduta,'caduta non conclusa')
  }
  assert(liberi>0)
  massimo=Math.max(massimo,salto)
  minimo=Math.min(minimo,sotto)
  console.log(id,modo,salto.toFixed(1)+'° in un frame',dove,'minimo',Math.round(sotto*1000),'mm')
}
console.log(fotogrammi,'fotogrammi a 60 Hz')
assert(massimo<40,'lo sci ha cambiato bruscamente verso durante il volo')
assert(minimo>-.025,'la lamina sprofonda durante lo sgancio')
