// I clienti della terrazza e la gente in pista hanno riferimenti diversi.
// Il pedone li incontra soltanto quando i due corpi occupano la stessa quota.
import { toccaCerchio } from './urti-conti.js'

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
  if(entra<0){P.vx-=nx*entra; P.vz-=nz*entra}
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
  if(!pista.length && !clienti.length)return
  const y=d.y??P.neve(x0,z0)
  // Una seconda persona può chiudere il passaggio dopo la prima correzione.
  for(let i=0;i<5;i++) {
    let urto=false
    for(const n of pista)if(separa(P,n,.56,x0,z0,y,1.76,margine))urto=true
    for(const q of clienti)if(q.stato!=='giu' && separa(P,q,.50,x0,z0,y,q.alto??1.76,margine))urto=true
    if(!urto)break
  }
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
