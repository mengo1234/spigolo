// Piccoli pezzi torniti degli scarponi morbidi. Y è la normale alla
// tomaia. I profili vanno dall'esterno all'interno, in metri.
import { COSA as C, normali } from './attrezzi-forme.js'
import { brugolaTavola } from './viti-attacchi.js'

function anello(o,profilo,n,materiale,colore,denti=0,chiuso=false) {
  const P=[],N=[],I=[],U=[],luce=[]
  for(const [k,[r,h,ombra]] of profilo.entries()) {
    for(let i=0;i<n;i++) {
      const t=i*Math.PI*2/n
      const dente=denti && (i%denti===0 || i%denti===1)
      const R=dente ? r*1.072 : r
      P.push(R*Math.cos(t),h,-R*Math.sin(t))
      N.push(0,0,0);U.push(R*Math.cos(t),R*Math.sin(t))
      luce.push(ombra*(denti && !dente ? .55 : 1))
      if(k===0) continue
      const a=(k-1)*n+i,b=(k-1)*n+(i+1)%n
      I.push(a,b,a+n,b,b+n,a+n)
    }
  }
  normali(P,N,I)
  if(chiuso) {
    // Il risvolto inferiore, schiacciato sulla pelle, chiude il metallo.
    const f=(profilo.length-1)*n
    for(let i=0;i<n;i++) {
      const j=(i+1)%n
      I.push(f+i,f+j,i,f+j,j,i)
    }
  }
  const base=o.C.length
  o.aggiungi(P,N,I,materiale,colore,U)
  for(let i=0;i<luce.length;i++) {
    for(let c=0;c<3;c++) o.C[base+3*i+c]*=luce[i]
  }
}

// La svasatura entra nel cuoio, scura verso l'interno del foro.
// Il bordo finito ha lo stesso diametro del vecchio occhiello.
export function ribattino(o,r,colore) {
  const d=r<.001 ? .0012 : .00165
  const p=[
    [r+2.18*d,-.00142,.10],
    [r+2.35*d,.00012,.49],
    [r+1.81*d,.00148,1],
    [r+.71*d,.00129,.48],
    [r+.35*d,-.00127,.035],
  ]
  anello(o,o.livello ? [p[0],p[2],p[3],p[4]] : p,o.livello ? 7 : 10,C.metallo,colore,0,true)
}

// Invece di una serie di tasselli staccati, la gomma della corona
// è un anello scanalato con due smussi. La scala gialla o turchese
// sale verso il bordo esterno, poi ricade nella gola scura della vite.
export function rotella(o,r,colore,scuro) {
  const vicino=o.livello===0
  const profilo=[
    [r*.94,.0030,.24],
    [r*1.005,.0046,1.08],
    [r*.975,.0103,.95],
    [r*.886,.0116,1.25],
    [r*.69,.0119,.57],
  ]
  anello(o,vicino ? profilo : [profilo[0],profilo[2],profilo[4]],
    vicino ? 56 : 24,C.gomma,scuro,vicino ? 4 : 3)
  const bordo=[
    [r*.81,.01115,.38],
    [r*.798,.01241,.70],
    [r*.730,.01357,1.02],
    [r*.625,.01380,.90],
    [r*.56,.01325,.56],
    [r*.548,.01235,.22],
  ]
  anello(o,vicino ? bordo : [bordo[0],bordo[2],bordo[3],bordo[5]],
    vicino ? 24 : 14,C.vernice,colore)
  const gola=[
    [r*.617,.01238,.22],
    [r*.499,.01247,.33],
    [r*.44,.01345,.90],
    [r*.36,.01368,1],
    [r*.297,.01318,.57],
    [r*.265,.01168,.08],
    [r*.204,.01167,.16],
  ]
  anello(o,vicino ? gola : [gola[0],gola[2],gola[4],gola[6]],
    vicino ? 17 : 10,C.plastica,0x434958)
  // Esagono realmente cavo. Qui non serve il codice del materiale
  // degli attacchi, manteniamo la normale finitura degli scarponi.
  const da=o.T.length
  brugolaTavola(o,0,.01145,0,r*.246,.00155)
  for(let i=da+1;i<o.T.length;i+=2)o.T[i]=0
}
