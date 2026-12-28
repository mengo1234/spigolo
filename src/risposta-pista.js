import { protetto } from './armi.js'
import { modello, vampa } from './armi-modelli.js'
import { vivo } from './vivo.js'

// Tratto stabile del personaggio, indipendente da quante volte si spara.
export function haPistola(n) {
  return n.vivo && !protetto(n) && !n.classe && !n.servizio && !n.tavola &&
    n.ruolo!=='pattuglia' && n.ruolo!=='soccorritori' && !n.pattuglia && !n.soccorso && Number.isInteger(n.i) && n.i%9===4
}

export function libero(M,n,d,persone) {
  const dx=d.x-n.x,dz=d.z-n.z,l=Math.hypot(dx,dz)
  if (l<2 || l>32 || d.nascosto || d.caduta || d.scena || d.maniSu) return false
  for(const p of persone) if (p!==n && p.vivo) {
    const x=p.x-n.x,z=p.z-n.z, s=(dx*x+dz*z)/l
    if(s>=-1 && s<=l+2 && Math.abs(dx*z-dz*x)/l < (protetto(p)?3:1.2)) return false
  }
  const G=M.paese?.gente
  if (G?.gruppo?.pronto) for(const p of G.gruppo.gente) {
    if(p.rif.stato==='via') continue
    const x=p.corpo.x+G.ox-n.x, z=p.corpo.z+G.oz-n.z, s=(dx*x+dz*z)/l
    if(s>=-1 && s<=l+2 && Math.abs(dx*z-dz*x)/l<2) return false
  }
  const h=M.altezza(n.x,n.z)+1.5, fine=M.altezza(d.x,d.z)+1
  for(let i=1;i<l-.6;i+=.65) {
    const x=n.x+dx*i/l,z=n.z+dz*i/l
    if(M.urto(x,z) || M.altezza(x,z)>h+(fine-h)*i/l-.2) return false
  }
  return true
}

export function replica(P,n,a,d) {
  if (!n.difesa) {
    const g=n.difesa=modello('pistola')
    n.corpo.add(g);g.rotation.y=Math.PI
    const f=g.lampo=vampa();f.scale.setScalar(.32);f.position.set(0,.055,-.2);g.add(f)
  }
  const g=n.difesa,S=P.az.S, C=P.az.carabinieri
  g.visible=a.t>.45
  const ritorno=Math.max(0,1-(a.t-(a.sparo??-1))/.21)
  g.position.set(.03,1.51+.04*ritorno,.47-.06*ritorno)
  g.lampo.visible=ritorno>.68
  const l=Math.hypot(n.x-d.x,n.z-d.z)
  if(!P.az.vale || !S || S.fermati || S.giro?.salita || C.arresto || C.alzate || !haPistola(n) || l>34 || d.caduta || a.t>4.5) {
    g.visible=false;a.dura=0;return
  }
  if(a.t<(a.prossimo??1.32) || (a.colpi??0)>=2) return
  a.prossimo=a.t+.23
  if(!libero(P.M,n,d,P.gente.lista) || !liberoAgenti(C,n,d,l)) return
  a.sparo=a.t;a.prossimo=a.t+1.55;a.colpi=(a.colpi??0)+1
  const pan=P.pan(n)
  P.suoni.sparo('pistola',l,pan);g.lampo.visible=true
  vivo.manda('sparo',{x:n.x,y:P.M.altezza(n.x,n.z)+1.5,z:n.z,dx:(d.x-n.x)/l,dy:0,dz:(d.z-n.z)/l,da:'difesa'})
  if(Math.random()<.48/(1+l/24+Math.abs(d.v??0)/10)) P.az.ferito(S,.12,n.x,n.z)
  else P.suoni.sibilo(pan)
}
function liberoAgenti(C,n,d,l) {
  return !C.lista.some(u=>u.tipo!=='eli' && Math.hypot(n.x-u.x,n.z-u.z)+Math.hypot(d.x-u.x,d.z-u.z)<l+.4)
}
