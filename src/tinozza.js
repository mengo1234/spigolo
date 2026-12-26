// Vasca dello Stub'n. Acqua, vapore e ospiti restano nel copione della
// festa. Tutti gli elementi qui vengono fusi nelle maglie della pedana.
import { caso, TAVOLE } from './disegni-misure.js'

const N = 30, PASSO = 2*Math.PI/N, APERTURA = Math.tan(PASSO/2)
const toni = (m,q,neve=0)=>({...m,c:m.c.clone().multiplyScalar(q),neve,mosso:0})
const FASCE = [.16,.52,.86]

// Un settore trapezoidale nel sistema della doga di fronte. La costa
// esterna è più larga di quella interna e non si sovrappone alla successiva.
const lato = (s,y,r,fuga=0)=>[s*(r*APERTURA-fuga),y,r]
function striscia(C,m,r0,y0,r1,y1,fuga=0,uv=null) {
  C.quad(m,lato(-1,y0,r0,fuga),lato(1,y0,r0,fuga),lato(1,y1,r1,fuga),lato(-1,y1,r1,fuga),uv)
}

function botte(C,M,r) {
  const catrame = M.T('tinta',0x342725,{neve:0}), fondo=toni(M.scuro,.7)
  const ferro = toni(M.ferro,1.27), taglio=toni(M.zinco,.59)
  // L'acqua è un poligono di 40 lati e raggio 1 m. Anche all'apotema
  // resta sovrapposta al rivestimento in tutte le fasi dell'onda.
  const interno = r-.061, esterno = r+.027
  C.tondo([0,0,0],[0,.044,0],r+.014,fondo,N)
  for (let k=0;k<N;k++) C.entro(0,0,0,k*PASSO,()=>{
    const s = caso(3.1*k+16), m = toni(k%3?M.larice:M.rossiccio,.74+.33*s)
    const a=3*caso(k+.8), b=(3*k%TAVOLE+.08)/TAVOLE, h=.84/TAVOLE
    const fibra = (x,y)=>[[a+x/2.3,b],[a+x/2.3,b+h],[a+y/2.3,b+h],[a+y/2.3,b]]
    // Parte asciutta, piede bagnato e segno scuro lasciato dalle mani.
    const piede = .075+.063*caso(k*5.2+1), bordo=.93+.04*caso(k*9)
    for (const [da,a,q] of [[.031,piede,.54],[piede,bordo,1],[bordo,1,.76]])
      striscia(C,toni(m,q),esterno,da,esterno,a,.0045,fibra(da,a))
    for (const d of [-1,1]) {
      const costa = [lato(d,.031,esterno,.0045),lato(d,.031,esterno-.004,.0012),lato(d,1,esterno-.004,.0012),lato(d,1,esterno,.0045)]
      C.quad(toni(m,d>0 ? .68 : 1.04),...(d===1?costa:costa.reverse()),fibra(.031,1))
    }
    striscia(C,catrame,esterno-.005,.031,esterno-.005,1)
    // La parete interna continua anche dietro alle fughe. Il legno si
    // scurisce per capillarità appena sopra la linea d'acqua.
    const limite = .927+.014*s
    for (const [da,a,q] of [[1,limite,.76],[limite,.882,.39],[.882,.035,.43]])
      striscia(C,toni(m,q),interno,da,interno,a,0,fibra(da,a))
    // Appoggio delle braccia a quota 1,04. Le due fresature superiori
    // lasciano una striscia centrale piana di quasi dodici centimetri.
    const sopra = toni(M.chiaro,.82+.18*caso(k*.3+1)), spigolo=toni(sopra,.82)
    const profilo = [
      [r+.058,1],[r+.065,1.007],[r+.065,1.031],[r+.062,1.037],
      [r+.056,1.04],[r-.057,1.04],[r-.064,1.035],[r-.065,1.028],[r-.065,1.004],[r-.059,1],
    ]
    const rovescio = [[a,b],[a+.09,b],[a+.09,b+h],[a,b+h]]
    for (let i=0;i<profilo.length-1;i++)
      striscia(C,i===4?sopra:spigolo,...profilo[i],...profilo[i+1],.0018,rovescio)
    striscia(C,fondo,r-.060,1.0001,r+.059,1.0001)
    striscia(C,fondo,r+.056,1.034,r-.056,1.034)
    for (const d of [-1,1]) {
      const q = [lato(d,1,r+.058,.0018),lato(d,1,r-.059,.0018),lato(d,1.04,r-.057,.0018),lato(d,1.04,r+.056,.0018)]
      C.quad(fondo,...(d===1?q:q.reverse()),rovescio)
    }
    for (const y of FASCE) {
      // La reggia segue la faccia piana delle doghe. Le coste di taglio
      // prendono la luce anche all'angolo tra due settori.
      striscia(C,ferro,esterno-.001,y,r+.036,y)
      striscia(C,taglio,r+.036,y,r+.039,y+.004)
      striscia(C,ferro,r+.039,y+.004,r+.039,y+.041)
      striscia(C,taglio,r+.039,y+.041,r+.036,y+.045)
      striscia(C,taglio,r+.036,y+.045,esterno-.001,y+.045)
    }
    C.in(1,()=>{
      // Tappo in testa alla vite e piccole colature sulle doghe esterne.
      const u = (k%2?1:-1)*.067
      C.tondo([u,1.039,r],[u,1.041,r],.0075,toni(m,.65),7)
      if (s>.38) {
        const d = .027+.05*caso(k+.31), t=esterno+.0007
        C.quad(toni(m,.5),[u-.003,bordo-d,t],[u+.003,bordo-d,t],[u+.011,bordo+.001,t],[u-.008,bordo+.001,t],fibra(bordo-d,bordo))
      }
      if (k%5===1) for (const y of FASCE) {
        C.tondo([0,y+.0225,r+.038],[0,y+.0225,r+.043],.009,taglio,8)
      }
    })
  })
  // Tendifascia sul lato accessibile, fuori dalla scaletta.
  C.entro(0,0,0,-2*PASSO,()=>{
    for (const h of FASCE) {
      const y = h+.0225
      for (const l of [-1,1]) {
        C.smussa([l*.042,y,r+.041],[l*.101,y,r+.041],.007,.043,ferro,.002)
        C.smussa([l*.043,y,r+.042],[l*.043,y,r+.076],.014,.042,taglio,.003)
      }
      C.tondo([-.088,y,r+.062],[.088,y,r+.062],.006,ferro,8)
      for (const l of [-1,1]) C.tondo([l*.051,y,r+.062],[l*.065,y,r+.062],.013,M.zinco,6)
      C.in(1,()=>{
        for (const l of [-1,1]) for (let j=0;j<4;j++) {
          const u = l*(.069+.004*j)
          C.tondo([u,y,r+.062],[u+.0016,y,r+.062],.0067,taglio,7,.0067,false)
        }
      })
    }
  })
}

