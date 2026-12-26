// node prove/meccanica-mezzi.mjs — controlli sui modelli effettivi compressi.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as T from 'three'
import { scarica } from '../src/armi-modelli.js'
import { Trasmissione } from '../src/meccanica-motoslitta.js'
import { Ricerca } from '../src/ricerca-elicottero.js'

const vicino = (x,y,t=.0001) => assert(Math.abs(x-y)<t,x+' ≠ '+y)
const fetchOriginale=globalThis.fetch
globalThis.fetch=async p => new Response(await readFile(new URL('../public'+p,import.meta.url)))
const [moto,eli]=await Promise.all(['motoslitta','elicottero'].map(n=>scarica(n,'mezzi')))
globalThis.fetch=fetchOriginale
function monta(dati) {
  const g=new T.Group()
  for (const [nome,p] of dati.parti) {
    const o=new T.Mesh(p,new T.MeshStandardMaterial({vertexColors:true}))
    o.name=nome
    g.add(o)
  }
  return g
}
function conta(g) {
  let n=0
  g.traverse(o=>{ if (o.isMesh) n+=o.geometry.index.count/3 })
  return n
}
const a=monta(moto), b=monta(moto)
const t=new Trasmissione(), u=new Trasmissione()
const n0=conta(a)
assert(t.monta(a) && u.monta(b))
assert.equal(a.children.length,moto.parti.length+1)
assert(conta(a)-n0 < 3000)
const cerchi=a.getObjectByName('acciaio').geometry
const acciaio=moto.parti.find(([nome])=>nome==='acciaio')[1]
assert.equal(acciaio.index.count-cerchi.index.count,4*68*3)
assert.equal(acciaio.attributes.position,cerchi.attributes.position)
console.log('Motoslitta', n0, 'triangoli +',conta(a)-n0)
const totali=new Uint32Array(53)
for(const o of a.children) {
  const g=o.geometry, gruppi=g.attributes.giunto?.array
  if(!gruppi) continue
  const p=g.attributes.position,I=g.index.array
  assert.equal(gruppi.length,p.count)
  for(let i=0;i<I.length;i+=3) {
    const j=gruppi[I[i]]
    assert.equal(j,gruppi[I[i+1]],o.name+' triangolo diviso')
    assert.equal(j,gruppi[I[i+2]],o.name+' triangolo diviso')
    totali[j]++
  }
  for(let i=0;i<p.count;i++) {
    const j=gruppi[i], x=p.getX(i), y=p.getY(i),z=p.getZ(i)
    if(j>=51) {
      assert(Math.abs(x-(j===51?-.5:.5))<.09 && y<.29 && z<-.35)
    } else if(j>=45) {
      const grande=j<47, asse=[-.30,1.32,.12,.42,.72,1.02][j-45]
      assert(Math.hypot(y-(grande ? .165 : .092),z-asse)<(grande ? .13 : .065))
    } else if(j) {
      // Ogni tassello deve ricadere nella propria sezione del cingolo.
      assert(Math.hypot(y-.165,Math.max(-.30-z,0,z-1.32))>.141)
    }
  }
  const altro=b.getObjectByName(o.name)
  assert.equal(altro.geometry,g)
  assert.notEqual(altro.material,o.material)
  for (const [m,nome] of [[o.material,'standard'],[o.customDepthMaterial,'depth'],[o.customDistanceMaterial,'distance']]) {
    const shader={vertexShader:T.ShaderLib[nome].vertexShader, uniforms:{}}
    m.onBeforeCompile(shader)
    assert.equal(shader.uniforms.snodi.value,t.dati)
    assert(shader.vertexShader.includes('transformed.zy = ruotaMezzo'))
  }
}
assert(totali.every(n=>n>0))
const applica=(j,z,y)=>{
  const k=j*4,m=t.dati
  return [z*m[k]-y*m[k+1]+m[k+2],z*m[k+1]+y*m[k]+m[k+3]]
}
const prima=u.dati.slice()
// Centro dei 44 tasselli esterni a sinistra sul modello effettivo.
const gomma=a.getObjectByName('gomma').geometry.attributes.position
const centri=Array.from({length:44},(_,i)=>{
  const box=new T.Box3()
  for(let k=0;k<96;k++) box.expandByPoint(new T.Vector3().fromBufferAttribute(gomma,4040+288*i+k))
  return box.getCenter(new T.Vector3())
})
t.passo(.005,10,1.7)
assert.deepEqual(u.dati,prima)
vicino(applica(1,-.30,.023)[0],-.25)
vicino(applica(1,-.30,.023)[1],.023)
for(let i=0;i<2;i++){
  const p=applica(51+i,-.88,i-.5)
  vicino(p[0],-.88)
  vicino(p[1],i-.5)
}
assert(t.dati[51*4+1]>t.dati[52*4+1] && t.dati[52*4+1]>0)
for (let i=0;i<18000;i++) {
  t.passo([.016,.031,.13][i%3],18+Math.sin(i*.05)*17,Math.sin(i*.19)*1.8)
  for(let j=1;j<=52;j++) {
    vicino(Math.hypot(t.dati[j*4],t.dati[j*4+1]),1)
    if (j<=44) {
      const {z,y}=centri[j-1]
      const [Z,Y]=applica(j,z,y)
      vicino(Math.hypot(Y-.165,Math.max(-.30-Z,0,Z-1.32)),.172,.00015)
    }
  }
}
t.passo(0,0,0)
const ferma=t.dati.slice()
t.passo(1,0,0)
assert.deepEqual(t.dati,ferma)
t.togli()
u.togli()

const nave=monta(eli), r=new Ricerca(), n1=conta(nave)
assert(r.monta(nave))
assert(conta(nave)>n1 && conta(nave)-n1<3000)
console.log('Elicottero',n1,'triangoli +',conta(nave)-n1)
for (const [nome,p] of eli.parti) {
  let totale=0
  nave.traverse(o=>{
    if (o.name!==nome) return
    const g=o.geometry
    assert.equal(g.attributes.position,p.attributes.position)
    totale+=g.index.count
    if(o.parent===nave) return
    for(const i of g.index.array) {
      const q=new T.Vector3().fromBufferAttribute(g.attributes.position,i).add(o.position)
      assert(q.length()<(o.parent===r.camera ? .165 : .23),nome+' fuori perno')
    }
  })
  assert.equal(totale,p.index.count)
}
const inizio=new T.Vector3()
for(let i=0;i<800;i++) {
  nave.position.set(1230,2037,-300)
  nave.rotation.set(.21*Math.cos(i),i*.17,.3*Math.sin(i),'YXZ')
  const punto=new T.Vector3(1230+20*Math.sin(i),2010,-300+20*Math.cos(i*.07))
  r.punta(nave,punto,inizio)
  nave.updateMatrixWorld(true)
  for(const pezzo of [r.camera,r.faro]) {
    const centro=pezzo.getWorldPosition(new T.Vector3()), direzione=new T.Vector3(0,0,-1).transformDirection(pezzo.matrixWorld)
    vicino(direzione.dot(punto.clone().sub(centro).normalize()),1,1e-8)
    if(pezzo===r.faro) vicino(centro.addScaledVector(direzione,.165).distanceTo(inizio),0,1e-8)
  }
}
console.log('OK. 53 gruppi rigidi, 18.000 passi a frequenza variabile, faro e telecamera su 800 pose.')
