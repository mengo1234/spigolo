// PORTA=5420 CHROME=… node prove/parco-studio.mjs prove/uscite/parco [box tubo]
// Stesso banco, terreno, luci e inquadrature anche puntando al server della copia precedente.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [cartella = 'prove/uscite/parco', ...scelti] = process.argv.slice(2)
const viste = {
  box: {
    intero: [127, 6.4, 0.14, 2.4],
    giunto: [113, 0.58, 0.27, 0.36, 34, 0.475, -1],
    bordo: [65, 0.52, 0.226, 0.115, 36, 0.55, 0],
    imbocco: [-165, 1.65, 0.23, 0.51, 40, 0, -2.52],
  },
  tubo: {
    intero: [127, 6.4, 0.14, 2.4],
    sella: [69, 0.77, 0.208, 0.074, 32, 0.074, 0],
    cima: [145, 0.9, 0.291, 0.405, 36, 0.025, -1.21],
    imbocco: [-165, 1.65, 0.23, 0.51, 40, 0, -2.52],
  },
}
mkdirSync(cartella, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 600000,
  args: ['--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: +(process.env.L || 960), height: +(process.env.A || 640) })
  page.on('pageerror', e => console.error(e))
  await page.goto('http://127.0.0.1:' + (process.env.PORTA || 5410) + '/prove/oggetti.html')
  await page.waitForFunction('window.pronto', { timeout: 180000 })
  for (const nome of scelti.length ? scelti : Object.keys(viste)) {
    const risultato = await page.evaluate((tubo, g) => window.mostra('parco-neve', 'boxParco', g, { tubo }), nome === 'tubo', +(process.env.GRADO ?? 2))
    console.log(nome, risultato)
    for (const [scatto, camera] of Object.entries(viste[nome])) {
      const dati = await page.evaluate(c => window.scatta(...c), camera)
      writeFileSync(cartella + '/' + nome + '-' + scatto + '.jpg', Buffer.from(dati, 'base64'))
    }
  }
} finally { await browser.close() }
