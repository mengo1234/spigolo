// Fogli prima/dopo della gente ferma (prove/ferma-studio.html). Su Linux: ANGOLO=swiftshader node prove/ferma-studio.mjs prove/uscite/nuvola auto:suv slitta gatto …
//   scena[+ombra|+sera|+nero][@1.5,5,15]    SOLO_DOPO=1: niente figura vecchia (non chiamarla PRIMA: quella la legge turno-pc.mjs e fa saltare la fila)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const [dir = 'prove/uscite/ferma', ...voglio] = process.argv.slice(2), E = process.env, errori = new (class extends Set { add(x) { if (!this.has(x)) console.log('ERRORE', x); return super.add(x) } })(), t0 = Date.now(); mkdirSync(dir, { recursive: true })
const server = await (await createServer({ server: { port: 5487, strictPort: false, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, userDataDir: E.PROFILO, /* PROFILO=cartella: tiene gli shader già fatti da una prova all'altra */ protocolTimeout: 600000, args: ['--no-sandbox', '--enable-gpu', '--enable-unsafe-swiftshader', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 720, height: 540 }); p.on('pageerror', (e) => errori.add((e.stack ?? e.message).split('\n').slice(0, 4).join(' | '))); p.on('console', (m) => { if (m.text().startsWith('STUDIO')) console.log(`  ${m.text()} · ${((Date.now() - t0) / 1000).toFixed(0)} s`); if ((m.type() === 'error' && !/404/.test(m.text())) || /VALIDATE_STATUS|shader error|GL_INVALID/i.test(m.text())) errori.add(m.text().slice(0, 700)) })
  await p.goto(`http://127.0.0.1:${server.httpServer.address().port}/prove/ferma-studio.html`); await p.waitForFunction('window.pronto', { timeout: 240000, polling: 300 }); console.log(`pronta in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  for (const v of voglio) {
    const [chi, metri = '1.5,5,15'] = v.split('@'), [nome, luce = 'sole'] = chi.split('+')
    for (const prima of E.SOLO_DOPO || luce !== 'sole' ? [false] : [true, false]) try {
      console.log(nome, prima ? 'prima' : 'dopo', await p.evaluate((n, q) => scena(n, q), nome, prima)); for (const l of metri.split(',')) { const u = await p.evaluate((l, o) => foto(l, o), +l, { luce }); writeFileSync(`${dir}/${nome.replace(':', '-')}-${luce}-${l}-${prima ? 'prima' : 'dopo'}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`  ${l} m, ${((Date.now() - t0) / 1000).toFixed(0)} s`) }
      console.log(nome, luce, prima ? 'prima' : 'dopo', JSON.stringify(await p.evaluate(() => conti())), `${((Date.now() - t0) / 1000).toFixed(0)} s`)
    } catch (e) { errori.add(`${v} ${prima}: ${e.message.slice(0, 500)}`) }
  }
} catch (e) { errori.add(e.message) } finally { await b.close(); await server.close() }
if (errori.size) { console.error([...errori].slice(0, 12).join('\n')); process.exit(1) } process.exit(0)
