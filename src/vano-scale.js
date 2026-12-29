// Accesso della cabinovia. I ferri statici sono parte della biglietteria
// nel lavoratore degli edifici. Le pedate condividono questo stesso profilo.
import { RAMPE, H, LATO, PIANO, N, Z0, Z1, zScala, quotaScala } from './scala-mobile.js'

const PI = Math.PI
export const TAGLIO = 3.18, SBARCO = Z1-.11
const LIVELLI = [0,1,2,3,4,5,10,15,20,25,30,31,32,33,34,35,36]
const FASCIA = .207, MANO = 1.005, R = (MANO-FASCIA)/2

// Sezione trasversale continua del corrimano. Le due semicirconferenze
// si raccordano ai tratti piani, il ritorno corre dentro il carter.
export function anello() {
  const p = []
  for (const lato of [1,-1]) {
    const k = lato===1 ? 0 : N
    for (let i=0;i<13;i++) {
      const t = PI*i/12
      p.push([quotaScala(k)+FASCIA+R-lato*R*Math.cos(t),zScala(k)+lato*R*Math.sin(t)])
    }
    const sequenza = LIVELLI.slice(1,-1)
    if (lato<0) sequenza.reverse()
    for (const a of sequenza) p.push([quotaScala(a)+(lato>0?MANO:FASCIA),zScala(a)])
  }
  return p
}
function maniglia(C,x,m) {
  const curva = anello(), n = curva.length
  const profilo = [[.047,.012],[.035,.030],[-.035,.030],[-.047,.012],[-.047,-.021],[-.031,-.032],[.031,-.032],[.047,-.021]]
  const sezioni = curva.map(([y,z],i)=>{
    const [a,b] = curva[(i+n-1)%n], [c,d] = curva[(i+1)%n], l = Math.hypot(c-a,d-b)
    return profilo.map(([u,r])=>[x+u,y-r*(d-b)/l,z+r*(c-a)/l])
  })
  for (let i=0;i<n;i++) {
    const a = sezioni[i], b = sezioni[(i+1)%n]
    for (let j=0;j<a.length;j++) {
      const k = (j+1)%a.length
      C.quad(m,a[j],b[j],b[k],a[k])
    }
  }
}

function fianco(C,M,x,l) {
  const u = x+l*(LATO+.13), gomma = M.T('metallo',0x17181a,{neve:0})
  const anima = M.T('metallo',0x627684,{neve:0}), scuro = M.T('metallo',0x2a2a2d,{neve:0})
  maniglia(C,u,gomma)
  const punto = (k,y,dx=0) => [u+l*dx,quotaScala(k)+y,zScala(k)]
  // Lastre trasparenti con fianco, guide in acciaio e fascia che contiene
  // il ritorno. Il bordo interno resta esterno al gradino anche in curva.
  const doppio = (m,q) => { C.quad(m,...q); C.quad(m,...q.reverse()) }
  for (let i=0;i<LIVELLI.length-1;i++) {
    const a = LIVELLI[i], b = LIVELLI[i+1]
    doppio(M.lastra,[punto(a,.228),punto(b,.228),punto(b,MANO),punto(a,MANO)])
    for (const [dx,y0,y1,m] of [[-.124,-.18,.236,scuro],[.12,-.18,.236,anima]])
      doppio(m,[punto(a,y0,dx),punto(b,y0,dx),punto(b,y1,dx),punto(a,y1,dx)])
    doppio(M.inox,[punto(a,.236,-.124),punto(b,.236,-.124),punto(b,.236,.12),punto(a,.236,.12)])
    C.asta(punto(a,.25),punto(b,.25),.049,.029,M.zinco)
    C.asta(punto(a,MANO-.037),punto(b,MANO-.037),.05,.021,M.inox)
    C.in(1,()=>C.asta(punto(a,.196,-.125),punto(b,.196,-.125),.012,.025,gomma))
  }
  for (const k of [5,10,15,20,25,30]) C.in(1,()=>C.asta(punto(k,.255),punto(k,.979),.015,.009,M.zinco))
  for (const k of [0,N]) {
    const sens = k===0?1:-1, y = quotaScala(k), z = zScala(k)
    // La lastra arrotondata segue il ritorno senza uscire dalla gomma.
    const bordo = i => [u,y+FASCIA+R-R*Math.cos(PI*i/12),z+sens*R*Math.sin(PI*i/12)]
    for (let i=0;i<6;i++) {
      const p = [bordo(i),bordo(i+1),bordo(11-i),bordo(12-i)]
      if (i===5) { p[1]=bordo(5.96); p[2]=bordo(6.04) }
      doppio(M.lastra,p)
    }
    C.scatola(.244,.246,.15,anima,u,y+.105,z+sens*.054)
    C.scatola(.126,.249,.255,M.inox,u-.062*l,y+.11,z+sens*.097)
    C.scatola(.109,.033,.005,scuro,u-.062*l,y+.064,z+sens*.226)
    C.in(1,()=>{
      for (let j=0;j<3;j++) {
        const d = z-sens*(.054+.068*j)
        C.tondo([u-.083*l,y+.234,d],[u-.083*l,y+.24,d],.025,M.pannello,10)
        C.tondo([u-.083*l,y+.239,d],[u-.083*l,y+.242,d],.012,M.bianco,6)
      }
    })
  }
}

