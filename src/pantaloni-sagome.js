// Pantaloni delle sagome. Un profilo per taglio, con topologia costante
// e cuciture coerenti fra le pose di folla.js. Le misure sono in metri.
import { Vector3 } from 'three'
import { appoggia, fianchi, sullaForma, versoForma } from './bacino-sagome.js'
const V = (x,y,z) => new Vector3(x,y,z)
const sat = x => Math.max(0, Math.min(1,x))
const liscia = x => sat(x)**2 * (3 - 2*sat(x))

// Quota nell'atlante, raggio laterale e profondità. La fascia centrale
// della rotula e la piega del polpaccio sopravvivono ai tagli ridotti.
const misure = [
  [0,.074,.088], [.1,.092,.110], [.22,.098,.115], [.34,.089,.101],
  [.41,.081,.092], [.46,.076,.087], [.50,.074,.085], [.55,.074,.083],
  [.61,.069,.075], [.72,.076,.082], [.84,.070,.076], [.92,.079,.086],
  [.985,.081,.088], [1,.048,.056],
]
const tagli = [
  [0,.1,.22,.34,.41,.46,.5,.55,.61,.72,.84,.92,.985,1],
  [0,.15,.34,.41,.5,.55,.61,.72,.84,.92,.99,1],
  [0,.34,.48,.55,.64,.99,1],
]
const lati = [12,8,6]
const campioni = tagli.map((quote,l) => Array.from({length:lati[l]+1},(_,j)=>{
  const a = -Math.PI/2 + j/lati[l]*Math.PI*2
  return [Math.cos(a),-Math.sin(a)]
}))