function gradini(C,M,r) {
  const asciutto = toni(M.larice,.84,.09), suola = toni(M.ferroA,.87), presa = toni(M.scuro,.68)
  for (const x of [-.268,.268]) {
    for (const d of [.429,.097]) C.scatola(.078,.032,.083,suola,x,.016,r+d)
    C.smussa([x,.028,r+.097],[x,.4,r+.097],.052,.05,asciutto,.005)
    C.smussa([x,.03,r+.437],[x,.408,r+.068],.05,.061,toni(M.scuro,.86),.005)
    for (const [y,d] of [[.22,.34],[.44,.17]]) {
      C.smussa([x,y-.046,r+d-.119],[x,y-.046,r+d+.11],.051,.045,presa,.005)
      C.tondo([x-.03,y-.048,r+d-.071],[x+.03,y-.048,r+d-.071],.011,M.ferro,6)
    }
  }
  for (const [y,d] of [[.22,.34],[.44,.17]]) {
    for (const l of [-1,1]) {
      const z = r+d+l*.063
      C.smussa([-.31,y,z],[.31,y,z],.122,.05,asciutto,.006)
      C.in(1,()=>{
        for (const x of [-.268,.268]) C.tondo([x,y+.024,z],[x,y+.026,z],.0065,M.ferro,7)
        for (const k of [-1,1]) C.asta([-.3,y+.025,z+k*.028],[.3,y+.025,z+k*.028],.006,.002,presa)
      })
    }
  }
  C.smussa([-.265,.083,r+.384],[.265,.083,r+.384],.032,.04,asciutto,.004)
}