// Il lato piano della piastra copre sempre almeno una pedata in rientro.
function pettine(C,M,x,alto) {
  const d = alto?-1:1, z = alto?Z1:Z0, y = alto?H:PIANO
  const metallo = M.T('metallo',0xaba9a6,{neve:0}), buio = M.T('metallo',0x363738,{neve:0})
  const w = 1.69, L = .72, bordo = z-d*.036
  for (let i=0;i<2;i++) {
    const c = z+d*(L*(i+.5)+.07)
    C.scatola(w,.132,L-.005,metallo,x,y-.048,c)
    C.in(1,()=>{
      for (const l of [-1,1]) for (const f of [-1,1]) {
        const u = x+l*.673, v = c+f*.245
        C.tondo([u,y+.016,v],[u,y+.021,v],.014,M.zinco,10)
        C.tondo([u,y+.02,v],[u,y+.023,v],.006,buio,6)
      }
      // Losanghe in rilievo vicino alle due fughe di ispezione.
      for (const f of [-1,1]) for (let j=-12;j<=12;j++) {
        const u=x+j*.052, v=c+f*.306, s=j%2 ? 1 : -1
        const P = (a,b) => [u+a*.013+b*.003,y+.019,v+s*(a*.013-b*.003)]
        const q = [P(-1,-1),P(1,-1),P(1,1),P(-1,1)]
        C.quad(M.zinco,...(s===1?q:q.reverse()))
      }
    })
  }
  C.scatola(1.11,.03,.146,M.zinco,x,y+.016,bordo+d*.06)
  C.scatola(1.098,.009,.054,buio,x,y+.012,bordo-d*.029)
  C.in(1,()=>{
    for (let j=0;j<84;j++) {
      const u = x-LATO+(j+.5)*LATO*2/84
      // Ne restano in vista il dorso e lo smusso. Il piede è nella piastra.
      const a = u-.0035, b = u+.0035
      const q = (x,h,r)=>[x,y+h,bordo-d*r]
      for (const [v0,h0,v1,h1] of [[.006,.026,.057,.026],[.057,.026,.069,.012]]) {
        const p = [q(a,h0,v0),q(b,h0,v0),q(b,h1,v1),q(a,h1,v1)]
        C.quad(M.inox,...(d===1?p:p.reverse()))
      }
    }
  })
}

export function vanoScale(C,M,{x0,xs}) {
  const scuro = M.T('metallo',0x263235,{neve:0})
  for (const x of RAMPE) {
    for (const l of [-1,1]) fianco(C,M,x,l)
    for (const alto of [false,true]) pettine(C,M,x,alto)
    // Plinto continuo e tenuta sotto i gradini.
    for (let i=0;i<LIVELLI.length-1;i++) {
      const a = LIVELLI[i], b = LIVELLI[i+1]
      const P = (l,k) => [x+l*.84,quotaScala(k)-.145,zScala(k)]
      C.quad(scuro,P(-1,a),P(1,a),P(1,b),P(-1,b))
    }
  }
  const mezzo = (RAMPE[0]+RAMPE[1])/2
  C.scatola(3.43,.052,.334,scuro,mezzo,PIANO-.011,Z0+1.663)
  C.scatola(.78,.15,1.58,M.zinco,xs-.39,0,Z0+.76)
  // Vetro fra la scalinata di pietra e l'impianto di sinistra.
  const x = RAMPE[0]-.9
  for (const [a,b] of [[0,5],[5,10],[10,15],[15,20],[20,25],[25,30],[30,36]]) {
    const P = (k,h)=>[x,quotaScala(k)+h,zScala(k)]
    const p = [P(a,.045),P(b,.045),P(b,1.082),P(a,1.082)]
    C.quad(M.lastra,...p); C.quad(M.lastra,...p.reverse())
    C.asta(P(a,-.08),P(a,1.082),.055,.046,M.inox)
    C.asta(P(a,1.084),P(b,1.084),.066,.054,M.inox)
  }
  C.asta([x,H-.025,Z1],[x,H+1.084,Z1],.055,.046,M.inox)
  // Vetro di protezione sul ritaglio della lastra e corrimano di sbarco.
  const guardia = ([x,z],[u,v])=>{
    const a = [x,H+.024,z], b = [u,H+.024,v], c = [u,H+1.02,v], d = [x,H+1.02,z]
    C.quad(M.lastra,a,b,c,d); C.quad(M.lastra,d,c,b,a)
    C.asta(a,d,.048,.045,M.inox); C.asta(c,d,.064,.043,M.inox)
  }
  for (const x of [x0-.022,xs+.022]) {
    for (let j=0;j<4;j++) guardia([x,TAGLIO-(TAGLIO-SBARCO)*j/4],[x,TAGLIO-(TAGLIO-SBARCO)*(j+1)/4])
    C.asta([x,H,SBARCO],[x,H+1.02,SBARCO],.048,.045,M.inox)
  }
  for (let j=0;j<5;j++) guardia([x0+(xs-x0)*j/5,TAGLIO+.05],[x0+(xs-x0)*(j+1)/5,TAGLIO+.05])
}
