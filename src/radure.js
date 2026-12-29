// Gruppi stabili ai bordi delle piste. Manteniamo gli habitat lontani e le
// tane originali. Una visuale da monte permette di vederli prima della fuga.
export function visibile(M,x,z,u,w) {
  const y=M.grezza(x,z)+1.65,h=M.grezza(u,w)+.55
  for(let i=1;i<10;i++){
    const t=i/10,a=x+(u-x)*t,b=z+(w-z)*t
    if(M.coperto(a,b)>.4 || M.grezza(a,b) > y+(h-y)*t-.12)return false
  }
  return true
}

export function radure(A,caso) {
  const M=A.mondo, candidati=[]
  for(const pista of M.M.piste){
    const p=pista.p
    let metri=0,prossimo=45+caso()*95
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[u,w]=p[i],d=Math.hypot(u-x,w-z)
      metri+=d
      if(metri<prossimo || d<.01)continue
      prossimo=metri+46+caso()*32
      candidati.push({x,z,dx:(u-x)/d,dz:(w-z)/d,bordo:(pista.l?.[i-1]??pista.w??30)*.5})
    }
  }
  let quanti=0
  while(candidati.length && quanti<38) {
    const i=Math.floor(caso()*candidati.length),{x,z,dx,dz,bordo}=candidati[i]
    candidati[i]=candidati.at(-1);candidati.pop()
    const lato=caso()<.5?1:-1
    for(const segno of [lato,-lato]){
      const r=segno*(bordo+15+caso()*16),u=x-dz*r,w=z+dx*r
      if(!A.sgombro(u,w,14)||M.coperto(u,w)>.31||M.urto(u,w))continue
      if(M.case.some(c=>Math.hypot(c.p[0]-u,c.p[1]-w)<95)||M.impianti.some(b=>[b.valle,b.monte].some(p=>p&&Math.hypot(p[0]-u,p[1]-w)<90)))continue
      if(A.gruppi.some(g=>Math.hypot(g.x-u,g.z-w)<(g.radure?165:52)))continue
      if(!visibile(M,x,z,u,w))continue
      const verso=M.grezza(x-dx*40,z-dz*40)>=M.grezza(x+dx*40,z+dz*40)?1:-1
      const a=x-dx*verso*45,b=z-dz*verso*45
      if(A.margine(a,b)<-4||!visibile(M,a,b,u,w))continue
      let s,meglio=0
      for(const nome of ['capriolo','cervo','camoscio','stambecco','volpe','lepre']){
        const h=A.habitat(nome,u,w)
        if(h<.32 || A.gruppi.some(g=>g.s===nome && Math.hypot(g.x-u,g.z-w)<210))continue
        const peso=h*(.55+caso())*(nome==='lepre' ? .38 : 1)
        if(peso>meglio){s=nome;meglio=peso}
      }
      if(!s || (s==='lepre' && A.gruppi.filter(g=>g.radure && g.s==='lepre').length>=10))continue
      const n=s==='volpe'?1:s==='lepre'?1+(caso()<.4?1:0):2+(caso()<.6?1:0)
      A.gruppi.push({s,x:u,z:w,x0:u,z0:w,n,seme:Math.floor(caso()*1e9),acceso:false,lista:[],verso:0,presto:0,radure:true})
      quanti++;break
    }
  }
}
