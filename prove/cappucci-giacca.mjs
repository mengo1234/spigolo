// node prove/cappucci-giacca.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Ray, Vector3 } from 'three'
import * as K from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { vesti } from '../src/persone-guardaroba.js'
import { cappucciGiacca } from '../src/cappuccio-giacca.js'
import { M } from '../src/cappuccio-forma.js'
import { SCALA } from '../src/capelli.js'
import { indici } from '../src/ordine-triangoli.js'
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public'+f))
  await K.carica()
} finally { globalThis.fetch = rete }
const AsyncFunction = Object.getPrototypeOf(async()=>{}).constructor
new AsyncFunction('ST','foto', await readFile('prove/cappucci-giacca.studio','utf8'))

// Dopo la compressione nella stessa tabella di 22 byte della folla
// ogni tratto ha due facce con verso opposto e non taglia la stoffa.
const V = () => new Vector3()
function controlla(z) {
  const pos = Array.from({length:z.n},(_,i) => V().fromArray(z.i16,i*11).multiplyScalar(SCALA))
  const f = z.i, a = V(), b = V(), c = V(), raggio = new Ray(), spigoli = new Set()
  for (let j=0; j<z.n; j++) {
    assert(Math.abs(V().fromArray(z.i8,j*22+6).length()/127-1)<.01)
    assert.equal(z.u8.slice(j*22+18,j*22+22).reduce((a,b)=>a+b),255)
  }
  for (let i=0; i<f.length; i+=3) {
    a.subVectors(pos[f[i+1]],pos[f[i]])
    b.subVectors(pos[f[i+2]],pos[f[i]])
    assert(a.cross(b).length()>1e-8)
    for (let k=0;k<3;k++) {
      const u=f[i+k], v=f[i+(k+1)%3]
      assert(!spigoli.has(u*z.n+v))
      spigoli.add(u*z.n+v)
      if (u>v) continue
      raggio.origin.copy(pos[u])
      raggio.direction.subVectors(pos[v],pos[u])
      const d = raggio.direction.lengthSq()
      raggio.direction.normalize()
      for (let j=0; j<f.length; j+=3) {
        const x=f[j], y=f[j+1], w=f[j+2]
        if (x===u || x===v || y===u || y===v || w===u || w===v) continue
        if (raggio.intersectTriangle(pos[x],pos[y],pos[w],false,c)) assert(c.distanceToSquared(pos[u])>=d)
      }
    }
  }
  for (const i of spigoli) assert(spigoli.has((i%z.n)*z.n+Math.floor(i/z.n)))
  assert.equal(z.n-spigoli.size/2+z.m/3,2)
}
const pezzi = cappucciGiacca(K.INDICE)
// Il diritto sta fuori e la fodera dentro: il volume del guscio, coi triangoli che guardano fuori, è positivo
for (const g of pezzi) for (const z of [g,g.trapunta,g.felpa,g.giaccone]) if (z) {
  let vol=0; const q=(k)=>new Vector3().fromArray(z.i16,k*11).multiplyScalar(SCALA)
  for (let i=0;i<z.i.length;i+=3) vol+=q(z.i[i]).dot(q(z.i[i+1]).cross(q(z.i[i+2])))/6
  assert(vol>1e-4,'la stoffa è rovesciata')
}
for (const g of pezzi) for (const z of [g,g.trapunta,g.felpa,g.giaccone]) if (z) controlla(z)

