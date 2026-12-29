// node prove/flessione-pista.mjs [--misura] — in mm, nel riferimento solidale alla pista del figurante.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { sciatore } from './figurante-pista.mjs'
import { centroPresa } from './centro-presa.mjs'
import { arcoPista } from './arco-pista.mjs'
import { Cervello } from '../src/cervello.js'
import { AltriSciatori } from '../src/gente-pista.js'
import { sceltaGente, pianoSuola } from '../src/attrezzi-gente.js'

const V=()=>new Vector3(),mente=new Cervello(null,null)
const misure=[],misura=process.argv.includes('--misura')
const arti=['Calf','Foot','Hand']
function prova(i,liv,tipo,fps,vel,caso='piano') {
  const curva=caso==='curva'||caso==='frena',salto=caso==='salto'
  const {n,o,vai}=sciatore(i,liv,false,tipo)
  const {P}=o,dt=1/fps
  if(salto)n.tipo='giocoliere'
  n.vc=vel
  n.spinta=liv===2&&!curva ? 1 : 0
  n.maglie.push(...[0,1].map(()=>({morphTargetInfluences:[]})))
  const A=AltriSciatori.prototype
  const quota=pianoSuola(sceltaGente(i*5+2).sci)
  const presa=V(),aggancio=V(),anca=V(),gamba=V(),stinco=V()
  const t0=[0,0,0],max=[0,0,0],f0=[0,0,0]
  let minima=1,errore=0,polso=0,flessione=0,contatti=0
  const gambe=()=>['L_','R_'].map(lato=>arti.map(osso=>P.punto(V(),lato+osso)))
  // Stessa decisione presa in 16 momenti dell'intero ciclo, su entrambe le gambe.
  for(let f=0;f<16;f++){
    Object.assign(n,{stato:'scia',salto:null,gesto:null,alto:0,molla:0})
    let prima
    for(let j=-fps;j<=Math.ceil(.4*fps);j++){
      if(j===0){
        if(salto)n.salto={t:0,su:.97,giro:0,posa:['sbraccia','esulta','afferra'][f%3]}
        else n.stato='arriva'
      }
      // Resta meno di una lunghezza di sci per arrivare al punto di sosta.
      if(caso==='frena' && j===Math.ceil(fps*.10)) n.stato='frena'
      if(n.salto)mente.salta(n,dt)
      if(curva) {
        const a=arcoPista(liv,j*dt+f*2.4/16,.92)
        Object.assign(n,a.n)
        A.muovi(n,...a.mosse)
      } else {
        const g=.5*n.spinta*Math.sin(7*j*dt+i)
        A.muovi(n,0,0,0,n.molla,{condD:Math.max(g,0),condS:Math.max(-g,0)})
      }
      vai(dt,j%5===0?18:3)
      if(n.alto>0)assert(!o.passo.presa&&!o.passo.piantato&&!o.passo.w,'Spinta in volo')
      if(j===-fps&&!curva)o.passo.fase=f/16
      if(j===-1&&!curva)assert(o.passo.w>.95,'Pattinata iniziale assente')
      if(j< -2)continue
      const adesso=gambe()
      if(prima){
        minima=Math.min(minima,adesso[0][0].distanceTo(adesso[1][0]))
        for(const [h,[ginocchio,caviglia]] of adesso.entries()){
          for(let k=0;k<arti.length;k++){
            const mm=adesso[h][k].distanceTo(prima[h][k])*1000
            if(j===-1)f0[k]=Math.max(f0[k],mm)
            if(!j)t0[k]=Math.max(t0[k],mm)
            if(j>=0)max[k]=Math.max(max[k],mm)
          }
          P.punto(anca,h?'R_Thigh':'L_Thigh')
          const piega=gamba.subVectors(ginocchio,anca).angleTo(stinco.subVectors(caviglia,ginocchio))
          flessione=Math.max(flessione,piega*180/Math.PI)
          aggancio.set(0,P.L.caviglia*P.scala+quota,-.03).applyMatrix4(o.sci.m[h])
          errore=Math.max(errore,aggancio.distanceTo(caviglia))
          polso=Math.max(polso,aggancio.setFromMatrixPosition(o.aste.m[h]).distanceTo(centroPresa(P,o.k,h,presa)))
          contatti++
        }
      }
      prima=adesso
    }
    assert.equal(o.passo.w,0)
    assert(!o.passo.presa&&!o.passo.piantato&&!o.passo.arco)
  }
  const mm=a=>a.map(x=>+x.toFixed(1)).join(' / ')
  misure.push({i,fps,vel,caso,prima:mm(f0),cambio:mm(t0),max:mm(max),ginocchia:Math.round(minima*1000),flessione:Math.round(flessione),errore:+(errore*1000).toFixed(5),polso:+(polso*1000).toFixed(5),contatti})
  if(misura)return
  assert(errore<.001&&polso<.001,'Presa o scarpone disallineati')
  // Il ginocchio ora si misura dalla riga anca-piede e nella pattinata passa più vicino all'altro: 230 mm fra i centri.
  // Al ginocchio i calzoni sono larghi 153 mm, quindi fra le due stoffe restano circa 8 cm; sotto 220 si torna a guardare.
  assert(minima>.22&&flessione<(salto?140:110),'Ginocchia troppo vicine o piegate')
  assert(t0[0]*fps<1550&&t0[1]*fps<1750&&t0[2]*fps<4900,'Scatto nel cambio di stato')
  // Dopo il raccordo il salto richiede una distensione rapida, prima che le aste si allarghino.
  assert(max[0]*fps<(salto?3100:1550)&&max[1]*fps<1750&&max[2]*fps<4900,'Scatto di un arto nel rientro')
}
prova(6,1,'sciatore',60,3.2)
prova(21,2,'sciatrice',30,4.7)
prova(4,2,'sciatrice',120,2.4)
prova(4,2,'sciatore',60,10,'curva')
prova(6,2,'sciatore',60,5.4,'salto')
for(const fps of [30,60,120])prova(4,2,'sciatore',fps,10,'frena')
console.log('Spostamenti per fotogramma in mm, ginocchio / caviglia / polso')
console.table(misure)
