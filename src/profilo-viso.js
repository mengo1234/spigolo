// Curva gli spigoli lunghi del viso usando i piani tangenti delle due estremità.
// Un solo vertice per spigolo condiviso, nello stesso buffer di tutti i gesti.
// Non si toccano gli orli UV, gli occhi o la cucitura delle labbra.
import { BufferAttribute, Vector3 } from 'three'

export function profiloViso(g) {
  const { position: P, normal: N, skinIndex: S, skinWeight: W, uv: U } = g.attributes
  const n = P.count, I = g.index.array, lati = new Map(), nuovi = [], indici = []
  const chiave = (a,b) => Math.min(a,b)*n + Math.max(a,b)
  function pelle(i) {
    const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i)
    if (W.getX(i) !== 1 || U.getY(i) > .6 || y < 1.568 || y > 1.733 || z < .015) return false
    if (x < .038 && Math.abs(y-1.614) < .016) return false
    if (x > .009 && x < .056 && Math.abs(y-1.686) < .016) return false
    return true
  }
  const adatti = Array.from({length:n}, (_,i) => pelle(i))
  for (let i=0; i<I.length; i+=3) for (let j=0; j<3; j++) {
    const a=I[i+j], b=I[i+(j+1)%3]
    if (!adatti[a] || !adatti[b] || S.getX(a)!==S.getX(b)) continue
    const k=chiave(a,b)
    lati.set(k, (lati.get(k) ?? 0)+1)
  }
  const delta=new Vector3(), na=new Vector3(), nb=new Vector3()
  for (const [k,v] of lati) {
    if (v!==2) continue
    const a=Math.floor(k/n), b=k%n
    delta.fromBufferAttribute(P,b).sub(na.fromBufferAttribute(P,a))
    na.fromBufferAttribute(N,a); nb.fromBufferAttribute(N,b)
    // Punto medio della cubica PN, limitato a 1,3 mm sulle ali del naso.
    const allungo = delta.length(), cos=na.dot(nb)
    if (allungo<.004 || cos>.998 || cos<.12) continue
    const curvo=na.clone().multiplyScalar(-delta.dot(na)).addScaledVector(nb,delta.dot(nb)).multiplyScalar(.125)
    curvo.clampLength(0, Math.min(.0013, allungo*.12))
    lati.set(k,n+nuovi.length)
    nuovi.push({a,b,curvo})
  }
  function lato(a,b) { const i=lati.get(chiave(a,b)); return i>=n ? i : 0 }
  for (let i=0; i<I.length; i+=3) {
    let a=I[i], b=I[i+1], c=I[i+2]
    let x=lato(a,b), y=lato(b,c), z=lato(c,a)
    if (!x && !y && !z) { indici.push(a,b,c); continue }
    if (x && y && z) { indici.push(a,x,z, x,b,y, z,y,c, x,y,z); continue }
    // Ruota il triangolo finché il primo bordo è diviso e il terzo è intero.
    for (let j=0; j<2 && (!x || z); j++) {
      const t=a, u=x
      a=b; b=c; c=t; x=y; y=z; z=u
    }
    indici.push(a,x,c)
    if (y) indici.push(x,b,y, x,y,c)
    else indici.push(x,b,c)
  }
  function estendi(A) {
    const s=A.itemSize, src=A.array, out=new src.constructor((n+nuovi.length)*s)
    out.set(src)
    for (let i=0;i<nuovi.length;i++) {
      const {a,b,curvo}=nuovi[i], k=(n+i)*s
      for (let j=0;j<s;j++) out[k+j]=A===S||A===W ? src[a*s+j] : (src[a*s+j]+src[b*s+j])*.5
      if (A===P) { out[k]+=curvo.x; out[k+1]+=curvo.y; out[k+2]+=curvo.z }
      if (A===N) na.fromArray(out,k).normalize().toArray(out,k)
    }
    return new BufferAttribute(out,s,A.normalized)
  }
  for (const [nome,a] of Object.entries(g.attributes)) g.setAttribute(nome,estendi(a))
  g.morphAttributes.position=g.morphAttributes.position.map(estendi)
  g.setIndex(indici)
  g.userData.verticiProfilo=nuovi.length
}
