// Node 24, con e1787d6c nella storia. Nessun browser.
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { execFileSync } from 'node:child_process'
import { Group } from 'three'
import { modelli } from './volti-modello.mjs'
import { VisoMio } from '../src/viso-mio.js'

// Esegue anche tutte le asserzioni di mondo-canini. Espone solo in memoria
// la stessa misura di copertura, senza duplicare la camera o il classificatore.
assert(!process.env.CANINI_PRIMA)
const hooks=registerHooks({
  resolve(id,ctx,next) {
    if(ctx.parentURL?.endsWith('?base') && ['./volti.js','./arcate.js'].includes(id))
      return next(id+'?base',ctx)
    return next(id,ctx)
  },
  load(url,ctx,next) {
    const file=url.match(/\/(src\/(?:volti|arcate)\.js)\?base$/)?.[1]
    if(file)return {format:'module',shortCircuit:true,source:execFileSync('git',['show','e1787d6c:'+file],{encoding:'utf8'})}
    const m=next(url,ctx)
    if(url.endsWith('/mondo-canini.mjs'))return {...m,source:m.source+'\nexport {proietta}'}
    return m
  }
})
const {VisoMio:Base}=await import('../src/viso-mio.js?base')
const {proietta}=await import('./mondo-canini.mjs')
hooks.deregister()

function modello(tipo,Classe) {
  const gruppo=new Group()
  gruppo.add(modelli[tipo].clone())
  const v=new Classe({atleta:{tipo,gruppo,bocca:{},sciarpaGiu:{},gola:{value:0}}})
  v.comincia()
  return v
}
for(const tipo of ['tu','maestro']) {
  const prima=modello(tipo,Base), dopo=modello(tipo,VisoMio)
  const [a,b]=[prima,dopo].map(v=>v.teste[1].geometry)
  assert.deepEqual(a.index.array,b.index.array)
  const centrali=new Set()
  // Prime 94 facce di ciascuna semiarcata.
  for(const k of [0,416,832,1248])for(let i=3*k;i<3*(k+94);i++)centrali.add(a.index.getX(i))
  let cambiati=0
  for(let i=0;i<a.attributes.position.count;i++) {
    const A=a.attributes.position,B=b.attributes.position
    assert.equal(A.getX(i),B.getX(i))
    assert.equal(A.getZ(i),B.getZ(i))
    const dy=B.getY(i)-A.getY(i)
    if(!dy)continue
    assert(tipo==='tu' && centrali.has(i) && dy>0 && dy<=.000681)
    cambiati++
  }
  assert.equal(cambiati,tipo==='tu'?140:0)
  for(const [nome,pesi] of [['riposo',[]],['m',[0,.085,0]],['u',[.187,.85,0]],['beve',[.25,.55,0]],['sorride',[.08,0,.75]]]) {
    const angoli=nome==='beve'?[-35,35]:nome==='sorride'?[-25,25]:[-65,0,65]
    for(const gradi of angoli) {
      const [x,y]=[prima,dopo].map(v=>{
        for(const m of v.teste) {
          m.morphTargetInfluences.fill(0)
          m.morphTargetInfluences.splice(0,pesi.length,...pesi)
        }
        return proietta(v.teste,gradi)
      })
      const da=x.alto[0],a=y.alto[0]
      console.log(tipo,nome,gradi,da,a)
      if(tipo==='maestro')assert.deepEqual(y,x)
      if(nome==='u' && tipo==='tu') {
        assert(da>0 && !x.alto.slice(1).some(Boolean))
        assert(!y.alto.slice(1).some(Boolean) && !y.basso.some(Boolean))
        if(gradi===0)assert(a>.35*da && a<.55*da)
        else assert.equal(a,0)
      }
      if(nome==='riposo'||nome==='m')assert(![...y.alto,...y.basso].some(Boolean))
      if(nome==='beve'||nome==='sorride') {
        assert(!y.basso.some(Boolean))
        assert(a>(nome==='beve'?400:.87*da))
      }
    }
  }
}
