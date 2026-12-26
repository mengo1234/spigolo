import { COSA as C } from './attrezzi-forme.js'

// Profilo sul piano locale XY, apertura verso +Z. Tre campioni per lato
// dell'impronta, con facce piane dentro ed esterno arrotondato dal tornio.
export function brugola(o,x,y,z,r,verso,diametro=18) {
  const P=[],N=[],I=[],U=[],luce=[]
  const n=diametro, angolo=Math.PI*2/n
  function cerchio(raggio,h,ang,cava,ao) {
    for(let i=0;i<n;i++) {
      const t=i*angolo,c=Math.cos(t),s=Math.sin(t)
      const fianco=(Math.floor(i*6/n)+.5)*Math.PI/3
      const d=cava ? r*raggio/Math.cos(t-fianco) : r*raggio
      P.push(d*c,d*s,h*r)
      U.push(d*c,d*s)
      N.push(Math.sin(ang)*c,Math.sin(ang)*s,Math.cos(ang))
      luce.push(ao)
    }
  }
  function unisci() {
    const k=luce.length-2*n
    for(let i=0;i<n;i++){
      const a=k+i,b=k+(i+1)%n
      I.push(a,b,a+n,b,b+n,a+n)
    }
  }
  cerchio(1,-.38,1.57,false,.46)
  cerchio(1,-.134,1.23,false,.96); unisci()
  cerchio(.895,-.016,.36,false,1); unisci()
  cerchio(.83,0,0,false,1); unisci()
  cerchio(.454,0,0,true,.93); unisci()
  cerchio(.375,-.081,-1.16,true,.52); unisci()
  cerchio(.375,-.215,-1.57,true,.055); unisci()
  const e=luce.length
  cerchio(.375,-.215,0,true,.028)
  for(let i=2;i<n;i++) I.push(e,e+i-1,e+i)
  const da=o.C.length
  o.entro(x,y,z,verso==='su' ? -Math.PI/2 : 0,verso==='su' ? 0 : verso*Math.PI/2,0,
    ()=>o.aggiungi(P,N,I,C.metallo,0xb7c2cf,U,luce.map(()=>40)))
  for(let i=0;i<luce.length;i++) for(let c=0;c<3;c++) o.C[da+3*i+c]*=luce[i]
}
