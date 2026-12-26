// Le stesse forme della pedula di cuoio, rastremate verso le dita e
// incavate sul tendine. La dima sotto 26 mm conserva il passo sulle dita.
import { Vector3 } from 'three'
export function formaPedula(anelli) {
  // Altezza della forma, poi punta, tallone e mezze larghezze in mm.
  const sagoma={
    38:[188,36,-96,35,36,51],56:[182,50,-98,47,38,51],
    58:[180,52,-97,49,37,50],75:[173,67,-96,64,37,48],
    89:[154,78,-92,80,36,44],101:[127,89,-85,97,36,41],
    115:[102,105,-78,113,36,39],134:[81,129,-73,130,38,39],
    154:[68,152,-73,147,40,40],173:[62,173,-76,161,42,41],
    178:[64,179,-78,165,44,44],190:[65,191,-81,178,46,45],
    202:[61,202,-78,188,44,43],207:[54,207,-74,192,39,38],
    200:[46,200,-70,188,33,32]
  }
  for(const [i,a] of anelli.entries()) {
    const m=sagoma[Math.round(a.f[1]*1000)]
    if(!m)continue
    const [x,y,z,h,t,p]=m.map(v=>v*.001)
    anelli[i]={...a,f:[x,y],d:[z,h],t,p}
  }
}

