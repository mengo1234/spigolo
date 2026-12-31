// I clienti della terrazza e la gente in pista hanno riferimenti diversi.
// Il pedone li incontra soltanto quando i due corpi occupano la stessa quota.
import { toccaCerchio } from './urti-conti.js'
import { conSci, contro } from './sci-in-spalla.js'
import { spallata, steso } from './contatti-sci.js'

function separa(P,q,r,x0,z0,y,alto,margine) {
  if(q.y!=null && (q.y>y+1.62 || q.y+alto<y+.08))return false
  const d=P.d, c=toccaCerchio(x0,z0,d.x,d.z,q.x,q.z,r)
  if(!c)return false
  const {nx,nz}=c
  // Fermati sul piano tangente del primo contatto. Se l'altro è comparso
  // addosso, recupera solo un passo per volta, anche a centri coincidenti.
  const prima=(x0-q.x)*nx+(z0-q.z)*nz
  const ora=(d.x-q.x)*nx+(d.z-q.z)*nz
  const spingi=Math.min(r,prima+margine)-ora
  if(spingi<=1e-8)return false
  d.x+=nx*spingi; d.z+=nz*spingi
  const entra=P.vx*nx+P.vz*nz
  if(entra<0){
    if(entra<(P.piuForte?.entra??0))P.piuForte={entra,q,ex:nx*entra,ez:nz*entra}
    P.vx-=nx*entra; P.vz-=nz*entra
  }
  return true
}

/** Contro gli sci in spalla ci si ferma: resta solo il passo che scivola di lato. */
function fermaSci(P,p,x0,z0,y) {
  const d=P.d,q=p.rif,c=p.corpo
  if(q.y!=null && Math.abs(q.y-y)>1.2)return false
  const a=p.gruppo.angolo||0,o={x:q.x,z:q.z,k:c.k},u=contro(o,c.giro+a,x0,z0,d.x,d.z)
  if(!u)return false
  const dx=d.x-u.x,dz=d.z-u.z,l=Math.hypot(dx,dz)
  let nx=dx/l,nz=dz/l
  if(!(l>1e-4)) {const m=Math.hypot(x0-u.x,z0-u.z)||1;nx=(x0-u.x)/m;nz=(z0-u.z)/m}
  d.x+=nx*(u.r-l);d.z+=nz*(u.r-l)
  const entra=P.vx*nx+P.vz*nz
  if(entra<0){P.vx-=nx*entra;P.vz-=nz*entra}
  return true
}

export function contattiPedone(P,x0,z0,dt) {
  const d=P.d,M=P.M, x=d.x,z=d.z,lungo=Math.hypot(x-x0,z-z0)
  const margine=1.6*dt,raggio=.56+lungo+margine
  const pista=P.sciatoriVicini??=[], clienti=P.vicini??=[]
  pista.length=clienti.length=0
  if(P.gente)for(const n of P.gente.lista) {
    if(n.vivo && !n.azione?.terra && Math.abs(n.x-x0)<raggio && Math.abs(n.z-z0)<raggio)pista.push(n)
  }
  M.persone?.vicine?.(x0,z0,raggio,clienti)
  // Gli sci in spalla sporgono più di un metro: fermano chi ci cammina contro,
  // ma non lo spingono mai. Se è l'altro a girarsi, tocca a lui aver cura.
  const sci=P.sciVicini??=[]
  sci.length=0
  for(const g of M.persone?.gruppi??[])if(g.pronto && g.nome==='paese')for(const p of g.gente) {
    const q=p.rif
    if(q.stato!=='via' && q.stato!=='giu' && Math.abs(q.x-x0)<2+lungo && Math.abs(q.z-z0)<2+lungo && conSci(p))sci.push(p)
  }
  const fermi=P.fermiVicini??=[]
  fermi.length=0
  for(const C of M.urti?.comparse??[])if(C.visibile!==false && (C.fa==='fermo' || C.fa==='seduto') && Math.abs(C.x-x0)<raggio && Math.abs(C.z-z0)<raggio)fermi.push(C)
  P.piuForte=null
  if(!pista.length && !clienti.length && !sci.length && !fermi.length)return
  const y=d.y??P.neve(x0,z0)
  // Una seconda persona può chiudere il passaggio dopo la prima correzione.
  for(let i=0;i<5;i++) {
    let urto=false
    for(const n of pista)if(separa(P,n,.56,x0,z0,y,1.76,margine))urto=true
    for(const q of clienti)if(!steso(M.persone,q) && separa(P,q,.50,x0,z0,y,q.alto??1.76,margine))urto=true
    for(const C of fermi)if(separa(P,C,.45,x0,z0,y,1.76,margine))urto=true
    for(const p of sci)if(fermaSci(P,p,x0,z0,y))urto=true
    if(!urto)break
  }
  // Di corsa l'altro si prende la spallata: si vede e si sente.
  const forte=P.piuForte
  if(forte && !fermi.includes(forte.q))spallata(P,clienti.includes(forte.q)?'festa':'pista',forte.q,forte.ex,forte.ez)
  if(d.x===x && d.z===z)return
  const l=Math.hypot(d.x-x0,d.z-z0)
  if(l>lungo+margine) {
    const k=(lungo+margine)/l
    d.x=x0+(d.x-x0)*k;d.z=z0+(d.z-z0)*k
  }
  // Il contatto con le persone avviene dopo il controllo delle barriere.
  // Non farsi spingere dalla parte opposta di una rete o dentro un mobile.
  const b=M.barriere
  if(b)b.aPiedi=P.calp.pronto
  const rete=b?.tocca(x0,z0,d.x,d.z,d.y??undefined)
  if(b)b.aPiedi=false
  if(rete || P.muro(d.x,d.z) && !P.muro(x0,z0)) {
    d.x=x0;d.z=z0
    P.vx=P.vz=0
  }
}
