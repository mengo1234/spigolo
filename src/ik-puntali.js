// IK sul triangolo spalla–gomito–punta. Avambraccio, guanto e bastone
// ruotano in blocco: nessun grado di libertà aggiunto alla presa.
import { Quaternion, Vector3 } from 'three'

const tra = (a,b,x) => {
  const t = Math.min(1, Math.max(0, (x-a)/(b-a)))
  return t*t*(3-2*t)
}
const giro = (da,a) => new Quaternion().setFromUnitVectors(da.normalize(),a.normalize())

function raggiungi(t,i,obiettivo,lunga,prepara=0,mondo,quota) {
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
  // Finché la punta è in aria limita solo la rotazione aggiunta dall'IK.
  // La posa di ingresso e l'orientamento della presa rimangono istantanei.
  // Con più dei 30 mm di discesa e 4 di margine ancora disponibili,
  // anticipa l'ultimo tratto dell'omero senza ruotare l'avambraccio.
  if(prepara && t.posa.spinge>.99){
    const scarto=prepara*tra(0.99,1,t.posa.spinge)*tra(.034,.039,quota)*0.04
    if(scarto>0){
      spalla.slerp(new Quaternion(),-scarto)
      nuovo.copy(E).sub(S).applyQuaternion(spalla).add(S)
    }
  }
  const prima=t.morsi.prepara?.[i], ora=t.posa.tempo
  if(prepara && prima?.mondo===mondo && ora>prima.ora && ora-prima.ora<.05){
    const limite=315*Math.PI/180*(ora-prima.ora)
    const arco=prima.q.angleTo(spalla)
    if(arco>limite){
      const q=spalla.clone().slerp(prima.q,prepara*(1-limite/arco))
      const gomito=E.clone().sub(S).applyQuaternion(q).add(S)
      // Non spingere il puntale nella neve per frenare l'omero.
      if(gomito.y>nuovo.y){
        nuovo.copy(gomito)
        spalla.copy(q)
      }
    }
  }
  const polso=W.clone().sub(E).applyQuaternion(sotto).add(nuovo)
  const angolo=nuovo.clone().sub(S).angleTo(polso.clone().sub(nuovo))
  if(spalla.w<Math.cos(.24/2) || sotto.w<Math.cos(.16/2) || angolo<.18 || angolo>2.1) return false

  if(prepara) (t.morsi.prepara??=[])[i]={q:spalla,ora,mondo}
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
    if(t.morsi.prepara)t.morsi.prepara[i]=null
    t.morsi[i]=null
    return false
  }
  // Anima normalizza in vento il tratto 4–22 m/s.
  const v=4+(p.vento??0)*18, peso=1-tra(6.963,7,v)**2
  const prepara=tra(.45,1,p.spinge)*peso
  let m=t.morsi[i]
  if(m && (m.mondo!==mondo || tempo<m.ultimo || tempo-m.ultimo>.08)) m=t.morsi[i]=null
  if(t.morsi.prepara && (m || !prepara || p.spinge===1))t.morsi.prepara[i]=null
  if(m) m.ultimo=tempo
  const dt=m ? tempo-m.inizio : 0
  if(dt>.178 || (!m && p.spinge!==1 && (!prepara || v<=4))) return false
  const P=t.punti.punte[i].clone().applyQuaternion(g.quaternion).add(g.position)
  // In velocità prepara il punto di carico un po' più indietro e
  // all'esterno. La punta percorre meno strada per tornare libera.
  const veloce=tra(6.5,6.66,v), medio=tra(4,4.7,v)*(1-veloce)
  const passo=new Vector3((i?1:-1)*(.024*medio+.016*veloce),0,.043*medio+.076*veloce)
  passo.applyQuaternion(g.quaternion)
  passo.y=0
  const h=P.y-mondo.altezza(P.x,P.z)
  if(!Number.isFinite(h)) return false
  // Una sola presa per colpo, anche se la pattinata riporta spinge a 1.
  if(!m && p.spinge===1 && h<.05)
    m=t.morsi[i]={mondo,p:P.clone().add(passo),inizio:tempo,ultimo:tempo,delta:new Vector3(),v,rapido:tra(6.5,6.63,v)}
  if(!m) {
    // Prepara la discesa in velocità senza toccare la neve prima dell'impulso.
    if(!prepara || h>.14) return false
    P.addScaledVector(passo,prepara*(1-tra(.105,.14,h)))
    P.y=mondo.altezza(P.x,P.z)+h-prepara*tra(6.5,6.62,v)*Math.min(.03,Math.max(0,h-.004))*(1-tra(.052,.14,h))
    if(!Number.isFinite(P.y)) return false
    return raggiungi(t,i,P.sub(g.position).applyQuaternion(g.quaternion.clone().invert()),lunga,veloce,mondo,h)
  }
  if(P.distanceToSquared(m.p)>1) return false
  // Sotto carico blocca XZ entro la corsa utile. Poi rilascia lo
  // scarto raggiunto, senza rincorrere l'ancora a braccio disteso.
  const k=m.rapido
  // A bassa velocità resta il sostegno lungo. Negli altri casi
  // raccorda lo scarto al primo tratto di presa prima del recupero.
  // Anticipa anche lo stacco verticale se si è già vicini ai 7 m/s.
  const limite=tra(6.88,6.91,m.v)
  const lenta=1-tra(4,4.7,m.v)
  if(dt<=.067-.033*k-.017*k*limite){
    m.delta.subVectors(m.p,P)
    m.delta.y=0
    m.delta.clampLength(0,.055+.01*lenta+.048*k)
    if(dt<=.017) (m.iniziale??=new Vector3()).copy(m.delta)
    else m.delta.lerp(m.iniziale,.4*(1-lenta)*tra(.034-.017*k,.062-.028*k,dt))
  }
  const rilascio=tra(.049+.032*(lenta-k),.117+.061*(lenta-k),dt)
  const X=P.clone().addScaledVector(m.delta,peso*(1-rilascio))
  // La punta nominale precede di circa 3 mm il contatto della maglia.
  const carico=peso*(1-tra(.034-.017*limite,.12-.048*k,dt))*(1-tra(.04,.09,h))
  X.y=mondo.altezza(X.x,X.z)+h+(.00294-h)*carico
  if(!Number.isFinite(X.y) || X.distanceToSquared(P)<1e-14) return false
  const locale=X.sub(g.position).applyQuaternion(g.quaternion.clone().invert())
  return raggiungi(t,i,locale,lunga)
}
