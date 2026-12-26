// Costole stampate sullo scafo e pelle ribattuta sullo scarponcino.
// Ogni inserto segue le sezioni della forma originale e ne eredita i pesi delle ossa.
import * as THREE from 'three'
import { ombra as contatto } from './ombre-scarponi.js'
import { COSA as C } from './attrezzi-forme.js'

const bordato = { orlo: .003, fondo: .0006 }
const spalla = (s, a) => s > 0 ? a : Math.PI - a
const due = [-1, 1]

export function scafo(o, S, D, telo) {
  if (o.livello === 2) return
  // Uno scafo da gara è un getto solo: i rinforzi sono spessori della stessa
  // plastica, che si leggono per come girano la luce e non per il colore.
  const morbida = { orlo:.0062, fondo:.0002 }
  for (const s of due) {
    // La costola che porta il carico: dal perno scende in avanti fino alla
    // pianta e si perde prima del puntale.
    const braccio = (u,v) => [7.35 - 4.15*u + .55*v*(1-u), spalla(s, .56 - .50*u - .16*Math.sin(Math.PI*u) + (.33 - .20*u)*v)]
    // Fra la costola e la patta la plastica è più morbida, stampata in un secondo colore: lì lo scarpone si apre per infilare il piede.
    if (D.inserto !== undefined) telo(o, S, (u,v) => { const t = 2.55 + 4.75*u; return [t + .35*v, spalla(s, .60 - .34*(1-u) + (1.20 - .60 + .34*(1-u))*v)] }, 30, 14, .0019, C.plastica, D.inserto, { orlo:.0008, fondo:-.0012 })
    if (!D.linguettone && !D.nervi && !D.tondo) telo(o, S, braccio, 24, 8, .0030, C.guscio, D.gara ? 0x141518 : D.guscio, morbida)
    // La seconda abbraccia il calcagno sotto il gambale.
    telo(o, S, (u,v) => [7.55 + 1.95*u + .3*v, spalla(s, .34 - .80*u + (.27 - .09*u)*v)], 14, 6, .0028, C.guscio, D.tallone ?? D.guscio, morbida)
    // Scalino continuo sopra la suola: chiude il guscio sul risalto.
    telo(o, S, (u,v) => [.25 + 8.3*u, spalla(s, -.80 + .20*v)], 30, 4, .0020, C.guscio, D.guscio, { orlo:.0035, fondo:.0002 })
  }
}

export function snodi(o, K, D, telo) {
  if (o.livello === 2) return
  for(const s of due) {
    // Attorno al perno la plastica è più spessa, e da lì una costa sale
    // dietro fino allo spoiler: è quella che rende rigido il gambale.
    telo(o, K, (u,v)=>[1.02 + 2.0*u + .10*Math.sin(Math.PI*v), spalla(s,-.27 - .50*u + (.54 - .22*u)*v)], 14, 8, .0062, C.guscio, D.gambale, {orlo:.0075,fondo:.0030})
    o.sopra(K.qui(1.75, spalla(s,0)),()=>{
      // Bussola e rondella del perno, in misura vera: 28 mm in tutto.
      o.metti(new THREE.CylinderGeometry(.0132,.0146,.0060,26), C.plastica, D.scuro, 0,.0030,0)
      if(!o.livello) {
        o.metti(new THREE.TorusGeometry(.0116,.0007,5,26), C.metallo, 0x8994a1, 0,.0060,0,Math.PI/2)
        // Le tacche della regolazione laterale.
        for(let j=-1;j<=1;j++) o.scatola(.0019,.0007,.0007,C.vernice,j===0 ? D.acceso : 0xc3cbd2,.0124*Math.cos(j*.3-1.57),.0061,.0124*Math.sin(j*.3-1.57),0,-(j*.3-1.57),0,0)
      }
    })
  }
}

