// node prove/capelli-vicini.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { CHIOME, BARBE, PASSO, SCALA, taglio, taglioPiano } from '../src/capelli.js'
import { vesti } from '../src/persone-guardaroba.js'
import { CHI } from '../src/oste.js'
import * as K from '../src/persone-corpo.js'

const rete=globalThis.fetch
try {
  globalThis.fetch=async f=>new Response(await readFile('public'+f))
  await K.caricaCorpi()
} finally { globalThis.fetch=rete }

const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor
for(const copione of ['capelli-vicini','capelli-rifinitura'])
  new AsyncFunction('ST','foto',await readFile('prove/'+copione+'.studio','utf8'))
const shader={vertexShader:'#include <common>',fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{}}
K.materiale().m.onBeforeCompile(shader)
assert.match(shader.fragmentShader,/vec3 fibraCapelli\(/)
assert.match(shader.fragmentShader,/fibraCapelli\(a, v, se, dett, barba, /)
assert.doesNotMatch(shader.vertexShader,/fibraCapelli/)

let totale=0
for(const testa of ['tu','maestro']) {
  for(const n of [...CHIOME,...BARBE,'sottoCasco','sopracciglia']){
    const seme=testa==='tu'?0:4
    const iter=taglioPiano(n,0,testa,seme)
    let q
    do q=iter.next(); while(!q.done)
    const z=q.value
    assert.equal(z,taglio(n,0,testa,seme+6))
    assert(z.n>0 && z.m>0 && z.m%6===0,n)
    for (const k of z.i) assert(k<z.n,n)
    const maestro=testa==='maestro'
    const raccolti=['coda','raccolti','trecce','corti','ciuffo','corona','sottoCasco'].includes(n)
    const scoperti=['lunghi','ricci','caschetto'].includes(n)
    let nuca=0,sx=0,dx=0
    for(let i=0;i<z.n;i++) {
      const o=i*PASSO, h=o/2
      const x=z.i16[h]*SCALA,y=z.i16[h+1]*SCALA,zz=z.i16[h+2]*SCALA
      // Sezione del padiglione. Una massa sciolta può coprirlo,
      // ma non iniziare sulla superficie dell'orecchio.
      const ry=(y-(maestro ? 1.683 : 1.670))/.023
      const rz=(zz-(maestro ? .008 : 0))/.017
      // Sopra il bordo alto i capelli ci passano: è lì che scavalcano l'orecchio (src/orecchio.js).
      if(ry*ry+rz*rz<1 && y<(maestro ? 1.7005 : 1.6915)-.003 && (raccolti||scoperti)) {
        const a=Math.abs(x)
        assert(a<(maestro ? .080 : .085) || scoperti&&a>(maestro ? .094 : .099), n+' attraversa il padiglione')
      }
      const lung=Math.hypot(z.i8[o+6],z.i8[o+7],z.i8[o+8])
      assert(Math.abs(lung-127)<1,n+' normale '+lung)
      let w=0
      for(let j=0;j<4;j++) {
        w+=z.u8[o+18+j]
        if(z.u8[o+18+j]) assert(z.u8[o+14+j]<K.OSSA.length,n)
      }
      assert.equal(w,255,n)
      if(n==='sottoCasco') {
        assert(y<1.695 && (zz<-.022||Math.abs(x)>.053), 'Ciocca davanti agli occhi')
        if(zz<0)nuca++
        else if(x<0)sx++
        else dx++
      }
      if(n==='pizzetto') {
        assert(zz>.075,'Pelo in gola')
        assert(![11,12].includes(z.u8[o+14]),'Radice legata al petto o al collo')
      }
    }
    const medio=taglio(n,1,testa,seme)
    if(n==='sottoCasco') {
      assert(nuca>32 && sx>32 && dx>32)
      for (let l=1;l<4;l++) assert.equal(taglio(n,l,testa,seme).n,0)
    }
    assert(medio.m/3<=1300 && z.m/3<=45000,n)
    console.log(testa,n,z.m/3,medio.m/3)
    totale+=z.n
  }
}
for(const chioma of [null,'corti','ciuffo','lunghi']){
  const spec=vesti('sciatore',91,{casco:true,cappello:1,chioma})
  assert.equal(spec.capi.some(c=>c.n==='sottoCasco'),chioma!==null&&spec.casco)
}
for(const chi of CHI){
  const spec=vesti(chi.tipo,chi.seme,chi)
  const capi=spec.capi.filter(c=>c.disegno===K.DISEGNO.ciocche)
  const g=K.cuci([{...spec,capi,riga:0}],0)
  // l'indice porta in coda anche gli stessi capi con meno triangoli (ordine-triangoli.js): qui conta quello intero
  assert(g.index.count>0 && capi.reduce((n,c)=>n+taglio(c.n,0,c.testa,c.seme).m/3,0)<62000)
  console.log(chi.tipo,chi.seme,capi.map(c=>c.n).join('+'),g.index.count/3)
  g.dispose()
}
console.log('Vertici controllati',totale)
