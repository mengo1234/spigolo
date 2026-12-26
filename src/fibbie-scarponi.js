// Leve montate allo stesso perno del gancio e occhielli della scarpa morbida.
import { Vector3, TorusGeometry } from 'three'
import { COSA as C, normali } from './attrezzi-forme.js'

// Due coste stampate nell'alluminio con una finestra passante. Le sezioni
// della leva seguono la curvatura del guscio. Il bordo libero si solleva
// per far presa con il guanto. Le quote del meccanismo sono in metri.
export function fibbia(o,L,W,assi,colore,acceso) {
  const centri=L.map(p=>new Vector3(...p))
  const orlo=[.77,.91,.96,.93,.87,.82,.84,.83,.68]
  const sezione=o.livello ? [-1,-.73,-.34,.34,.73,1] : [-1,-.82,-.45,-.34,.34,.45,.82,1]
  const centro=sezione.length/2-1
  const P=[],N=[],I=[],U=[],Q=[], w=sezione.length, fine=centri.length-1, n=w*centri.length
  const piani=centri.map((p,i)=>{
    const dir=centri[Math.min(fine,i+1)].clone().sub(centri[Math.max(0,i-1)]).normalize()
    const l=assi.clone().addScaledVector(dir,-assi.dot(dir)).normalize()
    const f=l.clone().cross(dir).normalize()
    return {p,l,f}
  })
  for(const lato of [1,-1]) for(const [i,{p,l,f}] of piani.entries()) {
    for(const v of sezione) {
      const bordo=Math.abs(v)===1, vano=Math.abs(v)===.34&&i>=2&&i<=5
      const x=v*W*.5*orlo[i]*(vano&&(i===2||i===5) ? .77 : 1)
      const piega=i===0 ? -.0015 : i===1 ? -.0003 : i===7 ? .0012 : i===8 ? .0028 : 0
      const h=piega+lato*(bordo||vano ? .00079 : .00155)
      const q=p.clone().addScaledVector(l,x).addScaledVector(f,h)
      P.push(...q.toArray());N.push(0,0,0);U.push(i*.0055,x);Q.push(bordo ? 1 : v)
    }
  }
  const parete=(a,b)=>I.push(b,a,a+n,b,a+n,b+n)
  for(let i=0;i<fine;i++) for(let j=0;j<w-1;j++) {
    if(j===centro&&i>=2&&i<5)continue
    const a=i*w+j,b=a+1,c=a+w,d=c+1
    I.push(a,b,c,b,d,c,a+n,c+n,b+n,b+n,c+n,d+n)
    if(i===0||i===5&&j===centro)parete(a,b)
    if(i===fine-1||i===1&&j===centro)parete(d,c)
    if(j===0||j===centro+1&&i>=2&&i<5)parete(c,a)
    if(j===w-2||j===centro-1&&i>=2&&i<5)parete(b,d)
  }
  normali(P,N,I)
  o.aggiungi(P,N,I,C.metallo,colore,U,Q)
  // Inserto di presa sulla traversa, scanalature trasversali e ribattitura.
  const {p,f,l}=piani[6]
  o.sopra({p,n:f,a:f.clone().cross(l)},()=>{
    o.scatola(.009,.0015,W*.58,C.gomma,o.livello ? acceso : 0x22262b,.002,.00196,0,0,0,.19,.0006)
    if(!o.livello) for(const j of [-1,0,1]) {
      o.scatola(.00145,.0011,W*.45,j===1 ? C.vernice : C.gomma,j===1 ? acceso : 0x55595b,
        .002+j*.00245,.00291+j*.00048,0,0,0,.19,.0003)
    }
  })
}

// Bordo ribattuto, con passaggio nel mezzo. La parte piatta del gancio
// di ancoraggio entra nel rinforzo cucito della tomaia.
export function occhiello(o,S,t,a,passante,r) {
  if(o.livello===2){
    o.sopra(S.qui(t,a,.0012),()=>o.scatola(.006,.0045,.0095,C.metallo,passante,0,.0016,0,0,0,0,.0016))
    return
  }
  const spessore=r<.001 ? .0012 : .00165
  o.sopra(S.qui(t,a,.0047),()=>{
    o.metti(new TorusGeometry(r+spessore*1.35,spessore,o.livello ? 3 : 4,o.livello ? 7 : 10),
      C.metallo,passante,0,0,0,Math.PI/2)
  })
}
