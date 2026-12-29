// Node, stessa sequenza di impulsi del film, senza avviare il banco Mac.
import * as T from 'three'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { sezioni } from './sezioni-ghette.mjs'
import { stoffaInPosa } from './ghette-posa.mjs'
import { tu,posaIdeale } from './giocatore-nodo.mjs'
import { atleta } from '../strumenti/tute-officina.mjs'
import { PENDE_SCI } from '../src/scarponi.js'
import {ORLO_GAMBALE} from '../src/orlo-gambale.js'
// Importa la sola funzione di preparazione del copione in modalità Node.
const hook=registerHooks({load(url,c,next){
  const m=next(url,c)
  if(url.endsWith('/mondo-spinta-gioco-film.mjs')){
    const s=m.source.toString()
    const a=s.indexOf('async function installa('), b=s.indexOf('function verifica(')
    assert(a>0 && b>a)
    m.source=s.slice(a,b)+'\nawait installa(true)'
  }
  return m
}})
await import('./mondo-spinta-gioco-film.mjs')
hook.deregister()
tu.dettaglio(0)
const A=tu.atleta,M=A.maglia,G=M.geometry,D=G.attributes.disegno
const inPosa=stoffaInPosa(A,atleta().misure,true)
const vett=new T.Vector3()
assert(M.bindMatrix.equals(new T.Matrix4()))
for(const [m,b] of [[M.material,T.ShaderLib.standard],[M.customDepthMaterial,T.ShaderLib.depth]]){
  const q={...b,uniforms:{...b.uniforms}}
  m.onBeforeCompile(q)
  assert(q.vertexShader.includes(ORLO_GAMBALE))
  assert(q.vertexShader.indexOf('#include <skinbase_vertex>')>=0)
  assert(q.vertexShader.indexOf('#include <skinbase_vertex>')<q.vertexShader.indexOf(ORLO_GAMBALE))
}
assert(T.ShaderChunk.skinbase_vertex.includes('boneMatX'))
assert(ORLO_GAMBALE.includes('position.y>.216 && position.y<.37 && dot(uOrlo[4],uOrlo[4])<.5'))
assert(ORLO_GAMBALE.includes('tibia*vec3(lato*x,0.,z)*agio/max(.065,length(vec2(x,z)))'))
// Non ci sono vertici di altri capi nel tratto interessato.
for(let i=0;i<D.count;i++){
  const y=G.attributes.position.getY(i)
  if(y>.216&&y<.37)assert(D.getW(i)<.5)
}
const picchi=[0,0], dopo=[0,0]
let casi=0, massimo=0
const S=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const formule=ORLO_GAMBALE.match(/float lato=[^{}]+?float agio=[^;]+;/)[0]
const taglio=Function('position','tibia','smoothstep','const {sign,abs}=Math;'+formule.replaceAll('float ','const ')+'return [lato*x,z,agio]')
// Confronto della stessa maglia prima e dopo il nuovo blocco di orlo-gambale.
// La matrice usata dal vertice è quella della prima influenza, il polpaccio.
function pantalone(i,W) {
  const k=i?16:14
  const mat=M.bindMatrixInverse.clone().multiply(M.skeleton.bones[k].matrixWorld).multiply(M.skeleton.boneInverses[k])
  const rot=new T.Matrix3().setFromMatrix4(W.clone().multiply(mat))
  const tibia=[0,1,2].map(j=>({y:mat.elements[j*4+1]}))
  const p=[],prima=[],indici=[]
  const mappa=new Map()
  for(let k=0;k<G.index.count;k+=3) {
    const j=G.index.getX(k)
    if(D.getW(j)>.5||D.getY(j)>.48||Number(D.getX(j)<0)!==i)continue
    for(let n=k;n<k+3;n++) {
      const t=G.index.getX(n)
      if(!mappa.has(t)) {
        mappa.set(t,p.length/3)
        const q=inPosa(t,G,W), v=new T.Vector3().fromBufferAttribute(G.attributes.position,t)
        prima.push(q.x,q.y,q.z)
        if(v.y>.216 && v.y<.37){
          assert.equal(G.attributes.skinIndex.getX(t),i?16:14)
          const [x,z,h]=taglio(v,tibia,S)
          assert(h>=0 && h<.021)
          massimo=Math.max(massimo,h)
          q.addScaledVector(new T.Vector3(x,0,z).applyMatrix3(rot),h/Math.max(.065,Math.hypot(x,z)))
        }
        p.push(...q.toArray())
      }
      indici.push(mappa.get(t))
    }
  }
  const g=new T.BufferGeometry()
  g.setIndex(indici)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  const base=new T.BufferGeometry()
  base.setIndex(g.index)
  base.setAttribute('position',new T.Float32BufferAttribute(prima,3))
  const t=new T.Triangle(),n=new T.Vector3(),m=new T.Vector3()
  for(let j=0;j<indici.length;j+=3){
    const a=indici[j],b=indici[j+1],c=indici[j+2]
    t.setFromAttributeAndIndices(base.attributes.position,a,b,c)
    if(t.getArea()<1e-10)continue
    t.getNormal(n)
    t.setFromAttributeAndIndices(g.attributes.position,a,b,c)
    assert(n.dot(t.getNormal(m))>0,'inversione del tessuto '+j)
  }
  return [g,base]
}
function scarpa(m,W) {
  const g=m.geometry.clone(),p=g.attributes.position
  for(let j=0;j<p.count;j++) {
    m.getVertexPosition(j,vett).applyMatrix4(W)
    p.setXYZ(j,vett.x,vett.y,vett.z)
  }
  return g
}
function controlla(f){
  tu.gruppo.updateMatrixWorld(true)
  for(const i of [0,1]){
    assert(A.snodi.uOrlo.value[4].lengthSq()===0)
    const scar=tu.piedi[i].userData.scarpa
    const W=scar.gamba.matrixWorld.clone().multiply(new T.Matrix4().makeRotationX(-PENDE_SCI)).invert()
    const [g,base]=pantalone(i,W.clone().multiply(M.matrixWorld))
    const b=scarpa(scar.maglia,W.clone().multiply(scar.maglia.matrixWorld))
    const rest=scar.maglia.geometry.attributes.position.array
    const r=sezioni(g,b,b.index.count-640*3,rest)
    const pre=sezioni(base,b,b.index.count-640*3,rest)

    const I=b.index.array,C=b.attributes.color, arancio=[], colore=new T.Color()
    for(let k=0;k<I.length-640*3;k+=3){
      const j=I[k]
      if(C.getX(j)>.8 && colore.fromBufferAttribute(C,j).getHex()===0xef7d14) arancio.push(j,I[k+1],I[k+2])
    }
    const ar=new T.BufferGeometry()
    ar.setAttribute('position',b.attributes.position);ar.setIndex(arancio)
    assert(arancio.length>0)
    const prima=sezioni(base,ar,arancio.length,rest)
    const col=sezioni(g,ar,arancio.length,rest)
    if(f===66 && i===0){
      assert(prima.gambale>6 && prima.gambale<8)
      console.log('066 sinistro, arancio mm',prima.gambale,col.gambale,'sezione',prima.estremo)
    }
    picchi[0]=Math.max(picchi[0],pre.gambale)
    picchi[1]=Math.max(picchi[1],prima.gambale)
    dopo[0]=Math.max(dopo[0],r.gambale)
    dopo[1]=Math.max(dopo[1],col.gambale)
    // Il banco include piani sotto il perno dove già mancano alcuni raggi.
    if(r.gambale || r.ghetta)console.log(f,i,r)
    assert(r.vuoti<=pre.vuoti)
    assert.equal(r.ghetta,0)
    casi++
    g.dispose();base.dispose();b.dispose();ar.dispose()
  }
}
for(let f=0;f<=156;f++){
  const passo=passoSpinta(true,f)
  assert.equal(passo.impulso,f===23||f===66)
  if(f%6===0 || [23,45,87,100,156].includes(f) || (f>=37&&f<=47) || (f>=63&&f<=78) || (f>=93&&f<=101))controlla(f)
}
for(const a of [-55,-32,0,32,55]){tu.applica(posaIdeale(a));controlla('sci'+a)}
console.log('Gambe',casi,'picchi collare/arancio mm',picchi,dopo,'agio massimo mm',massimo*1000)
assert.deepEqual(dopo,[0,0])
assert.equal(casi,130)