export function tomaia(o, S, D, telo) {
  if(o.livello===2) return
  const filo = D.lacci ?? D.rotella?.[0] ?? D.suola
  // Rinforzo in due spessori e guardolo impunturato. La curva è dentro
  // il profilo dei passanti della fascia anteriore dell'attacco.
  const punta=(u,v)=>[1.13+.54*u+.17*Math.cos(v*6.283),-.32+v*(Math.PI+.64)]
  telo(o,S,punta,5,28,.0029,C.gomma,D.scuro,{orlo:.0032,fondo:.0014})
  const curva=v=>S(...punta(.76,v),.00306).toArray()
  o.filo(Array.from({length:27},(_,j)=>curva(j/26)),.0008,C.laccio,filo,{passi:32,lati:4})
  // Un risvolto raccoglie la base della linguetta e i due quartieri.
  // Senza il nastro i rispettivi orli si scoprono sul collo del piede.
  const unione=(u,v)=>{
    const a=-.28+v*(Math.PI+.56)
    // I primi e ultimi campioni scendono quasi verticali sotto il bordo.
    const bordo=o.livello ? 1/3 : 1/5
    const taglio=u===0 || u===1 ? u : .045+.91*(u-bordo)/(1-2*bordo)
    return [2.91+.64*taglio+.16*Math.max(0,Math.sin(a))**4,a]
  }
  telo(o,S,unione,5,36,.00362,C.cuoio,D.scuro,{orlo:.00062,fondo:.0004})
  const impuntura=Array.from({length:32},(_,i)=>S(...unione(.42,.03+.94*i/31),.00375).toArray())
  o.filo(impuntura,.00064,C.laccio,filo,{passi:32,lati:4})
  for(const s of due) {
    soffietti(o,S,D,telo,s)
    // Gli occhielli sono ribattuti su una pattina ondulata di cuoio.
    const pattina=(u,v)=>{
      const t=3.36+8.32*u, largo=.94+.107*Math.sin(Math.PI*u)
      return [t,spalla(s,largo+.337*v+.027*Math.cos(u*17*Math.PI))]
    }
    telo(o,S,pattina,30,5,.00405,C.cuoio,D.scuro,{orlo:.0038,fondo:.0008})
    telo(o,S,(u,v)=>pattina(.019+.962*u,.14+.69*v),25,3,.00445,C.cuoio,D.pelle,
      {orlo:.0028,fondo:.002})
    // Due cuciture passano sul rinforzo e si congiungono sul puntale.
    const bordo=u=>S(...pattina(.045+.91*u,.169),.00468).toArray()
    o.filo(Array.from({length:22},(_,i)=>bordo(i/21)),.00078,C.laccio,filo,{passi:24,lati:4})
    // Pannello sagomato attorno al malleolo. Il bordo sale e torna sotto il laccio.
    const fianco = (u,v)=>[6.22+3.38*u+.44*v-.31*Math.sin(Math.PI*v), spalla(s,-.68+.26*u + v*(.89+.4*u))]
    telo(o,S,fianco,14,9,.0045,C.cuoio,D.scuro,{...bordato,gonfio:.0015})
    const cuscino = (u,v)=>fianco(.07+.85*u,.11+.77*v)
    telo(o,S,cuscino,12,8,.0068,C.cuoio,D.pelle,{orlo:.004,fondo:.003,gonfio:.0017})
    for(let i=0;i<3;i++){
      const piega = (u,v)=>cuscino(.1+.22*i+.25*v+.092*u,.04+.91*v)
      telo(o,S,piega,4,8,.0092,C.cuoio,D.pelle,{orlo:.003,fondo:.0052,gonfio:.001})
    }
    const punto = (u,v,h)=>S(...fianco(u,v),h).toArray()
    if(!o.livello) {
      // Cucitura spezzata, eseguita sul bordo che rimane fuori dall'imbottitura.
      const curva = u=>punto(.049,.1+.8*u,.00585)
      o.filo(Array.from({length:13},(_,i)=>curva(i/12)),.0016,C.cuoio,D.scuro,{passi:14,lati:5})
      for(let j=0;j<10;j++) o.tondo(punto(.049,.1+.08*j,.0072),punto(.049,.152+.08*j,.0072),.00065,C.laccio,filo,4)
    }
    // Due nastri escono da sotto il quartiere e riprendono gli occhielli sul collo.
    for(let i=0;i<2;i++){
      const passante = (u,v)=>[4.64+.81*i+.4*u+.48*v,spalla(s,.245+.91*v)]
      telo(o,S,passante,5,9,.0054,C.stoffa,D.scuro,{orlo:.002,fondo:.0009})
      telo(o,S,(u,v)=>passante(.32+.36*u,.08+.75*v),3,7,.0061,C.stoffa,filo,{orlo:.001,fondo:.004})
    }
    // Guardolo di gomma che risale verso il tallone.
    telo(o,S,(u,v)=>[1.1 + 6.78*u,spalla(s,-.44-.36*u+.22*v+.13*Math.cos(5.8*u))],23,4,.0039,C.gomma,D.scuro,bordato)
  }
}

