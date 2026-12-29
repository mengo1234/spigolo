// Sagome con bastoncini. Il sistema locale ha X lungo la manopola, Y dal
// polso alla presa e Z verso il palmo. La mano destra inverte l'ordine
// delle dita, mantenendo lo stesso verso di avvolgimento della maglia.
import { Vector3 } from 'three'
const { PI, sin, cos, abs } = Math, TAU=2*PI
const ASTA=1.1 // dal centro della manopola alla punta in bastone()
const V = (x,y,z) => new Vector3(x,y,z)
const pieno = (u,p) => Math.sign(u)*abs(u)**p

// Il bastone passa nel pugno 55 mm dopo il polso. Se punta nella stessa
// direzione dell'avambraccio, il vecchio prolungamento finisce dentro la
// manica. Apriamo la piega del polso ruotando intorno alla punta in neve.
// La correzione è locale alla costruzione della sagoma.
export function presaSagoma(J,i) {
  const b=J.bastoni?.[i]
  if (!b || (i && J.spalla && !J.sciFuori)) return
  const w=J.mani[i], avanti=w.clone().sub(J.gomiti[i]).normalize()
  const libera=b.p.distanceToSquared(w)<1e-8
  if (!libera && w.clone().addScaledVector(avanti,.055).distanceToSquared(b.p)>.000001) return
  const lato=i ? -1:1, d=b.d.clone().normalize(), y=avanti.clone().addScaledVector(d,-avanti.dot(d))
  const secondo=!i && J.bastoni[1] && J.bastoni[1].p.distanceTo(b.p)<.04 && J.spalla && !J.sciFuori
  // A piedi le aste possono essere parallele al braccio per parte del
  // passo. Il secondo manico sta davanti al primo, anche in quel tratto.
  if (J.spalla && !J.sciFuori) y.set(0,0,1).addScaledVector(d,-d.z)
  if (y.lengthSq()<1e-5) {
    const asse=abs(J.sx.dot(d))<.9 ? J.sx:J.su
    y.copy(asse).addScaledVector(d,-asse.dot(d))
  }
  y.normalize()
  const punta=b.p.clone().addScaledVector(d,ASTA)
  const spostamento=w.clone().sub(b.p).addScaledVector(y,.061)
  spostamento.addScaledVector(d,-spostamento.dot(d))
  const lungo=ASTA-Math.sqrt(ASTA*ASTA-spostamento.lengthSq())
  b.p=b.p.clone().add(spostamento).addScaledVector(d,lungo)
  b.d=punta.sub(b.p).normalize()
  if (secondo) {
    const altro=J.bastoni[1]
    altro.p=altro.p.clone().add(spostamento).addScaledVector(d,lungo)
    altro.d=b.d.clone()
  }
  const x=b.d.clone().multiplyScalar(lato), z=V().crossVectors(x,y).normalize()
  y.crossVectors(z,x)
  const p=b.p, radice=w.clone().sub(p).dot(x)*1000
  const doppio=secondo ? J.bastoni[1].p.clone().sub(p).dot(y)*1000 : 0
  const punto=(v,u,a,r)=>v.copy(p).addScaledVector(x,u*.001).addScaledVector(y,a*.001).addScaledVector(z,r*.001)
  // Inserire ciascun anello intero lungo l'avambraccio. Spostare solo
  // i vertici esposti torce la prima fila di triangoli con due manici.
  function infila(v,mm) {
    v.addScaledVector(avanti,-mm*.001)
  }
  // Durante la caduta le mani si scambiano il bastone trattenuto.
  // Se l'altra asta è sfuggita, mantieni i profili di riposo anche
  // su questa mano per il passaggio fra presa e mano aperta.
  const altra=J.bastoni[1-i]
  const rilascio=!!altra && altra.p.distanceToSquared(J.mani[1-i]) > .14**2
  b.presa={lato,radice,doppio,punto,infila,rilascio}
  return b.presa
}

