// Il convoglio reale con le sole istanze grafiche sostituite da registratori.
// Controlla il passaggio fra i due marciapiedi e i due lati della fune.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { Matrix4, Vector3 } from 'three'
const hook = registerHooks({ load(url, context, next) {
  const f = next(url, context)
  if (url.endsWith('/impianti.js')) return { ...f, source: f.source.toString() + '\nexport { corsa }' }
  return f
} })
const { Impianti, corsa } = await import('../src/impianti.js')
hook.deregister()
const { atletiPronti } = await import('../src/atleta.js')
await atletiPronti.catch(e => { if (!e.message.includes('BASE_URL')) throw e })
const istanza = () => ({
  userData:{}, instanceMatrix:{}, geometry:{ attributes:{cella:{setX(){}},apre:{setX(){}}} },
  matrici:[], setMatrixAt(i,m) { (this.matrici[i] ??= new Matrix4()).copy(m) }
})
const L = 150
let carichi, pendole
const imp = {
  nome:'Racines-Giovo', L, tipo:'cabinovia', posti:8, sempre:true,
  proietta:(x,z)=>[z,x], punto:s=>[0,s], quota:()=>3.85, giro:()=>0,
  stazioni:[], piloni:[], teste:[], vicini:[], piedi:istanza(), lontani:istanza(),
  numeri:istanza(), morse:istanza(), ante:Array.from({length:4},istanza),
  veicoli:[istanza()], cupole:[], leggeri:[istanza()],
  gente:[2,4].map(squadra=>Object.assign(istanza(),{userData:{squadra}})),
  vivi:{
    oscillazione(i,m,yaw,t,pieno) { pendole.set(i,{m:m.clone(),pieno,t}) },
    muovi(){},
    portasci:{ inizia(){}, pieni(m,apre,n){carichi.push({m:m.clone(),n,apre})}, fine(){} }
  }
}
const K = imp.corsa = corsa(imp)
const linea = { muoviFune(){}, davanti:()=>true }
let casi = 0
for (const sale of [false,true]) for (const i of [2,3]) for (const giro of [-1,0,4]) {
  for (const d of [-.25,-.201,-.199,0,1,4,L-4,L-1.201,L-1.199,L,L+.4]) {
    const s = sale ? d : L-d
    const t = K.quando(sale ? s-K.da : K.lungo+K.semi+K.a-s) - i*K.ogni + giro*K.T
    carichi = []; pendole = new Map()
    imp.tPrima = undefined
    Impianti.prototype.muoviLinea.call(linea,imp,sale ? 5 : -5,1,s,t)
    const indice = imp.chi.slice(0,imp.numeri.count).indexOf(i)
    assert.ok(indice>=0)
    const m = imp.numeri.matrici[indice]
    const p = new Vector3().setFromMatrixPosition(m)
    assert.ok(Math.abs(p.z-s)<1e-7 && Math.sign(p.x)===(sale?1:-1))
    const n = d>-.2 && d<L-1.2 ? (sale?4:i===2?2:0) : 0
    assert.equal(imp.carichi[indice],n)
    const sci = carichi.filter(c=>c.m.equals(m))
    assert.equal(sci.length,Number(n>0))
    if (n) {
      assert.equal(sci[0].n,n)
      assert.equal(sci[0].apre,1)
    }
    if (sale || i===2) {
      assert.equal(pendole.get(i).pieno,n)
      assert.equal(pendole.get(i).t,t)
      assert.ok(pendole.get(i).m.equals(m))
    }
    casi++
  }
}
console.log(casi,'passaggi, carico e portasci solidali alla vettura')
