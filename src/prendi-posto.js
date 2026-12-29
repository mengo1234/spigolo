// Ultimo passo e rotazione prima di abbassarsi. La panca può essere
// girata di mezzo giro rispetto al sentiero da cui torna l'ospite.
export function accosta(p,dt) {
  const {corpo:c,d}=p
  // Le caviglie arrivano davanti al bordo, mai al centro dell'asse.
  const passo=p.m.panca?.d<.6 ? .185 : .224
  const x=d.x+Math.sin(d.giro??0)*passo, z=d.z+Math.cos(d.giro??0)*passo
  const dx=x-c.x, dz=z-c.z, dy=(d.y??0)-c.y
  const a=(d.giro??0)-c.giro, giro=Math.atan2(Math.sin(a),Math.cos(a))
  const r=Math.hypot(dx,dz)
  const k=Math.min(1,dt*1.22/Math.max(.15,r)), w=Math.min(1,dt*4.3/Math.max(.52,Math.abs(giro)))
  if(r<.006 && Math.abs(giro)<.016 && Math.abs(dy)<.005) {
    c.x=d.x; c.z=d.z; c.y=d.y??0; c.giro+=giro
    // Sposta il riferimento al sedile. La posa conserva la posizione
    // precedente e arretra gradualmente, i bersagli dei piedi sono definitivi.
    c.posa.bz+=passo/c.k
    c.moto.x=c.x; c.moto.z=c.z
    p.rientra=0
    return false
  }
  c.vx=dx*k/dt; c.vz=dz*k/dt
  c.x+=dx*k; c.z+=dz*k; c.y+=dy*Math.min(1,dt*9); c.giro+=giro*w
  return true
}

function curva(u) {
  u=Math.max(0,Math.min(1,u))
  return u*u*(3-2*u)
}

// Lavora sulla posa visibile, lasciando intatte le molle di gesti e oggetti.
// Sedendosi il busto anticipa il bacino. Per alzarsi il peso passa sulle
// suole prima dell'estensione, più rapidamente se si sta scappando.
export function pesoPanca(c,dt) {
  if(c.era!==c.siede) {
    c.carico=(c.suPanca || c.eraPanca) ? {
      t:0, T:c.siede ? .58+.014*c.s : .39/c.fretta,
      y:c.posa.by, z:c.posa.bz, entra:!!c.siede
    } : null
  }
  c.eraPanca=c.suPanca
  const a=c.carico
  if(!a)return
  const u=(a.t+=dt)/a.T
  if(u>=1 || c.cade || c.leva) { c.carico=null; return }
  a.q=curva((u-.09)/.91)
  a.spinta=curva(u/.39)*(1-curva((u-.39)/.61))
  a.piega=(a.entra?13:18)*a.spinta
}

export function bacino(c,P) {
  const a=c.carico
  P.by=a.y+(P.by-a.y)*a.q
  P.bz=a.z+(P.bz-a.z)*a.q+(a.entra ? .006 : .077)*a.spinta
}

// Il riferimento dell'anca è interno ai pantaloni. A parità di panca
// la gamba corta scende più ripida e appoggia prima al bordo anteriore.
export function appoggioPanca(c,B) {
  const k=c.k
  if(k<.8) {
    c.avanti=.45
    c.piediSu=.06/k
    c.T[B.bz]=.229
  } else c.T[B.bz]=.04
  c.T[B.by]+=k<.8 ? .068 : Math.max(.044,Math.min(.11,.065+(1-k)*.4))
}
