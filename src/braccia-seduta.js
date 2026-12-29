// Supporto locale per le sole sagome ferme con tavola. Nessun peso scritto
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

// cuci(J,lod) fornisce le due maniche e i guanti, nello stesso ordine
// della geometria di sosta, usando il modellatore originale della taglia.
// Le sole tabelle in lettura sono riutilizzabili fra persone con la stessa g.
export function preparaBraccia(g,lod,F,parte,pose,cuci) {
  if (!g.morphTargetsRelative || !pose[F.seduto]?.tavola || !pose[F.allaccia]?.tavola)
    throw Error('Servono le pose di sosta con tavola')
  const indici=g.userData.zone.flatMap((z,i)=>
    [parte.braccio,parte.guanto].includes(z>>6) ? [i] : [])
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
  const componenti=indici.flatMap(i=>[3*i,3*i+1,3*i+2])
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
  // Solo nel rientro dall’allaccio. Il cambio di appoggio avvicina la
  // coscia al guanto anche dopo l’esaurimento dei pesi di 6 e 7.
  // Traslazione uniforme sul guanto, graduata sulla manica, zero sulla spalla.
  const apertura=Float32Array.from(componenti,k=>{
    if(k%3) return 0
    const y=g.attributes.position.array[k+1]
    const u=Math.min(1,Math.max(0,(pose[0].spalle[0].y-y-.12)/.28))
    return Math.sign(g.attributes.position.array[k])*u*u*(3-2*u)
  })
  // La geometria del gioco è condivisa. Una coppia privata di attributi
  // per istanza, da usare solo sul suo livello. Ripartire sempre dalla base.
  return function istanza() {
    const attributi={position:g.attributes.position.clone(),normal:g.attributes.normal.clone()}
    let attivo=false
    function aggiorna(w,rientro=false) {
      const somma=w[a]+w[s]
      const t=somma>0 ? passi*w[a]/somma : 0
      const laterale=Math.max(w[F.pesoS-1],w[F.pesoD-1])
      const spazio=rientro ? Math.min(1,laterale*4)*Math.max(0,1-w[a])*.009 : 0
      const curvo=w[a]>1e-7 && w[s]>1e-7
      const muove=!!spazio || curvo
      if (!attivo && !muove) return false
      attivo=muove
      const i=Math.min(passi-1,Math.floor(t)), f=t-i
      for (const {nome,base,dati} of tabelle) {
        const a0=dati[Math.max(0,i-1)], b=dati[i], c=dati[i+1], d=dati[Math.min(passi,i+2)]
        const out=attributi[nome]
        for (let j=0;j<componenti.length;j++) {
          const k=componenti[j]
          out.array[k]=base.array[k]+(muove ?
            (curvo ? somma*cubica(a0[j],b[j],c[j],d[j],f) : 0)+(nome==='position' ? spazio*apertura[j] : 0) : 0)
        }
        out.needsUpdate=true
      }
      return true
    }
    return {attributi,aggiorna}
  }
}
