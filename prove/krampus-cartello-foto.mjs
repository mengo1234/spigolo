// Fotografa la scritta del villaggio su computer e telefono: node prove/krampus-cartello-foto.mjs
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync } from 'node:fs'
const server = await createServer({ server: { port: 5487, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const dir = 'prove/uscite/krampus-cartello', errori = []; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'C:/Program Files/Google/Chrome/Application/chrome.exe'), headless: true })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => errori.push(e.message))
  for (const [n, width, height, come = ''] of [['computer', 1280, 720], ['computer-alto', 1280, 800], ['grande', 1920, 1080], ['telefono-largo', 844, 390], ['telefono', 390, 844], ['tasti', 1280, 800, '?tasti'], ['tasti-grande', 1920, 1080, '?tasti'], ['tasti-basso', 1366, 640, '?tasti']]) {
    await p.setViewport({ width, height }); await p.goto('http://127.0.0.1:5487/prove/krampus-cartello.html' + come); await p.waitForFunction('window.pronto', { timeout: 40000 })
    const m = await p.evaluate(() => { const e = document.querySelector('.cartello.krampus'), r = e?.getBoundingClientRect(); return r && { su: r.top, sx: r.left, dx: innerWidth - r.right, alto: r.height, visibile: getComputedStyle(e).visibility, opaco: getComputedStyle(e).opacity, largo: r.width, esce: Math.max(0, ...[...e.children].map((q) => { const g = document.createRange(); g.selectNodeContents(q); const t = q.tagName === 'svg' ? q.getBoundingClientRect() : g.getBoundingClientRect(); return Math.max(r.left + 4 - t.left, t.right - r.right + 4) })), sopra: ['#minimappa', '#obiettivo', '#fps', '#tachimetro'].filter((k) => { const t = document.querySelector(k)?.getBoundingClientRect(); return t?.width && t.left < r.right && t.right > r.left && t.top < r.bottom && t.bottom > r.top }) } }); console.log(n, JSON.stringify(m))
    if (!m || m.sx < 0 || m.dx < 0 || m.su < 0 || m.visibile !== 'visible' || +m.opaco < 0.9 || m.su > height * 0.35 || m.esce > 0 || m.sopra.length || (width > 700 && m.largo > width * 0.42)) errori.push(`${n}: la scritta non si vede bene in alto`); await p.screenshot({ path: `${dir}/${n}.jpg`, type: 'jpeg', quality: 88 })
  }
} catch (e) { errori.push(String(e)) } finally { await b.close(); await server.close() }
console.log(errori.length ? 'ERRORI ' + errori.join('\n') : 'tutto bene'); process.exit(errori.length ? 1 : 0)
