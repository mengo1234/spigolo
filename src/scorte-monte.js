import {disarmo} from './disarmo.js'
// Accessori dell'avventura. Si comprano soltanto col comando contestuale
// degli attacchi, anche a piedi. Nessun premio gratuito passando vicino.
import * as T from 'three'
import { ARMI } from './armi.js'
import { LANCI } from './granate.js'
import { qualita } from './qualita.js'
import { protetti } from './bambini-salvi.js'
import { costruisciScorta, cartellino, esposizione, fila } from './scorte-forme.js'

const pi = Math.PI
// Che cosa si vende e a quanto: più colpisce, più costa. `colpi` è il prezzo
// delle munizioni per chi l'arma ce l'ha già. Un'arma compare in vendita solo
// se esiste in ARMI (o in LANCI) e non è provvisoria: chi ne aggiunge una non
// deve toccare altro. Le granate si vendono a pezzi.
export const LISTINO = {
  neve:{costo:12,colpi:4}, pistola:{costo:15,colpi:5}, biathlon:{costo:18,colpi:6}, vernice:{costo:18,colpi:6},
  doppietta:{costo:22,colpi:8}, caccia:{costo:25,colpi:8}, pompa:{costo:30,colpi:10},
  mitraglietta:{costo:38,colpi:14}, cecchino:{costo:45,colpi:16},
  granataNeve:{costo:5}, botti:{costo:6}, fumogena:{costo:7}, accecante:{costo:8},
  granata:{costo:9}, appiccicosa:{costo:10}, incendiaria:{costo:11},
}
// Le granate con peso 0 non sono ancora uscite nel gioco (src/granate.js): nemmeno al muro. Per le armi il peso 0 vuol dire solo «non esce dai cubi».
export const inVendita = (id) => !!LISTINO[id] && !!(LANCI[id] ?? ARMI[id]) && !(LANCI[id] ?? ARMI[id]).provvisoria && !(LANCI[id] && !(LANCI[id].peso > 0))
// Un muro senza vani, nel sistema del rifugio: il punto sulla parete e dove
// guarda. Trovati con prove/muri-liberi.mjs, controllati a piedi con
// prove/armerie-a-piedi.mjs. `su` alza la rastrelliera dove il suolo sale.
const muro = (id,x,z,n,o) => ({id,x,z,n,...o})
export const MURI = {
  Kalcheralm: [muro('biathlon',8.10,1.70,pi/2,{su:.35})],
  Saxnerhütte: [muro('doppietta',11.38,4.11,pi-.12,{piano:.57,su:.3}), muro('pompa',6.30,-8.30,pi/2,{su:.4})],
  'Wasserfaller Alm': [muro('caccia',11.39,3.23,pi/2-.06), muro('cecchino',-10.87,6.45,-1.631)],
  'Panorama-Hütte': [muro('neve',4.42,-.23,1.241), muro('granataNeve',5.07,-5.07,2.812)],
  Jaufenalm: [muro('pistola',9.60,-2.75,pi/2)],
  'Bergrestaurant Rinneralm': [muro('caccia',18.60,1.19,pi/2,{su:.25}), muro('neve',18.60,-.51,pi/2,{su:.25}), muro('doppietta',18.60,-2.21,pi/2,{su:.25})],
  'Pizzeria zum Sepp': [muro('botti',7.70,6.04,pi/2), muro('granata',7.70,4.34,pi/2)],
  'Midls Kostn': [muro('appiccicosa',8.90,-4.51,pi/2,{su:.35}), muro('accecante',8.90,-7.91,pi/2,{su:.35})],
  Waldhütte: [muro('vernice',29.52,-11.86,1.671,{su:.15}), muro('pompa',29.35,-13.53,1.671,{su:.15}), muro('fumogena',29.18,-15.20,1.671,{su:.15})],
  Edelweisshütte: [muro('mitraglietta',-15.73,-.14,1.195,{su:.35})],
  Flecknerhütte: [muro('incendiaria',-5.46,-4.20,pi)],
}
const COSTO_CASSA = 10, BIMBI = 14, TROVATO = 14
const SENTIERI = [
  ['Saxner II', .39, 1, 13], ['Kalcher Alm I', .46, -1, 1.8],
  ['Wasserfalleralm', .57, 1, 11], ['Enzian I', .38, -1, 8],
  ['Waldabfahrt', .29, 1, 14], ['Waldabfahrt', .71, -1, 2],
  ['Enzian II', .63, 1, 15], ['Rinneralm II', .44, -1, 10],
]
const orienta = (a,b,g) => [a*Math.cos(g)+b*Math.sin(g), b*Math.cos(g)-a*Math.sin(g)]
const dist = (q,x,z) => Math.hypot(q.x-x,q.z-z)

