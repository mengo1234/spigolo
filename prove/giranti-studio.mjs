// PORTA=5420 CHROME=… node prove/giranti-studio.mjs prove/uscite/prima
import puppeteer from 'puppeteer-core'
import {writeFileSync} from 'node:fs'
const b=await puppeteer.launch({executablePath:process.env.CHROME,args:['--use-angle='+(process.env.ANGOLO??'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],protocolTimeout:300000})
try{
  const p=await b.newPage()
  p.on('pageerror',e=>{console.error(e.message);process.exitCode=1})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,400));process.exitCode=1}})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/giranti-studio.html')
  await p.waitForFunction('window.foto',{timeout:120000})
  for(const tipo of ['rullo','puleggia','garitta'])for(const [d,t] of [[.2,0],[.55,0],[2,0],[20,0],[.55,.02]]){
    if(t && tipo==='garitta')continue
    const [ms,n,jpg]=await p.evaluate((...a)=>window.foto(...a),tipo,d,t)
    console.log(tipo,d,t,ms.toFixed(2),n)
    writeFileSync([process.argv[2],tipo,d,t].join('-')+'.jpg',Buffer.from(jpg,'base64'))
  }
}finally{await b.close()}
