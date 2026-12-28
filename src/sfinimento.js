// Nel finale il passo normale della discesa viene trattenuto. Conserviamo
// la velocità di scorrimento, anche se tavola o sci erano messi di traverso.
import { liscio } from './animali-corpo.js'
import { Vector3 } from 'three'

export function chiuso(M,x,z,u,w) {
  return !!(M.barriere?.tocca(x,z,u,w) || M.urto(u,w) || M.paesaggio?.sagome?.dentro(u,w,.12))
}

export class Sfinimento {
  constructor(d) {
    this.n=new Vector3()
    this.v=Math.max(0,d.v)
    this.direzione=d.moto ?? d.corsa ?? d.rotta
    this.giro=d.rotta
    this.lato=Math.sign(d.piega || d.spigolo || 1)
    this.urto=null
    this.affondo=Math.min(.09,d.affondo||0)
    d.trattieni=true
    d.corsa=d.moto=undefined
  }
  scivola(d,M,t,dt) {
    // Piccoli tratti contro le sagome e intersezione continua contro reti e
    // parapetti. Verifica anche lo spazio occupato dalla parte alta del corpo.
    if(t-dt>=3.55)this.v=0
    d.trattieni=true
    if(this.urto===null && (this.v>0 || t<1.6)) M.paesaggio?.sagome?.prepara(d.x,d.z)
    const n=Math.max(1,Math.ceil(dt*Math.max(10,this.v)/.11)), h=dt/n
    for(let i=0;i<n && this.urto===null;i++) {
      const x=d.x,z=d.z,T=t-dt+h*(i+1),v=this.v
      if(T>3.55) {this.v=0; break}
      const N=M.normale(x,z,this.n)
      // L'attrito statico basta in piano o su pendii dolci. Sul ripido la
      // perdita degli spigoli lascia scivolare anche chi era già fermo.
      if(v===0) {
        if(T>=1.55 || N.y>.92-.09*(d.fresca||0))break
        this.direzione=Math.atan2(N.x,-N.z)
      }
      const sx=Math.sin(this.direzione),sz=-Math.cos(this.direzione)
      const gx=9.81*N.y*N.x,gz=9.81*N.y*N.z
      const piega=liscio(.65,1.65,T), fresca=d.fresca||0
      // Prima grattano le lamine. Quando ginocchia e fianco toccano la
      // neve cresce l'attrito e la traiettoria curva verso valle.
      this.direzione+=(-sz*gx+sx*gz)*h/Math.max(3,v)
      const freno=(1.1+v*.22)*(1-piega)+(5+v)*piega+2.6*fresca
      const pendio=(N.x*sx+N.z*sz)/Math.max(.25,N.y), scala=Math.hypot(1,pendio)
      const gravita=9.81*pendio/scala
      // La componente di gravità lungo la traiettoria può superare il
      // freno. Sul fianco aumentano la superficie a terra e la neve spinta.
      const a=T<1.55 ? freno-gravita : Math.max(freno-gravita,v/(3.55-T+h))
      this.v=Math.max(0,v-a*h)
      const l=(this.v+v)*.5*h/scala
      const u=x+l*sx,w=z+l*sz, r=.92
      if (chiuso(M,x,z,u,w) || chiuso(M,u,w,u+r*sx,w+r*sz) ||
          Math.abs(M.altezza(u,w)-M.altezza(x,z))>l*1.35+.06 ||
          Math.abs(M.altezza(u+r*sx,w+r*sz)-M.altezza(u,w))>r*1.35+.06) {
        this.urto=T; this.v=0; break
      }
      d.x=u;d.z=w
    }
    const urto=this.urto===null?0:liscio(0,.27,t-this.urto)
    d.rotta=this.giro+this.lato*(.24*liscio(.5,1.68,t)+.12*urto)
    d.s=-d.z;d.v=this.v;d.y=M.altezza(d.x,d.z);d.vy=d.giro=d.piega=0
    d.affondo=this.affondo+(.065-this.affondo)*liscio(1.44,3.3,t)
  }
  posa(c,t,dt) {
    // Una gamba cede, il guanto destro prende il primo carico. Il gomito
    // cede a sua volta, il fianco si posa e infine si appoggia la testa.
    // Corpo3.vai memorizza la posa di partenza. Prima ricalcola la base,
    // altrimenti il colpo dinamico verrebbe applicato due volte agli stacchi.
    c.passo(dt)
    if(t>2.42)c.vai('steso',1.09)
    else if(t>1.72)c.vai('mano',.64)
    else if(t>.81)c.vai('ginocchia',.84)
    const p=c.ora
    const colpo=(inizio,fine)=>Math.sin(Math.PI*liscio(inizio,fine,t))
    const perde=colpo(.16,1.55), ginocchio=colpo(1.27,1.74), spalla=colpo(2.44,3.33)
    const botta=this.urto===null ? 0 : colpo(this.urto,this.urto+.46)
    p.a[0]+=this.lato*(.068*perde+.043*botta)
    p.a[1]-=.033*ginocchio+.034*spalla+.03*botta
    p.su[0]+=.15*perde-.075*spalla
    p.su[1]-=.145*ginocchio+.12*botta
    p.fr[0]+=.22*perde+.13*spalla
    p.m[0][0]-=.18*perde+.105*colpo(1.14,2.14)
    p.m[1][1]=Math.max(.08,p.m[1][1]-.12*perde-.14*ginocchio)
    p.te[0]-=13*ginocchio+11*botta
    p.te[1]+=15*perde+8*spalla
    const fiato=(1-liscio(7,10,t))*liscio(3.2,3.85,t)
    p.su[1]+=.044*fiato*(.5+.5*Math.sin(t*5.2))
    p.te[0]+=fiato*7*colpo(4.5,6.6)
    return liscio(.08,.84,t)
  }
}
