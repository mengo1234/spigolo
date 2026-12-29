// La seconda parte del finale. Il branco vero resta responsabile di passi,
// pendenza, impronte e respiro. La presa riguarda solo la stoffa.
import * as T from 'three'
import { giro, limita, liscio } from './animali-corpo.js'
import { chiuso } from './sfinimento.js'

const V=()=>new T.Vector3()
// Coordinate rispetto al bacino nella posa 'steso'. Giacca, manica
// e gambe dei calzoni. Segue il lato di arrivo e il punto sulla tuta a riposo.
const STOFFA=[
  [-.044,.115,-.329, -.88,-.47, .06817,1.15284,-.14572],
  [.328,.111,-.293, .75,-.66, -.20804,1.23228,.03538],
  [-.137,.056,.081,-1,.16, .18469,.76843,.05231],
  [.268,.065,.176,.92,.4, -.13680,.68600,-.07403],
  [-.106,.028,.418,-.03,1, .17266,.47187,-.04087]
]

export class Stretta {
  constructor(M,d,branco) {
    this.M=M
    const n=M.normale(d.x,d.z),f=V().set(Math.sin(d.rotta),0,-Math.cos(d.rotta))
    f.addScaledVector(n,-f.dot(n)).normalize()
    this.assi=new T.Matrix4().makeBasis(V().crossVectors(f,n),n,f.negate())
    this.inv=this.assi.clone().transpose()
    this.assi.setPosition(d.x,M.altezza(d.x,d.z)-d.affondo,d.z)
    this.spinta=V(); this.scatto=V()
    const posti=STOFFA.map(([x,y,z,dx,dz,rx,ry,rz])=>({
      riposo:V().set(rx,ry,rz),
      locale:V().set(x,y,z), p:V(), lato:V().set(dx,0,dz).transformDirection(this.assi)
    }))
    // Chi è già vicino parte prima. Ciascuno sceglie un settore libero,
    // così due lupi non tirano la stessa manica.
    const distanza=b=>Math.hypot(b.x-d.x,b.z-d.z)
    const lista=branco.lupi.filter(b=>b.vivo).sort((a,b)=>distanza(a)-distanza(b))
    this.lupi=lista.slice(0,posti.length)
    this.lupi.forEach((b,i)=>{
      const x=b.x-d.x,z=b.z-d.z, punteggio=q=>x*q.lato.x+z*q.lato.z
      posti.sort((a,b)=>punteggio(b)-punteggio(a))
      b.parte=[.02,.24,.61,1.04,1.46][i]
      b.presa={...posti.shift(), turno:i, tempo:0, k:0, tira:0, dente:V(), scarto:Infinity}
    })
  }
  // Il colpo di reni tende prima la giacca, poi reagiscono spalla, bacino e
  // braccia. Il movimento si smorza quando la mandibola lascia la presa.
  posa(o,dt) {
    const q=this.scatto.setScalar(0)
    for(const b of this.lupi) {
      const p=b.presa
      if(p.tira && p.scarto<.045) {
        q.x-=Math.sin(b.rotta)*p.tira; q.z-=Math.cos(b.rotta)*p.tira; q.y+=.60*p.tira
      }
    }
    q.applyMatrix4(this.inv).clampLength(0,1.25)
    const s=this.spinta.lerp(q,1-Math.exp(-dt*17))
    o.a[0]+=s.x*.067; o.a[1]+=Math.max(0,s.y)*.048; o.a[2]+=s.z*.072
    o.su[0]+=s.x*.089; o.su[1]+=s.y*.085
    o.fr[0]+=s.z*.15; o.te[1]-=s.x*12; o.te[0]-=s.y*8
    for(let i=0;i<2;i++) {
      o.m[i][0]+=(i ? .15 : .10)*s.x; o.m[i][1]+=(i ? .09 : .034)*Math.max(0,s.y)
      o.m[i][2]+=.128*s.z; o.p[i][2]+=.036*s.z
    }
    for(const b of this.lupi) {
      const {p,locale}=b.presa
      p.fromArray(o.a).add(locale)
      if(locale.z<0){ p.x+=s.x*.034; p.y+=s.y*.032 }
      p.applyMatrix4(this.assi)
      p.y=Math.max(this.M.altezza(p.x,p.z)+.058,p.y)
    }
  }
  insegui(B,b,dt) {
    const a=b.presa
    if(!a || B.t<b.parte) return false
    const C=b.C, p=a.p, dx=p.x-b.x,dz=p.z-b.z,D=Math.hypot(dx,dz), h=Math.atan2(dx,dz)
    b.gx=p.x; b.gz=p.z
    // Due restano in vedetta, passando da un fianco all'altro. Se un
    // compagno è rimasto dietro a un ostacolo possono prendere il suo posto.
    const cerca=b.stato==='addosso' || a.turno<3 || B.t>2.72 && B.addosso<2
    if(!cerca) {
      B.punta(b,p.x+a.lato.x*1.72,p.z+a.lato.z*1.72)
      b.vuole=limita((D-1.6)*2,0,9)
      b.v=Math.min(b.v,Math.max(0,(D-1.40)*4))
      C.ringhio=.68; C.bocca=.38+.25*Math.sin(B.t*11+b.i)
      return true
    }
    if (D>3.1) {
      if(b.presto<=0){ b.presto=.10; B.punta(b,p.x+a.lato.x*1.35,p.z+a.lato.z*1.35) }
    } else b.verso=Math.atan2(dx+a.lato.x*.52*liscio(.85,2.1,D),dz+a.lato.z*.52*liscio(.85,2.1,D))
    // Frenata sulle zampe anteriori, prima di appoggiare il muso.
    const avanzo=Math.max(0,D-.435*b.k)
    let ve=Math.min(b.S.corre,Math.sqrt(26*avanzo),avanzo*10)
    // Se il posto è già occupato il lupo successivo aggira il compagno.
    if(D<2.8 && b.stato!=='addosso') for(const q of this.lupi) {
      if(q===b) continue
      const x=b.x-q.x,z=b.z-q.z,L=Math.hypot(x,z)
      if(L>=.75 || L>.49 && !q.presa.tempo && q.presa.turno>a.turno) continue
      const impatto=liscio(.75,.41,L)
      const sx=Math.sin(b.verso),sz=Math.cos(b.verso)
      b.verso=Math.atan2(sx+impatto*x*3,sz+impatto*z*3)
      if(Math.sin(b.rotta)*x+Math.cos(b.rotta)*z<0) {
        b.v=Math.min(b.v,Math.max(0,(L-.39)*9))
        if(L<.4)ve=0
      }
    }
    const scarto=Math.abs(giro(b.verso-b.rotta))
    b.vuole=ve*limita(1.2-scarto*.55,.08,1); b.v=Math.min(b.v,ve)
    if(D<1.6) {
      b.girati=true
      if(avanzo<.035 && Math.abs(giro(h-b.rotta))<.55 && !chiuso(this.M,b.x,b.z,p.x,p.z)) {
        b.stato='addosso'; b.v=b.vuole=0
      }
    }
    if(b.stato==='addosso') {
      b.v=b.vuole=0
      a.tempo+=dt
    }
    const ciclo=a.tempo*(1.09+.057*b.i), fase=ciclo%1
    a.ciclo=Math.floor(ciclo)
    const stringe=liscio(.1,.22,fase)*(1-liscio(.64,.83,fase))
    a.tira=liscio(.19,.32,fase)*(1-liscio(.36,.66,fase))
    a.k=liscio(0,.15,a.tempo)*(1-.8*liscio(.67,.85,fase)*(1-liscio(.86,1,fase)))
    const giu=liscio(2.45,.64,D), aspetta=1-Math.exp(-dt*13)
    C.agguato+=(-C.agguato+.54*giu)*aspetta
    C.accucciato+=(giu*(.80-.09*a.tira)-C.accucciato)*aspetta
    C.bocca+=(.83-.79*stringe-C.bocca)*(1-Math.exp(-dt*29))
    C.ringhio+=(.95-C.ringhio)*aspetta; C.scodinzola=0
    C.gSu+=(-.45-.29*giu+.32*a.tira-C.gSu)*aspetta
    C.gYaw+=(limita(giro(h-b.rotta),-.9,.9)+.23*a.tira*Math.sin(fase*18+b.i)-C.gYaw)*aspetta
    if (!b.balzo && D<3.2) { b.balzo=1; B.A.voci.ringhio(b.D,B.A.lato(b.x,b.z)) }
    return true
  }
  // Un solo impulso per chiusura, anche se la posa è disegnata più volte.
  // Se i denti non arrivano alla stoffa, il gesto non lascia tracce.
  imprimi(sangue,disegni) {
    for(const b of this.lupi) {
      const a=b.presa
      if(!b.vivo || b.stato!=='addosso' || a.k<.99 ||
        a.scarto>.036 || a.segno===a.ciclo || a.ciclo>2) continue
      const p=a.dente, sx=-Math.sin(b.rotta), sz=-Math.cos(b.rotta)
      if(!a.macchia) {
        a.macchia=true
        sangue.macchia(p.x,p.z,disegni.pozza,.66,.82,-b.rotta,1,.65)
      }
      if(a.tira<.22)continue
      a.segno=a.ciclo
      // La scia e le gocce seguono il richiamo del muso, lontano dal busto.
      const k=a.ciclo===0 ? 1 : .65
      sangue.macchia(p.x+sx*.21,p.z+sz*.21,disegni.strisciata,.23*k,.69*k,Math.atan2(-sx,sz),.91,.16)
      sangue.gocciola(p,sx*.88*k,sz*.88*k)
      sangue.gocciola(p,sx*1.67*k,sz*1.67*k)
    }
  }
  // Al momento della ripresa la pelle di chi gioca è aggiornata. Cerchiamo
  // i cinque vertici una sola volta nella tuta a riposo, poi leggiamo solo
  // quelli impegnati nella presa dalla maglia deformata dalle ossa.
  stoffa(tu) {
    if(!tu.atleta || this.abito===null) return
    if(!this.abito) {
      this.abito=null
      tu.atleta.gruppo.traverse(o=>{ if(o.isSkinnedMesh && o.geometry.attributes.disegno) this.abito=o })
      if(!this.abito)return
      const P=this.abito.geometry.attributes.position
      for(const b of this.lupi) {
        const a=b.presa
        let min=.025**2
        for(let i=0;i<P.count;i++) {
          const d=u.fromBufferAttribute(P,i).distanceToSquared(a.riposo)
          if(d<min){ a.vertice=i; min=d }
        }
      }
    }
    for(const b of this.lupi) {
      const a=b.presa
      if(a.vertice===undefined || a.k<.1 || a.fatto===a.tempo) continue
      a.fatto=a.tempo
      this.abito.getVertexPosition(a.vertice,u).applyMatrix4(this.abito.matrixWorld)
      if(u.distanceToSquared(a.p)>.18**2) continue
      a.p.lerp(u,liscio(.1,.82,a.k))
      this.avvicina(b)
    }
  }
  avvicina(b) {
    const a=b.presa
    if(!a || !a.k || b.senza>0 || !b.vivo) return
    const C=b.C
    // Punto tra gli incisivi nel riferimento del lupo di animali-dettagli.
    // Ruotiamo i due tratti del collo e il cranio, mai la radice né i piedi.
    const m=a.dente, r=C.O.r
    m.set(0,.718-r[16],.688-r[17]).multiplyScalar(C.k).applyMatrix3(M.fromArray(C.R,45)).add(pivot.fromArray(C.P,15))
    // Due segmenti rigidi, dal garrese al cranio e dal cranio ai denti.
    // La piega del collo rimane dalla parte della nuca. La soluzione sul
    // triangolo non accorcia le ossa, nemmeno se la manica scatta indietro.
    base.fromArray(C.P,9); cranio.fromArray(C.P,15)
    const collo=cranio.distanceTo(base), muso=m.distanceTo(cranio)
    asse.subVectors(a.p,base)
    const d=limita(asse.length(),Math.abs(collo-muso)+.012,collo+muso-.001)
    const lungo=(d*d+collo*collo-muso*muso)/(2*d)
    asse.normalize()
    piega.subVectors(cranio,base); piega.y+=.08
    piega.addScaledVector(asse,-piega.dot(asse)).normalize()
    piega.multiplyScalar(Math.sqrt(Math.max(0,collo*collo-lungo*lungo))).addScaledVector(asse,lungo).add(base)
    punta(C,m,3,cranio,piega,a.k)
    punta(C,m,5,m,a.p,a.k)
    a.scarto=m.distanceTo(a.p)
  }
}

const M=new T.Matrix3(), rot=new T.Matrix3(), pivot=V(), u=V(), v=V(), base=V(), cranio=V(), asse=V(), piega=V()
const q=new T.Quaternion(), I=new T.Quaternion(), Q=new T.Matrix4()
function punta(C,m,j,da,p,k) {
  pivot.fromArray(C.P,j*3)
  u.subVectors(da,pivot).normalize(); v.subVectors(p,pivot).normalize()
  q.setFromUnitVectors(u,v)
  q.slerp(I,1-k*Math.min(1,1.30/Math.max(.001,I.angleTo(q))))
  rot.setFromMatrix4(Q.makeRotationFromQuaternion(q))
  // La bocca, le orecchie e il naso sono figli della testa.
  for(let n=j;n<=8;n++){
    M.fromArray(C.R,n*9).premultiply(rot).toArray(C.R,n*9)
    if(n>j)u.fromArray(C.P,n*3).sub(pivot).applyMatrix3(rot).add(pivot).toArray(C.P,n*3)
  }
  u.fromArray(C.muso).sub(pivot).applyMatrix3(rot).add(pivot).toArray(C.muso)
  m.sub(pivot).applyMatrix3(rot).add(pivot)
}
