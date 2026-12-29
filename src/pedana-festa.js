// Larice all'aperto. La quota zero è quella delle suole, dei mobili e della pista da ballo.
// Il taglio trasversale e lo smusso sono parte dell'asse anche prima di avvicinarsi.
import { caso, METRI, STRATI, TAVOLE } from './disegni-misure.js'

const TESTA = { base: { userData: { tipo: 'testa', metri: METRI.testa, strato: STRATI.testa } } }
const tono = ([r,g,b,a], k) => [r*k,g*k,b*k,a]
const spessore = .044
const corrente = .102

function asse(C, m, x, w, a, b, seme) {
  const col = C.tinta(m), s = .0026 + caso(seme+3) * .0016
  const h = w/2 - .0021, tav = Math.floor(caso(seme+9) * TAVOLE), u = caso(seme+6) * 7
  const anello = (r,y) => [[x-h+r,y,b-r],[x+h-r,y,b-r],[x+h-r,y,a+r],[x-h+r,y,a+r]]
  const cima = anello(s,0), fianco = anello(0,-s*.85), piede = anello(0,-spessore)
  // Vena continua sullo smusso. Il bordo lungo si schiarisce dove passano gli scarponi.
  const fibra = ([X,Y,Z]) => [u + Z/METRI.legno, (tav+.5+.79*(X-x)/w - .9*Y)/TAVOLE]
  C.quad(m,...cima,cima.map(fibra),col)
  const k = .94 + .20*caso(seme+5)
  for (let j=0;j<4;j++) {
    const l = (j+1)%4, f = [cima[j],fianco[j],fianco[l],cima[l]]
    C.quad(m,...f,f.map(fibra),tono(col,j%2 ? k : .84))
    const q = [fianco[j],piede[j],piede[l],fianco[l]]
    if (j%2) C.quad(m,...q,q.map(fibra),tono(col,.38))
    else {
      // La stessa tavola di sedici tagli di testa usata per le travi dei rifugi.
      const id = Math.floor(caso(seme+j) * 16), cu = ((id%4)+.5)/4, cv = (Math.floor(id/4)+.5)/4
      C.quad(TESTA,...q,q.map(([X,Y])=>[cu+1.43*(X-x),cv+1.43*(Y+.025)]),tono(col,.76))
    }
  }
}

// Rondella scurita e dado con fianchi piani. Il retro resta annegato nella trave.
function bullone(C, M, p, x, rialzo) {
  function anello(r, z) {
    return Array.from({length:6},(_,i)=>{
      const a = i*Math.PI/3
      return p(x+r*Math.cos(a),-.116+r*Math.sin(a),z+rialzo)
    })
  }
  const fondo = anello(.016,-.0052), dado = anello(.0105,-.005), sopra = anello(.0105,.002)
  for (const [q,m] of [[fondo,M.lamiera],[sopra,M.zinco]]) {
    C.quad(m,q[0],q[1],q[2],q[3])
    C.quad(m,q[3],q[4],q[5],q[0])
  }
  for (let j=0;j<6;j++) {
    const k = (j+1)%6
    C.quad(M.zinco,dado[j],dado[k],sopra[k],sopra[j])
  }
}

// Lamiera piegata che tiene insieme le due travi. Il risvolto si chiude
// sulla stessa diagonale della fiancata vicina anche sullo spigolo esterno.
function staffa(C, M, p, L, lato) {
  function coppia(y,z) {
    const a = p(lato*(L/2+z),y,z), b = p(lato*(L/2-.172),y,z)
    return lato<0 ? [a,b] : [b,a]
  }
  const fondo = coppia(-.161,-.006), basso = coppia(-.158,-.002)
  const alto = coppia(-.074,-.002), bordo = coppia(-.071,-.006)
  C.quad(M.ferro,...fondo,basso[1],basso[0])
  C.quad(M.lamiera,...basso,alto[1],alto[0])
  C.quad(M.zinco,...alto,bordo[1],bordo[0])
  const j = lato<0 ? 1 : 0
  const fine = [basso[j],fondo[j],bordo[j],alto[j]]
  C.quad(M.ferro,...(lato<0 ? fine : fine.reverse()))
}

