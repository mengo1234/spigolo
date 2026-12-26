// Scarpone da tavola per i corpi con le ossa. Il telo, le pressioni sotto
// le fasce e gli assi della forma sono quelli di chi gioca. Si cuce una
// volta per livello, poi si muove con il piede e la tibia della persona.
import { Vector3 } from 'three'
import { superficieMorbida, telo } from './scarponi.js'

export const DISCO=.03
const pi=Math.PI, mezza=pi*.5
function dolce(a,b,x) {
  const t=Math.max(0, Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

export function morbidiGente(liv) {
  const S=superficieMorbida(1), V=[], T=[], fine=liv===0
  // L'attacco e il giocatore hanno la punta verso -Z. Nel piede della
  // gente la punta è a +Z e la caviglia è 30 mm dietro al disco.
  function vertice({x,y,z},tinta,u=0,v=1) {
    // Il collo rientra sotto la ghetta, la pianta resta sulla dima dei
    // tamponi. La linguetta flette dolcemente fra piede e polpaccio.
    const k=dolce(.076,.119,y), alto=dolce(.142,.25,y)
    const w=DISCO-z, g=dolce(.101,.151,y)
    const p=[x*(1-k*(.11+.10*alto)),y,w*(1-k*(w<0 ? .32 : .19))+.011*alto]
    V.push({p,n:[0,0,0],tinta,u,v,w:[1-g,0,g]})
    return V.length-1
  }
  function faccia(a,b,c) {
    const p=V[a].p, q=V[b].p, r=V[c].p
    const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2], X=r[0]-p[0],Y=r[1]-p[1],Z=r[2]-p[2]
    const nx=y*Z-z*Y, ny=z*X-x*Z, nz=x*Y-y*X
    for(const i of [a,b,c]) {
      const n=V[i].n
      n[0]+=nx;n[1]+=ny;n[2]+=nz
    }
    T.push(a,b,c)
  }
  function unisci(a,b,chiuso=true) {
    for(let i=0;i<a.length-(chiuso?0:1);i++) {
      const j=(i+1)%a.length
      faccia(a[i],a[j],b[i])
      faccia(b[i],a[j],b[j])
    }
  }
  function chiudi(a,inizio) {
    for(let j=2;j<a.length;j++)
      if (inizio) faccia(a[0],a[j],a[j-1])
      else faccia(a[0],a[j-1],a[j])
  }

  // La V del cuoio rappresenta la distanza dal bordo cucito.
  const o={livello:0,aggiungi(P,N,I,tinta,c,U,Q) {
    const start=V.length
    for(let i=0;i<Q.length;i++)
      vertice({x:P[3*i],y:P[3*i+1],z:P[3*i+2]},tinta,U[2*i+1],1-.5*Q[i])
    for(let j=0;j<I.length;j+=3) faccia(start+I[j],start+I[j+1],start+I[j+2])
    return start
  }}
  const lati=[24,14,8,5][liv], anelli=[24,14,8,4][liv]
  const giro=(u,v)=>{
    const a=-mezza+2*pi*v, t=14*u-1
    // Intercetta l’orlo della ghetta sulla curva sopra il tallone e
    // sul collo del piede anche con pochi campioni in verticale.
    if(liv===1 && t===4) return [3.65,a]
    if(liv===1 && t===8) return [8.23,a]
    if(liv===1 && t===9) return [8.64,a]
    return [t,a]
  }
  // La tela rientra sotto la mascherina, i quartieri e la linguetta.
  // Serve specialmente quando la scarpa più corta si chiude sul collo.
  const incavo=(u,v)=>{
    const [t,a]=giro(u,v)
    const lati=dolce(2.94,3.8,t)*(1-dolce(8.7,9.3,t))*dolce(-.55,-.03,Math.sin(a))
    const punta=1-dolce(-.9,.7,t)
    return -.0043*lati-.00045*punta
  }
  telo(o,S,giro,anelli,lati,fine ? incavo : 0,0,0,{chiusi:[0,0,0,0],tutto:true})
  // Cucitura interna alla calzatura. Un'unica normale sul meridiano.
  for(let i=0;i<=anelli;i++) {
    const a=V[i*(lati+1)], b=V[i*(lati+1)+lati]
    for(let j=0;j<3;j++) b.n[j]=a.n[j]+=b.n[j]
  }
  chiudi(Array.from({length:lati},(_,i)=>i),true)

  // Intersuola in EVA. La punta si rialza e il tacco curva dietro
  // l'ultima fila di blocchetti in gomma, come sul modello morbido.
  const suola=[
    [-176,15,14,36],[-169,33,9,34],[-150,47,5,32],[-110,56,4,29],
    [-60,54,4,28],[-10,48,5,28],[50,48,4,29],[100,47,4,31],
    [122,41,4,32],[132,26,6,33],[135,12,10,31]
  ]
  let prima
  for(const [z,l,f,h] of suola) {
    if(liv===2 && ![-176,-150,-110,-10,100,135].includes(z))continue
    if(liv===3 && ![-176,-110,100,135].includes(z))continue
    const fondo=liv<2?f:0
    const profilo=liv<2
      ? [[-.89,fondo],[.89,fondo],[1,fondo+4],[.99,h-4],[.92,h],[-.92,h],[-.99,h-4],[-1,fondo+4]]
      : [[-.96,fondo],[.96,fondo],[1,h],[-1,h]]
    const r=profilo.map(([x,y])=>vertice({x:.001*x*l,y:.001*y,z:.001*z},3))
    if(prima)unisci(prima,r)
    else chiudi(r,true)
    prima=r
  }
  chiudi(prima,false)
  if(liv>=2) return {V,T}

  // I due tamponi dell'attacco prendono entrambi la gomma alla quota
  // zero. I bordi smussati evitano punte che bucano la tavola.
  for (const z of [-137,-116,-94,-72,-50,44,66,88,109]) {
    const n=fine?2:1, L=z<0 ? (z< -130 ? 43 : 48) : 41
    for(let i=0;i<n;i++) {
      const l=L/n, x=(2*i-n+1)*l
      let a
      for(const h of [0,8]) {
        const r=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
          vertice({x:.001*(x+u*(l-(h ? .4 : 1.6))),y:h*.001,z:.001*(z-v*(h?8:6.5)+Math.abs(x+u*l)*.11)},1))
        if(a)unisci(a,r)
        else chiudi(r,true)
        a=r
      }
    }
  }

  // Imbottitura del collare che rientra sotto la gamba.
  let bordo
  for(const [sc,y] of (fine?[[.98,-8],[1.065,1],[1.035,9],[.91,12],[.78,4],[.78,-12]]:[[1,-4],[1.035,7],[.78,5]])) {
    const r=Array.from({length:lati},(_,i)=>{
      const p=S(13,i*2*pi/lati-mezza)
      return vertice({x:p.x*sc,y:p.y+y*.001,z:.052+(p.z-.052)*sc},1)
    })
    if(bordo)unisci(bordo,r)
    bordo=r
  }
  function pezza(f,n,m,h,k,extra={}) {
    const bordo=fine && n>=4, start=T.length
    const base=telo(o,S,f,n,m,h,k,0,{orlo:.004,fondo:bordo ? .0016 : -.0008,...extra})
    if(!bordo) return
    // Spessore dei riporti. Il bordo scende dentro la tela invece
    // d’incrociarla a zig-zag sulle zone curve della scarpa.
    const sopra=[], sotto=[]
    function orlo(i,j) {
      const punto=V[base+i*(m+1)+j]
      sopra.push(V.length)
      V.push({...punto,n:[0,0,0]})
      sotto.push(vertice(S(...f(i/n,j/m),k===3 ? .001 : -.0048),k,0,.5))
    }
    for(let i=0;i<n;i++) orlo(i,0)
    for(let j=0;j<m;j++) orlo(n,j)
    for(let i=n;i>0;i--) orlo(i,m)
    for(let j=m;j>0;j--) orlo(0,j)
    if(T[start+1]===base+1) unisci(sopra,sotto)
    else unisci(sotto,sopra)
  }
  pezza((u,v)=>[3+u*9.9,mezza+(2*v-1)*(.48-.08*Math.sin(u*pi))],
    fine?16:6,fine?6:3,(u,v)=>.0023+.0016*Math.abs(Math.sin(u*32))*Math.sin(v*pi),1)
  if(fine){
    // Para e contrafforte proseguono sotto le due fasce dell'attacco.
    pezza((u,v)=>[-1+u*2.35,-.8+v*(pi+1.6)],4,16,.0023,1)
    // Il risvolto centrale della gomma sigilla la chiusura del
    // puntale, dove la sezione della tela scende a soli 8 millimetri.
    let risvolto
    for(const [h,l,z] of [[25,15,-169],[34,14,-176],[43,11,-174],[51,8,-166]]) {
      const r=[1,.64,0,-.64,-1].map(t=>vertice({
        x:(-4+t*l)*.001,y:h*.001,z:(z+7*t*t)*.001
      },1))
      if(risvolto) unisci(risvolto,r,false)
      risvolto=r
    }
    pezza((u,v)=>[6.7+u*2.6,pi+.36+v*(pi-.72)],5,12,.0033,1)
    pezza((u,v)=>[9.7+u*3.1,-mezza-.45+v*.9],6,4,.0032,0,{gonfio:.0015})
    for(const s of [-1,1]) {
      const fianco=a=>s>0?a:pi-a
      pezza((u,v)=>[3.08+u*6.2,fianco(-.63-.35*u+v*(1.55+.35*u-.12*Math.sin(u*pi)))],9,6,.0023,1)
      pezza((u,v)=>[3.45+u*3.48,fianco(-.09+.52*u+.21*v*(1-.18*u))],6,2,.0052,3,{fondo:.0044})
    }
  }
  // Tra due passanti il laccio segue la superficie gonfia della linguetta.
  function corda(punti,r,k,lati) {
    let a
    for(let i=0;i<punti.length;i++) {
      const p=punti[i], d=punti[Math.min(i+1,punti.length-1)].clone().sub(punti[Math.max(0,i-1)]).normalize()
      const x=new Vector3(0,1,-1).cross(d).normalize(), y=d.clone().cross(x)
      const b=Array.from({length:lati},(_,j)=>{
        const f=j*2*pi/lati
        return vertice(p.clone().addScaledVector(x,Math.cos(f)*r).addScaledVector(y,Math.sin(f)*r),k)
      })
      if(a)unisci(a,b)
      a=b
    }
  }
  const file=fine?[3.42,3.98,4.52,5.08,5.68,6.42,7.44,8.48]:[3.38,4.22,5.13,6.35]
  for(const s of [-1,1]) {
    for(let i=0;i<file.length;i++) {
      const t=file[i]
      if(fine) pezza((u,v)=>[t-.15+u*.3,mezza+s*(.34+v*.32)],2,3,.0066,1,{fondo:.0004})
      if(!i) continue
      const n=fine?4:2, t0=file[i-1]
      corda(Array.from({length:n+1},(_,j)=>{
        const u=j/n
        return S(t0+(t-t0)*u,mezza+s*(2*u-1)*.445,.0035+Math.sin(pi*u)*(s>0 ? .0048 : .0014))
      }),fine ? .00178 : .0026,2,fine?4:3)
    }
  }

  if(fine) for(const t of [3.98,5.08]) {
    // I due capi si infilano nei passanti sopra il quartiere e
    // convergono sotto il tamburo.
    corda(Array.from({length:6},(_,j)=>{
      const u=j/5
      return S(4.35+(t-4.35)*u,.31+.74*u,.0056+.001*Math.sin(pi*u))
    }),.00145,2,4)
  }
  // Rotella a corona zigrinata sul lato esterno, fra puntale e cavigliera.
  const {p,n,a}=S.qui(4.35,.31), b=n.clone().cross(a)
  function rotella(k,profilo,lati) {
    let prev
    for(const [r,h,tacca=0] of profilo) {
      const q=Array.from({length:lati},(_,j)=>{
        const f=j*2*pi/lati, R=.001*(r+(j%2?tacca:0))
        return vertice(p.clone().addScaledVector(n,h*.001).addScaledVector(a,R*Math.cos(f)).addScaledVector(b,R*Math.sin(f)),k)
      })
      if(prev)unisci(prev,q)
      prev=q
    }
    if (profilo.at(-1)[2]) {
      const c=vertice(p.clone().addScaledVector(n,profilo.at(-1)[1]*.001),k)
      for(let i=0;i<lati;i++)faccia(prev[i],prev[(i+1)%lati],c)
    } else chiudi(prev,false)
  }
  rotella(1,[[16,0],[14,6]],fine?14:8)
  if(fine)rotella(4,[[11.5,5,1.3],[11.3,11,1.3]],24)
  rotella(2,[[9,fine?10:4],[8,fine?13:7]],fine?12:8)
  if(fine)rotella(1,[[4,12.7],[3.3,13.8]],8)
  return {V,T}
}
