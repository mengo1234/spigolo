// Leve montate allo stesso perno del gancio e occhielli della scarpa morbida.
import { Vector3 } from 'three'
import { ribattino } from './ghiere-scarponi.js'
import { impronta } from './ombre-scarponi.js'
import { COSA as C, normali } from './attrezzi-forme.js'

// Due coste stampate nell'alluminio con una finestra passante. Le sezioni
// della leva seguono la curvatura del guscio. Il bordo libero si solleva
// per far presa con il guanto. Le quote del meccanismo sono in metri.
export function fibbia(o,L,W,assi,colore,acceso) {
  // La versione a densità ridotta per il paio posato conserva le normali
  // condivise: la semplificazione offline salda gli spigoli molto vicini.
  const compatta=o.densita!=null && o.densita<.5
  const centri=L.map(p=>new Vector3(...p))
  const orlo=[.77,.91,.96,.93,.87,.82,.84,.83,.68]
  const sezione=o.livello ? [-1,-.73,-.34,.34,.73,1] : [-1,-.82,-.45,-.34,.34,.45,.82,1]
  const centro=sezione.length/2-1
  const P=[],N=[],I=[],U=[],Q=[], w=sezione.length, fine=centri.length-1, n=w*centri.length
  const piani=centri.map((p,i)=>{
    const dir=centri[Math.min(fine,i+1)].clone().sub(centri[Math.max(0,i-1)]).normalize()
    const l=assi.clone().addScaledVector(dir,-assi.dot(dir)).normalize()
    const f=l.clone().cross(dir).normalize()
    return {p,l,f,dir}
  })
  for(const lato of [1,-1]) for(const [i,{p,l,f,dir}] of piani.entries()) {
    for(const v of sezione) {
      const bordo=Math.abs(v)===1, vano=Math.abs(v)===.34&&i>=2&&i<=5
      const x=v*W*.5*orlo[i]*(vano&&(i===2||i===5) ? .77 : 1)
      const piega=i===0 ? -.0015 : i===1 ? -.0003 : i===7 ? .0012 : i===8 ? .0028 : 0
      const h=piega+lato*(bordo||vano ? .00079 : .00155)
      const q=p.clone().addScaledVector(l,x).addScaledVector(f,h)
      // Smusso agli angoli della finestra e punta della leva rastremata.
      if(!compatta && vano && (i===2 || i===5)) q.addScaledVector(dir,i===2 ? .00065 : -.00065)
      if(!compatta && i===fine) q.addScaledVector(dir,-.00165*v*v)
      P.push(...q.toArray());N.push(0,0,0);U.push(i*.0055,x);Q.push(bordo ? 1 : v)
    }
  }
  // Una normale diversa sul taglio dell'alluminio evita che il riflesso
  // del dorso attraversi lo spessore del foro. I duplicati seguono lo
  // stesso perno tramite o.aggiungi, anche durante l'apertura.
  const spigoli=new Map()
  function fianco(i) {
    if(compatta)return i
    if(spigoli.has(i))return spigoli.get(i)
    const j=Q.length
    spigoli.set(i,j)
    P.push(P[3*i],P[3*i+1],P[3*i+2])
    N.push(0,0,0)
    U.push(U[2*i],U[2*i+1])
    Q.push(Q[i])
    return j
  }
  function parete(a,b) {
    const A=fianco(a),B=fianco(b),D=fianco(a+n),E=fianco(b+n)
    I.push(B,A,D,B,D,E)
  }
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
  const da=o.C.length
  o.aggiungi(P,N,I,C.metallo,colore,U,Q)
  // Il dorso è satinato, il bordo prende luce, l'interno del foro e
  // il rovescio restano scuri anche durante l'apertura della leva.
  for(let i=0;i<Q.length;i++) {
    const fila=Math.floor((i%n)/w)
    const d=Math.abs(Q[i]),foro=d===.34 && fila>=2 && fila<=5
    const k=i>=2*n ? (d===.34 ? .18 : .46) : i>=n ? .28 : foro ? (compatta ? .16 : .74) : d===1 ? .82 : d>.6 ? .42 : .60
    const j=da+3*i
    for(let c=0;c<3;c++)o.C[j+c]*=k
  }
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
  const q=S.qui(t,a,.0047)
  impronta(o,q.p,r<.001 ? .0085 : .011,.93)
  o.sopra(q,()=>ribattino(o,r,passante))
}
