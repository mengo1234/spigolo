// Intervalli di requestAnimationFrame in ms, nello stesso ordine del giro.
// Conta la finestra peggiore di un secondo, anche a cavallo dei secondi interi.
export function cadenza(ms) {
  if (!ms.length || ms.some(t=>!Number.isFinite(t) || t<=0)) throw Error('Intervalli mancanti')
  let durata=0, ultimo=0, minimo=Infinity
  const fine=[0]
  for (const t of ms) fine.push(durata+=t)
  // (inizio, inizio + 1s]. Il conteggio può diminuire solo quando
  // il margine sinistro supera un fotogramma. Si considerano anche i vuoti.
  for (let i=0;fine[i]+1000<=durata+1e-6;i++) {
    while (ultimo+1<fine.length && fine[ultimo+1]<=fine[i]+1000+1e-6) ultimo++
    minimo=Math.min(minimo,ultimo-i)
  }
  if (!Number.isFinite(minimo)) throw Error('Serve almeno un secondo')
  const ordinati=[...ms].sort((a,b)=>a-b)
  const p99=ordinati[Math.ceil(.99*ms.length)-1]
  function soglia(fps) {
    const limite=1000/fps+.1 // arrotondamento del timestamp a un decimo di ms
    let oltre=0, fila=0, serie=0, tempo=0
    for (const t of ms) {
      if (t<=limite) { fila=0; continue }
      oltre++
      tempo+=t
      serie=Math.max(serie,++fila)
    }
    return { oltre, serie, tempoPc:+(tempo*100/durata).toFixed(2) }
  }
  return { durata, minimo, p99, pause200:ms.filter(t=>t>=200).length, fps30:soglia(30), fps45:soglia(45) }
}
