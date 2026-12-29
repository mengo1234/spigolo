// Fa girare i cinque stampi nella vetrina già usata per l'attrezzatura.
// PORTA=5420 node prove/bastoni-foto.mjs prove/uscite/bastoni [fuorivia cresta …]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [dir = 'prove/uscite/bastoni', ...scelti] = process.argv.slice(2)
const id = scelti.length ? scelti : ['fuorivia', 'cresta', 'laguna', 'nerofumo', 'folletto']
const { PORTA = 5420, CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe', ANGOLO = 'd3d11', FINE = 0, L = 600, A = 450 } = process.env
mkdirSync(dir, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: CHROME, headless: true, protocolTimeout: 300000,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-angle=' + ANGOLO]
})
try {
  const page = await browser.newPage()
  const errori = []
  page.on('pageerror', e => errori.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  page.setDefaultTimeout(200000)
  await page.goto('http://127.0.0.1:' + PORTA + '/prove/vetrina-attrezzi.html')
  await page.waitForFunction('window.pronto')
  for (const nome of id) {
    // Il puntale tocca il terreno. Il centro della rotella è a 101 mm dal piano.
    const d = nome === 'fuorivia' ? 0.254 : 0.181
    const viste = [[62, 17, 0.399, 0, 1.106], [-37, 42, 0.168, 0, 1.187, 0.004],
      [38, 45, d, 0, 0.101], nome === 'fuorivia' ? [47, 21, 0.197, 0, 0.57] : [-40, -8, 0.269, 0, 0.064]]
    const dati = await page.evaluate((id, viste, w, h, livello) => window.fai('b-' + id, viste, w, h, {
      livello, colonne: 2, neve: 0.14, consumo: 0.48
    }), nome, viste, +L, +A, +FINE)
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(join(dir, 'bastone-' + nome + '.jpg'), Buffer.from(dati.split(',')[1], 'base64'))
    console.log(nome)
  }
} finally { await browser.close() }
