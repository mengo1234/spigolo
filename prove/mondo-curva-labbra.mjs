// Node 24, dalla radice con 57578873 nella storia. Solo geometria CPU.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Group, Vector2, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'

// Cache delle teste distinta per la base, stessi GLTF e stessi gesti.
const hooks=registerHooks({
  resolve(id,ctx,next) {
    if(ctx.parentURL?.endsWith('?prima') && ['./volti.js','./bordo-labbra.js'].includes(id))
      return next(id+'?prima',ctx)
    return next(id,ctx)
  },
  load(url,ctx,next) {
    if(!url.endsWith('/bordo-labbra.js?prima'))return next(url,ctx)
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show','57578873:src/bordo-labbra.js'],{encoding:'utf8'})}
  }
})
const {VisoMio:Prima}=await import('../src/viso-mio.js?prima')
hooks.deregister()

function modello(tipo,Classe) {
  const gruppo=new Group()
  gruppo.add(modelli[tipo].clone())
  const v=new Classe({atleta:{tipo,gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
  v.comincia()
  return v
}
function punto(g,i,w) {
  const p=new Vector3().fromBufferAttribute(g.attributes.position,i)
  for(const [j,k] of w.entries())if(k)p.addScaledVector(new Vector3().fromBufferAttribute(g.morphAttributes.position[j],i),k)
  return p
}
function picco(fila,lato) {
  // Proiezione prospettica a 28 cm, asse ottico lungo +/-X.
  const punti=fila.map(({x,y,z})=>new Vector2(lato*(z-.1235),y-1.6105).divideScalar(.28-lato*x))
  const lati=punti.slice(1).map((p,i)=>p.clone().sub(punti[i]))
  return Math.max(...lati.slice(1).map((p,i)=>p.angleTo(lati[i])*180/Math.PI))
}
function normale([a,b,c]) {
  return b.clone().sub(a).cross(c.clone().sub(a))
}
const bytes=g=>[...Object.values(g.attributes),...g.morphAttributes.position,g.index].reduce((n,a)=>n+a.array.byteLength,0)

for(const tipo of ['tu','maestro']) {
  const v=modello(tipo,VisoMio), base=modello(tipo,Prima)
  const a=base.teste[0].geometry,b=v.teste[0].geometry,n=modelli[tipo].geometry.attributes.position.count
  const file=tipo==='tu'?[[909,917,924,1077],[903,904,916,1367,1483]]:[[928,933,1375,1502],[924,925,932,936,1499]]
  const mobili=new Set(file.flatMap(f=>f.slice(1,-1)))
  const nuovo=i=>i<n?i:i+7
  // Il riferimento indipendente ricalcola l'intera maglia solo in prova.
  // Fuori dai dodici punti resta il confronto esatto con la base.
  const riferimento=b.clone()
  riferimento.computeVertexNormals()
  const locali=[...mobili,...Array.from({length:7},(_,i)=>n+i)]
  assert.equal(new Set(locali).size,12)
  for(const i of locali){
    const u=new Vector3().fromBufferAttribute(b.attributes.normal,i)
    const v=new Vector3().fromBufferAttribute(riferimento.attributes.normal,i)
    assert(Math.abs(u.length()-1)<1e-6 && u.distanceTo(v)<1e-6,tipo+' normale '+i)
  }
  riferimento.dispose()
  assert.equal(b.attributes.position.count,a.attributes.position.count+7)
  assert.equal(b.index.count,a.index.count+42)
  assert(bytes(b)-bytes(a)<1600)
  for(const [k,A] of [...Object.entries(a.attributes),...a.morphAttributes.position.entries()]) {
    const B=typeof k==='number'?b.morphAttributes.position[k]:b.attributes[k]
    for(let i=0;i<A.count;i++) {
      if((k==='position'||k==='normal'||typeof k==='number')&&mobili.has(i))continue
      for(let h=0;h<A.itemSize;h++)assert.equal(A.getComponent(i,h),B.getComponent(nuovo(i),h))
    }
  }
  let m=n
  const sezioni=file.map(f=>f.flatMap((i,j)=>j?[m++,i]:[i]))
  const lati=new Map()
  for(const f of sezioni)for(let j=1;j<f.length;j+=2) {
    const [x,y,z]=f.slice(j-1,j+2)
    for(const k of ['skinIndex','skinWeight'])for(let h=0;h<4;h++)
      for(const i of [x,z])assert.equal(b.attributes[k].getComponent(i,h),b.attributes[k].getComponent(y,h))
    lati.set(x+','+z,y)
    lati.set(z+','+x,y)
  }
  // Ogni lato diviso ha due facce opposte. Verifica tutti gli indici
  // e associa ogni triangolo nuovo al suo genitore per la prova in posa.
  const coppie=[], usi=new Set()
  let offset=0
  for(let k=0;k<a.index.count;k+=3) {
    const ids=Array.from(a.index.array.slice(k,k+3)), f=ids.map(nuovo)
    let figli=[f]
    for(let j=0;j<3;j++) {
      const [x,y,z]=[f[j],f[(j+1)%3],f[(j+2)%3]], key=x+','+y
      if(!lati.has(key))continue
      const t=lati.get(key)
      usi.add(key)
      figli=[[x,t,z],[t,y,z]]
    }
    for(const figlio of figli) {
      assert.deepEqual(Array.from(b.index.array.slice(offset,offset+3)),figlio)
      offset+=3
      if(figli.length>1||ids.some(i=>mobili.has(i)))coppie.push([ids,figlio])
    }
  }
  assert.equal(usi.size,14)
  assert.equal(offset,b.index.count)
  const pose=[['riposo',[]],['m',[0,.085,0]],['a',[.612,0,.05]],['i',[.204,0,.275]],['o',[.425,.6375,0]],['u',[.187,.85,0]]]
  for(const gesto of ['sorride',null,'apre','beve','mastica']) {
    v.fai(gesto)
    for(let i=0;i<=35;i++) {
      v.passo(1/60)
      if([0,2,5,12,25,35].includes(i))pose.push([gesto+'-'+i,[...v.v]])
    }
  }
  let spostamento=0, minimo=1
  const massimi=Array.from({length:4},()=>[0,0])
  for(const [nome,w] of pose) {
    const A=i=>punto(a,i,w),B=i=>punto(b,i,w)
    for(const [j,f] of file.entries()) {
      const estremi=f.map(A)
      for(const i of sezioni[j])for(const asse of ['x','y','z']) {
        const valori=estremi.map(p=>p[asse])
        assert(B(i)[asse]>=Math.min(...valori)-2e-7 && B(i)[asse]<=Math.max(...valori)+2e-7)
      }
    }
    for(const i of mobili)spostamento=Math.max(spostamento,A(i).distanceTo(B(i))*1000)
    for(const [f,h] of coppie) {
      const u=normale(f.map(A)),t=normale(h.map(B))
      assert(t.length()>1e-10 && u.dot(t)>0,nome)
      for(const i of h)assert(t.dot(new Vector3().fromBufferAttribute(b.attributes.normal,i))>0,nome+' normale '+i)
      minimo=Math.min(minimo,t.length()/u.length())
    }
    for(const [j,f] of file.entries())for(const lato of [-1,1]) {
      const prima=picco(f.map(A),lato),dopo=picco(sezioni[j].map(B),lato)
      const r=massimi[2*j+(lato===1?1:0)]
      r[0]=Math.max(r[0],prima)
      r[1]=Math.max(r[1],dopo)
      assert(dopo<prima,nome+' '+prima+' '+dopo)
    }
  }
  console.log(tipo,pose.length,'pose, triangoli',a.index.count/3,b.index.count/3,'byte extra',bytes(b)-bytes(a),
    'mm max',spostamento,'area minima relativa',minimo,'picchi sup -/+ inf -/+',massimi)
  assert(spostamento<.61 && minimo>.4)
  assert(massimi.every(([prima,dopo])=>dopo<.7*prima))
}
