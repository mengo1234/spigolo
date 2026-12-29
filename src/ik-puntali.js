// IK sul triangolo spalla–gomito–punta. Avambraccio, guanto e bastone
// ruotano in blocco: nessun grado di libertà aggiunto alla presa.
import { Quaternion, Vector3 } from 'three'

const tra = (a,b,x) => {
  const t = Math.min(1, Math.max(0, (x-a)/(b-a)))
  return t*t*(3-2*t)
}
const giro = (da,a) => new Quaternion().setFromUnitVectors(da.normalize(),a.normalize())

function raggiungi(t,i,obiettivo,lunga) {
  const A=t.atleta, br=A.braccia[i], S=br.spalla, E=br.gomito, W=br.polso
  const punta=t.punti.punte[i], om=E.clone().sub(S), leva=punta.clone().sub(E)
  const asse=obiettivo.clone().sub(S), d=asse.length()
  if(d<.1) return false
  asse.divideScalar(d)
  // Cerchio comune alle sfere con centri S e obiettivo, polo verso il gomito attuale.
  const h=(d*d+om.lengthSq()-leva.lengthSq())/(2*d)
  const r2=om.lengthSq()-h*h
  const polo=om.clone().addScaledVector(asse,-om.dot(asse))
  if(r2<.0025 || polo.lengthSq()<.001) return false
  const nuovo=S.clone().addScaledVector(asse,h).addScaledVector(polo.normalize(),Math.sqrt(r2))
  const spalla=giro(om,nuovo.clone().sub(S))
  const sotto=giro(leva,obiettivo.clone().sub(nuovo))
  const polso=W.clone().sub(E).applyQuaternion(sotto).add(nuovo)
  const angolo=nuovo.clone().sub(S).angleTo(polso.clone().sub(nuovo))
  if(spalla.w<Math.cos(.24/2) || sotto.w<Math.cos(.16/2) || angolo<.18 || angolo>2.1) return false

  const lato=i?'R_':'L_'
  for(const osso of ['UpperArm','Forearm','Hand']){
    const nome=lato+osso
    A.osso(nome,A.W[nome].D.clone().premultiply(osso==='UpperArm'?spalla:sotto))
  }
  const b=t.bastoni[i]
  b.position.sub(E).applyQuaternion(sotto).add(nuovo)
  E.copy(nuovo)
  W.copy(polso)
  A.gom.value.setComponent(i,Math.min(1,Math.max(0,(angolo-.25)/1.2)))
  const g=t.guanti[i]
  g.polso.position.copy(W)
  g.polso.quaternion.premultiply(sotto)
  b.quaternion.premultiply(sotto)
  t.dita.metti(i,W,b.quaternion)
  t.punti.manine[i].copy(g.mano.position)
  punta.copy(b.position).addScaledVector(new Vector3(0,-1,0).applyQuaternion(b.quaternion),lunga)
  return true
}

// L'ancora è in coordinate mondo. Non filtrare la posa né avanzare il tempo.
export function ancora(t,i,mondo,lunga) {
  const p=t.posa, g=t.gruppo, tempo=p.tempo
  if(!t.appoggiNeve[i] || !Number.isFinite(tempo)) {
    t.morsi[i]=null
    return false
  }
  // Anima normalizza in vento il tratto 4–22 m/s.
  const v=4+(p.vento??0)*18, peso=1-tra(6.963,7,v)**2
  const prepara=tra(.70,1,p.spinge)*tra(6.5,6.62,v)*peso
  let m=t.morsi[i]
  if(m && (m.mondo!==mondo || tempo<m.ultimo || tempo-m.ultimo>.08)) m=t.morsi[i]=null
  if(m) m.ultimo=tempo
  const dt=m ? tempo-m.inizio : 0
  if(dt>.178 || (!m && p.spinge!==1 && !prepara)) return false
  const P=t.punti.punte[i].clone().applyQuaternion(g.quaternion).add(g.position)
  const h=P.y-mondo.altezza(P.x,P.z)
  if(!Number.isFinite(h)) return false
  // Una sola presa per colpo, anche se la pattinata riporta spinge a 1.
  if(!m && p.spinge===1 && h<.05)
    m=t.morsi[i]={mondo,p:P.clone(),inizio:tempo,ultimo:tempo,delta:new Vector3(),limite:tra(6.76,6.86,v),rapido:tra(6.5,6.63,v)}
  if(!m) {
    // Prepara la discesa in velocità senza toccare la neve prima dell'impulso.
    if(!prepara || h<.006 || h>.12) return false
    P.y-=prepara*Math.min(.024,h-.006)*(1-tra(.065,.12,h))
    return raggiungi(t,i,P.sub(g.position).applyQuaternion(g.quaternion.clone().invert()),lunga)
  }
  if(P.distanceToSquared(m.p)>1) return false
  // Sotto carico blocca XZ entro la corsa utile. Poi rilascia lo
  // scarto raggiunto, senza rincorrere l'ancora a braccio disteso.
  const k=m.rapido
  if(dt<=.067-.033*k){
    m.delta.subVectors(m.p,P)
    m.delta.y=0
    m.delta.clampLength(0,.065+.038*k)
  }
  const rilascio=tra(.081-.046*k-.018*m.limite,.178-.044*k-.05*m.limite,dt)
  const X=P.clone().addScaledVector(m.delta,peso*(1-rilascio))
  // La punta nominale precede di circa 3 mm il contatto della maglia.
  const carico=peso*(1-tra(.034,.12,dt))*(1-tra(.04,.09,h))
  X.y=mondo.altezza(X.x,X.z)+h+(.00297-h)*carico
  if(!Number.isFinite(X.y) || X.distanceToSquared(P)<1e-14) return false
  const locale=X.sub(g.position).applyQuaternion(g.quaternion.clone().invert())
  return raggiungi(t,i,locale,lunga)
}
