import puppeteer from 'puppeteer-core'
import assert from 'node:assert/strict'
const b=await puppeteer.connect({browserURL:'http://127.0.0.1:9333',defaultViewport:null,protocolTimeout:300000})
try {
 const p=(await b.pages()).find(x=>x.url().includes(':5410'))
 for(const posto of ['bosco','festa','bosco']) {
   const dati=await p.evaluate(async posto=>{
     const F=window.__giro
     F.regola('ultra','spento')
     await F.vai(posto)
     await new Promise(r=>setTimeout(r,8500))
     const S=window.__s.scena
     return {posto,festa:S.ap.boschi.festaVicina,dati:F.dati(),gruppi:S.ap.persone.gruppi.filter(g=>g.musica).map(g=>g.visto)}
   },posto)
   console.log(JSON.stringify(dati))
   assert.equal(dati.festa,posto==='festa')
   assert.deepEqual(dati.dati.disegna,[1920,1080])
 }
} finally { b.disconnect() }
