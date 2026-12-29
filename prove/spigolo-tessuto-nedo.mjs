// La giacca di chi gioca nello studio, prima e col sarto. PORTA=5410 USCITE=cartella FORME=/prove/…bin node prove/spigolo-tessuto-nedo.mjs [prima|dopo]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const e = process.env, dir = `${e.USCITE ?? 'prove/uscite'}/tessuto-nedo`; mkdirSync(dir, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: e.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=' + (e.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (x) => { male++; console.log('ERR', x.message) }); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text()) || /GL_INVALID|VALIDATE/.test(m.text())) { male++; console.log('AVVISO', m.text().slice(0, 1500)) } })
  await p.goto(`http://127.0.0.1:${e.PORTA ?? 5410}/prove/tessuto-studio.html`); await p.waitForFunction('window.pronto', { timeout: 200000, polling: 300 })
  const f = await p.evaluate(async (file, L) => {
    await S.carica(file); const nomi = ['inpiedi', 'curva', 'seduto'], viste = [[215, 8], [180, 5], [270, 5], [30, 12]], F = document.createElement('canvas'), x = F.getContext('2d'); F.width = L * viste.length; F.height = L * nomi.length * 2; x.font = '600 16px sans-serif'
    nomi.forEach((n, i) => { for (const dopo of [0, 1]) { S.sarto(dopo ? i : null); const m = S.posa(n); viste.forEach(([az, al], j) => { x.drawImage(S.foto(m, az, al, 2.5, 30, L, L), j * L, (i * 2 + dopo) * L); if (!j) { x.fillStyle = '#000'; x.fillText(`${n} · ${dopo ? 'SARTO' : 'com’è'}`, 8, (i * 2 + dopo) * L + 20) } }) } })
    return F.toDataURL('image/jpeg', .92).split(',')[1]
  }, e.FORME ?? '/prove/uscite/sarto/pose.bin', +(e.L ?? 440)); writeFileSync(`${dir}/pose${e.NOME ?? ''}.jpg`, Buffer.from(f, 'base64'))
} catch (x) { male++; console.log('MALE', x.message.slice(0, 900)) } finally { await b.close() } process.exit(male ? 1 : 0)