const ALTA=.3 // fin qui la gamba è la pelle del bacino: stessa forma, stessa luce
export function pantalone(J,C,i,lod,tab) {
  const H=J.anche[i].clone().addScaledVector(J.su,.03), K=J.ginocchia[i], f=J.piedi[i]
  // Medesimo asse e arretramento del gambale costruito da scarpa().
  const tibia=K.clone().sub(f.p).normalize()
  const su=V(0,1,0).applyQuaternion(f.q).lerp(tibia,C.tavola ? .92 : .65).normalize()
  const base=f.p.clone().add(V(0,0,-.015).applyQuaternion(f.q))
  // La cuffia entra nel pantalone anche davanti, sopra le chiusure.
  // Sul retro la stoffa si appoggia più in basso e copre la scarpetta.
  const orlo=base.clone().addScaledVector(su,C.tavola?.064:.058)
  const coscia=K.clone().sub(H), stinco=orlo.clone().sub(K)
  const alta=coscia.length(), bassa=stinco.length()
  coscia.normalize(); stinco.normalize()

  // Il piano di flessione viaggia con il ginocchio, anche quando si
  // carica il lato della tavola. Portiamo la stessa cucitura attorno alla
  // curva, senza rincorrere indipendentemente i due tronchi della gamba.
  const asse=V().crossVectors(coscia,stinco)
  if(asse.lengthSq()<1e-8)asse.copy(J.assB).addScaledVector(coscia,-J.assB.dot(coscia))
  asse.normalize()
  const prima=V().crossVectors(coscia,asse), dopo=V().crossVectors(stinco,asse)
  const davanti=prima.clone().add(dopo).normalize()
  const rot=Math.atan2(J.assB.dot(davanti),J.assB.dot(asse))
  const c=Math.cos(rot), s=Math.sin(rot)
  const piega=Math.sqrt(sat((1-coscia.dot(stinco))*.5))
  // Le creste sopra e sotto il ginocchio convergono sul fianco esterno
  // quando si carica la gamba. In estensione si distendono insieme.
  const carico=liscia(piega)
  const co=Math.sqrt(1-piega*piega)
  const k=C.largo>1 ? 1.12 : C.donna ? .925 : 1
  const lato=i ? -1 : 1
  const gambo=V().crossVectors(asse,su).normalize()
  const fianco=V().crossVectors(su,gambo)
  const taglio=tagli[lod], F=fianchi(J,C), perno=V()
  const chiusura=F.chiusuraBusto*liscia((coscia.dot(F.su)-.12)/.40)
  const sezioni=taglio.map(t=>{
    // Un anello alla rotula, con un raccordo sopra e uno sotto a ogni distanza.
    const u=t
    const [a,b]=tab(misure,t===.99 ? .985 : u)
    const scala=1+(k-1)*(1-liscia((u-.75)/.25)*.60)
    const d=u<.55 ? (u-.55)*alta/.55 : (u-.55)*bassa/.45
    return {u,d,x:a*scala,z:b*scala}
  })
  const punto=(h,j,v)=>{
    const {u,d,x,z}=sezioni[h], [dx,dz]=campioni[lod][j]
    const esterno=dx*lato
    // Quadricipite più pieno in avanti, interno coscia rastremato, pieghe
    // oblique che si accorciano dietro il ginocchio e sopra lo scarpone.
    const a=dx*c-dz*s, b=dx*s+dz*c
    const dietro=Math.max(0,-b), fronte=Math.max(0,b)
    let rx=x, rz=z
    if(u<.41){
      rx-=Math.max(0,-esterno)*.010*(1-u/.41)
      rz+=.009*fronte*(1-u/.41)
    }
    const spazio=1-liscia((piega-.69)/.22)*dietro
    const tensione=piega*(.45+.55*dietro)*spazio
    if(u>=.34 && u<=.72){
      const cresta=u<=.40 ? 1 : u<=.46 ? -1 : u<=.5 ? .9 : u<.6 ? -.6 : u<.7 ? .8 : -.5
      rx+=.006*tensione*cresta*(.86+.25*esterno)
      rz+=.008*piega*cresta*dietro*spazio
    }
    if(u===.72)rz+=.016*dietro // il polpaccio
    if(u===.61)rz+=.006*dietro
    if(u===.61 || u===.5)rz+=.004*fronte*piega
    if(lod===1 && (u===.61 || u===.84)){rx+=.002; rz+=.003}
    if(u>.75 && u<1){
      // Pieghe più ampie sullo scarponcino morbido. La piega laterale
      // scende obliqua sul collo del piede e si richiude davanti.
      const arriccia=(u===.92 ? 1 : -.6)*(.003+.004*piega)*(.78+.27*esterno)
      const ampiezza=C.tavola?.006:.003
      rx+=ampiezza
      rz+=ampiezza+.003*fronte
      rx+=arriccia; rz+=arriccia
    }
    if(u===1){
      // La fodera rientra sotto la ghetta in tutti i livelli. Anche nel
      // rombo di quattro lati del modello remoto resta dentro la cuffia.
      const k=lod===2 ? .68 : .86
      return v.copy(orlo).addScaledVector(fianco,a*x*k).addScaledVector(gambo,b*z*k)
    }
    // Due raccordi quadratici: corto sulla rotula, lungo dietro. Con
    // grande flessione la stoffa si comprime tra coscia e polpaccio.
    const r=.115+.155*dietro*piega+.018*fronte
    let da=Math.min(0,d), di=Math.max(0,d), mezzo=0
    if(Math.abs(d)<r){
      const t=.5+.5*d/r
      da=-r*(1-t)**2; di=r*t*t; mezzo=2*t*(1-t)
    }
    // La ghetta conserva la propria inclinazione anche a gamba tesa.
    const obliqua=u===.5 ? .004*(1-dietro) : u===.46 ? -.004 : u===.61 ? -.009 : 0
    const sposta=spazio*esterno*(u===.92 ? .009 : obliqua*carico)
    const laterale=a*rx, prof=b*rz
    v.copy(K).addScaledVector(coscia,da).addScaledVector(stinco,di)
    const inizio=Math.max(0,-da/r), fine=Math.max(0,di/r)
    // All'esterno la punta della rotula tende la stoffa verso il davanti.
    // Sul retro l'arco interno è già formato dal raccordo più ampio.
    const cima=prof*(2-co)+r*piega*(.52+.48*b)+.004*fronte*piega
    v.addScaledVector(asse,laterale)
      .addScaledVector(prima,Math.min(1,inizio)*prof)
      .addScaledVector(dopo,Math.min(1,fine)*prof)
      .addScaledVector(davanti,mezzo*cima)
      .addScaledVector(d<0 ? coscia : stinco,sposta)
    // La parte alta segue la stessa forma del bacino: il gluteo scende
    // nella coscia senza scalino. Il primo anello resta nascosto sotto.
    if(u<ALTA) sullaForma(F,v,perno.copy(K).addScaledVector(coscia,da),u===0 ? [-.004,-.022,-.034][lod] : [.001,-.001,-.004][lod],i) // con pochi lati gli spigoli non devono bucare la giacca
    else if(u<.47) appoggia(F,v,perno.copy(K).addScaledVector(coscia,da),.002,i,.075,0)
    // All'interno della giacca il primo tratto della coscia non deve
    // attraversare la corda fra due vertici radi dell'orlo, specie
    // sulla tavola. Rientra verso il bacino, senza accorciare la gamba.
    if (lod && u<=.15) {
      perno.copy(v).sub(F.O)
      const k = lod===2 ? .32 : .08
      v.addScaledVector(F.X,-k*perno.dot(F.X))
       .addScaledVector(F.Z,-k*Math.max(0,perno.dot(F.Z)))
       .addScaledVector(F.su,-k*Math.max(0,perno.dot(F.su)))
    }
    // Nella flessione profonda la coscia risale sotto la giacca.
    // Comprimi il tessuto verso l'asse femorale, sfumando prima della rotula.
    if (u<.46 && chiusura>0) {
      const t=liscia(u/.22)*(1-liscia((u-.34)/.12))
      const piegaVita=chiusura*t*F.raccolta
      v.lerp(perno.copy(K).addScaledVector(coscia,da),.20*chiusura*t)
       .addScaledVector(F.su,-.028*piegaVita)
       .addScaledVector(F.Z,.025*piegaVita)
    }
    if(u>.75) {
      const t=liscia((u-.75)/.23)
      const rimbocco=(.010*b-.004*esterno)*t
      v.addScaledVector(su,rimbocco)
      v.addScaledVector(su,(bassa-d)*t).addScaledVector(stinco,(bassa-d)*t)
        .addScaledVector(fianco,laterale*t).addScaledVector(asse,-laterale*t)
        .addScaledVector(gambo,prof*t).addScaledVector(dopo,-prof*t)
    }
  }
  const luce=(h,j,v,n)=>taglio[h]<ALTA ? versoForma(F,v,n) : null
  return {tagli:taglio,lati:lati[lod],punto,luce}
}
