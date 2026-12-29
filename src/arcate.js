// Due arcate di dieci denti nelle coordinate della testa.
// Tutte le misure locali sono in mm. Si usa lo stesso stampo di lingua e gola.
import { Color } from 'three'

const ANGOLI = [[0,.34,.61,.86,1.07,1.25],[0,.25,.48,.74,1,1.25]]
// Il bordo inferiore scende dal centro verso la guancia. In tre quarti
// i denti del lato opposto restano dietro il labbro quando si beve.
const LUNGHEZZE = [[9.54,8.6,8.61,8.1,7.7],[7.6,7.04,6.78,6.05,6.03]]
const DAVANTI = [-1,-.87,-.52,0,.52,.87,1]
const DIETRO = [-1,-.75,0,.75,1]
// Dal colletto al margine incisale, poi all'interno. Frazione di altezza,
// rilievo, larghezza, intensità del colore e quota fredda dello smalto.
const CORONA = [
  [.045,-.38,.986,.60,.08],
  [.48,.17,.999,.86,.46],
  [.84,.02,.998,.97,.72],
  [1,-.52,.958,.93,1],
  [.96,-1.62,.83,.68,.77],
  [0,-2.14,.76,.38,.18]
]

export function arcate(P,C,I,sotto,bocca,giocatore=null) {
  const tono=new Color(), avorio=new Color('#e0cba9'), smalto=new Color('#e8e5dc')
  const mucosa=new Color('#883a40'), margine=new Color('#b85d5b')
  const righe=2+CORONA.length
  for(const giu of [0,1]){
    const A=ANGOLI[giu], r=giu ? .94 : 1, segno=giu?1:-1
    const base=bocca+(giu?-.01065:.0072)
    // Gli stessi due vertici formano il confine fra due festoni. La papilla
    // è continua anche fra gli incisivi centrali, senza cuciture sovrapposte.
    const nodi=new Map()
    for(const lato of [-1,1]) for(let d=0;d<5;d++){
      const latoDente=d<3 ? DAVANTI : DIETRO, n=latoDente.length
      const centro=(A[d]+A[d+1])/2, mezzo=(A[d+1]-A[d])/2
      // Alza insieme i margini dei quattro incisivi centrali del giocatore.
      // La gengiva resta ferma, il morso conserva il distacco a riposo.
      const quota=giocatore==='tu' && d===0 ? .68 : 0
      const L=LUNGHEZZE[giu][d]+segno*quota+.09*lato*Math.cos(4*d+giu)
      const indici=[]
      const triangolo=(a,b,c)=>{
        if(lato===segno) I.push(indici[a],indici[b],indici[c])
        else I.push(indici[a],indici[c],indici[b])
      }
      for(let j=0;j<righe;j++) for(const u of latoDente){
        const nodo=j<2 && Math.abs(u)===1
        if(nodo){
          const chiave=3*lato*(d+(u>0?1:0))+j
          if(nodi.has(chiave)){ indici.push(nodi.get(chiave)); continue }
          nodi.set(chiave,sotto.length)
        }
        const bordo=u*u, solco=bordo*bordo
        const collo=.18+1.36*bordo+.32*solco
        let h,fuori,largo=1
        if(j<2){
          h=j===0 ? -1.65 : collo
          fuori=(j===0 ? -1.08 : -.56)-.63*bordo
          tono.copy(mucosa).lerp(margine,j===1 ? .78 : .12)
        } else {
          const [t,profilo,ampiezza,luce,freddo]=CORONA[j-2]
          // Raccordo quadratico sulla cuspide e sulla cresta del canino
          // per evitare la punta in tre quarti.
          const punta=(d===2 ? .42 : d===1 ? .36 : .22)*bordo
          // Il margine rientra verso la guancia. Gli ultimi denti emergono
          // meno dalla gengiva e si perdono nel colore della parete.
          const rientro = (giu ? .12 : .27) + .11*d*d + (d===4 ? .42*u : 0)
          const taglio=L-punta-.35*solco-.11*u-rientro
          h=collo+(taglio-collo)*t
          // Contatto più stretto al centro della corona. Il margine
          // mantiene una piccola rientranza e l'ombra dello smalto.
          largo=ampiezza
          fuori=profilo-.34*bordo-.18*solco+(d===2 ? .18*(1-bordo):0)
          if(d>2 && j>=5) fuori-=.46*t
          tono.copy(avorio).lerp(smalto,freddo*(d===2 ? .83:1))
          tono.lerp(mucosa, .22*(d/4)**3)
          tono.multiplyScalar(luce*(1-.19*solco)*(1+.018*Math.sin(d*3+lato+giu)))
        }
        const a=lato*(centro+mezzo*largo*u)
        tono.multiplyScalar(1-.48*a*a)
        indici.push(sotto.length)
        P.push(Math.sin(a)*(23.5*r+fuori)*.001,base+segno*h*.001,.0945+Math.cos(a)*(27.2*r+fuori)*.001)
        C.push(tono.r,tono.g,tono.b)
        sotto.push(giu)
      }
      for(let j=0;j<righe-1;j++) for(let i=0;i<n-1;i++){
        const a=j*n+i
        triangolo(a,a+1,a+n)
        triangolo(a+1,a+n+1,a+n)
      }
      // Ritorno della gengiva dietro l'ultimo premolare di ciascun lato.
      // 8 file × 62 punti, 18 giunzioni condivise e 2 ritorni = 480.
      if(d===4){
        const a=lato*A[5], fondo=righe*n-1
        indici.push(sotto.length)
        P.push(Math.sin(a)*(23.5*r-3)*.001,base-segno*.00165,.0945+Math.cos(a)*(27.2*r-3)*.001)
        C.push(mucosa.r*.25,mucosa.g*.25,mucosa.b*.25)
        sotto.push(giu)
        triangolo(2*n-1,n-1,fondo+1)
        triangolo(fondo,2*n-1,fondo+1)
      }
      // Chiudi i fianchi fino al colletto. La base resta nascosta nella gengiva.
      for(let j=1;j<righe-2;j++){
        const a=j*n, fondo=(righe-1)*n
        triangolo(a,a+n,fondo)
        triangolo(a+2*n-1,a+n-1,fondo+n-1)
      }
    }
  }
}
