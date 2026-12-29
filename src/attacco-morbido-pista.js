// Spazio locale di attaccoTavola prima della rotazione sulla tavola.
// Anche la tavola corta ha gli attacchi a 27 cm dal centro, soltanto
// la calzata cambia. Il piano orizzontale sotto la suola rimane fisso.
export const TAGLIA_CORTA=.80
export function imbottitura(p,bimbo,n) {
  const k=bimbo ? TAGLIA_CORTA : 1
  const t=Math.max(0,Math.min(1,p.y/.045))
  const chiusura=p.z<0 ? .022 : .03
  const sy=p.y>0 ? k*.974 : 1
  const sz=k*(1-chiusura*t*t*(3-2*t))
  // La fascia si accosta alla scarpa in modo progressivo. Trasforma
  // anche la normale con l’inversa trasposta dello stesso raccordo.
  if(n) {
    const pendenza=-k*p.z*chiusura*6*t*(1-t)/.045
    n.x/=k
    n.z/=sz
    n.y=(n.y-pendenza*n.z)/sy
    const l=Math.hypot(n.x,n.y,n.z)||1
    n.x/=l;n.y/=l;n.z/=l
  }
  p.x*=k
  p.z*=sz
  p.y*=sy
  return p
}

export function stringiAttacco(g,bimbo,quota) {
  const {position:p,normal:n}=g.attributes, v={}, u={}
  for(let i=0;i<p.count;i++) {
    v.x=p.getX(i)
    v.y=p.getY(i)-quota
    v.z=p.getZ(i)
    u.x=n.getX(i)
    u.y=n.getY(i)
    u.z=n.getZ(i)
    imbottitura(v,bimbo,u)
    p.setXYZ(i,v.x,v.y+quota,v.z)
    n.setXYZ(i,u.x,u.y,u.z)
  }
}
