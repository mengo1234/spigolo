// PORTA=5420 CHROME=… node prove/barbe-luce-studio.mjs prove/uscite/barbe
// La stessa pagina di dialogo in entrambi i rami. Unico cambiamento di scena, il sole.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2] ?? 'prove/uscite/barbe'
mkdirSync(dir, {recursive:true})
const b = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 360000,
  args:['--enable-gpu','--use-angle='+(process.env.ANGOLO ?? 'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
})
try {
  const page = await b.newPage()
  const errori=[]
  page.on('pageerror', e => errori.push(String(e)))
  page.on('console', m => { if (/shader error|VALIDATE_STATUS|GL_INVALID/i.test(m.text())) errori.push(m.text()) })
  await page.evaluateOnNewDocument(() => {
    let n=19
    Math.random = () => (n=n*16807%2147483647)/2147483647
  })
  await page.goto('http://127.0.0.1:'+(process.env.PORTA ?? 5420)+'/prove/facce.html?studio')
  await page.waitForFunction('window.pronto',{timeout:180000})
  for (const [nome,luce] of [['fronte',[3,5,-4]],['controluce',[-4,3.8,2.4]]]) {
    const data = await page.evaluate(async luce => {
      const sole=S.s.children.find(o=>o.isDirectionalLight)
      sole.position.fromArray(luce)
      const celle=['toni','sepp'].flatMap(id => [169,112,202].map((az,i) => [
        id, {bastoni:'no',umore:{sorriso:i===2?.71:.13}}, null,
        i===2 ? 'Vieni, ti aspetto su!' : null, [1,.026,25,1.63,1], az
      ]))
      return window.azioni(celle,3,640,640)
    }, luce)
    if(errori.length) throw Error(errori.join('\n'))
    writeFileSync(join(dir,nome+'.jpg'),Buffer.from(data.split(',')[1],'base64'))
    console.log(join(dir,nome+'.jpg'))
  }
} finally { await b.close() }
