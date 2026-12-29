import {haPistola} from './risposta-pista.js'
import {ARMI,protetto} from './armi.js'

function bersaglio(q){
  const A=q.az,d=q.S.d
  let vicino=null,min=1.86
  function valuta(n,agente){
    if (!n || protetto(n) || n.classe || n.senzaPistola) return
    const l=Math.hypot(n.x-d.x,n.z-d.z)
    if(l>=min)return
    if(agente){
      if(!n.terra || !n.f || n.via || n.finito || n.tipo==='eli')return
    }else if(!haPistola(n) || !(n.stato==='fermo'||n.azione?.terra||n.azione?.fa==='risponde'))return
    const M=q.giro.M
    if(Math.abs(M.altezza(n.x,n.z)-M.altezza(d.x,d.z))>1.3)return
    for(const k of [.25,.5,.75]) if(M.urto?.(d.x+(n.x-d.x)*k,d.z+(n.z-d.z)*k))return
    vicino=n;min=l
  }
  for(const n of q.giro.X.gente?.lista??[])valuta(n,false)
  for(const u of A.carabinieri?.caccia?.unita??[])valuta(u,true)
  return vicino
}

export function disarmo(q) {
  const n=bersaglio(q)
  if(!n)return null
  return {x:n.x,z:n.z,r:1.86,prima:1.5,figura:'pistola',nome:'Ruba la pistola',ladro:true,fai:()=>prendi(q,n)}
}

async function prendi(q,n){
  if(q.attesa||!q.disponibile()||bersaglio(q)!==n)return
  const attesa=q.attesa={}, A=q.az
  try{
    await q.carica('pistola')
    if(q.attesa!==attesa||!q.disponibile()||bersaglio(q)!==n)return
    A.crea();A.posaArmi()
    n.senzaPistola=true
    q.disarmati??=new Set()
    q.disarmati.add(n)
    if(n.difesa)n.difesa.visible=false
    const sparati=n.azione?.fa==='risponde'?n.azione.colpi??0:0
    A.armi.dai('pistola',true,ARMI.pistola.colpi-sparati)
    if(!n.terra && !n.azione?.terra)A.panico.comincia(n,'maniSu')
    A.carabinieri.reato({x:n.x,z:n.z,gravita:1})
    A.suoni.ricarica('pistola')
    A.A.avviso('Pistola nello zaino','info',1800)
  }catch(e){
    if(q.attesa===attesa)A.A.avviso('Pistola non disponibile','occhio',1600)
    console.warn('[disarmo]',e)
  }finally{if(q.attesa===attesa)q.attesa=null}
}
