// La carta del sole scompare all'ombra e sulle strutture troppo sottili.
// Qui si attenua la sola luce diffusa sotto le solette. Stessa proiezione
// istanziata delle zampe, un gruppo per tutte le persone in pista.
import { Matrix4, Vector3 } from 'three'
import { Ombre } from './animali-tracce.js'
import { cambioInPista, fineDissolvenza } from './cambio-presa.js'
import { qualita } from './qualita.js'
import { FLETTE, flette } from './attrezzi-forme.js'

const liscia = (a,b,x) => {
  const t = Math.max(0, Math.min(1, (x-a)/(b-a)))
  return t*t*(3-2*t)
}
const matrici = new Matrix4(), p = new Vector3(), q = new Vector3(), a = new Vector3(), b = new Vector3()
const assi = new WeakMap()

// Per la sagoma economica la posa è una somma di morph target. Bastano
// due sezioni per asse. Si trovano una volta sola per geometria fra i
// quadri del dorso e della soletta (stendi, in folla.js).
function riferimenti(g, tavola) {
  if (assi.has(g)) return assi.get(g)
  const zone = g.userData.zone, {position, lucido} = g.attributes, out = []
  assi.set(g,out)
  if (!zone || !lucido) return out
  const zona = tavola ? 16 : 10 // PARTE.tavola, PARTE.sci
  let da=0
  while (da<zone.length && zone[da]>>6 !== zona) da++
  let fine=da
  while (fine<zone.length && zone[fine]>>6 === zona) fine++
  const passo = (fine-da)/(tavola?1:2)
  if (!passo || passo%4) return out
  for (let j=da;j<fine;j+=passo) {
    // I due angoli di coda, poi il punto più distante sullo stesso asse.
    p.fromBufferAttribute(position,j).lerp(q.fromBufferAttribute(position,j+1),.5)
    let lungo=0
    for(let i=j;i<j+passo;i+=2)if(lucido.getX(i)>1.2) {
      q.fromBufferAttribute(position,i).lerp(a.fromBufferAttribute(position,i+1),.5)
      const l=p.distanceToSquared(q)
      if(l>lungo){lungo=l;b.copy(q)}
    }
    if(lungo<.4) break
    b.sub(p).divideScalar(lungo)
    let i0=-1,i1=-1,d0=1,d1=1
    for(let i=j;i<j+passo;i+=2)if(lucido.getX(i)>1.2) {
      q.fromBufferAttribute(position,i).lerp(a.fromBufferAttribute(position,i+1),.5)
      const t=q.sub(p).dot(b)
      if(Math.abs(t-.34)<d0){i0=i;d0=Math.abs(t-.34)}
      if(Math.abs(t-.66)<d1){i1=i;d1=Math.abs(t-.66)}
    }
    if (i0>=0 && i1>=0 && i0!==i1) out.push(i0,i1)
  }
  return out
}

function sezione(m,i,v) {
  m.getVertexPosition(i,v)
  m.getVertexPosition(i+1,q)
  v.lerp(q,.5).applyMatrix4(m.matrixWorld)
}

export class ContattoSci {
  constructor(scena,tr) {
    this.tr=tr
    // Le impronte degli animali salgono di 20 mm. La soletta si
    // appoggia alla neve, qui bastano 5 mm e poco offset di profondità.
    const ombre=this.ombre=new Ombre(scena,(x,z)=>tr.quota(x,z)-.015,68)
    ombre.m.name='contatto sci'
    ombre.m.material.polygonOffsetFactor=-1
    ombre.m.material.polygonOffsetUnits=-4
    ombre.m.visible=false
    this.altri=new Array(32)
    this.n=0
  }

  sciatore(n,dist) {
    if(this.n===this.altri.length || !(dist<50) || !n.g?.visible || n.alto || n.azione || n.ossuto)return
    // Se il passo fisico si divide in più parti, teniamo solo la posa finale.
    for(let i=0;i<this.n;i++)if(this.altri[i]===n)return
    this.altri[this.n++]=n
  }
  piedi(d,scarpe,dir) {
    this.d=d
    this.scarpe=scarpe
    this.dir=dir
  }
  giocatore(d,tu) {
    this.d=d
    this.tu=tu
  }

