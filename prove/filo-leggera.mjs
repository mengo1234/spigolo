// Senza texture a mezza precisione la ricostruzione è spaziale.
// Il comando deve agire subito anche dopo aver chiuso il modo temporale.
import assert from 'node:assert/strict'
import { PerspectiveCamera } from 'three'
import { Nitidezza } from '../src/nitidezza.js'
const disegni=[]
const r={getContext:()=>({getExtension:()=>null}),shadowMap:{autoUpdate:true},info:{autoReset:true},setRenderTarget(){},render(s){disegni.push(s.children[0].material)}}
const n=new Nitidezza(r),c=new PerspectiveCamera()
for(const tempo of [true,false]){
  n.misura(320,180,480,270,tempo)
  assert.equal(!!n.tempo,false)
  for(const filo of [1.4,.4,1]){
    n.filo=filo
    disegni.length=0
    n.sposta(c)
    n.mostra(c,n.foto.texture,n.foto.depthTexture)
    assert.deepEqual(disegni,[n.mSolo,n.mFilo])
    assert.equal(n.mFilo.uniforms.uForza.value,.7*filo)
    assert.equal(n.mFilo.uniforms.uRecupero.value,filo===.4?0:filo===1?.6:.92)
    assert.equal(n.mFiloRete.uniforms.uRecupero,n.mFilo.uniforms.uRecupero)
    assert.ok(r.shadowMap.autoUpdate && r.info.autoReset)
  }
}
n.libera()
console.log('Tre regolazioni senza memoria temporale, sempre due passate')
