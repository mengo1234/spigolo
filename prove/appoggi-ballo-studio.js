// PORTA=5420 CHROME=… node prove/persone-studio.mjs prove/appoggi-ballo-studio.js uscita.jpg 3
// I numeri di fotogramma sono a 60 Hz. Prima e seconda riga hanno uguale inquadratura.
const { Corpo, AZIONI } = await import('/src/movimenti.js')
const { calza } = await import('/src/scarpe-passo.js')
const { eHey, eCoro } = await import('/src/persone.js')
const { BPM } = await import('/src/schlager.js')

const dt = 1/60
for (const tipo of ['sciatore','tirolese']) {
  ST.pulisci()
  const { posa, spec, riga, o } = ST.aggiungi(tipo,17)
  const c = new Corpo(posa,17,.85)
  Object.assign(c,{x:0,y:0,z:0,giro:0})
  calza(c,spec,{})
  ST.K.datiOssa.set([0,0,1,1],riga*ST.K.RIGA+215*4)
  const viste = new Map([
    [147, [[0,.49,0],-72,2.13,.14,32]],
    [1137, [[0,.50,0],-136,2.16,.11,32]],
    [1437, [[0,.44,0],-36,1.98,.12,32]],
  ])
  for(let j=0;j<=1437;j++){
    const t=j*dt,b=t*BPM/60
    c.fermi=false
    c.punte=0
    if(c.giroVoluto!==undefined){
      const q=c.giroVoluto-c.giro
      c.giro+=Math.atan2(Math.sin(q),Math.cos(q))*dt*5
    }
    AZIONI.balla(c,t,{b,coro:eCoro(b),hey:eHey(b)})
    c.quadro(dt,viste.has(j)?riga:-1)
    if(!viste.has(j))continue
    const gl=ST.r.getContext(),query=gl.createQuery()
    o.onBeforeRender=()=>gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
    o.onAfterRender=()=>gl.endQuery(gl.ANY_SAMPLES_PASSED)
    await foto(...viste.get(j))
    if(!gl.isQuery(query))throw Error('Maglia esclusa '+tipo+' '+j)
    for(let i=0;i<5000&&!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE);i++)await new Promise(r=>setTimeout(r,10))
    if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))throw Error('Query scaduta '+tipo+' '+j)
    if(!gl.getQueryParameter(query,gl.QUERY_RESULT))throw Error('Maglia fuori campo '+tipo+' '+j)
    gl.deleteQuery(query)
  }
}
