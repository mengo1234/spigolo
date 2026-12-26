// Accessori meccanici fusi nella geometria dell'attacco.
// La leva e il cricchetto ereditano l'apertura della parte su cui sono montati.
import * as THREE from 'three'
import { COSA as C } from './attrezzi-forme.js'

const grafite = 0x222933, acciaio = 0xabb4be, incavo = 0x090d12

export function taratura(o,largo,q,c2) {
  if(o.livello===2) return
  const y=.0895-q
  // Indice di precarico rosso, scala impressa sotto il vetrino e bordo di tenuta.
  for(const s of [-1,1]) {
    o.scatola(.0016,.0023,.012,C.gomma,grafite,s*.00725,y-.00073,-.236)
    o.scatola(.014,.0023,.0015,C.gomma,grafite,0,y-.00073,-.236+s*.0051)
  }
  if(!o.livello) for(let j=-2;j<=2;j++) {
    o.scatola(j===0 ? .0013 : .00068,.00028,j===0 ? .0077 : .0025,C.vernice,j===0 ? 0xb21611 : incavo,j*.00235,y+.00005,-.236+(j===0 ? 0 : .0023))
  }
  for(const s of [-1,1]){
    // Spallamenti laterali della cassa. Il perno si infila nella ganascia.
    o.entro(s*.0325*largo,.063-q,-.232,-.14,0,0,()=>{
      o.scatola(.009,.028,.052,C.plastica,grafite,0,0,0,0,0,0,.004)
      o.scatola(.003,.012,.043,C.vernice,c2,s*.004,0,.002,0,0,0,.0014)
      o.tondo([0,0,.011],[s*.007,0,.011],.009,C.gomma,incavo,14)
      o.tondo([s*.006,0,.011],[s*.008,0,.011],.0068,C.metallo,acciaio,14,.0057)
      o.tondo([s*.007,0,.011],[s*.0083,0,.011],.0032,C.gomma,incavo,6)
    })
    o.filo([[.012*s,.074-q,-.268],[.018*s,.081-q,-.25],[.023*s,.084-q,-.227],[.021*s,.082-q,-.209]],.0026,C.plastica,0x444c57,{passi:11})
    if(!o.livello) o.vite(.021*s,.084-q,-.228,.004)
  }
}

export function talloniera(o,largo,c2) {
  if(o.livello===2) return
  for(const s of [-1,1]) {
    const x=s*.03*largo
    o.entro(x,.073,.22,0,0,0,()=>{
      o.scatola(.012,.036,.035,C.plastica,grafite,0,0,0,0,0,0,.005)
      o.scatola(.009,.035,.01,C.vernice,c2,.003*s,0,.008,-.25,0,0,.002)
      o.tondo([0,0,-.004],[s*.009,0,-.004],.011,C.gomma,incavo,16)
      o.tondo([s*.0075,0,-.004],[s*.010,0,-.004],.0083,C.metallo,acciaio,16,.0073)
      o.tondo([s*.0095,0,-.004],[s*.0103,0,-.004],.0042,C.gomma,incavo,6)
    })
  }
}

// Appoggio della punta del bastone, con bordo rialzato, e spalle antiscivolo.
export function appoggio(o,largo) {
  if(o.livello===2) return
  o.metti(new THREE.TorusGeometry(.01145,.0018,6,20),C.metallo,0x7d8893,0,.0063,.055,Math.PI/2)
  if(!o.livello) o.metti(new THREE.TorusGeometry(.0062,.00078,4,14),C.gomma,0x30363c,0,.0073,.055,Math.PI/2)
  for(const s of [-1,1]) {
    const x=s*.019*largo
    o.corpo([[-.011,.001,.002,.006,x*.63],[.004,.0033,.003,.009,x],[.036,.0037,.003,.009,x],[.058,.003,.003,.008,x*.95],[.073,.0014,.002,.006,x*.53]],C.plastica,grafite,{e:.43,lati:8})
    if(!o.livello) o.vite(x,.008,.003,.0034)
  }
}

export function cinghia(o,S,telo,tc,mezzaT,spessa,aCric) {
  if(o.livello===2) return
  for(let i=0;i<4;i++) {
    const aletta=(u,v)=>{
      const a=1.09+.286*i+.159*v+.13*Math.abs(2*u-1)
      return [tc(a)+(2*u-1)*mezzaT(a)*.44,a]
    }
    telo(o,S,aletta,8,4,spessa+.004,C.gomma,grafite,{fondo:spessa+.0015,orlo:.002})
  }
  o.sopra(S.qui(tc(aCric),aCric,spessa+.003),()=>{
    o.entro(-.004,.0125,0,0,0,.16,()=>{
      o.scatola(.023,.002,.013,C.gomma,incavo,.014,.0027,0)
      for(const i of [-1,0,1]) o.scatola(.0025,.0016,.011,C.gomma,0x454c54,.014+i*.006,.004,0)
      if(!o.livello) o.vite(-.001,.002,0,.0036)
    })
  })
}

// Attacco leggero da salita. Due molle di ritorno sui perni del puntale
// e denti di presa sull'alzatacco orientati trasversalmente allo scarpone.
export function puntalini(o,b,c2) {
  if(o.livello===2) return
  const fine = !o.livello
  for(const s of [-1,1]) {
    const x=s*.017
    const spire = Array.from({length:41},(_,j)=>{
      const a=j*Math.PI/4, t=j/40
      return [x+.006*Math.cos(a),b+.008+t*.001+.006*Math.sin(a),-.19-.021*t]
    })
    o.filo(spire,.00135,C.metallo,0xd4dae1,{lati:5,passi:40})
    for(const z of [-.189,-.212]) o.tondo([x,b+.008,z],[x,b+.008,z-.002],.0078,C.plastica,grafite,10)
    if(fine){
      o.vite(s*.019,b,-.151,.0035)
      o.vite(s*.014,b,.262,.0035)
    }
  }
  o.entro(0,b+.012,-.2,-.5,0,0,()=>{
    o.scatola(.017,.0025,.036,C.gomma,incavo,0,.004,-.034)
    for(const z of [-.044,-.035,-.026]) o.scatola(.014,.0016,.003,C.plastica,0x596068,0,.0056,z)
  })
  o.entro(0,b+.06,.225,.12,0,0,()=>{
    o.tondo([-.021,.001,-.012],[.021,.001,-.012],.0037,C.metallo,acciaio,12)
    for(const z of [-.006,.002,.01]) o.scatola(.022,.0026,.0035,C.gomma,0x575e68,0,.010,z)
    if(fine) for(const s of [-1,1]) o.scatola(.003,.002,.023,C.vernice,c2,.011*s,.0098,.002)
  })
  for(const y of [.015,.048]) o.metti(new THREE.TorusGeometry(.0207,.00155,5,20),C.metallo,0x68717e,0,b+y,.222,Math.PI/2)
}
