import {POSTI_ATLANTE} from './marche.js'
import {labbra} from './labbra-voce.js'
import { P,DIVISA } from './figure-azione.js'
import { COLORI_DIVISA,divisa } from './corpo-vero.js'

const colori = new Map([
  ['#15171b','#303629'],['#23262c','#49503c'],['#121d40','#535e47'],['#0a1024','#2e352a'],['#b8121c','#8d896d'],
  ['#eef1f4','#525c43'],['#1b3a8c','#303a2b'],['#0e1733','#393f30']
])
export const uniforme = (parte,k) => {
  const c=DIVISA(parte,k)
  return colori.get(c)??c
}
export function alpino(mosse) {
  return {nome:'alpino',mosse,spec:()=>{
    const s=divisa(12)()
    for(const t of s.tinte) {
      const col=typeof t[1]==='number' && colori.get('#'+t[1].toString(16).padStart(6,'0'))
      if (col) {t[1]=parseInt(col.slice(1),16);t[2]=.79}
    }
    // L'ultima riga della divisa seleziona il distintivo sul petto.
    s.num.at(-1)[1]=(POSTI_ATLANTE.indexOf('esercito')+1)/255
    return s
  },colori:{...COLORI_DIVISA,tinte:{fianco:0x757358,c1:0x343a2e,c2:0x535e47},casco:{...COLORI_DIVISA.casco,base:'#525c43',riga:'#2b3626',terzo:'#6e755a',sigla:'ESERCITO',fiamma:false,finitura:'opaca'},
    occhi:{telaio:'#14181f',fascia:'#2e352a',filo:'#8d896d'}}}
}

// Il modello ha l'origine nella presa. Condividere i pesi di busto e
// braccia evita che al cambio di postura la pistola preceda il polso.
export function impugna(arma,mosse,w,rinculo=0) {
  const base=mosse[0]
  for(let j=12;j<15;j++){
    let v=base[j]
    for(let i=1;i<w.length;i++) if(w[i]) v+=(mosse[i][j]-base[j])*w[i]
    arma.position.setComponent(j-12,v)
  }
  arma.rotation.set(0,Math.PI,-.04,'YXZ')
  arma.rotateX(.16*rinculo)
}

// Il lato è relativo alla direzione dell'agente, non alla telecamera.
// Prima chiama, poi attira l'attenzione e indica l'uscita due volte.
export function allontana(T,tempo,u) {
  const t=Math.max(0,tempo), r=u?.varco
  if(r?.uscita && !r.lato) {
    const [x,z]=r.uscita
    r.lato=(x-u.x)*Math.cos(u.yaw)-(z-u.z)*Math.sin(u.yaw)>=0?1:-1
  }
  const curva=(a,b)=>{
    const x=Math.min(1,Math.max(0,(t-a)/(b-a)))
    return x*x*(3-2*x)
  }
  const radio=1-curva(.39,.84), alt=curva(.46,.86)*(1-curva(1,1.42))
  const indica=curva(1,1.42)*(1-curva(2.18,2.77))+curva(2.82,3.21)*(1-curva(4.21,4.87))
  T[P.radio]=radio
  T[P.alt]=(1-radio)*alt
  T[r?.lato===-1?P.indicaD:P.indicaS]=indica
  T[P.fermo]=Math.max(0,1-radio-T[P.alt]-indica)
}

// La spalla assorbe il colpo, poi il braccio si ridistende.
export function recupero(lampo) {
  const t=.06-lampo
  return t<0||t>.36?0:Math.min(1,t/.038)*Math.exp(-Math.max(0,t-.038)*14)
}

// Una persona conserva la propria espressione anche quando condivide i
// materiali della divisa. Usa l'orologio reale del campione in riproduzione.
export function espressione(n,chi,w,dt){
  const q=n.divisa??={}
  if(q.base!==chi)Object.assign(q,chi,{base:chi,viso:{}})
  const t=n.t+1.371*n.i, m=w[P.mira]+w[P.miraSci]+w[P.rincula]+w[P.passeggero]
  q.pugno=.73*m+.41*w[P.radio]+.56*w[P.guida]
  const v=q.viso,a=labbra(n), pausa=t%3.87
  v.bocca=((v.bocca??0)+((a?.apertura??0)*.83-(v.bocca??0))*(-Math.expm1(-dt*27)))
  v.broncio=.18+.49*m
  v.occhi=Math.max(0,1-Math.abs(pausa-.09)/.09)
  v.sx=(1-m)*Math.sin(t*2.35)*5+12*(w[P.indicaS]-w[P.indicaD])
  v.sy=-6*w[P.radio]
  return q
}
