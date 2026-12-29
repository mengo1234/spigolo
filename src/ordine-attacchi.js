// Gli attacchi sono opachi e si vedono quasi sempre dall'alto. Disegnando
// prima i volumi alti il test di profondità può scartare i pixel coperti
// prima di valutare graffi, neve e smalto. Nessuna modifica alle superfici.
// Ordinamento stabile a fasce, una volta per stampo, senza lavoro nel ciclo.
export function ordinaAttacchi(g) {
  const pos = g.attributes.position.array
  const indice = g.index.array
  const ordine = new Uint8Array(indice.length / 3)
  const inizio = new Uint32Array(32)
  for (let i=0, j=0; i<indice.length; i+=3,j++) {
    const a=3*indice[i], b=3*indice[i+1], c=3*indice[i+2]
    const quota=(pos[a+1]+pos[b+1]+pos[c+1])/3
    const fascia=31-Math.min(31,Math.max(0,Math.floor(quota*160)))
    ordine[j]=fascia
    inizio[fascia]+=3
  }
  let n=0
  for (let i=0;i<inizio.length;i++) {
    const q=inizio[i]
    inizio[i]=n
    n+=q
  }
  const nuovo = new indice.constructor(indice.length)
  for(let i=0,j=0;i<indice.length;i+=3,j++){
    const f=ordine[j], k=inizio[f]
    nuovo[k]=indice[i]
    nuovo[k+1]=indice[i+1]
    nuovo[k+2]=indice[i+2]
    inizio[f]+=3
  }
  indice.set(nuovo)
}
