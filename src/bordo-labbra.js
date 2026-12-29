import { BufferAttribute } from 'three'
import { arrotondaLabbra as prepara } from './labbra.js'

// Completa la spline sul solo bordo libero. Il labbro e la parete usano
// UV differenti ma devono coincidere in ogni espressione.
export function arrotondaLabbra(g) {
  const origine = g.attributes.position.count
  prepara(g)
  const { position:p } = g.attributes, n=p.count, I=g.index.array
  if (n !== origine+97) return
  const chiave = i => [p.getX(i),p.getY(i),p.getZ(i)].join(',')
  const dentro = new Map(), fuori = new Map()
  for (let i=n-65; i<n-17; i++) dentro.set(chiave(i),i)
  for (let i=0; i<n-65; i++) {
    if (p.getZ(i)<=.105 || Math.abs(p.getX(i))>=.030) continue
    const k=dentro.get(chiave(i))
    if (k!==undefined) fuori.set(k,i)
  }
  if (fuori.size!==48) return
  const segue = new Map(), lati = new Map()
  for (let j=0; j<I.length; j++) {
    const a=I[j], b=I[j%3===2 ? j-2 : j+1]
    if (fuori.has(a) && fuori.has(b)) segue.set(a,b)
  }
  const bordo = []
  let i=n-65
  while (segue.has(i) && bordo.length<48) {
    bordo.push(i)
    i=segue.get(i)
  }
  if (bordo.length!==48 || i!==bordo[0] || new Set(bordo).size!==48) return
  const campioni=[]
  for (const anello of [bordo,bordo.map(k=>fuori.get(k))]) {
    for(let j=0; j<48; j++) {
      const a=anello[j], b=anello[(j+1)%48]
      lati.set(a*n+b,n+campioni.length)
      lati.set(b*n+a,n+campioni.length)
      campioni.push([anello[(j+47)%48],a,b,anello[(j+2)%48]])
    }
  }
  const facce=[]
  for(let k=0;k<I.length;k+=3) {
    let divisa=false
    for(let j=0;j<3;j++){
      const a=I[k+j], b=I[k+(j+1)%3], c=I[k+(j+2)%3], m=lati.get(a*n+b)
      if (m===undefined) continue
      facce.push(a,m,c,m,b,c)
      divisa=true
      break
    }
    if (!divisa) facce.push(I[k],I[k+1],I[k+2])
  }
  if(facce.length!==I.length+3*campioni.length) return
  function estendi(A,nome) {
    const B=A.array, d=A.itemSize, out=new B.constructor((n+campioni.length)*d)
    out.set(B)
    for (const [j,[l,a,b,r]] of campioni.entries()) {
      for(let h=0; h<d; h++) {
        const x=B[a*d+h], y=B[b*d+h]
        // Interpolazione cubica nel punto medio, senza spostare gli
        // estremi o arrotondare gli identificatori delle ossa.
        out[(n+j)*d+h]=nome==='position' ? (9*(x+y)-B[l*d+h]-B[r*d+h])/16 :
          nome==='skinIndex' || nome==='skinWeight' ? x : (x+y)/2
      }
    }
    return new BufferAttribute(out,d,A.normalized)
  }
  for(const [nome,a] of Object.entries(g.attributes)) g.setAttribute(nome,estendi(a,nome))
  g.morphAttributes.position=g.morphAttributes.position.map(a=>estendi(a,'position'))
  g.setIndex(facce)
}
