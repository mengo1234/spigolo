// Pieghevoli da birreria. Il telaio verde e le sue quote vengono dal modello
// dei rifugi. Il piano regge il servizio a 783 mm, la panca le pelli a 466.
import { caso, TAVOLE, METRI, STRATI } from './disegni-misure.js'

const TESTA = {base:{userData:{tipo:'testa',metri:METRI.testa,strato:STRATI.testa}}}
const tono = ([r,g,b,a],k)=>[r*k,g*k,b*k,a]
const sopra = [0,1,0], sotto = [0,-1,0]

// Gli spigoli esterni sono arrotondati anche in pianta. Conserviamo il taglio
// irregolare in lunghezza, rettificando invece le facce di appoggio.
function asse(C,m,x,z,L,w,H,t,seme) {
  const l=L/2, d=w/2, a=.012, c=.0032
  const col=C.tinta(m), u=caso(seme*1.3)*7, v=Math.floor(caso(seme*4.7)*TAVOLE)
  const fibra=([X,Y,Z])=>[u+X/METRI.legno,(v+.5+.77*(Z-z)/w+.8*(Y-H))/TAVOLE]
  const contorno=(q,y)=>{
    const A=l-q, B=d-q, D=a-q*.59
    return [[-A+D,B],[A-D,B],[A,B-D],[A,-B+D],[A-D,-B],[-A+D,-B],[-A,-B+D],[-A,B-D]]
      .map(([u,v])=>[x+u,y,z+v])
  }
  const alto=contorno(c,H), orlo=contorno(0,H-c), basso=contorno(0,H-t)
  for(const [p,n,k] of [[alto,sopra,1],[basso.slice().reverse(),sotto,.72]]) {
    const F=C.foglio(m), colore=tono(col,k)
    for(let i=1;i<7;i++) C.tri(F,colore,p[0],p[i],p[i+1],n,n,n,fibra(p[0]),fibra(p[i]),fibra(p[i+1]))
  }
  const taglio=Math.floor(caso(seme+3)*16), U=((taglio%4)+.5)/4, V=(Math.floor(taglio/4)+.5)/4
  for(let i=0;i<8;i++) {
    const j=(i+1)%8
    const f=[alto[i],orlo[i],orlo[j],alto[j]], q=[orlo[i],basso[i],basso[j],orlo[j]]
    C.quad(m,...f,f.map(fibra),tono(col,1.14))
    if(i===2||i===6) {
      C.quad(TESTA,...q,q.map(([,Y,Z])=>[U+(.21/w)*(Z-z),V+1.24*(Y-H+t*.55)]),tono(col,.83))
    } else C.quad(m,...q,q.map(fibra),tono(col,i%2 ? 1.03 : .91))
  }
}

function piano(C,M,m,x0,L,P,H,t,z0,n,seme,testa) {
  for(let k=0;k<n;k++){
    const x=(caso(seme*3.1+k*1.7)-.5)*.009, z=z0+P*((k+.5)/n-.5), w=P/n-.0028
    if(C.fini===2) asse(C,m,x,z,L,w,H,t,seme+2.9*k)
    else C.smussa([-L/2+x,H-t/2,z],[L/2+x,H-t/2,z],w,t,m,.0032,sopra,true)
    C.minuti(()=>{
      for(const x of [-x0,x0]){
        testa(C,M.ferroA,x,H+.00026,z,.007)
        if(C.fini===2) {
          testa(C,M.zinco,x,H+.00049,z,.0058)
          const a=caso(seme+x+3.1*k)*Math.PI, c=Math.cos(a), s=Math.sin(a)
          const p=(u,v)=>[x+c*u+s*v,H+.00069,z-s*u+c*v]
          C.quad(M.ferroA,p(-.004,.00075),p(.004,.00075),p(.004,-.00075),p(-.004,-.00075))
        }
      }
    })
  }
}

// Il piedino abbraccia il tubolare, senza spigoli sotto il piano. I due
// perni uniscono il puntone alla gamba e alla staffa sulla seconda traversa.
function snodo(C,M,ferro,u,r,H,z,s,z0,gamba,quota,esterno,interno,borchia) {
  const v=z0+s*esterno, A=H-.009
  C.scatola(gamba+.007,.039,gamba+.010,{...M.ferroA,base:M.B.tinta},u,.0195,v)
  C.scatola(gamba+.009,.005,gamba+.012,M.lamiera,u,.036,v)
  C.scatola(.051,.035,gamba+.011,ferro,u,A-.020,z0+s*interno)
  const asse=(x,z)=>[x,A-.021,z0+s*z]
  C.tondo(asse(u,interno+.5*gamba),asse(u,interno+.5*gamba+.010),.0105,M.zinco,6)
  C.scatola(.046,.032,.024,ferro,r,A-.021,z0+s*z)
  for(const [x,y,fuori] of [[u,quota,.003],[r,A-.022,.012]]){
    borchia(C,M.ferroA,x,y,z0+s*(z+fuori+.0003),.010,s,0)
    borchia(C,M.zinco,x,y,z0+s*(z+fuori+.0009),.007,s,0)
  }
}

