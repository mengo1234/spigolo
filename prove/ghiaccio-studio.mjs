// PORTA=5420 CHROME=… node prove/ghiaccio-studio.mjs prove/uscite/ghiaccio [intero fronte sinistra spigolo lato]
// Vetrina condivisa con le vecchie copie. Il centro del cubo è a un metro e gira di mezzo radiante.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const [cartella = 'prove/uscite/ghiaccio', ...scelti] = process.argv.slice(2)
const viste = {
  // azimut relativo alla faccia, distanza, rialzo, campo, mira nel cubo
  intero: [24, 2.96, 0.81, 40, 0, 0.10, 0],
  fronte: [14, 1.14, 0.01, 33, -0.15, 0.415, 0.57],
  sinistra: [-52, 0.74, -0.055, 34, -0.33, 0.427, 0.57],
  spigolo: [147, 0.95, -0.066, 36, 0.492, 0.36, -0.545],
  lato: [-119, 1.08, 0.03, 35, -0.575, 0.393, 0.24],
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
  await page.evaluate(() => window.vetrina('premi'))
  const c = Math.cos(0.5), s = Math.sin(0.5)
  for (const nome of scelti.length ? scelti : Object.keys(viste)) {
    const [az, dist, alzo, campo, x, y, z] = viste[nome]
    const camera = [az + 90 / Math.PI, dist, 1 + y, alzo, campo, x * c + z * s, z * c - x * s]
    const dati = await page.evaluate(v => window.scatta(...v), camera)
    writeFileSync(cartella + '/' + nome + '.jpg', Buffer.from(dati, 'base64'))
    console.log(nome)
  }
} finally { await browser.close() }
