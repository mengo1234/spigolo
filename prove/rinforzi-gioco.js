// Da eseguire in una pagina di prova isolata, a Racines già caricata.
export async function verificaRinforzi(S) {
  const G=S.R.extra.inGiro, Q=G.scorte, M=G.M, T=M.paese.traffico, macchine=M.paese.macchine
  const { invia,colonna }=await import('../src/rinforzi.js')
  const esiti={pareti:[],casse:0,arrivi:[],acquisti:[]}
  // Carica prima del teletrasporto. Durante il download la simulazione
  // continua e potrebbe allontanare lo sciatore dal punto di acquisto.
  const { ARMI }=await import('../src/armi.js')
  await Promise.all([macchine.aggiorna(266,-1356),...Object.keys(ARMI).map(id=>Q.carica(id))])
  const a=Q.az, saldo=a.io.monete, vecchia=S.fase,demo=S.demo
  try {
    S.demo=false; S.passi=null;G.S=S; S.fase='scia';S.giro.salita=null;S.d.caduta=null;S.d.aria=null;S.fermati=false
    S.d.scena=null;G.G.stacco=null;a.posaArmi()
    a.io.monete=60
    for(const q of Q.posti) {
      const x=q.x+1.65*Math.sin(q.giro),z=q.z+1.65*Math.cos(q.giro)
      Object.assign(S.d,{x,z,y:M.altezza(x,z),v:0})
      Q.passo(S,3)
      if(!Q.offerta()) continue
      if(q.id) esiti.pareti.push(q.nome)
      else esiti.casse++
      if((q.id && esiti.pareti.length===1) || (!q.id && esiti.casse===1)){
        const prima=a.io.monete
        G.tasto(false)
        for(let i=0;i<100 && Q.attesa;i++) await new Promise(r=>setTimeout(r,80))
        esiti.acquisti.push(prima-a.io.monete)
      }
    }
    const meta={x:266,z:-1356,stelle:4}
    if(macchine.modelli) {
      for(const tipo of ['pattuglia','furgone','camion']) {
        const c=invia(T,macchine,tipo,meta,266,-1356)
        if(c) esiti.arrivi.push(c.servizio)
      }
      T.allarme=meta;colonna(T,macchine,266,-1356,T.t??0)
    }
    if(esiti.arrivi.length!==3 || esiti.acquisti.slice().sort().join(',')!=='10,20' || esiti.casse!==8 || esiti.pareti.length!==4) {
      throw new Error(JSON.stringify({...esiti,disponibile:Q.disponibile(),attiva:!!a.A,offerta:Q.offerta()?.nome}))
    }
    return esiti
  } finally {a.io.monete=saldo;S.fase=vecchia;S.demo=demo}
}