// Taglio orizzontale anche per la versione semplice, dove il ferro inclinato
// poggia direttamente sulla pedana e non deve entrare nel pavimento.
function tubo(C,m,x,z0,z1,h,d) {
  const sezione=(y,z)=>[[x-d,y,z+d],[x+d,y,z+d],[x+d,y,z-d],[x-d,y,z-d]]
  const A=sezione(C.fini===2 ? .020 : 0,z0), B=sezione(h,z1), col=C.tinta(m)
  C.quad(m,...B,null,col)
  C.quad(m,...A.slice().reverse(),null,col)
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    C.quad(m,B[i],A[i],A[j],B[j],null,col)
  }
}

function telaio(C,M,ferro,L,z0,H,panca,borchia) {
  const esterno=panca ? .11 : .22, interno=panca ? .08 : .17, gamba=panca ? .030 : .035
  const asse=H-.009, h=panca ? .24 : .4, fissaggio=asse-.022
  const base=C.fini===2 ? .020 : 0
  const z=esterno+(interno-esterno)*(h-base)/(asse-base)+gamba/2+.002
  const lunghezza=panca ? .224 : .46
  for(const l of [-1,1]){
    const u=l*(L/2-(panca ? .30 : .28)), r=u-l*(panca ? .22 : .34)
    for(const s of [-1,1]){
      const v=z0+s*esterno
      C.tocca(u,v,gamba/2,gamba/2,{sfuma:panca ? .06 : .07})
      tubo(C,ferro,u,v,z0+s*interno,asse,gamba/2)
      const appoggio=C.fini===2 ? z : z-.003
      // Sotto la rondella resta un bordo di lamiera di due millimetri.
      const extra=C.fini===2 ? .012/Math.hypot(u-r,fissaggio-h) : 0
      const fine=C.fini===2 ? fissaggio : panca ? asse+.002 : asse
      C.asta([u+(u-r)*extra,h+(h-fissaggio)*extra,z0+s*appoggio],[r,fine,z0+s*appoggio],.024,.006,ferro,[0,0,1])
      if(C.fini===2) snodo(C,M,ferro,u,r,H,z,s,z0,gamba,h,esterno,interno,borchia)
    }
    const basso=panca ? .16 : .30, d=panca ? .10 : .20, b=panca ? .025 : .03
    C.asta([u,basso,z0-d],[u,basso,z0+d],b,b,ferro)
    C.asta([u,asse,z0-lunghezza/2],[u,asse,z0+lunghezza/2],.046,.018,ferro)
    if(!panca||C.fini===2) C.asta([r,asse,z0-lunghezza/2],[r,asse,z0+lunghezza/2],.044,.018,ferro)
  }
}

/** I pezzi sciolti, per il tavolo che crolla (follie.js): una panca intera e il solo piano, centrati dove si è. */
export const pancaPieghevole=(C,M,L,z,seme,testa,borchia)=>{
  piano(C,M,M.arancioP,L/2-.30,L,.25,.472,.032,z,2,seme,testa)
  telaio(C,M,{...M.verde,base:M.B.metallo,neve:0},L,z,.472-.032,true,borchia)
}
export const pianoPieghevole=(C,M,L,P,H,t,seme,testa)=>piano(C,M,M.arancioP,L/2-.28,L,P,H,t,0,3,seme,testa)

export function pieghevoli(C,M,L,P,d,t,panche,seme,testa,borchia) {
  const ferro={...M.verde,base:M.B.metallo,neve:0}
  piano(C,M,M.arancioP,L/2-.28,L,P,.783,t,0,3,seme,testa)
  telaio(C,M,ferro,L,0,.783-t,false,borchia)
  for(const s of panche===2?[-1,1]:[panche]) {
    piano(C,M,M.arancioP,L/2-.30,L,.25,.466,.032,s*d,2,seme+s,testa)
    telaio(C,M,ferro,L,s*d,.466-.032,true,borchia)
  }
}
