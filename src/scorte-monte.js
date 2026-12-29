import {disarmo} from './disarmo.js'
// Accessori dell'avventura. Si comprano soltanto col comando contestuale
// degli attacchi, anche a piedi. Nessun premio gratuito passando vicino.
import * as T from 'three'
import { ARMI } from './armi.js'
import { qualita } from './qualita.js'
import { costruisciScorta, cartellino, esposizione } from './scorte-forme.js'

const pi = Math.PI
// Origine e giro della singola ala, quindi punto di fissaggio e normale
// locali di una parete senza vani. Le quote seguono src/rifugi-veri.js.
const PARETI = {
  Kalcheralm: ['biathlon', .8,-5.6,0, 7.30,7.15, pi/2],
  Saxnerhütte: ['doppietta', 11.2,5.6,-.12, 0,-1.50, pi],
  'Wasserfaller Alm': ['caccia', 7.6,-2,-.06, 4.10,4.90, pi/2],
  'Panorama-Hütte': ['neve', .4,-1.6,-.33, 4.25,0, pi/2],
}
const COSTO_MURO = 20, COSTO_CASSA = 10
const SENTIERI = [
  ['Saxner II', .39, 1, 13], ['Kalcher Alm I', .46, -1, 1.8],
  ['Wasserfalleralm', .57, 1, 11], ['Enzian I', .38, -1, 8],
  ['Waldabfahrt', .29, 1, 14], ['Waldabfahrt', .71, -1, 2],
  ['Enzian II', .63, 1, 15], ['Rinneralm II', .44, -1, 10],
]
const orienta = (a,b,g) => [a*Math.cos(g)+b*Math.sin(g), b*Math.cos(g)-a*Math.sin(g)]
const dist = (q,x,z) => Math.hypot(q.x-x,q.z-z)

function parete(M,c) {
  const [id,ax,az,g,u,v,n] = PARETI[c.n], [rx,rz] = orienta(u,v,g)
  const [dx,dz] = orienta(ax+rx,az+rz,c.rot)
  const x = c.p[0]+dx, z = c.p[1]+dz, giro = c.rot+g+n
  return {x,z,y:M.altezza(...c.p)-.15,giro,id,casa:c.n,nome:ARMI[id].nome,costo:COSTO_MURO}
}

/** Nel bosco cerca una radura al riparo, al bordo cerca subito fuori
 * dal battuto. Posti ripetibili fra dispositivi, nessun sorteggio al carico. */
function cerca(M,X,P,f,lato,fuori,posti) {
  const n = P.p.length
  for (let k=0;k<32;k++) {
    const j = Math.floor(f*n) + Math.ceil(k/2)*(k%2?1:-1)
    if (j<1 || j>=n-1) continue
    const [a,b]=P.p[j], dx=P.p[j+1][0]-P.p[j-1][0], dz=P.p[j+1][1]-P.p[j-1][1], l=Math.hypot(dx,dz)
    if (l<.01) continue
    for (const s of [lato,-lato]) {
      const r = (P.l?.[j] ?? P.w)/2 + fuori
      const x=a+s*r*dz/l, z=b-s*r*dx/l, m=M.piste.vicina(x,z).margine
      if (m>-(fuori>4?5:1) || posti.some(q=>dist(q,x,z)<65)) continue
      if (M.case.some(c=>Math.hypot(c.p[0]-x,c.p[1]-z)<(c.raggio??18)+16)) continue
      if (M.impianti.some(i=>[i.monte,i.valle].some(p=>Math.hypot(p[0]-x,p[1]-z)<35))) continue
      if (X.sorprese?.corridoio(x,z,5) || X.giochi?.percorsi?.occupa(x,z) || X.giochi?.cubi?.lista?.some(q=>dist(q,x,z)<12)) continue
      if (M.urto(x,z) || M.urto(x-s*dz/l*1.6,z+s*dx/l*1.6)) continue
      if (M.barriere?.tocca(x,z,a,b)) continue
      const gx=M.altezza(x+.5,z)-M.altezza(x-.5,z), gz=M.altezza(x,z+.5)-M.altezza(x,z-.5)
      if (Math.hypot(gx,gz)>.58) continue
      return {x,z,y:M.altezza(x,z),gx,gz,giro:Math.atan2(a-x,b-z),nome:'Cassa sorpresa',costo:COSTO_CASSA,pista:P.n,margine:m}
    }
  }
}

