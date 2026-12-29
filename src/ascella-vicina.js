// Solo il fondo del giromanica, a pesi già assegnati. I doppioni UV
// partecipano allo stesso anello, anche sul confine fra busto e manica.
export function* raccordaAscella(V, T, gr) {
  const zona = [], gruppi = []
  for (let i = 0; i < V.length; i++) {
    if (i % 1500 === 0) yield
    const [x,y,z] = V[i].p
    const d = ((Math.abs(x)-.21)/.095)**2 + ((y-1.265)/.092)**2 + (z/.115)**2
    if (d >= 1) continue
    const g = gr[i]
    if (!gruppi[g]) {
      const t = Math.min(1, (1-d)*1.6)
      const q = { p:V[i].p, forza:t*t*(3-2*t), copie:[], anello:new Set(), n:[0,0,0] }
      gruppi[g] = q
      zona.push(q)
    }
    gruppi[g].copie.push(V[i])
  }
  for (let k=0; k<T.length; k+=3) {
    if (k % 6000 === 0) yield
    for (let j=0; j<3; j++) {
      const q = gruppi[gr[T[k+j]]]
      if (!q) continue
      const b = T[k+(j+1)%3]
      q.anello.add(gruppi[gr[b]] ?? V[b])
    }
  }
  // Diffusione simultanea per non privilegiare il verso della cucitura.
  for (let giro=0; giro<2; giro++) {
    for (const q of zona) {
      if (!q.anello.size) { q.nuovo = q.p; continue }
      const p = [0,0,0]
      for (const v of q.anello) for (let a=0; a<3; a++) p[a] += v.p[a]
      q.nuovo = q.p.map((x,a) => x + (p[a]/q.anello.size-x)*.35*q.forza)
    }
    for (const q of zona) q.p = q.nuovo
    yield
  }
  for (const q of zona) for (const v of q.copie) v.p = q.p
  // Normali pesate per area, con lo stesso verso del tessuto circostante.
  for (let k=0; k<T.length; k+=3) {
    if (k % 6000 === 0) yield
    const i=T[k], j=T[k+1], l=T[k+2]
    const a=gruppi[gr[i]], b=gruppi[gr[j]], c=gruppi[gr[l]]
    if (!a && !b && !c) continue
    const p=V[i].p, u=V[j].p, v=V[l].p
    for (let e=0; e<3; e++) {
      const h=(e+1)%3, r=(e+2)%3
      const f=(u[h]-p[h])*(v[r]-p[r])-(u[r]-p[r])*(v[h]-p[h])
      if (a) a.n[e]+=f
      if (b) b.n[e]+=f
      if (c) c.n[e]+=f
    }
  }
  for (const q of zona) {
    const l = Math.hypot(...q.n)
    if (!l) continue
    const n = q.n.map(x=>x/l)
    for (const v of q.copie) v.n = n
  }
}
