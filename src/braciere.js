// Catino di ferro del fuoco sulla pedana. Il centro resta libero per
// lo sbuffo di festa.js, a 70 cm sopra le assi.
import { caso } from './edile.js'

const GIRO = Math.PI*2, N = 48
const anello = (a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r]
const tinta = (m,q)=>({...m,c:m.c.clone().multiplyScalar(q),neve:0})
const piazza = (a,u,v,y)=>[Math.cos(a)*u+Math.sin(a)*v,y,Math.cos(a)*v-Math.sin(a)*u]

// Sezione del catino dal fondo al risvolto e ritorno. Le due facce
// delle feritoie condividono le stesse altezze e la stessa divisione.
const sezione = [
  [.161,.338,0x202126],[.184,.338,0x28272a],[.237,.356,0x343238],
  [.302,.392,0x333743],[.351,.432,0x383c43],[.369,.452,0x3e3a39],
  [.384,.476,0x48403a],[.401,.515,0x574b45],[.412,.549,0x3c393d],
  [.422,.555,0x4c4946],[.428,.563,0x676056],[.427,.571,0x8a8275],
  [.420,.578,0x5e5956],[.409,.578,0x655346],[.402,.572,0x714e3c],
  [.398,.551,0x703e26],[.389,.515,0x502f27],[.371,.476,0x463029],
  [.356,.452,0x343035],[.340,.441,0x221f23],[.296,.405,0x27232a],
  [.232,.368,0x242226],[.174,.351,0x2a282c],[.161,.351,0x252327],
]
const normale = sezione.map((_,j)=>{
  const [r0,h0]=sezione[Math.max(0,j-1)], [r1,h1]=sezione[Math.min(sezione.length-1,j+1)]
  const d = Math.hypot(r1-r0,h1-h0)
  return [ (h1-h0)/d,(r0-r1)/d ]
})
function catino(C,M,seme) {
  const ferro = c=>M.T('metallo',c,{neve:0,mosso:.025})
  const bordi = ferro(0x282329), fasce = sezione.map(([,,c])=>ferro(c))
  const P = (i,j)=>anello(GIRO*i/N,sezione[j][0],sezione[j][1])
  const V = (i,j)=>anello(GIRO*i/N,...normale[j])
  const UV = (i,j)=>[GIRO*.39*i/N,j*.024]
  C.tondo([0,.3382,0],[0,.3511,0],.167,bordi,24)
  for (let i=0;i<N;i++) {
    const d = .91+.07*caso(seme+i)+.05*Math.sin(i*.65+seme)
    for (let j=0;j<sezione.length-1;j++) {
      if ((j===5||j===17)&&i%4===1) continue
      // La tinta calda si concentra all'interno sotto il labbro, più
      // forte di fronte ai ceppi. Resta il riflesso del materiale metallico.
      const q = j>=13 && j<=16 ? .87+.34*Math.cos(3*i*GIRO/N+seme) : 1
      const m = fasce[j], F = C.foglio(m), col = C.tinta(m)
      for (let k=0;k<3;k++) col[k]*=d*q
      const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),e=P(i,j+1)
      const na=V(i,j), nb=V(i+1,j), nc=V(i+1,j+1), ne=V(i,j+1)
      C.tri(F,col,a,b,c,na,nb,nc,UV(i,j),UV(i+1,j),UV(i+1,j+1))
      C.tri(F,col,a,c,e,na,nc,ne,UV(i,j),UV(i+1,j+1),UV(i,j+1))
    }
    if (i%4===1) {
      // Quattro spallette e il riverbero sullo strato di brace arretrato.
      C.quad(bordi,P(i,5),P(i+1,5),P(i+1,18),P(i,18))
      C.quad(bordi,P(i+1,6),P(i,6),P(i,17),P(i+1,17))
      C.quad(bordi,P(i,6),P(i,5),P(i,18),P(i,17))
      C.quad(bordi,P(i+1,5),P(i+1,6),P(i+1,17),P(i+1,18))
      const A = (k,y)=>anello(k*GIRO/N,.332,y)
      C.quad(tinta(M.brace,.13+.38*caso(i+seme)),A(i-.24,.436),A(i+1.24,.436),A(i+1.24,.49),A(i-.24,.49))
    }
  }
  C.in(1,()=>{
    // Piccoli segni discontinui sul bordo battuto e la costa di saldatura.
    const consumo = ferro(0xa19788)
    for (let i=0;i<27;i++) {
      const t = caso(i*53+seme)*GIRO, d = .012+.06*caso(i+3*seme), r=.412+.005*caso(23+i)
      C.quad(consumo,anello(t,r+.0007,.5784),anello(t+d,r+.0008,.5784),anello(t+d,r,.5784),anello(t,r-.001,.5784))
    }
    for (const i of [0,N/2]) for (let j=2;j<8;j++) C.tondo(P(i,j),P(i,j+1),.0028,bordi,5,.0028,false)
  })
}

