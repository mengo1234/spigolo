// Le plafoniere addosso, nello studio: spente devono dare la stessa identica foto di un altro commit, accese si guardano. Gente (persone-studio.html) e chi gioca (corpo-studio.html).
//   USCITE=cartella node prove/luce-dentro-studio.mjs [commit di confronto]   Rossa se da spente cambia un punto, o se da accese non cambia niente.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, prima = process.argv[2] ?? 'origin/main', dir = E.USCITE ?? 'prove/uscite/luce-dentro', FILE = ['luce', 'sciatore', 'corpo-vero', 'luce-stoffa', 'persone', 'persone-corpo', 'persone-guardaroba'].map((n) => `src/${n}.js`); mkdirSync(dir, { recursive: true })
const qui = FILE.map((f) => readFileSync(f)), metti = (k) => FILE.forEach((f, i) => writeFileSync(f, k ? execFileSync('git', ['show', `${prima}:${f}`], { maxBuffer: 1e9 }) : qui[i])), GENTE = [['nonno', 3], ['dirndl', 4], ['piumino', 5], ['sciatrice', 6]]
const giro = async (nome, luci) => { const v = await (await createServer({ server: { port: 5484, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen(), b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1500000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), foto = {}
  try { for (const pagina of ['persone-studio', 'corpo-studio']) { const p = await b.newPage(); p.setDefaultTimeout(900000); await p.setViewport({ width: 420, height: 560 }); p.on('console', (m) => { if (/Shader Error|not compiled|ERROR:/.test(m.text())) { male++; console.log('NO', nome, m.text().slice(0, 600)) } }); p.on('pageerror', (e) => { male++; console.log('NO', nome, pagina, e.message) })
    await p.evaluateOnNewDocument(() => { let s = 7; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }); await p.goto(`http://127.0.0.1:${v.config.server.port}/prove/${pagina}.html`); await p.waitForFunction('window.pronto')
    for (const luce of luci) if (pagina === 'corpo-studio') foto[`tu ${luce}`] = (await p.evaluate(async (luce) => { window.fatta ??= await nebbia(); tu.interno = luce; return striscia('sci-lancio', { tempi: [0.1], viste: ['davanti', 'tre'], w: 420, h: 560 }).foto }, luce)).split(',')[1]
      else for (const [t, s] of GENTE) { await p.evaluate((t, s, luce) => { ST.K.passaA({ CON_FERITE: '' }); ST.pulisci(); const q = ST.aggiungi(t, s), a = q.posa; a.manda?.(q.riga); a.scrivi?.(q.riga); ST.K.interno?.(q.riga, luce); ST.scatta([0, 1.2, 0], 20, 2.6, .05, 32) }, t, s, luce); foto[`${t} ${luce}`] = await p.screenshot({ type: 'png', encoding: 'base64' }) }
    await p.close() } } finally { await b.close(); await v.close() }
  for (const [n, f] of Object.entries(foto)) writeFileSync(`${dir}/${nome}-${n.replace(/[ .]/g, '_')}.${n.startsWith('tu') ? 'jpg' : 'png'}`, Buffer.from(f, 'base64')); return foto }
let male = 0, D, P; D = await giro('dopo', [0, .35, 1]); try { metti(1); P = await giro('prima', [0]) } finally { metti(0) }
for (const n of Object.keys(P)) { const u = P[n] === D[n]; if (!u) male++; console.log(u ? 'uguale' : 'NO diversa', n); const a = n.replace(/ 0$/, ' 1'); if (D[a] === D[n]) { male++; console.log('NO', a, 'accesa non cambia niente') } }
console.log(male ? `ROTTO: ${male}` : 'tutto ok'); process.exit(male ? 1 : 0)