// Lembo sul collo del piede. Il labbro scuro segna il distacco tra le due
// valve. Sullo scarpone a tre pezzi il soffietto è largo e a costole.
export function linguetta(o,S,D,telo) {
  const b=D.linguettone ? .42 : D.tondo ? .35 : .29
  const collo=(u,v)=>[2.62+4.18*u+.15*Math.cos(v*Math.PI),Math.PI/2+b*(2*v-1)*(.72+.42*u)]
  const tinta=D.linguettone||D.guscio
  telo(o,S,collo,18,8,.00185,C.guscio,tinta,{orlo:.005,fondo:.0004,gonfio:.00055})
  for(const s of D.linguettone ? [0,1] : [1]) {
    const bordo=(u,v)=>collo(.018+.963*u,s ? .89+.16*v : -.05+.16*v)
    telo(o,S,bordo,18,3,.00265,C.plastica,D.scuro,{orlo:.0015,fondo:.0013})
  }
  if(D.linguettone) for(const t of [2.91,3.2,4.35,4.66,4.97,6.52]){
    const costa=(u,v)=>[t+.118*u-.14*Math.sin(Math.PI*v),Math.PI/2+b*(1.4*v-.7)]
    telo(o,S,costa,3,7,.0038,C.gomma,D.scuro,
      {orlo:.0013,fondo:.0019})
  }
}

// Chiusura a strappo con risvolto cucito, due morsetti e un passante
// metallico in cui si vede il ritorno del nastro.
export function collare(o,K,D,telo) {
  const chiusura=(u,v)=>[4.82+.94*u,.31+.77*v+.062*Math.cos(Math.PI*2*u)]
  telo(o,K,chiusura,6,14,.0105,C.stoffa,D.fascia,{orlo:.003,fondo:.0062})
  telo(o,K,(u,v)=>chiusura(.16+.68*u,.11+.045*v),4,3,.0116,C.vernice,D.acceso,
    {orlo:.001,fondo:.010})
  for(const l of [.09,.91]) {
    const punti=Array.from({length:10},(_,i)=>K(...chiusura(l,.04+i*.094),.0108).toArray())
    o.filo(punti,.00075,C.laccio,D.acceso,{lati:4,passi:10})
  }
  o.sopra(K.qui(5.28,.80,.010),()=>{
    for(const l of due) {
      o.scatola(.018,.004,.003,C.metallo,0xb8c1c8,0,.002,l*.018,0,0,0,.0013)
      o.tondo([l*.007,.002,-.018],[l*.007,.002,.018],.0023,C.metallo,0xabafb4,7)
    }
    o.scatola(.008,.003,.031,C.plastica,D.scuro,0,.002,0,0,0,0,.0007)
  })
}

// La luce tra due pannelli arriva meno in profondità. Il bordo piallato
// prende invece luce sul dorso. Si calcola sullo stampo una volta sola.
export function luceScarpa(o) {
  for(let i=0,j=0;i<o.P.length;i+=3,j+=2) {
    const m=o.T[j], q=Math.abs(o.T[j+1])
    if(m===C.stampa||m===C.laccio)continue
    const tessuto=m===C.cuoio||m===C.stoffa, fianco=tessuto||m===C.guscio
    const y=o.P[i+1], z=o.P[i+2]
    const ombra=fianco ? .21*q*q+.17*Math.max(0,-o.N[i+1]) : .085*q*q
    const bordo=fianco ? .085*Math.sin(Math.PI*q) : 0
    const usura=m===C.gomma ? .047*(.5+.5*Math.sin(459*z+73*y)) : 0
    const k=(1-ombra+bordo-usura)*(fianco || m===C.plastica ? contatto(o,i) : 1)
    for(let n=i;n<i+3;n++)o.C[n]*=k
  }
}

// Il risvolto alterna imbottitura e tessuto compresso dalle tre cuciture.
// Lasciamo libera la parte posteriore, a contatto con lo spoiler.
function soffietti(o,S,D,telo,s) {
  for(let k=0;k<3;k++) {
    const forma=(u,v)=>[9.89+.765*(k+u)+.25*Math.sin(Math.PI*v)+.095*v,
      spalla(s,-.27+.11*k+(1.15-.08*k)*v)]
    telo(o,S,forma,5,11,.0032,C.cuoio,D.pelle,{orlo:.008,fondo:.0014,gonfio:.0042})
  }
  const bordo=u=>S(12.32+.14*Math.sin(Math.PI*u),spalla(s,-.39+1.32*u),.0032).toArray()
  o.filo(Array.from({length:13},(_,i)=>bordo(i/12)),.0012,C.laccio,D.scuro,{passi:16,lati:5})
}

export function stringicavo(o,S,t,a) {
  if (o.livello===2)return
  // Il cavo passa nella guaina fino ai passanti della fila esterna.
  const estremi=t>6 ? [7.7,9.6] : [3.8,5.2]
  for(const fine of estremi) {
    const punti=Array.from({length:10},(_,i)=>{
      const u=i/9
      return S(t+(fine-t)*u,a+u*(Math.PI/2-.42-a),.0044+.002*Math.sin(Math.PI*u)).toArray()
    })
    o.filo(punti,.00127,C.gomma,0x30343a,{passi:11,lati:5})
    o.filo(punti.slice(0,5),.00218,C.gomma,0x161b22,{passi:5,lati:5})
  }
}