// Profili in millimetri. Il lato rivolto alla manopola si chiude circa a
// 15 mm dall'asse. I rinforzi sul dorso si allargano sulle nocche.
const dorso=[
  [179,44,74,24,1],[190,29,69,34,.79],[208,18,61,40,.49],
  [227,16,52,43,.23],[248,13,46,44,.08],[267,16,42,44,0],
  [282,14,39,42,0],[295,19,36,37,0],[304,25,30,31,0],
]
const muffola=[
  [180,35,74,31,1],[237,16,51,44,.12],[293,16,45,46,0],
  [348,16,43,44,0],[402,16,41,40,0],[452,21,21.6,32,0],
]
// Cinque campioni esterni per sezione, dal bordo dell'indice al mignolo.
// Ogni terna dà quota sul manico (mm), raggio (mm) e giro attorno al manico
// (gradi). I due rilievi si aprono dal polso, poi si richiudono a ventaglio.
// Il lato del mignolo è più basso e si flette prima del lato dell'indice.
// Il bordo sotto il mignolo curva in due tratti fra la terza e la quarta
// sezione. I tre appoggi interni continuano a seguire il profilo muffola.
const nocche = [
  null,
  [[-42,34,237],[-23,49,234],[0,49,233],[22,47,230],[39,33,229]],
  [[-46,31,289],[-23,46,289],[0,45,282],[22,46,279],[42,30,275]],
  [[-43,30,347],[-22,47,341],[0,40,337],[15,45,327],[39,30,331]],
  [[-38,30,402],[-30,40,405],[3,41,408],[28,35,405],[35,30,398]]
]
function muffolaVicina(P,v,k,j) {
  const settore=j%8
  if (!nocche[k] || (settore>0 && settore<4)) return arco(P,v,muffola,k,TAU*j/8)
  const [u,r,ang]=nocche[k][2+P.lato*((settore||8)-6)]
  const t=ang*PI/180
  // Due cuscinetti sul dorso e una gola centrale. La fila interna
  // resta a contatto col manico.
  const h=!P.rilascio && k===1 && settore>=5 ? r+(settore===6 ? -2:.8) : r
  P.punto(v,u*P.lato+muffola[k][4]*P.radice,h*cos(t)+scavalca(t,P.doppio),h*sin(t))
}

// Passaggio fra i due manici paralleli, senza allargare la presa sul singolo.
const scavalca = (a,m) => m*Math.min(1,Math.max(0,.5+cos(a)*1.6))
function arco(P,v,profilo,k,a) {
  const [ang,interno,esterno,larghezza,polso]=profilo[k]
  const t=ang*PI/180, u=larghezza*pieno(cos(a),.78)
  const r=(esterno+interno-(esterno-interno)*pieno(sin(a),.82))/2
  P.punto(v,u+polso*P.radice,r*cos(t)+scavalca(t,P.doppio),r*sin(t))
}

const falangi=[238,269,304,339,378,416,454]
function dito(P,v,k,a,numero) {
  const h=[0,3,-2,-8][numero], t=(falangi[k]+h)*PI/180
  const u=(numero-1.5)*21.5*P.lato+(k===6 ? .7:numero===3 ? 10.1:11.2)*cos(a)
  const r=28-(k===6 ? .7:12.9)*sin(a)
  P.punto(v,u,r*cos(t)+scavalca(t,P.doppio),r*sin(t))
}

