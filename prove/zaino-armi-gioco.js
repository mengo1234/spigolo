// Solo in un profilo di prova dopo una partita avviata.
import {dentro} from '../src/sopravvivi.js'
import {vivo} from '../src/vivo.js'

export async function verificaZainoArmi(S,premi) {
  const az=S.R.extra.azione,A=az.armi
  if(!az.vale || S.fermati)throw Error("Serve una discesa libera attiva, fuori dalla demo e dalle gare")
  await Promise.all(['caccia','pistola'].map(id=>A.modello(id).userData.pronto))
  az.crea();az.posaArmi()
  A.via();az.granate.via()
  A.dai('caccia');const a=A.arma;a.colpi=2
  A.dai('pistola',true,6)
  const b=A.arma
  A.dai('pistola',true,3)
  const c=A.arma
  const pad=premi??(()=>{for(const giu of [true,false])vivo.manda('comando',{che:'cambia',giu})})
  pad()
  if(A.arma!==a || A.arma.colpi!==2)throw Error('Cambio al fucile')
  pad()
  if(A.arma!==b || A.arma.colpi!==6)throw Error('Cambio alla prima pistola')
  const s=dentro()?.aperto
  if(!s?.apri(S))throw Error('Non si apre lo zaino')
  try {
    s.i=s.voci.findIndex(q=>q.arma===c)
    if(s.i<0)throw Error('Manca la seconda pistola')
    s.scrivi()
    if(!s.anteprima?.children.length)throw Error('Manca il modello')
    s.t=.5;s.comando({che:'si',giu:true})
    if(A.arma!==c || A.arma.colpi!==3)throw Error('Scelta dallo zaino')
    return A.zaino.map(q=>[q.id,q.colpi])
  } finally {s.chiudi(true)}
}
