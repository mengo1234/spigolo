// Node 24. PARLATO_REF=3402899a (parete separata) oppure e4e6596d (lingua integrata).
// I due moduli volti tengono cache separate, con gli stessi GLTF.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Group, Vector3 } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'

const ref=process.env.PARLATO_REF
const voce=new Set(['bocca-parla.js','labbra-voce.js','visemi.js','visemi-dati.js','visemi-gente.js','accenti-parole.js','volto-vivo.js'])
const hook=registerHooks({
  resolve(id,ctx,next) {
    if(ctx.parentURL?.endsWith('?base') && ['./volti.js','./bordo-labbra.js'].includes(id))
      return next(id+'?base',ctx)
    if(ref && (id==='../src/bocca-parla.js'||(ctx.parentURL?.endsWith('?voce')&&voce.has(id.slice(2)))))
      return {url:new URL(id+'?voce',ctx.parentURL).href,shortCircuit:true}
    return next(id,ctx)
  },
  load(url,ctx,next) {
    const rev=url.endsWith('/bordo-labbra.js?base')?'e1787d6c':url.endsWith('?voce')?ref:null
    if(!rev)return next(url,ctx)
    const file=url.split('/').pop().split('?')[0]
    return {format:'module',shortCircuit:true,source:execFileSync('git',['show',rev+':src/'+file])}
  }
})
const {VisoMio:Base}=await import('../src/viso-mio.js?base')
const parlato=ref && await import('../src/bocca-parla.js')
hook.deregister()

function modello(tipo,Classe){
  const gruppo=new Group()
  gruppo.add(modelli[tipo].clone())
  const v=new Classe({atleta:{tipo,gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
  v.comincia()
  return v.teste
}
const leggi=(g,i)=>new Vector3().fromBufferAttribute(g.attributes.normal,i)
for(const tipo of ['tu','maestro']){
  const prima=modello(tipo,Base), dopo=modello(tipo,VisoMio)
  const a=prima[0].geometry,b=dopo[0].geometry
  const n=modelli[tipo].geometry.attributes.position.count
  const mobili=tipo==='tu'?[917,924,904,916,1367]:[933,1375,925,932,936]
  const locali=new Set([...mobili,...Array.from({length:7},(_,i)=>n+i)])
  const riferimento=b.clone()
  riferimento.computeVertexNormals()
  let max=0,cambiati=0
  for(let i=0;i<b.attributes.position.count;i++){
    const x=leggi(a,i),y=leggi(b,i)
    if(!locali.has(i))assert.deepEqual(y,x)
    else{
      assert(Math.abs(y.length()-1)<1e-6)
      assert(y.distanceTo(leggi(riferimento,i))<1e-6)
      max=Math.max(max,x.angleTo(y)*180/Math.PI)
      if(!x.equals(y))cambiati++
    }
  }
  assert.equal(cambiati,12)
  riferimento.dispose()
  for(const [k,v] of Object.entries(a.attributes))if(k!=='normal')assert.deepEqual(b.attributes[k].array,v.array)
  function confronta(x,y,quanti){
    assert.deepEqual(y.index.array,x.index.array)
    assert.equal(y.morphAttributes.position.length,quanti)
    for(const [i,t] of y.morphAttributes.position.entries()){
      assert.equal(t.count,y.attributes.position.count)
      assert(t.array.every(Number.isFinite))
      assert.deepEqual(t.array,x.morphAttributes.position[i].array)
    }
  }
  confronta(a,b,9)
  if(parlato){
    const vive=parlato.NUOVE.length===8
    const attese=['sigilla','preme','morde','tende','scopre']
    if(vive)attese.push('mezzo','socchiude','interne')
    assert.deepEqual(parlato.NUOVE,attese)
    const iniziali=dopo[1].geometry.morphAttributes.position.length
    const vertici=b.attributes.position.count
    const p=new parlato.BoccaParla(prima,28,true),q=new parlato.BoccaParla(dopo,28,true)
    confronta(a,b,vive?17:14)
    if(vive){
      for(const voce of [p,q]){
        assert(voce.loro>0)
        assert.equal(voce.loro,iniziali)
        assert(!voce.parete && !voce.lingua)
        voce.passo(1/60,{viso:new Float32Array(9)})
        for(const m of voce.teste.slice(0,2)){
          const M=m.geometry.morphAttributes
          assert.equal(m.morphTargetInfluences.length,M.position.length)
          assert(m.morphTargetInfluences.every(Number.isFinite))
          if(M.normal)assert.equal(M.normal.length,M.position.length)
        }
      }
      confronta(prima[1].geometry,dopo[1].geometry,iniziali+10)
      assert.equal(b.attributes.position.count,vertici)
    }else{
      confronta(p.parete.geometry,q.parete.geometry,14)
      assert.equal(q.parete.geometry.index.count,384)
      assert.equal(b.attributes.position.count,n+200)
    }
  }
  console.log(tipo,{cambiati,max,esterni:b.attributes.position.count-cambiati,morph:b.morphAttributes.position.length})
}
