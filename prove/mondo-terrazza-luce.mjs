// Su Mac, solo nel server del banco. I due moduli mantengono le loro dipendenze
// e l'ordine originale. L'osservatore si installa alla fine del secondo modulo.
import {createServer} from 'vite'
import {installa,presidia} from './mondo-corpo-presidio.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

function estendi(codice,id,correggi){
  const dati=id.endsWith('/src/atleta.js')?'Atleta':
    id.endsWith('/src/luce.js')?'THREE,aggancia':null
  if(!dati)return null
  return codice+`
;{
  const stato=globalThis.__bancoCorpo??={}
  Object.assign(stato,{${dati}})
  if(stato.Atleta && stato.aggancia && !stato.ripristina){
    const presidia=${presidia}
    const installa=${installa}
    stato.ripristina=installa(stato.Atleta,stato.THREE,stato.aggancia,${correggi})
    console.info('BANCO_CORPO pronto')
  }
}
`
}
const modo=process.argv[2]
if(modo==='--secco'){
  for(const correggi of [true,false])for(const ordine of [['luce','atleta'],['atleta','luce']]){
    const mondo={}
    for(const nome of ordine){
      const file='/src/'+nome+'.js'
      const testo=readFileSync('.'+file,'utf8')
      const coda=estendi(testo,file,correggi).slice(testo.length)
      const corpo=nome==='luce'?'const THREE={Material:class{}};function aggancia(m,q){q.insieme_=true}':
        'class Atleta {vesti(){}}'
      Function('globalThis',corpo+coda)(mondo)
    }
    const s=mondo.__bancoCorpo
    const m={isMeshStandardMaterial:true,name:'corpo',customProgramCacheKey:()=> 'testa',onBeforeCompile(q){q.originale=true}}
    const q={fragmentShader:'',uniforms:{}}
    new s.Atleta().vesti({material:m})
    m.onBeforeCompile(q)
    assert(q.originale)
    assert.equal(!!q.insieme_,correggi)
    assert.equal(m.customProgramCacheKey()!=='testa',correggi)
    s.ripristina()
  }
}else{
  assert(process.platform==='darwin' && ['osserva','correggi'].includes(modo))
  const server=await createServer({server:{port:5410,strictPort:true},plugins:[{
    name:'banco-corpo',enforce:'pre',
    transform(codice,id){return estendi(codice,id,modo==='correggi')}
  }]})
  await server.listen()
}
