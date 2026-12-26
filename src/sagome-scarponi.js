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
  for(const s of due) {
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
