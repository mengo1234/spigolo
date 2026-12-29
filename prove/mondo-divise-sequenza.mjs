// Ripresa in studio delle divise. Gli scatti lunghi a focale stretta
// isolano il modello intermedio, il film usa le vere distanze dell'osservatore.
import assert from 'node:assert/strict'

export function divise(vista,viste){
  viste.length=0
  for(const [seme,mossa,az] of [
    [5,'fermo',-25],[5,'destra',58],[5,'sinistra',-58],[23,'destra',58],
    [23,'sinistra',-58],[12,'radio',20],[12,'alt',-25],[12,'fugaA',55],[12,'fugaB',55]
  ])for(const l of [0,1]){
    const d=l?9:1.15
    const campo=360/Math.PI*Math.atan(.215/d)
    vista('cintura-'+seme+'-'+mossa+'-'+l,'divisa',seme,mossa,d,az,campo,'vita')
    assert.equal(viste.at(-1).l,l)
    viste.at(-1).macro=true
  }
  vista('tasca-5','divisa',5,'fermo',.32,-25,36,'tasca')
  // Quattro secondi, prima i gesti del busto, poi la corsa. Il livello
  // precedente conta nelle due direzioni di attraversamento della fascia.
  const pose=['fermo','radio','alt','fermo','fugaA','fugaB','fugaA','fermo','fermo']
  let l=0
  const cambi=[]
  for(let i=0;i<120;i++){
    const t=i/119, a=2*Math.PI*t, d=1.5+3.45*(1-Math.cos(a))
    const j=Math.floor(i/15), u=i/15-j, peso=u*u*(3-2*u)
    const precedente=l
    if(d>=7.5)l=1
    else if(d<6.5)l=0
    if(l!==precedente)cambi.push([i,d,l])
    vista('servizio-'+i,'divisa',12,pose[j],d,38+25*Math.sin(a),32,'vita')
    Object.assign(viste.at(-1),{l,precedente,verso:pose[j+1],peso,fotogramma:i})
  }
  assert.deepEqual(cambi.map(c=>c[2]),[1,0])
  assert.equal(viste.length,139)
  console.log('Cambi di livello, quadro, distanza e livello',cambi)
}
