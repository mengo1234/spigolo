// Un solo cavalletto per i rifugi e per le feste. Le attrezzature sono a parte
// perché gli sci posati e quelli afferrabili seguono due percorsi diversi.
import { facce } from './attrezzi-gente.js'
import { COSA } from './attrezzi-forme.js'
import { formaSci, formaTavola } from './attrezzi-grafiche.js'
import { caso, METRI, STRATI } from './disegni-misure.js'
import { QUOTA_TRAVERSA as H, RAGGIO_TRAVERSA as R } from './appoggio-rastrelliera.js'

const legno = tipo => ({base:{userData:{tipo,metri:METRI[tipo],strato:STRATI[tipo]}}})
const TRAVE = legno('trave'), TESTA = legno('testa')
const tau = 2*Math.PI
const tono = ([r,g,b,a], k)=>[r*k,g*k,b*k,a]
const tinta = (m,k=1)=>[m.c.r*k,m.c.g*k,m.c.b*k,0]

// Gli stessi anelli di accrescimento delle travi di pezzi.js, con il cuore
// decentrato in modo diverso su ciascun tronco.
function testa(C, anello, centro, normale, r, seme, col) {
  const id = Math.floor(caso(seme)*16), F = C.foglio(TESTA)
  const u = ((id%4)+.5)/4, v = (Math.floor(id/4)+.5)/4
  const uv = p=>[u+(p[0]-centro[0]+p[1]-centro[1])*.099/r,v+(p[2]-centro[2])*.099/r]
  for (let j=0;j<anello.length;j++) {
    const a=anello[j], b=anello[(j+1)%anello.length]
    C.tri(F,col,centro,a,b,normale,normale,normale,[u,v],uv(a),uv(b))
  }
}

// La fibra segue l'asse. La normale cambia dolcemente fra le generatrici,
// anche nella zona scura alla base che resta umida sopra la neve.
function corteccia(C, da, a, normali, col, lunghezza, r, seme) {
  const F=C.foglio(TRAVE), s=METRI.trave
  const u=caso(seme)*2, v=caso(seme+4)*3
  const uv=(j,h)=>[u+h/s,v+j*tau*r/(da.length*s)]
  for(let i=0;i<da.length;i++) {
    const j=(i+1)%da.length, n=normali[i], m=normali[j]
    const b=uv(i,0), c=uv(i,lunghezza), d=uv(i+1,lunghezza), e=uv(i+1,0)
    C.tri(F,col,da[i],a[i],a[j],n,n,m,b,c,d)
    C.tri(F,col,da[i],a[j],da[j],n,m,m,b,d,e)
  }
}

function traversa(C, M, L, seme) {
  const col=C.tinta(M.vecchio), b=L/2+.25
  const N=Array.from({length:16},(_,i)=>[0,Math.sin(i*tau/16),Math.cos(i*tau/16)])
  const giro=(x,r)=>N.map(([,y,z])=>[x,H+r*y,r*z])
  const A=giro(-b+.005,R), B=giro(b-.005,R)
  corteccia(C,A,B,N,col,2*b-.01,R,seme)
  for(const s of [-1,1]) {
    const fianco=s<0?A:B, fine=giro(s*b,R-.005)
    for(let i=0;i<N.length;i++) {
      const j=(i+1)%N.length
      const q=[fianco[i],fine[i],fine[j],fianco[j]]
      C.quad(TRAVE,...(s<0?q.reverse():q),null,tono(col,1.32))
    }
    testa(C,s>0?fine.reverse():fine,[s*b,H,0],[s,0,0],R,seme,tono(col,1.18))
  }
}

function gamba(C, M, x, s, seme) {
  const r=.06, p=.42/1.25, d=Math.hypot(1,p), col=C.tinta(M.vecchio)
  const piede=[], umido=[], gola=[], N=[]
  for(let i=0;i<10;i++) {
    const a=i*tau/10, u=Math.cos(a), v=Math.sin(a)
    N.push([u,s*v*p/d,v/d])
    const X=x+r*u, Y=r*s*v*p/d, Z=r*v/d
    piede.push([X,-.2+Y,s*.45+Z])
    umido.push([X,.106+Y,s*(.45-.306*p)+Z])
    // Sottrazione del profilo circolare della traversa lungo il fianco
    // inclinato. I lembi esterni si fermano sulle guance della sella.
    const z=s*(.45-p*(H+.2))+r*v*d, rad=(R*d)**2-z*z
    const h=rad>0 ? Math.min(-.027,(s*z*p-Math.sqrt(rad))/(d*d)+.002) : -.027
    gola.push([X,H+h,z-s*p*h])
  }
  corteccia(C,piede,umido,N,tono(col,.61),.306*d,r,seme)
  corteccia(C,umido,gola,N,col,.82*d,r,seme+.2)
  testa(C,piede,[x,-.2,s*.45],[0,-1/d,s*p/d],r,seme,tono(col,.51))
  testa(C,gola.reverse(),[x,.942,s*.067],[0,1,0],r,seme,tono(col,1.09))
}