function supporto(C,M) {
  const ferro = tinta(M.ferro,.9), vite = tinta(M.zinco,.57)
  const r = y=>.34-.078*(y-.025)/.353
  for (let k=0;k<3;k++) {
    const a=GIRO*k/3
    const V = (y,d=0)=>anello(a,r(y)+d,y)
    C.entro(...anello(a,.34,0),a,()=>{
      C.smussa([-.041,.009,0],[.041,.009,0],.063,.018,ferro,.004)
      C.scatola(.044,.018,.046,ferro,0,.022,0)
    })
    C.smussa(V(.024),V(.378),.036,.039,ferro,.005)
    C.smussa(V(.302,.009),V(.381,.009),.063,.032,M.ferroA,.005)
    C.smussa(V(.158),anello(a+GIRO/3,r(.158),.158),.018,.027,ferro,.003)
    C.in(1,()=>{
      for (const y of [.158,.322,.357]) {
        const d = y<.3 ? .019 : .025
        C.tondo(V(y,d-.004),V(y,d+.003),.011,vite,9)
        C.tondo(V(y,d+.002),V(y,d+.007),.007,M.zinco,6)
      }
    })
  }
}

// Cenere leggera intorno al cuore del fuoco. I pezzi scuri coprono
// solo una parte delle facce incandescenti.
function carboni(C,M,seme) {
  const cenere = M.T('tinta',0x746e6a,{neve:0,mosso:.24})
  const carbone = M.T('tinta',0x282528,{neve:0,mosso:.34})
  const sabbia = M.T('tinta',0xa59e94,{neve:0,mosso:.18})
  const A = (i,j)=>{
    const q = caso((i%32)*3.1+j+seme)
    return anello(GIRO*i/32,[.018,.164,.302+.070*(q-.5),.383][j],.501+.012*q)
  }
  C.tondo([0,.487,0],[0,.503,0],.034,carbone,9)
  for (let j=0;j<3;j++) for (let i=0;i<32;i++)
    C.quad(j===2?cenere:carbone,A(i,j+1),A(i+1,j+1),A(i+1,j),A(i,j))
  const tizzone = (k,a,r,d)=>{
    const x = Math.sin(a)*r, z = Math.cos(a)*r
    const h = .517+.43*d*caso(k+seme)
    const p = (i,v,y)=>{
      const b = GIRO*i/6, q = d*(.71+.36*caso((i%6)+4*k+seme))*v
      return [x+q*Math.sin(b),y,z+q*Math.cos(b)]
    }
    const caldo = M.T('luce',[0xae2608,0xff5407,0xff9425,0xf84306][k%4],{neve:0,mosso:.18})
    for (let i=0;i<6;i++) {
      const c = i+k
      const s = k%7===0?cenere:carbone
      C.quad(k%7===0||c%3===0?s:caldo,p(i,1,.492),p(i+1,1,.492),p(i+1,.78,h),p(i,.78,h))
      C.quad(k%7===0||c%5!==0?s:caldo,p(i,.78,h),p(i+1,.78,h),p(i+1,.39,h+.006),p(i,.39,h+.006))
    }
    for (const j of [0,3]) C.quad(k%3?carbone:caldo,p(j,.39,h+.006),p(j+1,.39,h+.006),p(j+2,.39,h+.006),p(j+3,.39,h+.006))
  }
  let n = 0
  for (const [q,r,d] of [[6,.076,.044],[12,.182,.047],[18,.287,.043]]) for (let i=0;i<q;i++) {
    const f = seme+73*n
    tizzone(n++,GIRO*(i+.55*caso(f))/q+.27*q,r+.047*(caso(f+7)-.5),d*(.66+.6*caso(f-3)))
  }
  C.in(1,()=>{
    for (let i=0;i<39;i++) {
      const a=GIRO*i/39+.19*caso(i*3+seme), r=.274+.085*caso(i*7+seme)
      const A = (u,h,v)=>piazza(a,u,r+v,h)
      const w=.007+.017*caso(i*2.7+seme)
      C.quad(i%3?sabbia:carbone,A(-w,.500,0),A(.001,.515,w*.65),A(w,.512,0),A(0,.514,-w*.74))
    }
  })
}

