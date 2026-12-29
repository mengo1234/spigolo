// Pesi di b9c21c6b. Confronto con 065379db fuori cursori e risvolto
// superiore. Impronte aggiornate dopo fodera e giromanica, verificati
// separatamente con mondo-fodera-vicina e mondo-ascella.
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
    n:11907,m:67497,prese:[10764,11058,11352,11637],
    pesi:'dd2f69c4bf889273a48530a5e11bdb80779b5bf2cacec47e8baa422a37bd961b',
    resto:'19b2bd8e3125bde0b9f8a71ab5a67b13aa073e7c8328bae938453c29adf7ba3f',
    indici:'4373a3d982dac8de4fdc3cbdfa3ad2ada39244b3799251cf3865e59a31c8d7a2',
  },
  piumino:{
    n:14975,m:86157,prese:[14327,14621,14915],
    pesi:'aec37794084abd148c00623cad2766c306dd4be1a4cacbeb67474543b175bbf1',
    resto:'9a9cfa84d20aff74971c6c436573925a0ae3ffb7fd55f435a1cc3e5bab91164e',
    indici:'c27f5d22c27b2a3f14a9835ef85094de673ab32f73e2381043b10562f1e5dfd9',
  },
}
for(const [nome,base] of Object.entries(prima)){
  const q=persona(nome)
  assert.deepEqual(misura(q),base)
  const u=new Uint16Array(q.u8.buffer)
  const pos=i=>new Vector3().fromArray(q.i16,11*i).multiplyScalar(q.scala)
  const pesi=i=>q.u8.subarray(22*i+14,22*i+22)
  const h=createHash('sha256')
  const cursore=i=>base.prese.some(a=>i>=a&&i<a+60)
  let collo=0
  for(let i=0;i<q.n;i++){
    if(cursore(i))continue
    if(pos(i).y>1.48 && [0,1,2,3].some(j=>q.str[i+j]>=240)){
      if(q.str[i]>=240){
        const p=pos(i),r=pos(i-3)
        assert(r.y-p.y>.008 && Math.hypot(r.x,r.z)-Math.hypot(p.x,p.z)>.004)
        collo++
      }
      continue
    }
    // Sulla cresta può cambiare soltanto la normale.
    if(pos(i).y>=1.5249)h.update(q.u8.subarray(i*22,i*22+6)).update(q.u8.subarray(i*22+9,i*22+22))
    else h.update(q.u8.subarray(i*22,i*22+22))
  }
  assert.equal(collo,67)
  let controlli=0
  for(let j=0;j<q.m;j+=3){
    const a=q.i[j],b=q.i[j+1],c=q.i[j+2]
    if(pos(a).y<1.50 || (q.str[a]&15)===13)continue
    const n=new Triangle(pos(a),pos(b),pos(c)).getNormal(new Vector3())
    for(const i of [a,b,c])if(pos(i).y>=1.525){
      assert(n.dot(new Vector3().fromArray(q.i8,22*i+6).normalize())>.1)
      controlli++
    }
  }
  assert.equal(controlli,2658)
  h.update(q.i.filter(i=>!cursore(i)))
  assert.equal(h.digest('hex'),nome==='giacca'
    ? '0405c65499f8111e2b790cdd39e48cb42f253bdae5ab86f9f51846d4960d2dd2'
    : 'e90f08ef8f61c42755917d8453ed1a7a9b874733cb1d94016270ca608ce837f5')
  for(const [k,a] of base.prese.entries()){
    const indici=q.i.filter(i=>i>=a && i<a+60)
    assert.equal(indici.length,324)
    assert.equal(new Set(indici).size,60)
    const archi=new Set()
    for(let i=0;i<indici.length;i++){
      const b=indici[i],c=indici[i%3===2?i-2:i+1]
      assert(!archi.has(b*65536+c))
      archi.add(b*65536+c)
    }
    for(const l of archi)assert(archi.has((l%65536)*65536+Math.floor(l/65536)))
    for(let i=0;i<indici.length;i+=3){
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
    const scala=k===0?1.1:.85
    const centro=i=>pos(i).lerp(pos(i+3),.5)
    const punti=[pos(a+40),centro(a+41),centro(a+47),centro(a+53),pos(a+59)]
    const lunghezza=punti.slice(1).reduce((d,p,i)=>d+p.distanceTo(punti[i]),0)
    assert(Math.abs(pos(a+47).distanceTo(pos(a+50))-.010*scala)<.00015)
    assert(Math.abs(lunghezza-.017*scala)<.00015)
  }
  console.log(nome,q.n,'vertici',q.m/3,'triangoli',base.prese.length,'cursori, solidi chiusi, pesi invariati')
}
