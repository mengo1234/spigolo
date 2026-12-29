// Indici e pesi di b9c21c6b. Impronta completa fuori cursore aggiornata
// per il risvolto inferiore di giacca e piumino.
// Nessun loader, sostituzione di sorgente o finto cursore.
import assert from 'node:assert/strict'
import { Vector3, Triangle } from 'three'
import { createHash } from 'node:crypto'
import { persona } from '../strumenti/tute-officina.mjs'

function misura(q) {
  const pesi=createHash('sha256'), resto=createHash('sha256'), prese=[]
  const u=new Uint16Array(q.u8.buffer)
  const tipo=i=>(q.str[i]&15)===13 ? Math.floor(8*u[11*i+5]/65535) : -1
  for(let i=0;i<q.n;i++){
    if(tipo(i)===1 && tipo(i-1)!==1) prese.push(i)
    const o=22*i
    pesi.update(q.u8.subarray(o+14,o+22))
    if(i>=(prese.at(-1)??-60)+60) resto.update(q.u8.subarray(o,o+14))
  }
  return {n:q.n,m:q.m,prese,pesi:pesi.digest('hex'),resto:resto.update(q.str).digest('hex'),
    indici:createHash('sha256').update(q.i).digest('hex')}
}

const prima={
  giacca:{
    n:11907,m:66561,prese:[10764,11058,11352,11637],
    pesi:'dd2f69c4bf889273a48530a5e11bdb80779b5bf2cacec47e8baa422a37bd961b',
    resto:'cd59de8c9ec1eca1de5da193af6a063e2ff94a63b459a8365b26ce4119b221e6',
    indici:'7bc6215a784434d89c2b90425a2e7d50dcc45c8a3c5a25e345ecd7d46e3b554e',
  },
  piumino:{
    n:14975,m:85455,prese:[14327,14621,14915],
    pesi:'aec37794084abd148c00623cad2766c306dd4be1a4cacbeb67474543b175bbf1',
    resto:'dd5f0ab673a988f06af1f7b44cde3c397c4752d1ab814de8452bd52787a388c0',
    indici:'dc32436127669a9fbb18b5011d434f46f5ecdd4cd15696c97b2589848406273a',
  },
}
for(const [nome,base] of Object.entries(prima)){
  const q=persona(nome)
  assert.deepEqual(misura(q),base)
  const u=new Uint16Array(q.u8.buffer)
  const pos=i=>new Vector3().fromArray(q.i16,11*i).multiplyScalar(q.scala)
  const pesi=i=>q.u8.subarray(22*i+14,22*i+22)
  for(const [k,a] of base.prese.entries()){
    const indici=q.i.filter(i=>i>=a && i<a+60)
    assert.equal(indici.length,90)
    assert.equal(new Set(indici).size,60)
    for(let i=0;i<90;i+=3){
      const f=new Triangle(...[...indici.slice(i,i+3)].map(pos))
      assert(f.getArea()>1e-7)
    }
    const w=pesi(a)
    assert.equal(w.slice(4).reduce((s,v)=>s+v,0),255)
    for(let i=a;i<a+60;i++){
      assert.deepEqual(pesi(i),w)
      assert.equal(Math.floor(8*u[11*i+5]/65535),i<a+40?1:2)
      const n=new Vector3().fromArray(q.i8,22*i+6)
      assert(Math.abs(n.length()/127-1)<.01)
    }
    // Misura le due dimensioni vere della superficie di presa, non la diagonale.
    const lati=[41,43].map(j=>pos(a+40).distanceTo(pos(a+j))).sort((a,b)=>a-b)
    const scala=k===0?1.1:.85
    assert(Math.abs(lati[0]-.010*scala)<.00015)
    assert(Math.abs(lati[1]-.017*scala)<.00015)
  }
  console.log(nome,q.n,'vertici',q.m/3,'triangoli',base.prese.length,'cursori, indici e pesi invariati')
}
