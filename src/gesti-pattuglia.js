import { P,DIVISA } from './figure-azione.js'
import { COLORI_DIVISA,divisa } from './corpo-vero.js'

const colori = new Map([
  ['#121d40','#535e47'],['#0a1024','#2e352a'],['#b8121c','#8d896d'],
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
    s.num.pop()
    return s
  },colori:{...COLORI_DIVISA,casco:{...COLORI_DIVISA.casco,base:'#525c43',riga:'#2b3626',terzo:'#6e755a',sigla:'ESERCITO',fiamma:false,finitura:'opaca'},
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

// Fischietto alla bocca, braccio disteso, richiamo e ritorno in guardia.
export function allontana(T,tempo) {
  const t=Math.max(0,tempo), k=Math.min(1,t/.35)
  const gesto=Math.max(0,Math.sin((t-.3)*3.9))
  const radio=Math.max(0,1-t/.84)
  T[P.radio]=radio
  T[P.alt]=(1-radio)*k*(.48+.52*gesto)
  T[P.fermo]=1-T[P.radio]-T[P.alt]
}