// Il pollice attraversa le falangi dall'altra parte del manico. Le
// sezioni sono perpendicolari alla curva della falange, anche sulla punta.
const falangePollice=[
  [-19,-53,8,12,.68],[-29,-40,19,17,.4],[-34,-17,24,17,.12],
  [-31,-8,32,16,0],[-22,4,42,14,0],[-12,14,42,12,0],[-6,21,39,.7,0]
]
const polliceCorto=[
  ...falangePollice.slice(0,4),[-18,8,37,13,0],[-11,14,35,10,0],[-6,18,29,1.5,0]
]
function opponente(P,semplice) {
  const curva=semplice ? polliceCorto:falangePollice
  const centri=curva.map(([x,y,z,,f])=>V(x*P.lato+f*P.radice,y+P.doppio*Math.max(0,(y+12)/45),z))
  const asse=V(), fascia=V(), fianco=V()
  return (k,j,v)=>{
    const i=semplice ? k*2:k, p=centri[i], r=curva[i][3]
    if (!j) {
      asse.subVectors(centri[Math.min(i+1,6)],centri[Math.max(i-1,0)]).normalize()
      fascia.set(1,0,0).addScaledVector(asse,-asse.x).normalize()
      fianco.crossVectors(fascia,asse)
    }
    const a=TAU*j/(semplice ? 6:8)
    v.copy(p).addScaledVector(fascia,r*cos(a)).addScaledVector(fianco,r*sin(a))
    // L'imbottitura si prolunga verso l'unghia. Lato del manico, radice
    // e polpastrello restano sui campioni di presa, anche con due aste.
    if (semplice && i===4 && j%6<=3) {
      v.addScaledVector(asse,j%3===0 ? 2 : 3.5)
      v.addScaledVector(fascia,1.5*cos(a))
    }
    P.punto(v,v.x,v.y,v.z)
    if (semplice && !k) P.infila?.(v,P.rilascio ? 18:20)
  }
}

// Le normali seguono il rilievo trasversale dell'imbottitura. La tangente
// è misurata sul guanto già piegato, così vale anche con due manici.
// Ogni riga indica anello, settore e pendenza. Il lato opposto inverte
// sia la numerazione sia il verso della tangente.
const piegheDorso = [
  [1,5,-.10],[1,7,.08],
  [2,4,-.14],[2,5,.17],[2,7,-.14],[2,0,.12],
  [3,4,-.18],[3,5,.26],[3,7,-.23],
]
const pieghePollice = [[1,1,-.16],[1,2,.13],[2,1,-.23],[2,2,.19]]
// Sei settori sul livello medio. I due sul palmo distinguono il
// pollice ripiegato, i due opposti convergono nella gola fra le nocche.
const piegheMedie = [
  [0,1,-.07],[0,2,.10],[0,4,.07],[0,5,-.05],
  [1,1,-.16],[1,2,.16],[1,4,.18],[1,5,-.07],
  [2,2,.29],[2,5,-.18],
]
function rilievo(B, righe, n, lato, pieghe) {
  const inizio = B.I.length - righe*n*6
  const indice = (k,j) => 3*B.I[inizio + 6*(k*n+j)]
  const t = V(), p = V(), normale = V()
  for (const [k,settore,pendenza] of pieghe) {
    const j = lato > 0 ? settore : (n+n/2-settore)%n
    const i = indice(k,j)
    normale.fromArray(B.N,i)
    t.fromArray(B.P,indice(k,(j+1)%n)).sub(p.fromArray(B.P,indice(k,(j+n-1)%n)))
    t.addScaledVector(normale,-t.dot(normale)).normalize()
    normale.addScaledVector(t,lato*pendenza).normalize().toArray(B.N,i)
    // La griglia duplica il primo campione per la cucitura.
    if (!j) normale.toArray(B.N,3*B.I[inizio+6*(k*n+n-1)+2])
  }
}

// Le stesse due griglie del guanto leggero, nello stesso ordine.
export function guantoSagoma(B,P,griglia,zona,lod) {
  // Allontanandosi, un solo volume segue lo stesso punto di presa.
  if (lod) {
    griglia(B,3,6,(k,j,v)=>{
      const a=j*TAU/6, r=[.72,1,1,.2][k]
      const y=[-61,-30,P.doppio+24,P.doppio+42][k]
      P.punto(v,42*r*pieno(cos(a),.85)+P.radice*[1,.45,0,0][k],y,39*r*pieno(sin(a),.85))
      if (!k) P.infila?.(v,11)
    },zona)
    if (B && !P.rilascio) rilievo(B,3,6,P.lato,piegheMedie)
    return
  }
  // Tela opaca sulla muffola, rinforzo satinato sul pollice. La seconda
  // tinta del guanto sfuma dal palmo fino al risvolto alle estremità delle
  // dita. Usiamo gli indici dei quadri per non sdoppiare vertici e normali.
  griglia(B,5,8,(k,j,v)=>{
    muffolaVicina(P,v,k,j)
    if (!k) P.infila?.(v,14)
  },zona,null,.25)
  if (B) {
    if (!P.rilascio) rilievo(B,5,8,P.lato,piegheDorso)
    const inizio=B.I.length-5*8*6
    // Tre campioni sul palmo, poi i due anelli dell’estremità.
    for (let k=1;k<4;k++) for (let j=1;j<=3;j++) {
      B.Z[B.I[inizio+6*(8*k+j)]]=zona+1
    }
    for (let q=inizio+4*8*6;q<B.I.length;q++) B.Z[B.I[q]]=zona+1
  }
  griglia(B,3,6,opponente(P,true),zona,null,.45)
  if (B && !P.rilascio) rilievo(B,3,6,P.lato,pieghePollice)
}