function parete(M,c,m) {
  const [dx,dz] = orienta(m.x,m.z,c.rot), L=LISTINO[m.id], lancio=!!LANCI[m.id]
  return {x:c.p[0]+dx,z:c.p[1]+dz,y:M.altezza(...c.p)-.15+(m.su??0),giro:c.rot+m.n,id:m.id,casa:c.n,
    lancio,nome:(LANCI[m.id]??ARMI[m.id]).nome,costo:L.costo,sotto:lancio?'al pezzo':'Munizioni '+L.colpi}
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
  const posti = M.case.flatMap(c=>(MURI[c.n]??[]).filter(m=>inVendita(m.id)).map(m=>parete(M,c,m)))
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
  /** Quanto costa adesso: l'arma intera, le sole munizioni a chi ce l'ha già,
   * un pezzo di granata. `no` è il motivo per cui non serve comprare. */
  conto(q) {
    if (!q.id) return {costo:q.costo,nome:q.nome}
    const az=this.az, L=LISTINO[q.id]
    if (q.lancio) {
      const ho=az.granate?.ho, altra=ho && ho.n>0 && ho.id!==q.id
      return {costo:L.costo,nome:q.nome+' al pezzo',no:altra ? 'Hai già: '+LANCI[ho.id].nome+' · Usale prima' :
        ho?.id===q.id && ho.n>=2*LANCI[q.id].quante+1 ? 'Non ce ne stanno altre' : null}
    }
    const mia=az.armi.zaino.find(a=>a.id===q.id)
    if (!mia) return {costo:L.costo,nome:q.nome}
    return {costo:L.colpi,nome:'Munizioni · '+q.nome,mia,no:mia.colpi>=ARMI[q.id].colpi ? 'Hai già tutti i colpi' : null}
  }
  /** Con un bambino o la scuola sci lì vicino non si vende niente. */
  bimbi(q) {
    for (const p of protetti(this.giro.M,this.giro.X.gente?.lista,q.x,q.z,BIMBI)) if (dist(p,q.x,q.z)<BIMBI) return true
    return false
  }
  async compra(q) {
    if (this.attesa || this.offerta()!==q.offerta || this.t<this.libera) return
    const az=this.az, A=az.A, saldo=az.io.monete??0, attuale=az.armi.arma, {costo,no,mia}=this.conto(q)
    this.libera=this.t+.55
    if (no) { A.avviso(no,'info',1500); return }
    if (!Number.isFinite(saldo) || saldo<costo) {
      A.avviso('Servono '+costo+' monete · Ne hai '+saldo,'occhio',1600)
      A.suono?.nota?.(170,.09)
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
    if (this.offerta()!==q.offerta || !Number.isFinite(az.io.monete) || az.io.monete<costo || az.armi.arma!==attuale) return
    const ora=this.conto(q)
    if (ora.no || ora.costo!==costo || ora.mia!==mia) return
    // Niente progresso fittizio di un cubo: qui avviene un acquisto.
    az.crea()
    az.posaArmi()
    if (q.lancio) {
      const G=az.granate, n=G.ho?.id===id ? G.ho.n : 0
      G.trova(id); G.ho.n=n+1; G.mostra?.()
      if (!az.armi.arma) az.armi.uso='lancio'
    } else az.armi.dai(id)
    A.moneta(-costo)
    this.libera=this.t+(q.lancio ? .8 : 2.35)
    if (!q.lancio && !mia) q.aperta=this.t
    az.riquadro.arma(true)
    this.giro.suona('legno',.6)
    if (!q.lancio) az.suoni.ricarica(id)
    A.avviso(mia ? 'Munizioni · '+ARMI[id].nome : (LANCI[id]??ARMI[id]).nome,'bene',1950,{premio:'moneta',sopra:'−'+costo+' · Restano '+az.io.monete})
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
      q.arma=q.lancio ? fila(m) : esposizione(m,q.id)
      q.arma.visible=false
      q.g.add(q.arma)
    }).catch(()=>{ q.esposto=null; q.riprova=this.t+15 })
  }
  monta(q) {
    const g=q.g=costruisciScorta(q.id ? q.lancio ? 'mensola' : q.id : null)
    g.position.set(q.x,q.y+(q.id?1.52:-.015),q.z)
    g.rotation.y=q.giro
    if (!q.id) {
      q.coperchio=g.getObjectByName('coperchio')
      g.quaternion.premultiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-q.gx,1,-q.gz).normalize()))
    }
    if (typeof document!=='undefined') {
      q.cartello=cartellino(q.nome,q.costo,q.sotto)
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
      if (q.id && l<TROVATO) this.trovata(q)
      if (interagisci && this.raggiungibile(q) && !(vicino && dist(vicino,x,z)<=l)) vicino=q
    }
    if (vicino && this.bimbi(vicino)) {
      if (this.chiusa!==vicino) this.az.A.avviso('Ci sono dei bambini · Qui adesso non si vende','info',2200)
      this.chiusa=vicino; vicino=null
    } else if (vicino) this.chiusa=null
    if (vicino) {
      const c=this.conto(vicino)
      vicino.offerta.nome=c.nome+' · '+c.costo+' monete'
    }
    if (vicino && vicino!==this.qui && this.t>=this.libera) {
      const tipo=this.giro.comandi.tipo
      const come=!S.leva?'Chinati':tipo==='tocco'?'Tocca la moneta':tipo==='tasti'?'F':'↓'
      this.az.A.avviso(come+' · '+vicino.offerta.nome,'info',2200)
    }
    this.qui=vicino
  }
  /** Sulla mappa va solo chi hai già visto da vicino, e resta nel salvataggio. */
  trovata(q) {
    const io=this.az.io
    if (!io) return
    const L=io.armerie ??= []
    if (L.includes(q.casa)) return
    L.push(q.casa); this.az.salva?.()
  }
  *segni() {
    const L=this.az.io?.armerie
    if (!L?.length) return
    const visti=new Set()
    for (const q of this.posti) if (q.id && L.includes(q.casa) && !visti.has(q.casa)) { visti.add(q.casa); yield q }
  }
  mappa(tela,mappa,x,z) {
    const c=tela.getContext('2d'), L=tela.width, k=L/160, [a,b]=mappa.P([x,z])
    for (const q of this.segni()) {
      const [u,v]=mappa.P([q.x,q.z]), X=L/2+(u-a)*k, Y=L/2+(v-b)*k
      if (Math.hypot(X-L/2,Y-L/2)<L/2-16) segnoArmi(c,X+13,Y-13,13)
    }
  }
  cartina(tela,mappa) {
    const f=mappa.schermo, c=tela.getContext('2d'), k=Math.min(globalThis.devicePixelRatio??1,2)
    if (f) for (const q of this.segni()) { const [X,Y]=f([q.x,q.z]); segnoArmi(c,X+13*k,Y-13*k,11*k) }
  }
}

/** Un fucile chiaro in un tondo scuro, grande `r`. */
export function segnoArmi(c,x,y,r) {
  c.save(); c.translate(x,y); c.scale(r/12,r/12)
  c.beginPath(); c.arc(0,0,12,0,Math.PI*2); c.fillStyle='#152539'; c.fill(); c.lineWidth=2; c.strokeStyle='#ffc031'; c.stroke()
  c.rotate(-.5); c.fillStyle='#fff'; c.beginPath()
  for (const [i,p] of [[-8.5,-1],[-3,-1.8],[8.8,-1.8],[8.8,-.4],[1.5,-.2],[1,1.2],[-2,1.2],[-3,4],[-4.8,4],[-4.2,1],[-8.5,3.2]].entries()) c[i?'lineTo':'moveTo'](...p)
  c.fill(); c.restore()
}
