// Combina la tecnica individuale con le pose articolate di pista.
// La tecnica avanza anche durante una presa, per tornare alla stessa
// fase della curva al rilascio. Nessun filtro sul movimento finale.
import { RIENTRO } from './passo-pista.js'
import { corpo } from './tecnica.js'
import { preparaPresaTavola, tecnicaTavola } from './curva-snowboard.js'

const base=new Float32Array(83)
function sale(x) {
  const t=Math.max(0,Math.min(1,x))
  return t*t*(3-2*t)
}

function sovrapposizione(o,n) {
  const G=n.gesto, S=n.salto
  const t=S?.t??0, arrivo=.38+.62*(S?.su??1)
  if(n.tavola) {
    // Alla fine del volo si riaprono le braccia prima del molleggio.
    return S?.posa==='afferra'?sale(t/.16)*sale((arrivo+.4-t)/.6):0
  }
  // Il piegamento della posa e quello della tecnica si sommano al
  // massimo carico. Lasciamo più spazio alle articolazioni dei piccoli.
  const spinta=Math.max(Math.abs(n.curva||0),n.spinta||0)
  const carico=(o.k<.88 ? .67 : .55)*sale((spinta-.14)/.70)
  const gesto=G?.dura && G.t>0 ? sale(G.t/.18)*sale((G.dura-G.t)/.26) : 0
  const volo=S ? sale(t/.28)*sale((arrivo+.4-t)/.28) : 0
  return Math.max(carico,.94*gesto,volo)
}

export function tecnicaGesti(o,X,n,dt) {
  // Il recupero di equilibrio ha precedenza e la sua intensità cresce
  // da zero, così anche il primo fotogramma conserva la posa precedente.
  // L'arrivo può iniziare al culmine della curva. Il carico si scarica
  // nello stesso intervallo del passo, anche se comincia la frenata.
  let peso=0
  if(n.stato==='scia') {
    peso=sovrapposizione(o,n)*(1-(n.sbilico?.w??0))
    if(!n.tavola) o.caricoUscita=peso
  } else if(!n.tavola && (n.stato==='arriva'||n.stato==='frena') && o.caricoUscita && o.passo) {
    peso=o.caricoUscita*(1-sale((o.passo.rientro+dt)/RIENTRO))
  } else o.caricoUscita=0
  if(peso) {
    if(n.tavola&&n.tec.goffo) preparaPresaTavola(X,peso)
    base.set(X)
  }
  if(n.tavola) tecnicaTavola(o,X,n,dt)
  else corpo(o,X,n,dt)
  // Posizioni e quaternioni della stessa posa di partenza. Le rotazioni
  // si normalizzano alla lettura. Su tavola gli attacchi restano fissi.
  if(peso) for(let i=0;i<65;i++) X[i]+=peso*(base[i]-X[i])
}
