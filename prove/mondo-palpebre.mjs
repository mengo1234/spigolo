// node prove/mondo-palpebre.mjs · solo geometria, senza renderer
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {arrotondaLabbra} from '../src/bordo-labbra.js'
import {conBocca,MOSSE} from '../src/volti.js'
globalThis.ProgressEvent ??= class {}
globalThis.self ??= globalThis
for (const base of ['tu','maestro']) {
  const dir='public/atleti/'
  const d=JSON.parse(readFileSync(dir+base+'.gltf'))
  for(const b of d.buffers)b.uri='data:application/octet-stream;base64,'+readFileSync(dir+b.uri).toString('base64')
  d.materials=d.materials.map(({name})=>({name}));delete d.images;delete d.textures
  const {scene}=await new GLTFLoader().parseAsync(JSON.stringify(d),'')
  let head
  scene.traverse(o=>{if(o.isSkinnedMesh&&o.material.name==='testa')head=o})
  // Costruisci il riferimento senza eseguire il codice delle palpebre.
  // Devono combaciare tutti gli attributi, inclusi i nuovi vertici orali.
  const orig=head.geometry.clone()
  const n=orig.attributes.position.count, facce=orig.index.count
  orig.morphAttributes.position=[]
  arrotondaLabbra(orig)
  // La sezione mediana aggiunge sette vertici sui lati interni e
  // divide due facce per lato, oltre al bordo e alla parete orale.
  const medi=7
  assert.equal(orig.attributes.position.count,n+193+medi)
  assert.equal(orig.index.count,facce+(208+2*medi)*3)
  conBocca({atleta:{gruppo:scene}},base)
  const g=head.geometry,{position:P,uv:U}=g.attributes,T=g.morphAttributes.position[MOSSE.palpebre],I=g.index.array

  assert.equal(g.morphAttributes.position.length,9)
  assert(g.morphTargetsRelative && T.array.every(Number.isFinite))
  for(const name of ['skinIndex','skinWeight','position','uv','normal'])
    assert.deepEqual(g.attributes[name].array,orig.attributes[name].array)
  assert.deepEqual(I,orig.index.array)
  // Campionamento lungo Z sulle sole facce che attraversano l'orbita.
  // La prima superficie incontrata deve essere pelle al battito completo.
  for(const lato of [-1,1]) {
    const facce=[]
    for(let i=0;i<I.length;i+=3) {
      const t=[I[i],I[i+1],I[i+2]]
      if(t.some(j=>P.getZ(j)>.089 && Math.abs(P.getX(j)*lato-.033)<.024 &&
          Math.abs(P.getY(j)-1.6862)<.016))facce.push(t)
    }
    const sguardo=g.morphAttributes.position[MOSSE.guardaY], sorriso=g.morphAttributes.position[MOSSE.sorriso]
    function visibili(k,giu=0,riso=0) {
      const z=new Float64Array(112*60),occhio=new Uint8Array(z.length)
      for(const tri of facce) {
        const [[x,y,h],[b,c,d],[e,f,l]]=tri.map(j=>[
          (lato*(P.getX(j)+riso*sorriso.getX(j))*1000-19)*4,
          (P.getY(j)+k*T.getY(j)-giu*sguardo.getY(j)+riso*sorriso.getY(j)-1.678)*4000,
          P.getZ(j)+k*T.getZ(j)-giu*sguardo.getZ(j)+riso*sorriso.getZ(j)])
        const det=(b-x)*(f-y)-(c-y)*(e-x)
        if(Math.abs(det)<1e-10)continue
        const iride=U.getY(tri[0])>.82
        for(let v=Math.max(0,Math.ceil(Math.min(y,c,f)));v<=Math.min(59,Math.max(y,c,f));v++)
          for(let u=Math.max(0,Math.ceil(Math.min(x,b,e)));u<=Math.min(111,Math.max(x,b,e));u++){
            const t=((u-x)*(f-y)-(v-y)*(e-x))/det,s=((v-y)*(b-x)-(u-x)*(c-y))/det
            if(t<0 || s<0 || t+s>1)continue
            const quota=h+t*(d-h)+s*(l-h), q=v*112+u
            if(quota>z[q]){ z[q]=quota;occhio[q]=Number(iride) }
          }
      }
      assert(z.every(v=>v>.101),'Apertura sul fondo della cavità')
      return occhio.reduce((a,b)=>a+b,0)
    }
    const area=[0,.25,.5,.75,1].map(k=>visibili(k))
    console.log(base,lato,'campioni visibili',area)
    assert(area[0]>1200 && area.slice(1).every((n,i)=>n<area[i]))
    assert.equal(area.at(-1),0)
    assert.equal(visibili(1,.10,.14),0,'Masticazione')
    assert.equal(visibili(1,.39),0,'Sguardo abbassato')
    // I due angoli anatomici non devono trascinare la pelle in direzioni opposte.
    const margine=new Set()
    for (const t of facce) if(t.some(i=>P.getZ(i)<.096 && Math.abs(U.getY(i)*1024-291.71)<.1))
      for(const j of t) if(P.getZ(j)>.1)margine.add(j)
    const punti=[...margine].sort((a,b)=>lato*(P.getX(a)-P.getX(b)))
    assert.equal(punti.length,16)
    for(const i of [punti[0],punti.at(-1)])assert(Math.abs(T.getY(i))<.00001)
  }
}
