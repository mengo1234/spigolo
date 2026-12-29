// Contatti tra pelle, tela, guscio e pezzi fissi. Le zone sono indicizzate
// per quota solo durante la costruzione dello stampo. Nessuna texture.
const fascia=y=>Math.floor(y*50)
export function impronta(o,p,r,intensita) {
  if(o.livello===2)return
  const piani=o.appoggiScarpa??=[]
  const q={x:p.x,y:p.y,z:p.z,inv:1/(r*r),intensita}
  for(let i=fascia(p.y-r);i<=fascia(p.y+r);i++)(piani[i]??=[]).push(q)
}

export function ombra(o,i) {
  const x=o.P[i],y=o.P[i+1],z=o.P[i+2]
  const appoggi=o.appoggiScarpa?.[fascia(y)]
  if(!appoggi)return 1
  let f=0
  for(const p of appoggi) {
    const dx=x-p.x,dy=y-p.y,dz=z-p.z
    const a=1-(dx*dx+dy*dy+dz*dz)*p.inv
    if(a>0)f=Math.max(f,a*a*p.intensita)
  }
  return 1-f
}

// Lo stesso intreccio scende dentro il metallo alle estremità e passa
// sotto l'altro laccio al centro. La UV longitudinale segue il percorso.
export function ombraLaccio(o,da,sotto) {
  for(let i=da;i<o.P.length;i+=3) {
    const u=o.U[i/3*2]
    const v=Math.max(0,1-Math.min(u,1-u)/.225)
    const w=sotto ? Math.max(0,1-Math.abs(u-.5)/.21) : 0
    const k=(1-.81*v*v)*(1-.54*w*w)
    for(let n=i;n<i+3;n++)o.C[n]*=k
  }
}
