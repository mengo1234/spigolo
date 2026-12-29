// Battistrada del giocatore. Quote in metri, punta verso -Z.
// Ogni riga indica centro lungo la scarpa, numero di tasselli e larghezza.
import { COSA } from './attrezzi-forme.js'

const sci = [[-.126,3,.021],[-.108,3,.022],[-.09,3,.022],[-.072,3,.021],[.092,3,.019]]
const tavola = [[-.138,3,.023],[-.116,4,.0215],[-.094,4,.022],[-.072,4,.0215],
  [-.05,3,.027],[.044,3,.024],[.066,3,.024],[.088,3,.0235],[.109,3,.02]]

// Tre anelli ottagonali, stesso numero di triangoli della scatola smussata.
// L'impronta è piana. Il fianco si allarga verso la radice annegata nella
// suola. Lo spigolo obliquo cambia verso tra avampiede e tallone.
function tassello(o,x,y,z,w,d,pendenza,radice,colore) {
  const P=[],N=[],U=[],I=[],Q=[]
  const punti=[[-.72,-1],[.72,-1],[1,-.56],[1,.56],[.72,1],[-.72,1],[-1,.56],[-1,-.56]]
  for (const [scala,h] of [[.82,0],[.96,.00145],[1,radice]]) {
    for (const [u,v] of punti) {
      const dx=u*w*.5*scala, dz=v*d*.5*scala+pendenza*dx
      P.push(x+dx,y+h,z+dz)
      U.push(x+dx,z+dz)
      Q.push(h===radice ? 1 : 0)
      if (!h) N.push(0,-1,0)
      else {
        const a=Math.sign(u)*(Math.abs(u)===1 ? 1 : .35)
        const b=Math.sign(v)*(Math.abs(v)===1 ? 1 : .28)
        N.push(a-b*pendenza,-.09,b)
      }
    }
  }
  for(let i=0;i<8;i++) {
    const j=(i+1)%8
    for(const k of [0,8]) I.push(k+i,k+i+8,k+j+8,k+i,k+j+8,k+j)
    if(i>0 && i<7) I.push(0,i,j,16,16+j,16+i)
  }
  o.aggiungi(P,N,I,COSA.gomma,colore,U,Q)
}

export function battistrada(o,morbido,lato,y,colore) {
  for(const [z,n,w] of morbido ? tavola : sci) {
    const centro=morbido ? -lato*.0045*Math.max(0,(-z-.05)/.12) : 0
    for(let i=0;i<n;i++) {
      const k=i-(n-1)/2, x=centro+k*w*(morbido ? 1.17 : 1.22)
      if (!morbido && o.densita!=null && o.densita<.5) {
        // Il paio posato usa la versione compatta dello stampo.
        o.scatola(w,.006,.0115,COSA.gomma,colore,x,y+.0035,z,0,0,0,.0016)
        continue
      }
      const pendenza=Math.sign(k*z)*(morbido ? .27 : .19)
      const radice=morbido ? .010 : .011
      tassello(o,x,y,z,w,morbido ? .013 : .011,pendenza,radice,colore)
    }
  }
}
