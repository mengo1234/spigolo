// Dopo vite build, prova le regole del service worker generato con entrambe le preferenze.
import { readFileSync, readdirSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
const sorgente = readFileSync('dist/sw.js','utf8')
const file = readdirSync('dist/voci')
for (const formato of ['ogg','m4a']) {
  const origine='https://esempio.invalid', base=origine+'/spigolo/'
  const eventi={}, scaricati=new Set()
  let richieste=0
  const chiave=req=>new URL(req.url,base).href
  const cache={
    add:async req=>scaricati.add(chiave(req)),
    put:async req=>scaricati.add(chiave(req)),
  }
  const location = new URL(base+'sw.js?audio='+formato)
  runInNewContext(sorgente,{
    self:{location,skipWaiting(){},addEventListener:(k,fn)=>eventi[k]=fn},
    URL,location,Request:class {constructor(url){this.url=url}},
    caches:{open:async()=>cache,match:async req=>scaricati.has(chiave(req)) ? {ok:true} : null},
    fetch:async()=>{richieste++;return {ok:true,clone(){return this}}},
  })
  let attesa
  await new Promise((ok,no)=>eventi.install({waitUntil:p=>p.then(ok,no)}))
  async function chiedi(url) {
    await new Promise((ok,no)=>eventi.fetch({
      request:{url:base+'voci/'+url,method:'GET'},
      respondWith:p=>p.then(ok,no),waitUntil:p=>attesa=p,
    }))
    await attesa
  }
  for(const f of file){
    assert.equal(scaricati.has(base+'voci/'+f),f.endsWith('.'+formato),f)
    if(f.endsWith('.'+formato)) await chiedi(f)
  }
  assert.equal(richieste,0)
  const riserva=file.find(f=>!f.endsWith('.'+formato))
  await chiedi(riserva)
  await chiedi(riserva)
  assert.equal(richieste,1)
  console.log('ok Cache '+formato+' completa e formato alternativo memorizzato al primo utilizzo')
}
