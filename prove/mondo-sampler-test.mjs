import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {sorvegliaSampler} from './mondo-sampler.mjs'
class Prova {
  SAMPLER_2D=1
  SAMPLER_2D_ARRAY=2
  getProgramParameter(p){return p.length}
  getActiveUniform(p,i){return p[i]}
  getUniformLocation(p,nome){return {p,nome}}
  getUniform(p,posizione){this.letture++;return Object.hasOwn(p,posizione.nome)?p[posizione.nome]:0}
  getAttachedShaders(){return []}
  useProgram(p){this.p=p}
  uniform1i({p,nome},v){p[nome]=v}
  uniform1iv({p},v,inizio=0,n=0){
    for(let i=0;i<(n||v.length-inizio);i++)p['strati['+i+']']=v[inizio+i]
  }
  chiamate=0
  letture=0
  drawElements(){return ++this.chiamate}
  drawArrays(){return ++this.chiamate}
}
const rilevati=[]
runInNewContext('('+sorvegliaSampler.toString()+')()',{
  WebGL2RenderingContext:Prova, console:{error:s=>rilevati.push(JSON.parse(s.slice(s.indexOf(' '))))}
})
const programma=()=>[{name:'map',size:1,type:1},{name:'strati[0]',size:2,type:2}]
const a=new Prova(), b=new Prova(), p=programma(), q=programma()
a.useProgram(p)
const mappa=a.getUniformLocation(p,'map'),strati=a.getUniformLocation(p,'strati[0]')
a.uniform1i(mappa,1)
a.uniform1iv(strati,new Int32Array([1,2,3,1]),1,2)
assert.equal(a.drawElements(),1)
assert.equal(a.letture,0)
b.useProgram(q)
b.drawArrays()
assert.equal(rilevati.length,1)
assert.equal(rilevati[0].conflitti.length,2)
assert.equal(a.drawElements(),2)
assert.equal(a.letture,0)
a.uniform1i(mappa,3)
assert.equal(a.drawElements(),3)
assert.equal(rilevati[1].conflitti[0][1].nome,'strati[1]')
assert.equal(rilevati[1].conflitti[0][1].posto,3)
assert.equal(a.drawElements(),4)
assert.equal(rilevati.length,2)
assert.equal(a.letture,3)
assert.equal(p.map,3)
assert.equal(p['strati[0]'],2)
console.log('Due contesti, array con offset, conflitto confermato, chiamate e unità preservate')