function collare(C,M,x) {
  // Ferro piegato sopra il tronco. Le due estremità poggiano sui montanti.
  const mezzo=[[.835,.1635],[.954,.125],[1.018,.058],[1.044,.026],[1.049,0]]
  const profilo=mezzo.concat(mezzo.slice(0,-1).reverse().map(([y,z])=>[y,-z]))
  const p=(j,l,h=0)=>{
    const [y,z]=profilo[j]
    return [x+l*.024,y-h*.003,z-Math.sign(z)*h*.003]
  }
  for(let j=0;j<profilo.length-1;j++){
    const k=j+1
    C.quad(M.lamiera,p(j,-1),p(j,1),p(k,1),p(k,-1),null,tinta(M.lamiera))
    C.quad(M.ferroA,p(j,-1,1),p(k,-1,1),p(k,1,1),p(j,1,1),null,tinta(M.ferroA))
    for(const l of [-1,1]){
      const q=[p(j,l),p(j,l,1),p(k,l,1),p(k,l)]
      C.quad(M.zinco,...(l<0?q.reverse():q),null,tinta(M.zinco,.66))
    }
  }
  for(const s of [-1,1]) {
    const j = s>0 ? 0 : profilo.length-1
    const fine = [p(j,-1),p(j,-1,1),p(j,1,1),p(j,1)]
    C.quad(M.zinco,...(s>0 ? fine : fine.reverse()),null,tinta(M.zinco,.66))
    const punto=(t,r,h)=>[x+s*r*Math.cos(t),.865+r*Math.sin(t)+h*.319,s*(.1534+h*.948-r*Math.sin(t)*.336)]
    const anello=(r,h)=>Array.from({length:6},(_,i)=>punto(tau*i/6,r,h))
    const disco=(m,q)=>{ C.quad(m,...q.slice(0,4),null,tinta(m)); C.quad(m,q[3],q[4],q[5],q[0],null,tinta(m)) }
    const a=anello(.011,0), b=anello(.011,.009)
    disco(M.ferroA,anello(.018,.0018))
    for(let i=0;i<6;i++) {
      const j=(i+1)%6
      C.quad(M.lamiera,a[i],a[j],b[j],b[i],null,tinta(M.lamiera,1.48))
    }
    disco(M.zinco,b)
  }
}

export function cavallettoSci(C,M,L,seme) {
  C.mobile('rastrelliera',{L})
  for(const l of [-1,1]) {
    const x=l*L/2
    for(const s of [-1,1]) {
      C.piede(x,s*.42,.06)
      gamba(C,M,x,s,seme+l*3+s*.8)
    }
    collare(C,M,x)
  }
  traversa(C,M,L,seme)
}

// Il profilo della punta rialzata cambia con il modello. Campiona una volta
// la stessa faccia semplificata usata da portata(), alla quota della tangenza.
const appoggi = new Map()
function curvatura(id,y,angolo) {
  const F=formaTavola(id), d=(H-y+R*Math.sin(angolo))/Math.cos(angolo)-F.dietro
  for(const [q,materiale] of facce(F,1,true)) if(materiale===COSA.soletta){
    const a=q[0], b=q[2]
    if(a[2]<=d && b[2]>=d) return a[1]+(b[1]-a[1])*(d-a[2])/(b[2]-a[2])
  }
  return 0
}

// In edile.js gli sci sono accoppiati soletta contro soletta. Appoggiano
// il fianco alla traversa. Le tavole invece le offrono tutta la soletta.
export function appoggioCoppia(id) {
  if (appoggi.has(id)) return appoggi.get(id)
  const tavola = id.startsWith('t-'), indietro = .38
  const y = tavola ? -.03 : -.019
  const scarto = tavola ? -curvatura(id,y,indietro) : formaSci(id).larghi[1]/2 + .006
  const z = (H-y)*Math.tan(indietro)+(R+scarto)/Math.cos(indietro)
  const posa = [y,z,{indietro,giro:tavola ? 1.5*Math.PI : Math.PI}]
  appoggi.set(id,posa)
  return posa
}
