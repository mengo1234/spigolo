// PORTA=5420 CHROME=… node prove/giro26.mjs prove/uscite/prima
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const b=await puppeteer.launch({executablePath:process.env.CHROME,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
try{
  const p=await b.newPage()
  p.on('pageerror',e=>{console.error(e);process.exitCode=1})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,600));process.exitCode=1}})
  await p.goto('http://127.0.0.1:'+(process.env.PORTA??5420)+'/prove/giro26.html')
  await p.waitForFunction('window.foto')
  for(const tipo of (process.env.PEZZI??'sci,tavole,colbacco,corna,cielo').split(',')){
    const attrezzo=['sci','tavole'].includes(tipo)
    const lista=tipo==='cielo'?[[0,0],[1500,0]]:attrezzo?[[.2,'vicino'],[.2,'medio'],[2,'medio'],[20,'lontano']]:[[.2,0],[.2,1],[.48,0],[2,1],[20,2]]
    for(const [d,l] of lista){
      if(process.env.LIVELLO && process.env.LIVELLO!==String(l))continue
      if(process.env.DISTANZA && Number(process.env.DISTANZA)!==d)continue
      const [ms,tri,jpg]=await p.evaluate((...a)=>window.foto(...a),tipo,d,l)
      const nome=[process.argv[2],tipo,d,l].join('-')
      console.log(nome,ms.toFixed(1),tri)
      writeFileSync(nome+'.jpg',Buffer.from(jpg,'base64'))
    }
  }
}finally{await b.close()}