// Stesse matrici delle ossa inviate al vertice. Misuriamo anche la
// distanza delle due estremità dalle rispettive clavicole.
const D=K.datiOssa
function punto(g,i,out) {
  const { position:p, ossa4:o, pesi4:w }=g.attributes
  const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
  out.set(0,0,0)
  for(let k=0;k<4;k++) {
    const m=w.getComponent(i,k)
    if(!m) continue
    const a=12*o.getComponent(i,k)
    out.x+=m*(D[a]*x+D[a+1]*y+D[a+2]*z+D[a+3])
    out.y+=m*(D[a+4]*x+D[a+5]*y+D[a+6]*z+D[a+7])
    out.z+=m*(D[a+8]*x+D[a+9]*y+D[a+10]*z+D[a+11])
  }
}
// Cerchiamo una cucitura effettiva contro la giacca su dorso e spalle.
// Ogni anello deve passare attraverso il tessuto anche in torsione.
// r = i punti di un anello, in fila
function cucito(g,corpo,prev,r) {
  const idx=indici(g), ray=new Ray(), inter=V()
  for(let k=0;k<r.length;k++){
    const a=prev[r[k]], b=prev[r[(k+1)%r.length]]
    ray.origin.copy(a)
    ray.direction.subVectors(b,a)
    const l=ray.direction.lengthSq()
    ray.direction.normalize()
    for(let i=0;i<idx.length;i+=3) {
      const x=corpo[idx[i]], y=corpo[idx[i+1]], z=corpo[idx[i+2]]
      if (Math.max(x.y,y.y,z.y)<Math.min(a.y,b.y) || Math.min(x.y,y.y,z.y)>Math.max(a.y,b.y)) continue
      if(ray.intersectTriangle(x,y,z,false,inter)&&inter.distanceToSquared(a)<=l)return true
    }
  }
  return false
}
let giunti=0
let picco=0, aggancio=0, scarto=0, test=0
for (const [tipo,seme] of [['sciatore',4],['sciatrice',7],['piumino',1],['piumino',2]]) {
  const spec = vesti(tipo,seme), capi=spec.capi.filter(c=>c.n==='cappuccio')
  assert.equal(capi.length,1)
  let prima
  for (let l=0;l<4;l++) {
    const g=K.cuci([{...spec,riga:0,capi}],l)
    const p=g.attributes.position
    assert.equal(indici(g).length/3,[7862,536,536,156][l])
    assert.equal(indici(g).length/3,K.triangoli(capi,l)) // il corpo pieno: dopo, nello stesso elenco, ci sono le versioni corte per chi è lontano
    g.computeBoundingBox()
    if (l===1) scarto=Math.max(scarto,prima.min.distanceTo(g.boundingBox.min),prima.max.distanceTo(g.boundingBox.max))
    prima=g.boundingBox
    if(l>=2)continue
    for(let i=0;i<p.count;i++) {
      const chi=g.attributes.chi
      assert(chi.getX(i)===45||chi.getX(i)===46)
      assert.equal(chi.getZ(i)%16,7) // nei bit alti c'è la luce di quel punto
      assert.equal(chi.getW(i),capi[0].disegno+32*l)
    }
    const posa=new Posa(spec.forma,spec.scala), prev=Array.from({length:p.count},V), v=V()
    // le due punte davanti, e tre anelli: la fila di fuori e la stessa della fodera, coi capi nella cucitura
    const dove=(capi[0].disegno===K.DISEGNO.trapunta?pezzi[l].trapunta:pezzi[l]).dove, di=(i,j,lato)=>dove.findIndex(q=>q[0]===i&&q[1]===j&&q[2]===lato), passo=l?4:1
    const punte=[di(0,0,1),di(M,0,1)], anelli=[8,16,24].map(j=>[...Array.from({length:M/passo+1},(_,i)=>di(i*passo,j,1)),...Array.from({length:M/passo+1},(_,i)=>di(M-i*passo,j,-1))])
    const base=V(), molla=V(), ossa=[K.INDICE.R_Clavicle,K.INDICE.L_Clavicle]
    const vestito=K.cuci([{...spec,riga:0,capi:spec.capi.filter(c=>c.n==='giacca'||c.n==='piumino')}],l)
    const corpo=Array.from({length:vestito.attributes.position.count},V)
    for(let f=0;f<=90;f++) {
      const t=f/60, k=Math.sin(t*Math.PI*2)
      K.aria(t,4,0,-1)
      posa.azzera()
      posa.gira('Spine2',16*k,18*k)
      posa.gira('Neck',-9*k,-14*k)
      posa.gira('Head',4,48*k)
      posa.gira('L_Clavicle',0,8*k,10*k)
      posa.gira('R_Clavicle',0,8*k,10*k)
      posa.gira('L_UpperArm',0,-15,-24+36*k)
      posa.gira('R_UpperArm',0,15,24+36*k)
      posa.avanti()
      posa.scrivi(0)
      molla.fromArray(D,217*4)
      assert(molla.toArray().every(a=>Math.abs(a)<=.0451))
      for(let i=0;i<p.count;i++) {
        punto(g,i,v)
        if(f)picco=Math.max(picco,v.distanceTo(prev[i]))
        prev[i].copy(v)
        if(punte.includes(i)) {
          const osso=ossa[punte.indexOf(i)]
          base.fromArray(posa.P,osso*3).multiplyScalar(spec.scala)
          aggancio=Math.max(aggancio,v.distanceTo(base)/spec.scala)
        }
        test++
      }
      if(f%15===0){
        corpo.forEach((v,i)=>punto(vestito,i,v))
        for(const [n,r] of anelli.entries()){
          assert(cucito(vestito,corpo,prev,r), ['stacco',tipo,seme,l,f,n].join(' '))
          giunti++
        }
      }
    }
  }
}
console.log(giunti,'appoggi,',test,'vertici in moto, massimi in mm', { passo:picco*1000, clavicola:aggancio*1000, cambio:scarto*1000 })
assert.equal(giunti,168)
assert(picco<.03 && aggancio<.10 && scarto<.01)
