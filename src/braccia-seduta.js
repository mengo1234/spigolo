// Due usi dello stesso percorso: accompagnaMani() per il corpo vero di chi è
// vicino (corpi-pista.js) e preparaBraccia() per le sagome. Quest'ultimo è un
// supporto locale per le sole sagome ferme con tavola. Nessun peso scritto
// sulle maglie. Misure in metri nel riferimento di sarto.giunti.
import { Vector3 } from 'three'

// Il gomito esce dal fianco, poi il guanto passa sopra la rotula prima
// di scendere alla cinghia. Direzioni di omero e avambraccio a sinistra.
const guida = [
  [.38, [.97,-.06,.2], [.15,-.93,.44]],
  [.72, [.45,.42,.8], [-.2,.01,.98]]
]
const passi = 8
function cubica(a,b,c,d,t) {
  return b + .5*t*(c-a + t*(2*a-5*b+4*c-d + t*(3*(b-c)+d-a)))
}

function braccia(s,c,t) {
  const interp=(a,b)=>a.clone().lerp(b,t)
  const J={sx:interp(s.sx,c.sx).normalize(), su:interp(s.su,c.su).normalize(),
    fr:interp(s.fr,c.fr).normalize(), spalle:[], gomiti:[], mani:[]}
  for (const i of [0,1]) {
    const lato=i ? -1 : 1
    const direzioni=j=>[j.gomiti[i].clone().sub(j.spalle[i]).normalize().toArray(),
      j.mani[i].clone().sub(j.gomiti[i]).normalize().toArray()]
    const nodi=[[0,...direzioni(s)],...guida.map(([u,...assi])=>
      [u,...assi.map(([x,y,z])=>[x*lato,y,z])]),[1,...direzioni(c)]]
    const l=nodi.findIndex(([u])=>u>=t)
    const f=(t-nodi[l-1][0])/(nodi[l][0]-nodi[l-1][0])
    function dir(j) {
      const punto=k=>nodi[Math.max(0,Math.min(3,k))][j]
      return new Vector3(...[0,1,2].map(k=>cubica(punto(l-2)[k],punto(l-1)[k],
        punto(l)[k],punto(l+1)[k],f))).normalize()
    }
    const sp=interp(s.spalle[i],c.spalle[i])
    const gomito=sp.clone().addScaledVector(dir(1),.285)
    J.spalle.push(sp)
    J.gomiti.push(gomito)
    J.mani.push(gomito.clone().addScaledVector(dir(2),.25))
  }
  return J
}

/** Il corpo vero, da vicino: dalle mani puntate dietro alle cinghie i guanti
 *  passano fuori dal fianco e sopra le ginocchia, non dritti attraverso le cosce.
 *  s e c = giunti da seduto e all'allaccio, k = taglia. Torna (X, ws, wc) che
 *  corregge mani (9..14) e gomiti (15..20) dove le due pose si mescolano. */
export function accompagnaMani(s,c,k=1) {
  const scarti=Array.from({length:passi+1},(_,n)=>{
    const t=n/passi, o=new Float32Array(12)
    if(!n || n===passi)return o
    const J=braccia(s,c,t)
    for(const [q,nome] of ['mani','gomiti'].entries())for(const i of [0,1])
      J[nome][i].clone().sub(s[nome][i].clone().lerp(c[nome][i],t)).multiplyScalar(k).toArray(o,q*6+i*3)
    return o
  })
  return (X,ws,wc)=>{
    const somma=ws+wc
    if(ws<1e-4 || wc<1e-4)return
    const t=passi*wc/somma, i=Math.min(passi-1,Math.floor(t)), f=t-i
    const a=scarti[Math.max(0,i-1)], b=scarti[i], d=scarti[i+1], e=scarti[Math.min(passi,i+2)]
    for(let j=0;j<12;j++)X[9+j]+=somma*cubica(a[j],b[j],d[j],e[j],f)
  }
}

