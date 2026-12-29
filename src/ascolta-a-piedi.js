// Dialogo mentre si è a piedi. La posa degli scarponi è già calcolata.
// Si aggiungono soltanto i movimenti del busto, delle braccia e del collo.
import { Vector3 } from 'three'
import { liscio } from './posa-piedi.js'

const occhio=new Vector3(), mira=new Vector3(), alto=new Vector3(), lato=new Vector3(), davanti=new Vector3()
const R=Math.PI/180
const limita=(x,m)=>Math.max(-m,Math.min(m,x))
const onda=t=>t<=0 || t>=1 ? 0 : Math.sin(Math.PI*t)**2

// Risposta smorzata al cambio di battuta. Conserva la velocità anche se
// si salta una riga a metà gesto. La posa guidata dai comandi resta diretta.
class Rotazione {
  x=0
  v=0
  passo(meta,f,dt) {
    const d=this.x-meta, q=this.v+f*d, e=Math.exp(-f*dt)
    this.x=meta+(d+q*dt)*e
    this.v=(this.v-q*f*dt)*e
    return this.x
  }
  get ferma(){return Math.abs(this.x)<.00025 && Math.abs(this.v)<.005}
}
function gira(v,c,s,a) {
  const x=v[0]-(a?.[0]??0), z=v[2]-(a?.[2]??0)
  v[0]=x*c-z*s+(a?.[0]??0); v[2]=z*c+x*s+(a?.[2]??0)
}

// Cenni legge l'onda della mano sul campione S.m. Qui si usa lo stesso
// campione per la posa, senza aspettare che il comando venga riconosciuto.
// La fusione dipende dall'altezza del polso, mai dal numero di fotogrammi.
function saluto(F,m,H) {
  const i=m.manoD.alta>m.manoS.alta ? 1 : 0
  const mano=i ? m.manoD : m.manoS, altra=i ? m.manoS : m.manoD
  const k=liscio(.28,.99,mano.alta)*liscio(.06,.35,mano.alta-altra.alta)*
    liscio(.09,m.fianco ? .15 : .35,mano.v)*(1-liscio(.92,1.05,altra.alta))
  if(!k || !H.attivo)return
  if(!H.dialogo && !(H.storia.ora ? H.fermo : H.incontri.sentito || H.sfide?.ascolta || H.vicino(15)))return
  const sopra=i ? m.braccia.sopraD : m.braccia.sopraS, sotto=i ? m.braccia.sottoD : m.braccia.sottoS
  if(!sopra || !sotto)return
  alto.fromArray(F.su).normalize()
  lato.fromArray(F.fr).cross(alto).normalize()
  occhio.fromArray(F.a).addScaledVector(alto,.458).addScaledVector(lato,i ? .172 : -.172)
  const polso=F.m[i],polo=F.g[i]
  for(let j=0;j<3;j++) {
    const segno=j===2?-1:1
    const arrivo=occhio.getComponent(j)+segno*(.285*sopra[j]+.25*sotto[j])
    polso[j]+=(arrivo-polso[j])*k
    polo[j]+=(segno*(sopra[j]-sotto[j])-polo[j])*k
  }
}

export function ascoltaAPiedi(G,F,p,dt) {
  const P=G.P,d=P.d,V=G.X.vivi,D=V?.H.dialogo
  const S=G.S, m=!G.mano && S && !S.leva && !S.demo && S.m
  const mano=!!(V && m?.braccia && m.manoS && m.manoD && m.visto>=.35)
  if(!D && !G.ascolto && !mano)return
  if(!P.attivo || d.scena || d.caduta || P.volo || P.mira!=null || P.guardia>.03 || P.fuso || G.fase ||
    p.mani?.some(m=>m!=='sciolta') || G.X.giochi?.cubi?.ho || G.X.azione?.armi?.arma || G.X.azione?.carabinieri?.arresto) {
    G.ascolto=null
    return
  }
  const C=D && !D.finito && (D.persone[D.chi]??Object.values(D.persone)[0])
  if(!C && !G.ascolto) { if(mano)saluto(F,m,V.H); return }
  const a=G.ascolto??={spalle:new Rotazione(),giro:new Rotazione(),alza:new Rotazione(),cenno:1}
  dt=Math.min(.08,Math.max(0,dt))
  let testa=0, su=0, busto=0
  if(C) {
    // Stessi riferimenti di Regia.inquadra. Il primo fotogramma può
    // precedere la creazione dell'attore o il suo arrivo da un altro luogo.
    const attore=V.compagnia.attori.get(C.chi.id)
    const visibile=attore?.pronto && attore.s.gruppo.visible
    if(visibile)attore.occhio(mira)
    if(!visibile || Math.hypot(mira.x-C.x,mira.z-C.z)>1.1)mira.set(C.x,(C.y??G.M.altezza(C.x,C.z))+(C.fa==='caduto' ? .43 : C.fa==='seduto' ? 1.1 : 1.62),C.z)
    const testa3=G.scena.tu.testa
    testa3.localToWorld(occhio.set(0,-.035,-.09))
    if(Math.hypot(occhio.x-d.x,occhio.z-d.z)>.8 || Math.abs(occhio.y-P.y)>2.35)occhio.set(d.x,P.y+1.62,d.z)
    mira.sub(occhio)
    const x=mira.x,z=mira.z,c=Math.cos(d.rotta),s=Math.sin(d.rotta)
    mira.set(x*c+z*s,mira.y,z*c-x*s).normalize()
    busto=limita(Math.atan2(mira.x,-mira.z)*.32,.25)
    if(D!==a.dialogo) {a.dialogo=D; a.ultima=D.ultima}
    if(D.ultima!==a.ultima) {
      a.ultima=D.ultima
      if(a.cenno>=.8)a.cenno=0
    }
  }
  a.cenno=Math.min(1,a.cenno+dt/.74)
  // Chi ha gli sci in spalla può voltare il capo, la mano rimane in presa.
  const spalle=a.spalle.passo(G.mano?0:busto,10,dt)
  if(!G.mano) {
    const c=Math.cos(spalle),s=Math.sin(spalle)
    gira(F.fr,c,s); gira(F.su,c,s)
    for(let i=0;i<2;i++){gira(F.m[i],c,s,F.a); gira(F.g[i],c,s)}
    // Una risposta non implica necessariamente sì o no. Solo un gesto
    // della mano aperta, che accompagna la scelta fatta col comando.
    const w=mano ? 0 : onda(a.cenno)
    F.m[1][1]+=.27*w; F.m[1][2]-=.24*w
    F.m[1][0]+=(.035-.065*a.cenno)*w
    F.g[1][1]-=.43*w
  }
  if(C) {
    // Il collo si muove rispetto al torace. Scomponi la direzione verso
    // il viso sugli stessi assi ortogonali di Sciatore.applica.
    alto.fromArray(F.su).normalize()
    lato.fromArray(F.fr).cross(alto).normalize()
    davanti.crossVectors(alto,lato)
    testa=limita(Math.atan2(mira.dot(lato),mira.dot(davanti)),1.02)-F.te[1]*R
    su=limita(Math.asin(limita(mira.dot(alto),1)),.53)-F.te[0]*R
  }
  F.te[1]+=a.giro.passo(testa,19,dt)/R
  F.te[0]+=a.alza.passo(su,17,dt)/R-4.1*onda((a.cenno-.1)*1.7)
  if(mano)saluto(F,m,V.H)
  if(!C && a.cenno===1 && a.spalle.ferma && a.giro.ferma && a.alza.ferma)G.ascolto=null
}
