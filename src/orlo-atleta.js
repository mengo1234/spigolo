// Taglio a riposo del fondo dei pantaloni. La tuta di Blender e i
// paralamine aggiunti da foderaAtleta attraversano lo stesso stampo.
// L'asse è quello dei due polpacci nella posa di legatura di tuta.bin.
const liscio=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

function taglia(xp,yp,zp,out) {
  const lato=xp<0 ? -1 : 1, h=yp-.180
  const x0=.115-.017*h, z0=-.0085+.079*h
  const x=lato*xp-x0, z=zp-z0
  const u=x/.087, v=z/.102, r=Math.sqrt(u*u+v*v)
  const a=Math.atan2(v,u), avanti=liscio(-.36,.65,v)
  const fascia=1-liscio(.014,.122,h)
  const teso=1-liscio(.008,.053,h)
  const fianco=liscio(.53,.96,r)
  // Il bordo è ripiegato all'interno sopra la ghetta. Il rinforzo ha
  // un labbro arrotondato e due pinces diverse per gamba. Dietro si
  // adagia sul tallone, davanti lascia posto al linguettone e ai ganci.
  const onda=Math.sin(a*3+1.15*lato)+.47*Math.sin(a*7-.71*lato)
  const piega=h-.003*onda*fianco
  const bordo=1-liscio(0,.014,Math.abs(piega-.015))
  const solco=1-liscio(0,.025,Math.abs(piega-.036))
  const diagonale=Math.sin(a*4+38*h+lato*.8)
  const nervo=(.018*bordo-.014*solco+.011*diagonale)*fianco
  const sx=1-fascia*(.094+.044*teso-nervo)
  const sz=1-fascia*(.085+.059*avanti+.03*teso-nervo)
  const ritorno=.011*(1-fianco)-.004*fianco
  out[0]=lato*(x0+x*sx)
  out[1]=yp+teso*(ritorno+.002*onda*fianco)
  out[2]=z0+z*sz
}

// La normale segue la stessa trasformazione delle tangenti. In questo
// modo restano le normali originali di ciascuna cucitura e del risvolto.
// Una sola volta alla lettura del modello, condiviso fra Tu e maestro.
export function orloAtleta(g) {
  const { position:P, normal:N, disegno:D }=g.attributes
  const q=new Float64Array(3), t=new Float64Array(3), b=new Float64Array(3)
  const p=P.array, n=N.array, d=D.array
  const passo=.00002
  for(let i=0,j=0;i<p.length;i+=3,j+=4){
    if(d[j+3]>=.5 || p[i+1]>=.302)continue
    const x=p[i],y=p[i+1],z=p[i+2]
    const nx=n[i], ny=n[i+1], nz=n[i+2]
    // Base ortogonale nel piano tangente.
    const verticale=Math.abs(ny)>.9
    const tx=verticale ? 0 : -nz, ty=verticale ? nz : 0, tz=verticale ? -ny : nx
    const bx=ny*tz-nz*ty, by=nz*tx-nx*tz, bz=nx*ty-ny*tx
    taglia(x,y,z,q)
    taglia(x+tx*passo,y+ty*passo,z+tz*passo,t)
    taglia(x+bx*passo,y+by*passo,z+bz*passo,b)
    for(let k=0;k<3;k++){
      t[k]-=q[k]; b[k]-=q[k]; p[i+k]=q[k]
    }
    const a=t[1]*b[2]-t[2]*b[1], h=t[2]*b[0]-t[0]*b[2], c=t[0]*b[1]-t[1]*b[0]
    const inv=1/Math.sqrt(a*a+h*h+c*c)
    n[i]=a*inv; n[i+1]=h*inv; n[i+2]=c*inv
  }
}
