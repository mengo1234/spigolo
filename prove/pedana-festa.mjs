// node prove/pedana-festa.mjs
import assert from 'node:assert/strict'
import * as T from 'three'
import { Cantiere, materiali } from '../src/edile.js'
import { STRATI } from '../src/disegni-misure.js'
import { Mobili } from '../src/mobili.js'
import { sdraio } from '../src/sdraio.js'
import { pavimento } from '../src/pedana-festa.js'

const M = materiali(), V = T.Vector3, opaco = new T.MeshBasicMaterial()
const assi = [M.T('legno',0xc0a284,{neve:0,mosso:.2}),M.T('legno',0xa5876a,{neve:0,mosso:.2})]
const neve = (x,z)=>-.36+.012*x-.015*z
const giu = new V(0,-1,0)
const uguale = (a,b)=>assert(Math.abs(a-b)<.000003,a+' invece di '+b)
function maglia({terra,maglie}) {
  const R = new T.Group()
  R.userData.terra = terra
  for (const {v,g} of maglie) {
    const z = new T.InterleavedBuffer(v,13), geo = new T.BufferGeometry()
    for (const [nome,n,da] of [['position',3,0],['normal',3,3],['uv',2,6]])
      geo.setAttribute(nome,new T.InterleavedBufferAttribute(z,n,da))
    geo.setIndex(Array.from({length:v.length/13},(_,i)=>i))
    const o = new T.Mesh(geo,opaco)
    o.userData.gruppo = g
    R.add(o)
  }
  return R
}
function prova(W,D,suolo,legni) {
  const C = new Cantiere(), l = W/2, d = D/2, n = Math.round(W/.145)
  pavimento(C,M,W,D,suolo,legni)
  assert.equal(C.commesse.length,0,'Secondo rivestimento sulle assi')
  const dati = C.chiudi(), costi = [0,0], R = maglia(dati)
  const raggi = new T.Raycaster(), a = new V(), b = new V(), c = new V(), N = new V()
  const quota = (x,z,dettagli=false)=>{
    raggi.set(new V(x,.05,z),giu)
    return raggi.intersectObject(R).find(h=>dettagli||!h.object.userData.gruppo)?.point.y
  }
  let teste = 0, chiodi = 0, smussi = 0
  const tagli = [], giunti = new Map()
  assert.equal(dati.maglie.length,2)
  for (const {v,g,tipo} of dati.maglie) {
    assert(v.every(Number.isFinite))
    assert.equal(tipo,'muratura')
    costi[g] += v.length/39
    for (let k=0;k<v.length;k+=39) {
      a.fromArray(v,k); b.fromArray(v,k+13); c.fromArray(v,k+26)
      const n = new V().fromArray(v,k+3), s = v[k+12]
      N.crossVectors(b.clone().sub(a),c.clone().sub(a))
      assert(N.lengthSq()>1e-17,'Triangolo degenere a '+a.toArray())
      assert(n.dot(N.normalize())>.32,'Normale rovesciata a '+a.toArray())
      const alto = Math.max(a.y,b.y,c.y), basso = Math.min(a.y,b.y,c.y)
      assert(alto<.00071,'Sporgenza nelle tracce o nei piedi')
      if (basso>-.02) assert(N.y>=0,'Il mobile trascinerebbe il pavimento')
      if (s===STRATI.neve) {
        assert(N.y>0)
        for (const p of [a,b,c]) {
          assert(p.y<-.05 && p.y<=suolo(p.x,p.z)+.155)
          assert(Math.abs(p.x)>=l-.047||Math.abs(p.z)>=d-.047)
          if (Math.abs(Math.abs(p.x)-l-Math.abs(p.z)+d)<.00001) {
            const id = p.toArray().map(q=>q.toFixed(5)).join(',')
            giunti.set(id,(giunti.get(id)??0)+1)
          }
        }
      }
      if (s===STRATI.testa) {
        teste++
        if (N.z>0 && Math.abs(a.z)<d-.01 && c.x>a.x) tagli.push([(a.x+c.x)/2,a.z+.0027])
      }
      if (s===STRATI.metallo&&alto>0) chiodi++
      if (s===STRATI.legno&&alto===0&&basso<0&&N.y>.5) smussi++
    }
  }
  assert.equal(teste,8*n)
  assert.equal(chiodi,16*n)
  assert.equal(smussi,16*n)
  assert.equal(giunti.size,12,'Tre quote raccordate in ciascuno dei quattro angoli')
  for (const contatti of giunti.values()) assert(contatti>=2)
  assert(costi[0]<(W>11?5400:3700))
  assert(costi[1]<(W>11?4300:3000))
  // Ogni ripresa delle due mezze assi deve trovare il travetto esattamente sul fondo.
  assert.equal(tagli.length,2*n)
  for (let i=0;i<tagli.length;i+=2) {
    const [x,z] = tagli[i]
    uguale(quota(x,z),-.044)
    for (const s of [-1,1]) {
      uguale(quota(x,z+s*.015),0)
      uguale(quota(x,s*(d-.027)),0)
      assert(quota(x+s*.027,z+s*.032,true)>0,'Fissaggio mancante')
    }
  }
  // Nessuna apertura verso il cielo, neppure nei canali tra due assi.
  for (let i=1;i<n;i++) assert(quota(-l+W*i/n,.315)>-.146)
  for (const s of [-1,1]) {
    const frontale = new V(0,0,-s)
    for (let i=0;i<42;i++) {
      const x = (i+.65)*W/42-l
      for (const y of [-.092,-.243,suolo(x,s*d)-.052]) {
        raggi.set(new V(x,y,s*(d+.6)),frontale)
        const hit = raggi.intersectObject(R)[0]
        assert(hit && hit.distance<.66,'Fessura nella fiancata a '+[x,y,s*d])
      }
    }
  }
  if (W<11) for (const [x,z,r] of sedie) {
    // I pattini di protezione di 48 × 76 mm possono stare sopra una fuga.
    // Verifichiamo il piano ai quattro angoli del pattino, anche con la sedia ruotata.
    for (const l of [-1,1]) for (const L of [-.62,.62]) {
      let appoggi = 0
      for (const dx of [-.021,.021]) for (const dz of [-.035,.035]) {
        const a = l*(L>0 ? .291 : .325)+dx, b = L+dz
        const y = quota(x+a*Math.cos(r)+b*Math.sin(r),z+b*Math.cos(r)-a*Math.sin(r))
        if (Math.abs(y)<1e-6) appoggi++
      }
      assert(appoggi>=2,'Pattino privo di appoggio')
    }
  }
  console.log(W,D,'metri,',n,'giunzioni appoggiate, triangoli',costi)
}
const sedie = [[-3.6,2.75,.12],[-2.55,2.85,-.02],[-1.5,2.75,-.1],[4.2,-.6,.3]]
const legni = [assi[0],...assi]
prova(15.5,12.5,neve,legni)
prova(10.5,8.5,neve,legni)
prova(10.5,8.5,()=>-.18,[M.mieleP,M.lariceP])
prova(15.5,12.5,(x,z)=>-.43+.034*x+.021*z,legni)

// Estrazione vera in tutte le pose delle sdraio. Le teste e le schegge restano sul posto.
for (const posizione of sedie) {
  const C = new Cantiere(), B = new Cantiere()
  pavimento(C,M,10.5,8.5,neve,legni)
  for (const q of [C,B]) sdraio(q,{...M,tela2:M.tela},...posizione,M.rosso)
  const F = maglia(C.chiudi()), m = new Mobili({scena:new T.Scene()})
  m.aggiungi(F)
  const {pezzi,giri} = m.estrai(m.gruppi[0].pezzi[0],null)
  assert.equal(pezzi.length,1)
  assert.equal(giri.reduce((s,[,p])=>s+p.length/5,0),B.chiudi().maglie.reduce((s,f)=>s+f.v.length/39,0))
}
console.log('Pavimento intatto dopo la rimozione delle quattro sdraio')
