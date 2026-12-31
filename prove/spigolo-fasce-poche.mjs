// Fasce delle maschere e toppe dei cappellini da vicino, nello studio delle teste: stesse foto prima e dopo. Poi gli incastri di prove/caschi.mjs. Apre un browser.
// PORTA=5410 USCITE=cartella node prove/spigolo-fasce-poche.mjs prima|dopo
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/fasce-poche'; mkdirSync(dir, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const M = [['cilindro', '#1b1f25', '#f4f6f8', '#ff7a18'], ['sfera', '#f1f3f5', '#16191e', '#1c4f9c'], ['aperta', '#c02026', '#f4f6f8', '#f2b90f'], ['calamita', '#12806a', '#f4f6f8', '#8fcf2a'], ['gara', '#7b2d8e', '#f4f6f8', '#eef1f4'], ['sopra', '#f2b90f', '#16191e', '#c02026'], ['aviatore', '#4a2a14', '#f4f6f8', '#ff7a18'], ['sfera', '#2aa7c9', '#f4f6f8', '#e8578a']]
const cella = ([tipo, fascia, scritta, filo], v, fine = 0) => ({ n: '', casco: [tipo === 'aviatore' ? 'cuoio' : 'monte', { base: '#5d646e' }], occhiali: [tipo, { ...(tipo !== 'aviatore' && { fascia }), scritta, filo }], v, fine })
const F = { 'fianco': [4, 560, 420, M.map((m) => cella(m, [100, 0.42, 0.02, 30]))], 'dietro': [4, 560, 420, M.map((m) => cella(m, [165, 0.42, 0.05, 30]))], 'vicinissimo': [2, 1100, 520, M.slice(0, 4).map((m) => cella(m, [95, 0.24, 0, 22]))], 'lontano': [4, 400, 300, M.map((m) => cella(m, [120, 3, 0.05, 14], 1))],
  'cappellini': [4, 560, 420, [['#1c4f9c', '#f1f3f5', '#c02026'], ['#16191e', '#ff6a1a', '#16191e'], ['#eef1f4', '#12806a', '#f2b90f'], ['#c02026', '#16191e', '#eef1f4']].map(([base, secondo, terzo]) => ({ n: '', cappello: ['cappellino', { base, secondo, terzo, seme: 3 }], occhiali: null, v: [0, 0.38, 0.12, 24, 0.09], fine: 0 }))] }
try {
  const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERR', e.message.slice(0, 500)) }); p.on('console', (m) => { const t = m.text(); if (/Shader Error|not compiled|INVALID_OPERATION/.test(t)) { male++; console.log('ERR programma', t.slice(0, 1500)) } else if (/stampe piena/.test(t)) console.log(t) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/teste.html`); await p.waitForFunction('window.pronto', { timeout: 300000, polling: 200 })
  for (const [n, [col, w, h, celle]] of Object.entries(F)) { writeFileSync(`${dir}/${versione}-${n}.jpg`, Buffer.from(await p.evaluate((c, k, w, h) => window.foglio(c, k, w, h), celle, col, w, h), 'base64')); console.log('foto', n) }
} catch (e) { male++; console.log('NO', e.message) } finally { await b.close() }
const q = spawnSync(process.execPath, ['prove/caschi.mjs'], { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26 }); console.log(q.stdout?.slice(-3000), q.stderr?.slice(-500)); console.log('caschi.mjs esce', q.status); if (q.status) male++
process.exit(male ? 1 : 0)