// Chiodo zincato a filo, testa esagonale con una faccia più scura. Nessun fondo
// che il sistema dei mobili possa attribuire alla sedia appoggiata qui sopra.
function chiodo(C, M, x, z, seme) {
  const o = 6.28*caso(seme), r = .0062
  const punti = Array.from({length:6},(_,i)=>{
    const t = o+i*Math.PI/3
    return [x+r*Math.cos(t),.00042+(i===0||i===3 ? .00027 : 0),z-r*Math.sin(t)]
  })
  const [a,b,c,d,e,f] = punti
  C.quad(M.lamiera,a,b,c,d)
  C.quad(M.zinco,d,e,f,a,null,tono(C.tinta(M.zinco),.46))
}

// Piccole fessure affusolate nel verso della fibra. Le due labbra si incontrano
// da un lato, dall'altro si perdono sullo smusso della testa.
function ritiro(C, M, x, z, s, seme) {
  const q = .033+.072*caso(seme), l = .001+.0014*caso(seme+4), t = s*.005
  const p = (dx,dz) => [x+s*dx,.00028,z+t+s*dz]
  const c = p(l*.3,q*.42), d = p(l*1.6,q*.41)
  C.quad(M.neroP,p(-l,0),c,d,p(l,0),null,tono(C.tinta(M.neroP),1.25),{liscio:true})
  C.quad(M.neroP,c,p(-.002,q),p(-.00175,q),d,null,tono(C.tinta(M.neroP),1.7),{liscio:true})
}

// Il profilo della neve è riferito al terreno vero e scompare dentro il pendio.
// Lasciamo sgombro il centro del gradino per le scarpe e per chi si siede sul bordo.
function neve(C, M, p, L, suolo, seme) {
  const k = Math.ceil(L/.29)
  let prima
  for (let j=0;j<=k;j++) {
    const x = L*(j/k-.5), q = seme + j*1.73
    const angolo = j===0 || j===k
    const v = angolo ? .73 : .13+.46*Math.abs(x)*2/L+.34*caso(q)+.12*Math.sin(x*3.1)
    const punto = (d,h) => {
      // Taglio diagonale uguale sui due lati della stessa cantonata.
      const [x0,,z0] = p(angolo ? x+Math.sign(x)*d : x,0,d)
      return [x0,Math.min(-.054,suolo(x0,z0)+h),z0]
    }
    const fila = [punto(-.046,.029+.112*v),punto(.025+.074*v,.028+.077*v),punto(.12+.26*v,-.024)]
    if (prima) {
      for (let i=0;i<2;i++) C.quad(M.neve,prima[i],prima[i+1],fila[i+1],fila[i])
    }
    prima = fila
  }
}