  // Una discontinuità maggiore di pochi cm sul supporto annulla il
  // contatto. Non si prolunga una macchia su un fosso, rampa o ponte.
  metti(x,y,z,angolo,largo,lungo,f) {
    if(!(f>.021) || !Number.isFinite(x+y+z+angolo))return
    const tr=this.tr, h=tr.quota(x,z)
    const aria=y-h
    if(!Number.isFinite(h) || aria>.24 || aria<-.14)return
    const mondo=tr.mondo
    if(mondo.pianoValle && mondo.pianoValle(x,z,h-.08)>h-.075)return
    const v=f*(1-liscia(.077,.24,aria))*(1-liscia(.025,.14,-aria))
    if(v<.021)return
    const O=this.ombre, i=O.n
    O.metti(x,z,angolo,largo,lungo,v)
    if(i===O.n)return
    const dx=O.B.getZ(i), dz=O.B.getW(i)
    const s=Math.sin(angolo), c=Math.cos(angolo)
    const ax=s*lungo*.73, az=c*lungo*.73, bx=c*largo*.76, bz=-s*largo*.76
    const e=Math.max(
      Math.abs(tr.quota(x+ax,z+az)-h-dx*ax-dz*az),
      Math.abs(tr.quota(x-ax,z-az)-h+dx*ax+dz*az),
      Math.abs(tr.quota(x+bx,z+bz)-h-dx*bx-dz*bz),
      Math.abs(tr.quota(x-bx,z-bz)-h+dx*bx+dz*bz))
    const k=1-liscia(.012,.055,e)
    if(!(v*k>.021 && dx*dx+dz*dz<1.6)){
      O.n=i
      O.B.setXYZW(i,0,0,0,0)
      return
    }
    const pendenza=dx*s+dz*c
    O.B.setY(i,lungo/Math.sqrt(1+pendenza*pendenza))
    O.C.setX(i,v*k)
  }
  asse(m,tavola,k,f,scarpa=false) {
    const v=m.elements,x=v[12],y=v[13],z=v[14]
    const l=Math.hypot(v[8],v[10])
    if(l<.36*k)return
    this.metti(x,y,z,Math.atan2(v[8],v[10]),(scarpa ? .155 : tavola ? .305 : .137)*k,
      (scarpa ? .284 : tavola ? .91 : .98)*k,f*(scarpa ? .34 : tavola ? .365 : .32))
  }
  // Lo sci libero può fermarsi parecchi metri a monte di chi cade.
  // Due mezze impronte sui suoi appoggi, così se la coda è ancora in
  // volo la punta può già fare ombra. Quattro posti sui 68 disponibili.
  liberi(tu,f) {
    const C=tu?.posa?.caduto, F=tu?.attrezzi?.F
    if(!F || !C?.sciVia || tu.tavola3d?.addosso)return
    for(let i=0;i<2;i++){
      const peso=liscia(0,.27,C.sganci[i])
      if(!C.sciVia[i]?.libero || !(peso>0))continue
      const P=tu.piedi[i], {sci,lama}=P.userData
      if(!P.visible || !sci?.visible || !lama?.visible)continue
      sci.updateWorldMatrix(true,false)
      const m=sci.matrixWorld, e=m.elements
      const asse=Math.hypot(e[8],e[10])
      if(asse<.36)continue
      const a=Math.atan2(e[8],e[10]), g=f*peso*liscia(.36,.8,asse)*.3
      for(let j=0;j<2;j++){
        const d=F.tocca[j], z=(j?1:-1)*d*.46
        const h=FLETTE*flette(F,z)*lama.morphTargetInfluences[j]
        p.set(0,h,z).applyMatrix4(m)
        this.metti(p.x,p.y,p.z,a,.092+F.larghi[1]*.5,d*.94,g)
      }
    }
  }
  scende(tu,d,f) {
    if (!d || d.aria || tu?.gruppo?.visible===false)return
    if (d.caduta)return this.liberi(tu,f)
    const T=tu?.tavola3d
    if(T?.addosso && T.gruppo.visible) {
      T.gruppo.updateWorldMatrix(true,false)
      this.asse(T.gruppo.matrixWorld,true,1,f)
    } else if(tu?.piedi) {
      for(let i=0;i<2;i++) {
        const P=tu.piedi[i], sci=P.userData.sci
        if(!P.visible)continue
        const visibile=sci?.visible && P.userData.lama?.visible!==false
        const base=this.ombre.n
        if(visibile) {
          sci.updateWorldMatrix(true,false)
          this.asse(sci.matrixWorld,false,1,f)
        }
        if(tu.posa?.scalzo>.1 || !visibile) {
          P.updateWorldMatrix(true,false)
          // Nello sgancio lo scarpone si sovrappone per un istante allo sci.
          if(this.ombre.n!==base) {
            const v=P.matrixWorld.elements, w=sci.matrixWorld.elements
            if((v[12]-w[12])**2+(v[14]-w[14])**2<.22*.22)continue
          }
          this.asse(P.matrixWorld,false,1,f,true)
        }
      }
    } else if(this.scarpe) {
      for(const punto of this.scarpe)
        this.metti(punto.x,punto.y,punto.z,Math.atan2(this.dir.x,this.dir.z),.14,.98,.32*f)
    }
  }
  vicino(n,f) {
    const o=n.corpoVero, t=!!n.tavola, k=n.bimbo ? .73 : 1
    const corpo=t?o?.tavola:o?.sci
    const maglia=n.maglie?.[0]
    const soglia=cambioInPista(n) ? fineDissolvenza : 1
    const mix=corpo && o.g.visible ? Math.min(1,o.mix/soglia) : 0
    const rep=mix<1 && maglia?.geometry ? riferimenti(maglia.geometry,t) : null
    if(mix>0)corpo.updateWorldMatrix(true,false)
    if(rep)maglia.updateWorldMatrix(true,false)
    for(let i=0;i<(t?1:2);i++) {
      if(mix>0) {
        corpo.getMatrixAt(i,matrici)
        matrici.premultiply(corpo.matrixWorld)
      }
      if(!rep || rep.length<=i*2+1) {
        if(mix>0)this.asse(matrici,t,k,mix*f)
        continue
      }
      sezione(maglia,rep[2*i],a)
      sezione(maglia,rep[2*i+1],b)
      let angolo=Math.atan2(b.x-a.x,b.z-a.z)
      a.lerp(b,.5)
      a.y-=.014*k
      // Un solo contatto per asse anche durante la dissolvenza. Coda e
      // punta possono avere ordine inverso nelle due maglie.
      if(mix>0) {
        const v=matrici.elements
        const delta=Math.atan2(v[8],v[10])-angolo
        angolo+=.5*mix*Math.atan2(Math.sin(2*delta),Math.cos(2*delta))
        a.lerp(p.setFromMatrixPosition(matrici),mix)
      }
      this.metti(a.x,a.y,a.z,angolo,(t ? .305 : .137)*k,(t ? .91 : .98)*k,f*(t ? .365 : .32))
    }
  }

  // Raccolta dopo la posa. Se il ciclo passa a seggiovia o mezzo,
  // mancano le chiamate per la discesa e non restano ombre vecchie.
  aggiorna(occhio) {
    const O=this.ombre, Q=qualita.ora
    O.comincia()
    // In alta/ultra l'occlusione d'ambiente già copre le forme larghe.
    const valore=Q.ao? .64:1
    this.scende(this.tu,this.d,valore)
    this.tu=this.d=this.scarpe=this.dir=null
    const fine=Math.min(44,37*Q.gente)
    for(let i=0;i<this.n;i++) {
      const n=this.altri[i]
      this.altri[i]=null
      if(!n?.vivo||!n.g.visible||n.alto||n.giu)continue
      const d=n.g.position.distanceTo(occhio)
      if(d<fine)this.vicino(n,valore*(1-liscia(fine*.64,fine,d)))
    }
    this.n=0
    O.finisci()
  }
}
