import { COSA as C } from './attrezzi-forme.js'

// Profilo della testa tornita: raggio, quota, normale radiale e assiale,
// occlusione al fondo del foro, raggio misurato all'apotema dell'esagono.
const SCI = [
  [1,-.38,1,0,.46],[1,-.134,Math.sin(1.23),Math.cos(1.23),.96],
  [.895,-.016,Math.sin(.36),Math.cos(.36),1],[.83,0,0,1,1],
  [.454,0,0,1,.93,true],[.375,-.081,-Math.sin(1.16),Math.cos(1.16),.52,true],
  [.375,-.215,-1,0,.055,true],[.375,-.215,0,1,.028,true],
]
const TAVOLA = [
  [1,0,.91,.42,.55],[.86,.8,.42,.91,.9],[.76,1,0,1,1],
  [.47*.866,1,-.28,.96,.78,true],[.4*.866,.51,-.78,.63,.11,true],
]
const RIDOTTA = [TAVOLA[0],TAVOLA[2],TAVOLA[3],TAVOLA[4]]

// Nel piano XY con apertura verso +Z. Le UV sono coordinate in metri sul disco.
function tornisci(o,profilo,r,h,n,gambo=0) {
  const sci=profilo===SCI, P=[],N=[],I=[],U=[],luce=[]
  for(const [j,[rho,quota,nr,nz,ao,cava]] of profilo.entries()) {
    for(let i=0;i<n;i++) {
      const t=i*Math.PI*2/n,c=Math.cos(t),s=Math.sin(t)
      const fianco=(Math.floor(i*6/n)+.5)*Math.PI/3
      const d=cava ? r*rho/Math.cos(t-fianco) : r*rho
      P.push(d*c,d*s,!j && gambo ? -gambo : quota*h)
      U.push(d*c,(sci?1:-1)*d*s)
      N.push(nr*c,nr*s,nz)
      luce.push(ao)
      if(!j || sci && j===profilo.length-1) continue
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
      I.push(a,b,a+n,b,b+n,a+n)
    }
  }
  const fondo=(profilo.length-1)*n
  for(let i=2;i<n;i++) I.push(fondo,fondo+i-1,fondo+i)
  const da=o.C.length
  // La tavola somma altre 20 unità al termine dell'assemblaggio.
  o.aggiungi(P,N,I,C.metallo,sci?0xb7c2cf:0xd1d6dc,U,luce.map(()=>sci?40:20))
  for(let i=0;i<luce.length;i++) for(let c=0;c<3;c++) o.C[da+3*i+c]*=luce[i]
}

export function brugola(o,x,y,z,r,verso,diametro=12,gambo=0) {
  if(o.fino) diametro=18 // tonda anche da un palmo: le facce si contavano
  o.entro(x,y,z,verso==='su' ? -Math.PI/2 : 0,verso==='su' ? 0 : verso*Math.PI/2,0,
    ()=>tornisci(o,SCI,r,r,diametro,gambo))
}

export function brugolaTavola(o,x,y,z,r,h,rx=0,rz=0) {
  if(o.livello===2) return
  o.entro(x,y,z,rx,0,rz,()=>o.entro(0,0,0,-Math.PI/2,0,0,
    ()=>tornisci(o,o.livello?RIDOTTA:TAVOLA,r,h,o.livello?6:o.fino?18:12)))
}
