// Distribuisce il movimento della mandibola sul bordo dell'apertura.
// Opera prima della spline, così anche il rivestimento interno segue
// le commissure. Nessuna modifica alla posizione di riposo.
export function raccordaCommissure(g, apertura) {
  const { position: p, uv } = g.attributes
  const moto = g.morphAttributes.position[apertura]
  const bordo = new Map(), indici = g.index.array
  const vicino = i => p.getZ(i) > .105 && Math.abs(p.getX(i)) < .030 && Math.abs(uv.getY(i)*1024 - 414) < 6
  for (let k=0; k<indici.length; k+=3) for (let j=0; j<3; j++) {
    const a=indici[k+j], b=indici[k+(j+1)%3]
    if (!vicino(a) || !vicino(b)) continue
    if (!bordo.delete(b*p.count+a)) bordo.set(a*p.count+b, a)
  }
  if (bordo.size !== 16) return
  const anello = [...bordo.values()].sort((a,b)=>p.getX(a)-p.getX(b))
  const centro=(p.getX(anello[0])+p.getX(anello.at(-1)))/2
  // Le due estremità sono punti condivisi. I due vertici seguenti
  // appartengono uno al lembo superiore e uno a quello inferiore.
  for (const lato of [anello, anello.slice().reverse()]) {
    const [alto,basso] = lato.slice(1,3).sort((a,b)=>p.getY(b)-p.getY(a))
    const [su,giu] = lato.slice(3,5).sort((a,b)=>p.getY(b)-p.getY(a))
    const r = Math.abs(p.getX(lato[0])-centro)
    if (r<.019 || r>.029 || moto.getY(su)-moto.getY(giu)<.015) continue
    const y = moto.getY(lato[0]), z = moto.getZ(lato[0])
    for (const [i,j,t] of [[alto,su,.38],[basso,giu,.43],[su,su,.78],[giu,giu,.82]]) {
      moto.setY(i,y+(moto.getY(j)-y)*t)
      moto.setZ(i,z+(moto.getZ(j)-z)*t)
    }
  }
}
