// La giacca del protagonista piegata, nello studio: davanti, tre quarti, fianco, dietro. PORTA=5410 USCITE=cartella node prove/giacca-curva-studio.mjs [nome]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const e = process.env, dir = `${e.USCITE ?? 'prove/uscite'}/giacca-curva`, nome = process.argv[2] ?? 'giacca', L = +(e.L ?? 560); mkdirSync(dir, { recursive: true }); let male = 0
const v = await createServer({ server: { port: +(e.PORTA ?? 5410), host: '127.0.0.1', hmr: false }, logLevel: 'error' }); await v.listen(); const porta = v.httpServer.address().port
const b = await puppeteer.launch({ executablePath: e.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (e.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (x) => { male++; console.log('ERR', x.message) }); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text()) || /GL_INVALID|VALIDATE/.test(m.text())) { male++; console.log('AVVISO', m.text().slice(0, 1500)) } })
  await p.goto(`http://127.0.0.1:${porta}/prove/giacca-curva.html`, { timeout: 300000 }); await p.waitForFunction('window.pronto', { timeout: 400000, polling: 300 })
  for (const [parte, viste] of [['davanti', [[180, 5, 1.9], [180, 28, 1.3], [215, 10, 1.5]]], ['dietro', [[0, 12, 1.9], [35, 10, 1.6], [270, 5, 1.9]]]]) {
    const jpg = await p.evaluate((L, viste) => { const nomi = Object.keys(S.POSE), F = document.createElement('canvas'), x = F.getContext('2d'); F.width = L * viste.length; F.height = L * nomi.length; x.font = '600 18px sans-serif'
      nomi.forEach((n, i) => { const m = S.posa(n); m[1] -= .12; viste.forEach(([az, al, d], j) => { x.drawImage(S.foto(m, az, al, d, 32, L, L), j * L, i * L); if (!j) { x.fillStyle = '#000'; x.fillText(n, 8, i * L + 22) } }) }); return F.toDataURL('image/jpeg', .92).split(',')[1] }, L, viste)
    writeFileSync(`${dir}/${nome}-${parte}.jpg`, Buffer.from(jpg, 'base64')); console.log(`${dir}/${nome}-${parte}.jpg`)
  }
} catch (x) { male++; console.log('MALE', x.message.slice(0, 900)) } finally { await b.close(); await v.close() } process.exit(male ? 1 : 0)
