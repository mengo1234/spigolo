// Quanto costa il riconoscimento, da solo e durante la discesa. node prove/tempi.mjs
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 2 }); p.on('pageerror', (e) => console.log('ERR', e.message))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), ora = () => p.evaluate(() => `${__s.posa.modello}/${__s.posa.delegato} ${__s.posa.ms.toFixed(0)} ms ${__s.posa.fps.toFixed(0)} al s, quadro ${__s.scena.media.toFixed(1)}, scala ${__s.scena.scala.toFixed(2)} bagliore ${__s.scena.bagliore}`)
await p.goto('http://127.0.0.1:5410/'); await p.waitForFunction("document.body.dataset.vivo", { timeout: 40000 })
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(() => attore.posa(attore.POSE.dritto)); p.evaluate(() => __s.avvia(__s.GARE[0]))
await p.waitForFunction("window.__s && __s.S?.passo === 'dritto'", { timeout: 60000 }); await dormi(1500); console.log('in preparazione:', await ora())
await p.evaluate(() => attore.posa(attore.POSE.dritto)); await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 40000 }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 40000 }); await dormi(5000); console.log('in discesa:', await ora())
await p.evaluate(() => { __s.scena.bagliore = false }); await dormi(4000); console.log('senza bagliore:', await ora())
await p.evaluate(() => { __s.scena.scala = 1; __s.scena.dimensiona() }); await dormi(4000); console.log('scala 1:', await ora())
await b.close()