function stufa(C,M,r) {
  const ferro = M.T('metallo',0x343338,{neve:0}), nero = M.T('metallo',0x1d2125,{neve:0})
  const lamiera = M.T('metallo',0x64666a,{neve:0}), ghisa = M.T('metallo',0x444648,{neve:0})
  C.entro(r+.28,0,-.2,0,()=>{
    for (const x of [-.153,.153]) for (const z of [-.153,.153])
      C.smussa([x,0,z],[x,.066,z],.043,.044,ghisa,.005)
    C.smussa([-.208,.062,0],[.208,.062,0],.416,.037,nero,.006)
    C.smussa([0,.076,0],[0,.603,0],.398,.376,ferro,.017)
    C.smussa([-.208,.601,0],[.208,.601,0],.416,.038,ghisa,.006)
    // Bocca del focolare, griglia e chiavistello protetto.
    C.smussa([-.166,.36,.19],[.166,.36,.19],.029,.336,nero,.01)
    C.smussa([-.14,.366,.205],[.14,.366,.205],.013,.248,ghisa,.006)
    C.scatola(.235,.142,.006,nero,0,.378,.212)
    C.smussa([-.111,.182,.194],[.111,.182,.194],.023,.058,lamiera,.005)
    for (let i=-2;i<=2;i++) C.scatola(.019,.007,.004,nero,.038*i,.182,.207)
    for (const y of [.244,.482]) C.tondo([-.162,y-.032,.205],[-.162,y+.032,.205],.012,lamiera,8)
    C.smussa([.149,.375,.203],[.149,.375,.245],.015,.026,lamiera,.003)
    C.smussa([.149,.30,.246],[.149,.38,.246],.024,.026,nero,.005)
    // Andata e ritorno dell'acqua con boccole e dadi di raccordo.
    for (const [h,z] of [[.257,-.041],[.458,.082]]) {
      C.tondo([-.302,h,z],[-.188,h,z],.024,lamiera,10)
      for (const u of [-.267,-.216]) C.tondo([u-.012,h,z],[u+.012,h,z],.033,M.ottone,6)
    }
    C.in(1,()=>{
      const caldo = M.T('luce',0xb33e0d,{neve:0})
      for (const k of [-2,-1,0,1,2]) {
        const h = .078+.023*caso(k+3)
        C.scatola(.022,h,.004,caldo,k*.039,.333+h/2,.215)
      }
      for (const x of [-.139,.139]) for (const y of [.23,.493])
        C.tondo([x,y,.203],[x,y,.21],.006,M.zinco,6)
    })
    // Cannello brunito con giunti, fascetta e cappello aperto ai lati.
    const tubo = (y,h,r,m,n=16,s=r)=>C.tondo([0,y,0],[0,y+h,0],r,m,n,s)
    tubo(.609,.074,.107,ghisa,18,.073)
    tubo(.667,.561,.068,ferro,18)
    tubo(1.22,.576,.068,nero,18)
    for (const y of [.684,1.202,1.738]) tubo(y,.034,.073,lamiera)
    tubo(1.78,.023,.082,ghisa)
    for (let j=0;j<3;j++) {
      const a = j*Math.PI*2/3, x=.073*Math.sin(a), z=.073*Math.cos(a)
      C.tondo([x,1.8,z],[x,1.86,z],.0065,ferro,6)
    }
    tubo(1.855,.045,.112,ghisa,18,.014)
  })
}

export function tinozza(C,M,x,z,r=1.05) {
  C.entro(x,0,z,0,()=>{
    // Fondo e coprigiunti hanno già il profilo definitivo. Il lavoratore
    // altrimenti li trasformerebbe in un tronco e sessanta assi sovrapposte.
    C.senza(()=>botte(C,M,r))
    gradini(C,M,r)
    stufa(C,M,r)
  })
}