// cuci(J,lod) fornisce le due maniche e i guanti, nello stesso ordine
// della geometria di sosta, usando il modellatore originale della taglia.
// Le sole tabelle in lettura sono riutilizzabili fra persone con la stessa g.
export function preparaBraccia(g,lod,F,parte,pose,cuci) {
  if (!g.morphTargetsRelative || !pose[F.seduto]?.tavola || !pose[F.allaccia]?.tavola)
    throw Error('Servono le pose di sosta con tavola')
  // La maglia del worker usa Uint16Array. Leggi direttamente le zone
  // senza duplicare i dati o alterare la geometria condivisa.
  const indici=[], zone=g.userData.zone
  for(let i=0;i<zone.length;i++){
    const id=zone[i]>>6
    if(id===parte.braccio || id===parte.guanto)indici.push(i)
  }
  const a=F.allaccia-1, s=F.seduto-1
  const campioni=Array.from({length:passi-1},(_,i)=>{
    const J=braccia(pose[F.seduto],pose[F.allaccia],(i+1)/passi)
    const B=cuci(J,lod)
    if (!indici.length || B.Z.length!==indici.length || B.Z.some((z,j)=>z!==g.userData.zone[indici[j]]))
      throw Error('Topologia delle braccia diversa dalla sagoma')
    return B
  })
  // Sottrarre il tratto lineare già presente nelle pose relative, anche
  // per le normali. Gli altri gesti continuano a sommarsi come prima.
  const componenti=Uint32Array.from(indici.flatMap(i=>[3*i,3*i+1,3*i+2]))
  function tabella(nome,chiave) {
    const base=g.attributes[nome], m=g.morphAttributes[nome]
    const dati=campioni.map((B,i)=>Float32Array.from(componenti,(k,j)=>{
      const t=(i+1)/passi
      return B[chiave][j]-base.array[k]-(1-t)*m[s].array[k]-t*m[a].array[k]
    }))
    const zero=new Float32Array(componenti.length)
    dati.unshift(zero)
    dati.push(zero)
    return {nome,base,dati}
  }
  const tabelle=[tabella('position','P'),tabella('normal','N')]
  // Anche la posa neutra stringe la giacca. Aprire solo durante l'uscita
  // da scarponi, indipendentemente da quale gamba prende il peso.
  // Pendenza nulla sulla spalla e sul guanto, traslato in blocco.
  const dx=new Float32Array(indici.length), dy=new Float32Array(indici.length)
  for(const [j,i] of indici.entries()){
    const k=3*i, p=g.attributes.position.array
    const u=Math.min(1,Math.max(0,(pose[0].spalle[0].y-p[k+1]-.04)/.27))
    const verso=Math.sign(p[k])*.038
    dx[j]=verso*u*u*(3-2*u)
    // Normale della posa di riposo con x' = x + dx(y).
    dy[j]=g.attributes.normal.array[k]*verso*6*u*(1-u)/.27
  }
  // Nessuna copia dei morph. La coppia privata va conservata per persona
  // e livello finché la forma resta ferma, anche quando aggiorna torna false.
  return function istanza() {
    const attributi={position:g.attributes.position.clone(),normal:g.attributes.normal.clone()}
    let guardia=false, ultimo=0, curvaPrima=false
    function aggiorna(w,rientro=false) {
      const somma=w[a]+w[s]
      const curvo=w[a]>1e-7 && w[s]>1e-7
      // Il flag segnala l'inizio del rientro. Non chiudere di colpo se
      // cessano il flag o i pesi 6/7 mentre le mani sono ancora sui fianchi.
      const gesto=somma+w[F.appoggiato-1]+w[F.indica-1]+w[F.parla-1]+w[F.spinta-1]+
        w[F.saluta-1]+w[F.frenaS-1]+w[F.frenaD-1]+w[F.via-1]
      if(rientro)guardia=true
      else if(gesto>=.85)guardia=false
      // La mano passa ancora accanto alla giacca a metà seduta. Ritardare
      // la chiusura in quella direzione, fino a esaurirla prima della posa 7.
      const u=guardia ? Math.min(1,Math.max(0,(.85-gesto)/Math.max(.30,.75-w[s]))) : 0
      const apertura=u*u*(3-2*u)
      if(!curvo && !curvaPrima && ultimo===apertura)return false
      ultimo=apertura
      curvaPrima=curvo
      const t=curvo ? passi*w[a]/somma : 0
      const i=Math.min(passi-1,Math.floor(t)), f=t-i
      for(const {nome,base,dati} of tabelle){
        const a0=dati[Math.max(0,i-1)], b=dati[i], c=dati[i+1], d=dati[Math.min(passi,i+2)]
        const out=attributi[nome]
        for(let j=0;j<componenti.length;j++){
          const k=componenti[j]
          out.array[k]=base.array[k]+(curvo ? somma*cubica(a0[j],b[j],c[j],d[j],f) : 0)
        }
        if(apertura){
          const pos=nome==='position', delta=pos?dx:dy, asse=pos?0:1
          for(let j=0;j<delta.length;j++)out.array[componenti[3*j]+asse]+=apertura*delta[j]
        }
        out.needsUpdate=true
      }
      return true
    }
    // Solo al riciclo dell'istanza fuori scena. In vista segue il gesto.
    function azzera(){
      guardia=false
      if(!curvaPrima && !ultimo)return
      for(const {nome,base} of tabelle){
        const out=attributi[nome]
        for(const k of componenti)out.array[k]=base.array[k]
        out.needsUpdate=true
      }
      ultimo=0
      curvaPrima=false
    }
    return {attributi,aggiorna,azzera}
  }
}