function fiancata(C, M, L, p, suolo, seme) {
  const n = Math.round(L/1.76), passo = L/n, y = -.194
  const centro = p(0,0,0), fuori = p(0,0,1).map((v,i)=>v-centro[i])
  // Trave di bordo, sotto i tagli di testa. I ritti coprono le riprese del fasciame.
  const luce = L/2-(seme<=2 ? .006 : .108)
  C.asta(p(-luce,-.119,-.057),p(luce,-.119,-.057),corrente,.15,M.scuro)
  for (let i=0;i<n;i++) {
    const a = -L/2 + i*passo, b = a+passo
    const H = x=>{ const [X,,Z] = p(x,0,0); return suolo(X,Z) }
    const giu = Math.min(-.35,H(a)-.22,H((a+b)/2)-.22,H(b)-.22)
    const r = i ? a : a+.042
    C.asta(p(r,y,-.007),p(r,giu,-.007),.084,.044,M.vecchio,fuori)
    for (let j=0,alto=y;alto>giu;j++,alto-=.17) {
      const m = j%2 ? M.vecchio : M.scuro, col = C.tinta(m)
      const u = caso(seme+i*1.7+j*3)*7, v = Math.floor(caso(seme+i*3+j)*TAVOLE)
      const uv = [[u,(v+.1)/TAVOLE],[u+passo/METRI.legno,(v+.1)/TAVOLE],[u+passo/METRI.legno,(v+.9)/TAVOLE],[u,(v+.9)/TAVOLE]]
      const A = p(a,alto-.164,-.009), B = p(b,alto-.164,-.009)
      C.quad(m,A,B,p(b,alto,-.018),p(a,alto,-.018),uv,col)
      C.quad(m,p(a,alto-.17,-.018),p(b,alto-.17,-.018),B,A,uv,tono(col,.43))
    }
    C.in(1,()=>{
      bullone(C,M,p,a+.139,i===0 ? .004 : 0)
      bullone(C,M,p,b-.139,i===n-1 ? .004 : 0)
    })
  }
  C.in(1,()=>{
    for (const lato of [-1,1]) staffa(C,M,p,L,lato)
    neve(C,M,p,L,suolo,seme)
  })
}

export function pavimento(C, M, W, D, suolo, assi) {
  const n = Math.round(W/.145), w = W/n, d = D/2, l = W/2
  const campate = Math.ceil(d/.74), passo = (d-.057)/campate
  // Le superfici finite sostituiscono il secondo strato di legno del laboratorio
  // che allargava le assi una volta vicine, coprendo le teste dei chiodi.
  // Posa sfalsata sui tre travetti centrali. Si parte dal centro per
  // conservare il giunto a zero anche nelle pedane con un numero pari di file.
  const centro = Math.floor(n/2), tagli = new Array(n)
  tagli[centro] = 0
  for (const verso of [-1,1]) {
    for (let i=centro+verso;i>=0 && i<n;i+=verso) {
      const precedente = tagli[i-verso], scelta = caso(i*5.1)>.5
      if (precedente===0) tagli[i] = scelta ? passo : -passo
      else tagli[i] = scelta ? -precedente : 0
    }
  }
  C.senza(()=>{
    for (let i=0;i<n;i++) {
      const x = -l+(i+.5)*w, m = assi[Math.floor(caso(i*3.3)*assi.length)]
      const taglio = tagli[i]
      asse(C,m,x,w,-d,taglio-.0027,2*i)
      asse(C,m,x,w,taglio+.0027,d,2*i+1)
      C.in(1,()=>{
        for (const s of [-1,1]) {
          chiodo(C,M,x+s*.027,taglio+s*.032,i*3.3+s)
          chiodo(C,M,x-s*.027,s*(d-.057),i*1.2+s)
        }
        if (caso(i*5.5)>.54) ritiro(C,M,x+.036*caso(i),d,-1,i)
        if (caso(i*7.7)>.49) ritiro(C,M,x-.043,taglio,1,i+5)
      })
    }
    // Travetti sotto le riprese e fondo scuro visibile fra le fughe senza attraversare il piano.
    for (let i=1-campate;i<campate;i++) {
      C.asta([-l+.108,-.093,i*passo],[l-.108,-.093,i*passo],corrente,.098,M.vecchio)
    }
    const a = l-.058, b = d-.058
    C.quad(M.buio,[-a,-.145,b],[a,-.145,b],[a,-.145,-b],[-a,-.145,-b])
    fiancata(C,M,W,(x,y,z)=>[x,y,d+z],suolo,1)
    fiancata(C,M,W,(x,y,z)=>[-x,y,-d-z],suolo,2)
    fiancata(C,M,D,(x,y,z)=>[l+z,y,-x],suolo,3)
    fiancata(C,M,D,(x,y,z)=>[-l-z,y,x],suolo,4)
  })
}
