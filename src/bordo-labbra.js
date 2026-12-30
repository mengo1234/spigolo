import { normaliProfilo } from './normali-labbra.js'
import { BufferAttribute } from 'three'
import { arrotondaLabbra as prepara } from './labbra.js'

// Le basi giocabili hanno 1721 e 1724 punti prima della spline.
// I volti di dialogo passano già per profiloViso e hanno un'altra chiusura.
function raccorda(p,moti,bordo,fuori) {
  const [apri,,sorriso]=moti
  const angolo=bordo.reduce((a,b)=>p.getX(a)>p.getX(b)?a:b)
  const indice=bordo.indexOf(angolo)
  // Il lembo superiore scende appena davanti all'inferiore. La distanza
  // si annulla alle commissure, condivise dalle due metà della spline.
  const margine=[0,-.000024,.000045]
  for(let j=1;j<24;j++) {
    const a=bordo[(indice+j)%48], b=bordo[(indice+48-j)%48]
    // Anche la geometria statica deve chiudersi senza bersagli di animazione.
    const asse=apri??p
    const lato=asse.getY(a)>asse.getY(b) ? 1 : -1
    const peso=lato*Math.min(1,j/4,(24-j)/4)
    for(let h=0;h<3;h++) {
      const centro=(p.getComponent(a,h)+p.getComponent(b,h))/2
      for(const i of [a,b]) {
        const orlo=centro+(i===a ? peso : -peso)*margine[h]
        const scarto=p.getComponent(i,h)-orlo
        // A piena apertura o sorriso recupera la forma del gesto originale.
        for(const k of [i,fuori.get(i)]) {
          p.setComponent(k,h,orlo)
          if(apri) apri.setComponent(k,h,apri.getComponent(k,h)+scarto)
          if(sorriso) sorriso.setComponent(k,h,sorriso.getComponent(k,h)+scarto)
        }
      }
    }
  }
  // Limita le variazioni di tangente fra i campioni prima di inserire
  // i punti medi. Stesso filtro sulle posizioni e sui delta delle espressioni.
  for(const A of [p,...moti]) {
    const xyz=bordo.map(i=>[A.getX(i),A.getY(i),A.getZ(i)])
    for(const [j,i] of bordo.entries()) for(let h=0;h<3;h++) {
      const v=xyz[j][h]+.12*(xyz[(j+47)%48][h]-2*xyz[j][h]+xyz[(j+1)%48][h])
      A.setComponent(i,h,v)
      A.setComponent(fuori.get(i),h,v)
    }
  }
}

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
  if (origine===1721 || origine===1724) raccorda(p,g.morphAttributes.position,bordo,fuori)
  const campioni=[]
  for (const anello of [bordo,bordo.map(k=>fuori.get(k))]) {
    for(let j=0; j<48; j++) {
      const a=anello[j], b=anello[(j+1)%48]
      lati.set(a*n+b,n+campioni.length)
      lati.set(b*n+a,n+campioni.length)
      campioni.push([anello[(j+47)%48],a,b,anello[(j+2)%48]])
    }
  }
  // Sezioni mediane dei due GLTF, dalla pelle alla linea di contatto.
  // La suddivisione quadratica resta nell'inviluppo della sezione in
  // ogni posa. Gli estremi e i 96 punti della chiusura restano fermi.
  const sezioni=origine===1721 ? [[909,917,924,1077],[903,904,916,1367,1483]] :
    origine===1724 ? [[928,933,1375,1502],[924,925,932,936,1499]] : []
  const profilo=new Map(), mezzi=[]
  for(const fila of sezioni) for(let j=1;j<fila.length;j++) {
    const a=fila[j-1], b=fila[j]
    const m=origine+mezzi.length
    profilo.set(a*n+b,m)
    profilo.set(b*n+a,m)
    mezzi.push([a,b])
  }
  // Lascia in coda i campioni della parete orale e della spline.
  const indice=i=>i<origine ? i : i+mezzi.length
  const facce=[]
  for(let k=0;k<I.length;k+=3) {
    let divisa=false
    for(let j=0;j<3;j++){
      const a=I[k+j], b=I[k+(j+1)%3], c=I[k+(j+2)%3], m=lati.get(a*n+b)
      const medio=m===undefined ? profilo.get(a*n+b) : indice(m)
      if (medio===undefined) continue
      facce.push(indice(a),medio,indice(c),medio,indice(b),indice(c))
      divisa=true
      break
    }
    if (!divisa) facce.push(indice(I[k]),indice(I[k+1]),indice(I[k+2]))
  }
  if(facce.length!==I.length+3*(campioni.length+2*mezzi.length)) return
  function estendi(A,nome) {
    const B=A.array, d=A.itemSize, out=new B.constructor(indice(n+campioni.length)*d)
    out.set(B.subarray(0,origine*d))
    out.set(B.subarray(origine*d),indice(origine)*d)
    for(const [j,[a,b]] of mezzi.entries()) for(let h=0;h<d;h++) {
      const x=B[a*d+h], y=B[b*d+h]
      out[(origine+j)*d+h]=nome==='skinIndex' || nome==='skinWeight' ? x : (x+y)/2
    }
    if(nome==='position') for(const fila of sezioni) for(let j=1;j<fila.length-1;j++) {
      const a=fila[j-1], b=fila[j], c=fila[j+1]
      for(let h=0;h<d;h++) out[b*d+h]=(B[a*d+h]+6*B[b*d+h]+B[c*d+h])/8
    }
    for (const [j,[l,a,b,r]] of campioni.entries()) {
      for(let h=0; h<d; h++) {
        const x=B[a*d+h], y=B[b*d+h]
        // Interpolazione cubica nel punto medio, senza spostare gli
        // estremi o arrotondare gli identificatori delle ossa.
        out[indice(n+j)*d+h]=nome==='position' ? (9*(x+y)-B[l*d+h]-B[r*d+h])/16 :
          nome==='skinIndex' || nome==='skinWeight' ? x : (x+y)/2
      }
    }
    return new BufferAttribute(out,d,A.normalized)
  }
  for(const [nome,a] of Object.entries(g.attributes)) g.setAttribute(nome,estendi(a,nome))
  g.morphAttributes.position=g.morphAttributes.position.map(a=>estendi(a,'position'))
  g.setIndex(facce)
  normaliProfilo(g,origine,sezioni)
}
