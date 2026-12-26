// PORTA=5420 CHROME=… node prove/attrezzi-vicino.mjs foglio.jpg [cresta:punta,cresta:attacco,t-cresta:attacchi,b-cresta:manico …]
// Sci, tavole, attacchi e bastoncini di chi gioca da 20 cm, uno scatto per pezzo. L e A la misura, COL le colonne, LIV il livello.
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const e=process.env, [uscita,elenco='cresta:punta,cresta:puntale,cresta:tallone,cresta:coda,t-cresta:punta,t-cresta:attacco,t-cresta:spoiler,b-cresta:manico,b-cresta:asta,b-cresta:rotella']=process.argv.slice(2)
// azimut, alzo, distanza, centro, campo. La punta degli sci guarda −z.
const V={punta:[205,28,.30,0,.03,-.80,42],puntale:[215,30,.30,0,.05,-.21,42],tallone:[25,32,.30,0,.06,.20,42],coda:[30,28,.30,0,.02,.70,42],
  attacco:[215,28,.34,0,.10,-.24,46],spoiler:[60,18,.40,0,.15,-.20,46],manico:[235,18,.24,0,1.12,0,42],pomo:[215,42,.16,0,1.19,0,46],asta:[250,8,.24,0,.32,0,42],alto:[250,8,.24,0,.84,0,42],collare:[215,14,.24,0,.57,0,42],rotella:[205,20,.24,0,.06,0,42],intero:[215,24,1.7,0,.02,0,42],sotto:[205,28,.5,0,.6,-.6,42]}
const b=await puppeteer.launch({executablePath:e.CHROME,headless:true,protocolTimeout:200000,args:['--no-sandbox','--use-angle='+(e.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try {
  const p=await b.newPage(), L=+(e.L??640), A=+(e.A??480), COL=+(e.COL??4); p.on('pageerror',x=>console.log('ERR',x.message))
  await p.goto(`http://127.0.0.1:${e.PORTA??5420}/prove/vetrina-attrezzi.html`); await p.waitForFunction('window.pronto',{timeout:90000}); const f=[]
  for(const q of elenco.split(',')){ const [id,v]=q.split(':'), tav=id.startsWith('t-'), con=tav&&/attacco|spoiler/.test(v)?'m-duna':null
    f.push(await p.evaluate((...a)=>window.fai(...a),id,[V[v]],L,A,{con,livello:+(e.LIV??0),consumo:.4,rovescio:v==='sotto'})) }
  await p.setViewport({width:L*Math.min(COL,f.length),height:A*Math.ceil(f.length/COL)})
  await p.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(${COL},${L}px)}img{display:block}</style>${f.map(u=>`<img src="${u}">`).join('')}`); await new Promise(r=>setTimeout(r,300))
  writeFileSync(uscita,await p.screenshot({type:'jpeg',quality:90}))
} finally { await b.close() }
