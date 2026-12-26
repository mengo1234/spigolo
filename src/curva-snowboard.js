// Solo i figuranti su tavola con scheletro. Le pose di folla e i gesti
// restano la base, qui si trasferisce il peso fra gli attacchi fissi.
import { Quaternion, Vector3 } from 'three'
import { INDICE } from './persone-corpo.js'

const V=()=>new Vector3()
const q=new Quaternion(), asse=V(), spalla=V(), polso=V(), guida=V()
const limita=x=>Math.max(-1,Math.min(1,x))
function sale(a,b,x) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

export function pesoTavola(o,n) {
  o.guidaTavola=0
  o.anticipoTavola=0
  if(n.stato!=='scia'||n.giu||n.azione||n.ossuto||o.mix<=0) return
  const {X,passo,stile}=o
  const w=sale(.24,1,o.mix), s=n.salto
  // In stacco lascia le braccia alla presa. Quando le dita lasciano
  // la lamina il gomito torna a bilanciare solo dopo il molleggio.
  if(s) o.rientroTavola=Math.max(0,s.t-.62*s.su-.72)
  else if(o.rientroTavola<.34) o.rientroTavola+=o.dt
  const ritorno=sale(0,.34,o.rientroTavola??.34)
  o.guidaTavola=w*((s?1-sale(0,.22,s.t):0)+ritorno)
  if(!passo||n.alto||s||!o.guidaTavola) return

  // Il busto prepara il cambio una frazione di secondo prima delle
  // gambe. Nella curva lunga si carica la coda, in uscita si va avanti
  // sul piede anteriore e si distendono le ginocchia.
  const k=o.guidaTavola*sale(1.2,6,n.vc||0)*(1-sale(0,.7,Math.max(n.molla||0,n.frenata||0,n.sbilancia||0)))
  const carico=limita(passo.curva), variazione=limita((limita(n.curva||0)-carico)*3.25)
  const pressione=carico*carico, cambio=variazione*variazione
  const rilascio=Math.max(0,-carico*variazione)
  o.anticipoTavola=k*variazione
  q.fromArray(X,79).normalize()
  asse.set(-.023*variazione,.018*rilascio-.014*pressione,.034*cambio-.021*pressione).applyQuaternion(q)
  X[0]+=asse.x*k*o.k
  X[1]+=asse.y*k*o.k
  X[2]+=asse.z*k*o.k
  const bilancia=k*(1-sale(0,.7,stile?.w||0))
  X[3]-=.044*variazione*bilancia
  for(let i=0;i<2;i++) {
    // Il braccio anteriore apre la strada, quello dietro compensa.
    // La differenza fra curva richiesta e carico evita un'oscillazione
    // periodica quando la tavola procede diritta.
    const m=9+i*3, lato=i?1:-1
    const u=lato*bilancia*o.k*variazione
    X[m]-=.046*u
    X[m+1]+=.024*u
    X[m+2]+=.018*u
    X[m+6]-=.023*u
    X[m+7]+=.012*u
  }
}

// La guida disegnata del gomito può quasi annullarsi quando spalla,
// gomito e polso si allineano fra due pose. Si aggiunge un riferimento
// solidale con il torace e si rallenta l'ultimo tratto dell'estensione.
export function guidaTavola(o,i,ginocchio,su,fr,sx) {
  const {P,X,guidaTavola:w}=o
  if(!w) return
  const m=9+i*3, k=P.scala, lato=i?-1:1, gesto=o.stile?.w||0
  ginocchio.z+=o.anticipoTavola*(i ? .105 : -.058)
  spalla.fromArray(P.P,(i?INDICE.R_UpperArm:INDICE.L_UpperArm)*3)
  polso.fromArray(X,m).divideScalar(k)
  const distanza=spalla.distanceTo(polso)/(P.L.braccio+P.L.avambraccio)
  if(distanza>.91) {
    const d=.976-.066*Math.exp((.91-distanza)/.066)
    polso.lerpVectors(spalla,polso,1+w*(1-.83*gesto)*(d/distanza-1))
    polso.multiplyScalar(k).toArray(X,m)
  }
  const forza=w*k*(1-.36*gesto)
  guida.fromArray(X,m+6).addScaledVector(su,-.09*forza)
    .addScaledVector(fr,-.061*forza).addScaledVector(sx,.026*lato*forza).toArray(X,m+6)
}

// La mano segue subito il gomito. Solo la rotazione attorno all'asse
// dell'avambraccio ha inerzia, soprattutto quando si alza per salutare.
export function palmoTavola(o,i,direzione,normale) {
  if(!o.guidaTavola||o.presaTavola||!o.dt) {
    if(o.palmiTavola) o.palmiTavola[i].set(0,0,0)
    return
  }
  const palmi=o.palmiTavola??=[V(),V()]
  const v=palmi[i]
  if(v.lengthSq()===0) v.copy(normale)
  v.addScaledVector(direzione,-direzione.dot(v)).lerp(normale,1-Math.exp(-11*o.dt)).normalize()
  normale.lerp(v,o.guidaTavola)
}