export function dettagliPedula(liv, punto, metti, faccia, V, T) {
  const fine=liv===0, pi=Math.PI
  // Gli spigoli dei tasselli sotto la suola sono vivi. Una normale
  // propria nelle gole più strette, lasciando intatte le coordinate.
  if(fine) for(let j=0;j<T.length;j+=3) {
    const a=V[T[j]],b=V[T[j+1]],c=V[T[j+2]]
    if(Math.max(a.p[1],b.p[1],c.p[1])>.027)continue
    const p=new Vector3(...a.p)
    const n=new Vector3(...b.p).sub(p).cross(new Vector3(...c.p).sub(p)).normalize()
    for(let i=j;i<j+3;i++){
      const v=V[T[i]]
      if(new Vector3(...v.n).normalize().dot(n)>.35)continue
      T[i]=V.length
      V.push({...v,n:n.toArray()})
    }
  }

  function base(h,f,z=0) {
    const [p,n]=punto(h,f)
    return new Vector3(...p).addScaledVector(new Vector3(...n),z*.001)
  }
  function unisci(a,b,chiusa=false) {
    if(!a)return
    for(let i=0;i<a.length-(chiusa?0:1);i++){
      const j=(i+1)%a.length
      faccia(a[i],a[j],b[i])
      faccia(b[i],a[j],b[j])
    }
  }
  // Il bordo di ogni riporto torna nella pelle. La coordinata V
  // indica allo shader del cuoio dove impunturare il lembo.
  function pezza(k,file,profilo) {
    let a
    for(const [h,f,g,z] of file){
      const r=profilo.map(([t,d],j)=>{
        const p=base(h,f+(g-f)*t,d<0?d:d*z)
        return metti(p.toArray(),k,h*.001,j===1?.5:.84)
      })
      unisci(a,r)
      a=r
    }
  }
  const bordo=fine ? [[0,-2],[.12,.86],[.5,1],[.88,.86],[1,-2]]
    : [[0,-2],[.5,1],[1,-2]]
  // Linguetta imbottita. I quartieri scendono dai passanti al fianco.
  pezza(1,[[74,-.26,.26,-2],[82,-.37,.37,3],[94,-.44,.44,3.8],
    [111,-.49,.49,4],[131,-.5,.5,4],[153,-.53,.53,5],[175,-.56,.56,4.2],
    [192,-.52,.52,4],[199,-.46,.46,-2]],bordo)
  for(const s of [-1,1]){
    const fianco=(k,righe,profilo=bordo)=>pezza(k,righe.map(([h,a,b,z])=>
      s>0?[h,a,b,z]:[h,-b,-a,z]),profilo)
    fianco(1,[[76,.24,.42,-2],[84,.22,.59,3.3],[99,.24,.74,3.4],
      [116,.26,.88,3.6],[136,.29,.88,3.2],[160,.31,.78,3.4],[183,.30,.71,3.6],
      [192,.39,.61,-2]])
    if(fine){
      fianco(0,[[46,1.04,1.58,-1],[57,.94,1.73,2.4],[79,.64,1.55,3],
        [99,.53,1.34,3],[120,.52,1.08,3],[141,.55,.95,2.2],[157,.56,.67,-1]])
      fianco(1,[[47,.91,1.18,-1],[59,.83,1.16,4],[78,.62,.91,4.6],
        [99,.48,.7,4.6],[112,.43,.61,-1]])
      fianco(1,[[47,1.84,2.11,-2],[57,1.75,2.62,3.3],
        [74,1.87,2.64,3.7],[95,2.06,2.67,3],[114,2.23,2.57,-1]])
    }
  }
  if(fine){
    // Contrafforte del tallone e passante per calzare la pedula.
    pezza(0,[[47,2.11,4.17,-2],[56,2,4.28,3],[77,2.14,4.14,4],
      [108,2.3,3.98,3.5],[131,2.63,3.65,3],[142,2.84,3.44,-1]],
      Array.from({length:13},(_,i)=>[i/12,i&&i<12?1:-2]))
    pezza(1,[[66,2.92,3.36,-1],[91,2.87,3.41,6],[130,2.9,3.38,4],
      [150,2.91,3.37,4],[171,2.91,3.37,9],[183,2.92,3.36,11],
      [193,2.93,3.35,7],[200,2.95,3.33,-2]],bordo)
    // Tasselli laterali sul fianco della suola.
    for(let i=0;i<20;i++){
      const f=2*pi*i/20,a=i%2?.103:.115
      pezza(3,[[21,f-a,f+a,-1],[24,f-a,f+a,2.6],[26,f-a+.02,f+a-.02,3.1],
        [33,f-a+.04,f+a-.04,-1]],[[0,-2],[.18,1],[.82,1],[1,-2]])
    }
    pezza(1,[[34,-.81,.81,-1],[42,-.8,.8,2.3],[52,-.72,.72,3],
      [62,-.54,.54,3.1],[69,-.34,.34,-1]],Array.from({length:13},(_,i)=>[i/12,i&&i<12?1:-2]))
  }

  // Trasporto del riferimento lungo il cordino. Non salta asse quando
  // uno dei due capi pende quasi in verticale.
  function corda(pt,r,k=2,n=fine?5:3){
    let a,x
    for(let i=0;i<pt.length;i++){
      const d=pt[Math.min(pt.length-1,i+1)].clone().sub(pt[Math.max(0,i-1)]).normalize()
      if(!x)x=Math.abs(d.z)<.87?new Vector3(0,0,1):new Vector3(1,0,0)
      x.addScaledVector(d,-d.dot(x)).normalize()
      const y=d.clone().cross(x)
      const b=Array.from({length:n},(_,j)=>{
        const f=2*pi*j/n
        return metti(pt[i].clone().addScaledVector(x,.001*r*Math.cos(f)).addScaledVector(y,.001*r*Math.sin(f)).toArray(),k)
      })
      unisci(a,b,true)
      a=b
    }
  }
  const file=fine?[[83,.34],[96,.375],[110,.404],[128,.43],[147,.46],[164,.47],[181,.47]]
    :[[85,.34],[111,.4],[143,.45],[178,.47]]
  for(const s of [-1,1]) for(const [i,[h,f]] of file.entries()){
    const p=base(h,s*f),x=base(h,s*f+.02).sub(base(h,s*f-.02)).normalize()
    const n=base(h,s*f,1).sub(p).normalize(),y=n.clone().cross(x)
    let a
    // Rondella ribattuta, con foro libero per il laccio.
    for(const [r,z] of (fine?[[5.1,-.8],[5,4],[2.65,5],[2.3,1]]:[[6,-2],[3,6]])){
      const b=Array.from({length:fine?6:4},(_,j)=>{
        const t=2*pi*j/(fine?6:4)
        return metti(p.clone().addScaledVector(x,.001*r*Math.cos(t))
          .addScaledVector(y,.001*r*Math.sin(t)).addScaledVector(n,z*.001).toArray(),4)
      })
      unisci(a,b,true)
      a=b
    }
    if(!i)continue
    const [g,e]=file[i-1]
    corda((fine?[0,.2,.5,.8,1]:[0,.5,1]).map(t=>
      base(g+(h-g)*t,s*(e-(f+e)*t),t===0||t===1?2:6+(s>0?4.5:0)*Math.sin(pi*t))),fine?1.98:2.7)
  }
  if(fine){
    const c=base(181,0,10)
    const at=(x,y,z)=>c.clone().add(new Vector3(x,y,z).multiplyScalar(.001))
    corda([at(-5,0,0),c,at(5,0,0)],5.2,2,7)
    for(const s of [-1,1]){
      corda([base(181,s*.47,2),base(182,s*.22,7),c],2)
      corda([[1,1,1],[10,4,0],[22,3,-2],[29,-2,-3],[31,-6,-2],[27,-10,0],
        [20,-10,2],[9,-5,2],[2,-1,1]].map(([x,y,z])=>at(x*s,y+(s>0?0:-.23*x),z)),1.9)
      const q=at(s*17,s>0?-36:-29,14)
      corda([c,at(s*9,-9,4),at(s*15,-22,9),q],2)
      corda([q,at(s*18,s>0?-44:-37,17)],1.9,3)
    }
  }
}
