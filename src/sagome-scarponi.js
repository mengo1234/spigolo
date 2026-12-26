// Costole stampate sullo scafo e pelle ribattuta sullo scarponcino.
// Ogni inserto segue le sezioni della forma originale e ne eredita i pesi delle ossa.
import * as THREE from 'three'
import { COSA as C } from './attrezzi-forme.js'

const bordato = { orlo: .003, fondo: .0006 }
const spalla = (s, a) => s > 0 ? a : Math.PI - a
const due = [-1, 1]

export function scafo(o, S, D, telo) {
  if (o.livello === 2) return
  const metallo = D.gara ? 0x858c95 : 0x4c5560
  for (const s of due) {
    // Talloniera biforcata. Lascia libero il marchio sul fianco e sale verso il perno.
    const guscio = (u, v) => [5.92 + 2.92*u + (.62 - .94*u)*v, spalla(s, -.67 + .14*u + v*(.24 + .62*Math.sin(1.95*u)))]
    telo(o, S, guscio, 13, 7, .0045, C.plastica, D.scuro, bordato)
    telo(o, S, (u,v)=>guscio(.055+.9*u, .18 + .63*v), 11, 5, .0052, C.vernice, metallo, { orlo:.004, fondo:.002 })
    telo(o, S, (u,v)=>guscio(.08+.8*u, .25 + (.24-.15*u)*v), 10, 3, .00585, C.vernice, D.acceso, { orlo:.001, fondo:.0041 })
    if (!o.livello) for (let i=0;i<3;i++) {
      telo(o, S, (u,v)=>guscio(.49+.113*i+.074*u-.093*v, .43+.44*v), 3, 5, .0068, C.gomma, D.scuro, { orlo:.002, fondo:.004 })
    }
    // Bordo di protezione sopra la suola fino al primo gancio.
    telo(o, S, (u,v)=>[.38 + 2.77*u + .32*v, spalla(s, -.48 + .18*v + .23*Math.sin(Math.PI*u))], 11, 3, .0028, C.gomma, D.scuro, bordato)
  }
  for(const t of D.tondo ? [1.32,1.76] : [.98,1.33,1.68]) {
    telo(o, S, (u,v)=>[t + .21*u - .26*Math.sin(Math.PI*v), .27 + 2.6*v], 3, 14, .0031, C.gomma, metallo, { orlo:.001, fondo:.0008 })
  }
}

export function snodi(o, K, D, telo) {
  if (o.livello === 2) return
  for(const s of due) {
    // Doppio ponte tra la spina dorsale del gambale e la boccola. Il vuoto
    // triangolare tra le due razze lascia leggere la plastica sottostante.
    for(const alto of [0,1]) {
      const costa = (u,v) => [1.05 + .49*v + u*(.24 + .17*v) + alto*(.62 + 1.65*u*u), spalla(s, -.06 - 1.35*u - .1*v)]
      telo(o, K, costa, 13, 5, .0089, C.guscio, D.scuro, { orlo:.0032, fondo:.003 })
      telo(o, K, (u,v)=>costa(.18+.78*u,.25+.5*v), 10, 3, .00975, C.vernice, alto ? D.acceso : D.guscio, { orlo:.0015, fondo:.007 })
    }
    o.sopra(K.qui(1.75, spalla(s,0)),()=>{
      // La ghiera cava circonda il mozzo originale su un appoggio conico.
      o.metti(new THREE.CylinderGeometry(.0218,.025,.006,24), C.plastica, D.scuro, 0,.003,0)
      o.metti(new THREE.TorusGeometry(.018,.00135,5,24), C.metallo, 0x8994a1, 0,.006,0,Math.PI/2)
      if(!o.livello) for(let j=-2;j<=2;j++) {
        const a = j*.33
        o.scatola(.0031,.00085,.0014,C.vernice,j===0 ? D.acceso : 0xc3cbd2,.02045*Math.cos(a),.0063,.02045*Math.sin(a),0,-a,0,0)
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
  for(const t of D.linguettone ? [2.91,3.2,4.35,4.66,4.97,6.52] : [4.42,4.68,4.94]){
    const costa=(u,v)=>[t+.118*u-.14*Math.sin(Math.PI*v),Math.PI/2+b*(1.4*v-.7)]
    telo(o,S,costa,3,7,.0038,C.gomma,D.linguettone ? D.scuro : D.gara ? D.acceso : D.gambale,
      {orlo:.0013,fondo:.0019})
  }
  // Il bordo in gomma abbraccia il puntale. Sui lati si assottiglia verso
  // il primo gancio senza coprire la scritta sul fianco.
  for(const s of due) {
    const labbro=(u,v)=>[.24+3.44*u,spalla(s,-.30+u*.36+.13*Math.sin(u*Math.PI)+v*(.34-.18*u))]
    telo(o,S,labbro,17,5,.004,C.gomma,D.scuro,{orlo:.004,fondo:.0012})
    telo(o,S,(u,v)=>labbro(.08+.88*u,.49+.27*v),15,3,.00465,C.vernice,D.acceso,{orlo:.001,fondo:.0031})
  }
}

// Chiusura a strappo con risvolto cucito, due morsetti e un passante
// metallico in cui si vede il ritorno del nastro.
export function collare(o,K,D,telo) {
  if(!o.livello) for(const s of due) {
    // Stampaggio sul lato del gambale, sagomato attorno alla boccola.
    const costa=(u,v)=>[2.26+2.53*u+.32*v,spalla(s,-.08-.33*u+v*(.18+.44*u))]
    telo(o,K,costa,12,6,.0063,C.guscio,D.gambale,{orlo:.004,fondo:.0038,gonfio:.0011})
    telo(o,K,(u,v)=>costa(.11+.83*u,.44+.29*v),11,3,.0075,C.vernice,D.scuro,{orlo:.001,fondo:.0057})
  }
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
    const k=1-ombra+bordo-usura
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

export function stringicavo(o,S,t,a,r) {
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
  o.sopra(S.qui(t,a,.0022),()=>{
    o.tondo([0,.0131,0],[0,.0138,0],.48*r,C.plastica,0x262b35,o.livello ? 11 : 17)
    o.tondo([0,.0137,0],[0,.0145,0],.20*r,C.metallo,0xb0b6bb,6)
    if(!o.livello)o.scatola(.0031,.0006,.00085,C.gomma,0x292c30,0,.0145,0,0,.8,0,.00016)
  })
}
