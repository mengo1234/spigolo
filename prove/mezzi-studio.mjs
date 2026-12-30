// I mezzi da soli, con chi guida: foto a 10 m, 2 m, 50 cm e dal posto di guida, senza caricare il gioco (prove/mezzi-studio.html). Sul PC sempre col turno.
//   node strumenti/turno-pc.mjs mezzi --minuti 5 -- node prove/mezzi-studio.mjs cartella compatta:dentro,mani,ruota50 gatto0:dentro compatta:dentro+sera,mani+curva,dentro+neve
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const [cartella = 'mezzi', ...voglio] = process.argv.slice(2), E = process.env, dir = E.FOTO ?? `prove/uscite/${cartella}`, t0 = Date.now(), errori = new Set(); mkdirSync(dir, { recursive: true })
const server = E.PORTA ? null : await (await createServer({ server: { port: 5471, strictPort: false, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen(), porta = E.PORTA || server.config.server.port
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--no-sandbox', '--enable-gpu', '--enable-unsafe-swiftshader', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 720) }); p.on('pageerror', (e) => errori.add((e.stack ?? e.message).split('\n').slice(0, 4).join(' | '))); p.on('console', (m) => { if ((m.type() === 'error' && !/404/.test(m.text())) || /VALIDATE_STATUS|shader error|GL_INVALID/i.test(m.text())) errori.add(m.text().slice(0, 900)) })
  await p.goto(`http://127.0.0.1:${server?.httpServer.address().port ?? porta}/prove/mezzi-studio.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 }).catch(() => { throw Error('la pagina non parte') }); console.log(`pronta in ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  if (E.ATTESA) setInterval(() => p.evaluate(() => attesa()).then((q) => console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)} s, in attesa: ${q.join(' | ') || 'niente'}`)).catch(() => {}), 8000).unref()
  for (const v of voglio.length ? voglio : ['compatta:dentro,mani']) {
    const [m, viste] = v.split(':'); await p.evaluate((m, vuoto) => { window.VUOTO = vuoto; return prendi(m) }, m, !!(E.VUOTO || E.PESO))
    console.log(`${m} montato a ${((Date.now() - t0) / 1000).toFixed(0)} s`)
    for (const w of viste.split(',')) { const [nome, ...come] = w.split('+'); try { const u = await p.evaluate((n, o) => foto(n, o), nome, { sera: come.includes('sera'), sterzo: come.includes('curva') ? 0.7 : 0, nevica: come.includes('neve') ? 0.8 : 0, porte: come.includes('porte'), meta: come.includes('meta'), fa: ['telefono', 'finestrino', 'parla', 'dorme'].find((q) => come.includes(q)) ?? null }); writeFileSync(`${dir}/${m}-${w.replaceAll('+', '-')}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(m, w, JSON.stringify(await p.evaluate(() => costo())), `${((Date.now() - t0) / 1000).toFixed(0)} s`); if (E.PESO) console.log('peso', w, JSON.stringify(await p.evaluate(() => peso()))) } catch (e) { errori.add(`${m} ${w}: ${(e.stack ?? e.message).slice(0, 700)}`) } }
  }
} catch (e) { errori.add(e.message) } finally { await b.close(); await server?.close() }
if (errori.size) { console.error([...errori].slice(0, 12).join('\n')); process.exit(1) } process.exit(0)