// Le cinque dita sono riservate alla fila vicina. Zone e triangoli
// coincidono con il guanto a riposo al quale si raccordano sul sedile.
export function guantoInFila(B,P,griglia,zona) {
  griglia(B,8,14,(k,j,v)=>arco(P,v,dorso,k,TAU*j/14),
    (k,j)=>zona(j<7 ? 6 : k<2 ? 5 : 7))
  for(let f=0;f<4;f++){
    griglia(B,6,7,(k,j,v)=>dito(P,v,k,TAU*j/7,f),
      k=>zona(k<2 ? 5 : k===2 ? 7 : 6), null, z=>z===zona(7) ? .56:0)
  }
  griglia(B,6,8,opponente(P,false),k=>zona(k<2 ? 7 : 5))
}

// Usando i vertici già presenti nell'anello si chiude la testa della
// manopola con 5 triangoli in primo piano e 2 sul modello intermedio.
export function chiudiManopola(B,lati,d) {
  const inizio=B.I.length-6*lati, sopra=j=>B.I[inizio+6*j+1]
  const n=V()
  for(let j=0;j<=lati;j++){
    const i=(j===lati ? B.I[inizio+6*(j-1)+4] : sopra(j))*3
    n.fromArray(B.N,i).addScaledVector(d,-.45).normalize().toArray(B.N,i)
  }
  for(let j=1;j<lati-1;j++)B.I.push(sopra(0),sopra(j+1),sopra(j))
}

// La mano senza bastone: dita raccolte e punta smussata, che piega verso il
// palmo. Quota dal polso, mezza larghezza delle nocche, mezzo spessore, piega.
const LIBERA=[
  [[-8,33,27,0],[24,40,28,0],[56,47,28,2],[86,45,26,9],[106,35,20,19],[112,8,5,24]],
  // I due poli, a -10 e 114 mm sull'asse, sono il riferimento di presa-portasci.js.
  [[-10,0,0,0],[44,47,30,1],[97,41,25,7],[114,0,0,0]],
  [[-6,29,27,0],[66,50,31,4],[110,18,11,17]],
]
export function manoLibera(w,q,lod) {
  const n=[8,6,4][lod]
  return (k,j,v)=>{
    const [y,largo,spesso,piega]=LIBERA[lod][k], a=-PI/2+TAU*j/n
    v.set(spesso*pieno(cos(a),.8)+piega,y,largo*pieno(sin(a),.8))
    // Lontano il palmo ha quattro spigoli. Apri la base del pollice
    // verso l'interno del polso e sfalsa il dorso sotto le nocche.
    if (lod===2 && !k) {
      if (j===1) v.set(28,-12,7)
      if (j===2) v.set(5,-9,29)
      if (j===3) v.set(-27,-3,-3)
    }
    v.multiplyScalar(.001).applyQuaternion(q).add(w)
  }
}
const MEZZO=[[-36,9,10],[-20,17,18],[20,17,18],[38,6,7]]
export function pollice(c,q) {
  return (k,j,v)=>{
    const [y,x,z]=MEZZO[k], a=-PI/2+TAU*j/6
    v.set(x*cos(a)*.001,y*.001,z*sin(a)*.001).applyQuaternion(q).add(c)
  }
}
