// PORTA=5420 CHROME=… node prove/berretti-studio.mjs prove/uscite/berretti-dopo.jpg
// Eseguire identico contro il server della versione di confronto.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const file = process.argv[2] ?? 'prove/uscite/berretti.jpg'
const celle = [
  ['cappuccio', 33, .77, .05, -.018], ['cappuccio', 128, .7, .14, -.008], ['cappellino', 51, .65, .35, .036], ['cappellino', 141, .56, .12, .026],
  ['morbido', 110, .58, .25, .048], ['marinaio', -39, .55, .28, .042], ['trecce', -62, .68, .15, .068], ['fascia', 80, .56, .05, .012],
  ['norvegese', 55, .91, .02, -.025], ['pompon', -37, .68, .2, .06], ['casco-pompon', 32, .77, .12, .036], ['casco-pompon', 143, .66, .35, .068],
]
const lista = process.env.CELLE ? JSON.parse(process.env.CELLE) : celle
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', protocolTimeout: 280000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + (process.env.ANGOLO ?? (process.platform === 'win32' ? 'd3d11' : 'swiftshader')), '--enable-unsafe-swiftshader', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', e => { process.exitCode = 1; console.error(e.message) })
  await page.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410) + '/prove/teste.html')
  await page.waitForFunction('window.pronto', { timeout: 120000, polling: 200 })
  const foto = await page.evaluate(async (lista, colonne, lato) => {
    const { copricapo } = await import('/src/copricapi.js')
    // Usa il casco montato da teste.html e appoggiaci l'accessorio come nel guardaroba.
    let indice = 0
    for (const S of Object.values(window.chi)) {
      const acconcia = S.acconcia.bind(S)
      S.acconcia = (opzioni) => {
        if (S.cappello) S.testa.remove(S.cappello)
        acconcia(opzioni)
        const [tipo] = lista[indice++]
        if (tipo.startsWith('casco-')) S.testa.add(S.cappello = copricapo(tipo.slice(6), S.fine))
        return S
      }
    }
    const foto = window.foglio(lista.map(([tipo, az, dist, alzo, su, fine = 0, chi = 'tu', colori]) => ({
      n: tipo.replace('casco-', 'Sul casco · '), chi, fine, v: [az, dist, alzo, 30, su],
      ...(tipo.startsWith('casco-') ? {} : { cappello: [tipo, colori], occhiali: null }),
    })), colonne, lato, lato)
    if (indice !== lista.length) throw Error('Inquadrature incomplete')
    return foto
  }, lista, Number(process.env.COLONNE ?? 4), Number(process.env.LATO ?? 512))
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, Buffer.from(foto, 'base64'))
  console.log(file)
} finally { await browser.close() }