// Sezione spaccata. Due facce piane per l'appoggio e corteccia irregolare ai lati.
const SPACCO = [[1,-.38],[1,.28],[.62,.76],[.18,.92],[-.34,.83],[-1,.32],[-1,-.35],[-.72,-.83],[-.11,-.98],[.62,-.80]]
const CATASTA = [
  [0,-.116,.554,.050,.271],[0,.116,.554,.050,.265],
  [Math.PI/2,-.12,.645,.043,.252],[Math.PI/2,.12,.645,.043,.264],
  [.58,.066,.722,.036,.223],
]
function ceppo(C,M,k,seme,giro) {
  const [angolo,v,y,r,l] = CATASTA[k], a = giro+angolo
  const corteccia = M.T('legno',k>2?0x50342b:0x362a27,{neve:0,mosso:.2})
  const fibra = M.T('legno',k>1?0xab6636:0x7d4830,{neve:0,mosso:.16})
  const spacco = M.T('tinta',0x1e1a1b,{neve:0,mosso:.21})
  const brace = M.T('luce',k>1?0xb52c06:0xf56705,{neve:0,mosso:.23})
  const radice = (i,t,s=1,extra=0)=>{
    const j=i%SPACCO.length, [h,z]=SPACCO[j]
    const b = s*(1+.085*(caso(j*2.7+t*3.1+seme)-.5))
    const u = l*t+.011*t*(caso(j*1.6+seme)-.5)+extra
    return piazza(a,u,v+z*r*b,y+h*r*(Math.abs(h)===1?s:b))
  }
  const t = [-1,-.64,-.21,.19,.63,1]
  for (let j=0;j<SPACCO.length;j++) {
    for (let i=0;i<t.length-1;i++) {
      const lo = t[i], hi = t[i+1], u=.09*j, w=u+.09
      const m = j===0&&k>1 ? fibra : (i+3*j+k)%7===0 ? spacco : corteccia
      C.quad(m,radice(j,lo),radice(j+1,lo),radice(j+1,hi),radice(j,hi),[[lo*l,u],[lo*l,w],[hi*l,w],[hi*l,u]])
    }
    for (const lato of [-1,1]) {
      const faccia = (m,q)=>C.quad(m,...(lato>0?q:q.reverse()))
      const P = (i,s)=>radice(i,lato,s,s===1?0:lato*.001)
      for (const [b,c,m] of [[1,.8,spacco],[.8,.47,fibra],[.47,.38,corteccia],[.38,.16,fibra]])
        faccia(m,[P(j,c),P(j,b),P(j+1,b),P(j+1,c)])
      if (j%2===0) faccia(corteccia,[piazza(a,(l+.001)*lato,v,y),P(j,.16),P(j+1,.16),P(j+2,.16)])
    }
  }
  // Il bordo delle fenditure resta sulla superficie reale di ogni scheggia.
  C.in(1,()=>{
    const punto = (a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f)
    for (let i=0;i<t.length-1;i++) for (const j of [0,1,2,3,7,8,9]) {
      const s = j*7.4+i*3.6+seme
      const A = radice(j,t[i],1.017), B = radice(j+1,t[i],1.017)
      const D = radice(j,t[i+1],1.017), E = radice(j+1,t[i+1],1.017)
      const p = (u,h)=>punto(punto(A,B,h),punto(D,E,h),u)
      const f = .15+.55*caso(s), b=.2+.45*caso(1+s), c = .45+.45*caso(3+s)
      const colore = i>0&&i<4&&caso(s+7)>(k===4 ? .87 : .5)?brace:spacco
      C.quad(colore,p(.03,f),p(.03,f+.12),p(c,b+.03),p(c,b))
    }
    // Placche di corteccia sollevate dal calore, unite alla fibra da un lato.
    for (const j of [2,3,7,8]) {
      const t0 = -.83+1.24*caso(j*3.23+seme), t1 = t0+.22+.13*caso(j+seme)
      const A = radice(j,t0,.981), B = radice(j+1,t0,.981)
      const D = radice(j,t1,1.123), E = radice(j+1,t1,1.122)
      const d = punto(D,E,.32), e = punto(D,E,.78)
      C.quad(corteccia,punto(A,B,.15),punto(A,B,.85),e,d)
      C.quad(spacco,d,e,punto(radice(j,t1),radice(j+1,t1),.78),radice(j,t1))
    }
    for (const lato of [-1,1]) for (const j of [1,6,9]) {
      const A = radice(j,lato,.84,lato*.002), B = radice(j+1,lato,.77,lato*.002)
      const d = radice(j,lato,.21,lato*.003), e = radice(j+1,lato,.16,lato*.003)
      const q = [d,A,punto(A,B,.17),punto(d,e,.14)]
      C.quad(spacco,...(lato>0?q:q.reverse()))
    }
  })
}

export function braciere(C,M,x,z) {
  const seme=4.2*x+z, giro=.22+.72*caso(seme)
  C.entro(x,0,z,0,()=>{
    supporto(C,M)
    catino(C,M,seme)
    carboni(C,M,seme)
    for (let k=0;k<CATASTA.length;k++) ceppo(C,M,k,seme+k*1.73,giro)
  })
}