export function postiScorte(M,X) {
  const posti = M.case.filter(c=>PARETI[c.n]).map(c=>parete(M,c))
  for (const [nome,f,lato,fuori] of SENTIERI) {
    const p = M.piste.lista.find(p=>p.n===nome)
    const q = p && cerca(M,X,p,f,lato,fuori,posti)
    if (q) posti.push(q)
  }
  return posti
}

// La cassa non lascia mai a mani vuote e non rivende l'arma in uso.
export function sorteggia(inMano, caso = Math.random()) {
  const scelta = Object.keys(ARMI).filter(k=>k!==inMano && !ARMI[k].provvisoria)
  return scelta[Math.min(scelta.length-1,Math.floor(caso*scelta.length))]
}

export class ScorteMonte {
  constructor(giro) {
    this.giro = giro
    this.az = giro.X.azione
    this.t = this.libera = 0
    this.posti = postiScorte(giro.M,giro.X)
    for (const q of this.posti) {
      q.offerta = { x:q.x, z:q.z, r:2.9, prima:.65, figura:'moneta', nome:q.nome+' · '+q.costo+' monete', fai:()=>this.compra(q) }
    }
    giro.P.offri(()=>this.offerta())
  }
  azzera() {
    for(const n of this.disarmati??[])delete n.senzaPistola
    this.disarmati?.clear()
    this.S = this.qui = this.attesa = null
    this.libera = 0
    for (const q of this.posti) {
      if (q.g) q.g.visible=false
      q.aperta = null
    }
  }
  disponibile() {
    const G=this.giro, S=this.S, d=S?.d
    return !!(d && S.fase==='scia' && G.puo(S) && this.az.puo(S) && this.az.A && !this.az.occupato &&
      !d.caduta && !d.scena && !d.aria && !G.G.stacco && !G.mano && !G.fase && !G.P.dentro && !G.P.porta && d.v<2.4)
  }
  raggiungibile(q) {
    const {x,y,z}=this.S.d
    if (dist(q,x,z)>=q.offerta.r || (y!=null && Math.abs(y-q.y)>1.65)) return false
    if (q.id && (x-q.x)*Math.sin(q.giro)+(z-q.z)*Math.cos(q.giro)<.18) return false
    return !this.giro.M.barriere?.tocca(x,z,q.x,q.z,y??undefined)
  }
  offerta() {
    if(!this.disponibile())return null
    if(this.qui && this.raggiungibile(this.qui))return this.qui.offerta
    return disarmo(this)
  }
  usa() {
    const q=this.offerta()
    if (!q) return false
    q.fai()
    return true
  }
  async compra(q) {
    if (this.attesa || this.offerta()!==q.offerta || this.t<this.libera) return
    const az=this.az, A=az.A, saldo=az.io.monete??0, attuale=az.armi.arma
    this.libera=this.t+.55
    if (!Number.isFinite(saldo) || saldo<q.costo) {
      A.avviso('Servono '+q.costo+' monete · Ne hai '+saldo,'occhio',1600)
      A.suono?.nota?.(170,.09)
      return
    }
    if (q.id && q.id===attuale?.id && attuale.colpi>=ARMI[q.id].colpi) {
      A.avviso('Hai già tutti i colpi','info',1350)
      return
    }
    const id=q.id??sorteggia(attuale?.id)
    // Il saldo non cambia se manca il file offline, si va via o si entra
    // in gara durante lo scaricamento. Una pressione in più non addebita due volte.
    const attesa=this.attesa={q}
    try {
      const modello=this.az.armi.modello(id)
      if (!modello.children.length) {
        A.avviso('Apertura…','info',1200)
        await this.carica(id,modello)
        if (this.attesa!==attesa) return
      }
    } catch {
      if (this.attesa===attesa) A.avviso('Scorta non disponibile · Nessun addebito','occhio',2000)
      return
    } finally { if (this.attesa===attesa) this.attesa=null }
    if (this.offerta()!==q.offerta || !Number.isFinite(az.io.monete) || az.io.monete<q.costo || az.armi.arma!==attuale) return
    // Niente progresso fittizio di un cubo: qui avviene un acquisto.
    az.crea()
    az.posaArmi()
    az.armi.dai(id)
    A.moneta(-q.costo)
    this.libera=this.t+2.35
    q.aperta=this.t
    az.riquadro.arma(true)
    this.giro.suona('legno',.6)
    az.suoni.ricarica(id)
    A.avviso(ARMI[id].nome,'bene',1950,{premio:'moneta',sopra:'−'+q.costo+' · Restano '+az.io.monete})
    if (!q.id) this.esponi(q,id)
  }
  async carica(id,m=this.az.armi.modello(id)) {
    try { await m.userData.pronto; return m }
    catch (e) {
      // Il modello vuoto conserva la promessa rifiutata. Consenti il ritento.
      if (this.az.armi.modelli[id]===m && this.az.armi.gruppo!==m) delete this.az.armi.modelli[id]
      throw e
    }
  }
  esponi(q,id) {
    if (q.esposto===id || this.t<q.riprova) return
    q.esposto=id
    if (q.arma) { q.arma.removeFromParent(); q.arma=null }
    this.carica(id).then(m=>{
      if (q.esposto!==id) return
      q.arma=esposizione(m,q.id)
      q.arma.visible=false
      q.g.add(q.arma)
    }).catch(()=>{ q.esposto=null; q.riprova=this.t+15 })
  }
  monta(q) {
    const g=q.g=costruisciScorta(!!q.id)
    g.position.set(q.x,q.y+(q.id?1.52:-.015),q.z)
    g.rotation.y=q.giro
    if (!q.id) {
      q.coperchio=g.getObjectByName('coperchio')
      g.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-q.gx,1,-q.gz).normalize()))
    }
    if (typeof document!=='undefined') {
      q.cartello=cartellino(q.nome,q.costo)
      q.cartello.position.set(0,q.id ? .75 : 1.13, q.id ? .18 : 0)
      g.add(q.cartello)
    }
    this.giro.M.scena.add(g)
  }
  passo(S,dt) {
    this.t+=dt; this.S=S
    const valido=this.giro.puo(S) && this.az.puo(S), interagisci=this.disponibile()
    const {x,z}=S.d
    let vicino=null
    for (const q of this.posti) {
      const l=dist(q,x,z)
      if (!valido || l>38+12*qualita.ora.dettaglio) { if(q.g) q.g.visible=false; continue }
      if (!q.g) this.monta(q)
      q.g.visible=true
      if (q.id && l<12+4*qualita.ora.dettaglio) this.esponi(q,q.id)
      const t=q.aperta==null?9:this.t-q.aperta
      const apertura=Math.min(1,t/.36,Math.max(0,(2.3-t)/.43))
      const k=apertura*apertura*(3-2*apertura)
      if(q.cartello) {
        q.cartello.visible=l<13 && !k
        const w=Math.min(3.1,Math.max(1.38,.29*l))
        q.cartello.scale.set(w,w*144/768,1)
      }
      if (q.coperchio) {
        const urto=Math.max(0,t-.36)
        q.coperchio.rotation.x=-1.87*k+.105*Math.sin(urto*26)*Math.exp(-urto*9)*k
      }
      if (q.arma) {
        q.arma.visible=q.id ? l<12+4*qualita.ora.dettaglio && t>1.45 : k>.14
        q.arma.position.set(0,q.id ? q.arma.userData.quota??0 : .28+.69*k+.036*Math.sin((t-.36)*5)*k, q.id ? .24 : 0)
        if (!q.id) { q.arma.scale.setScalar(.79+.21*k); q.arma.rotation.y=-pi/2+.24*Math.sin(t*3) }
      }
      if (interagisci && this.raggiungibile(q)) vicino=q
    }
    if (vicino && vicino!==this.qui && this.t>=this.libera) {
      const tipo=this.giro.comandi.tipo
      const come=!S.leva?'Chinati':tipo==='tocco'?'Tocca la moneta':tipo==='tasti'?'F':'↓'
      this.az.A.avviso(come+' · '+vicino.offerta.nome,'info',2200)
    }
    this.qui=vicino
  }
}
