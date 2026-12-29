// node strumenti/turno-pc.mjs valanga --minuti 5 -- node prove/crepe-studio.mjs <foglio.jpg>: le crepe della valanga da 10 m, 2 m e 50 cm, con la luce del gioco semplificata e senza il gioco.
import puppeteer from 'puppeteer-core'; import { createServer } from 'vite'; import { writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process'
const usc = process.argv[2] ?? 'prove/uscite/crepe.jpg', v = await createServer({ server: { port: 5497, strictPort: true, hmr: false }, logLevel: 'error' }); await v.listen()
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--no-sandbox', '--use-angle=d3d11'] }); let male = 0
try { const p = await b.newPage(); await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message) }); p.on('console', (m) => m.type() === 'error' && console.log('ERR', m.text()))
  await p.goto('http://localhost:5497/prove/crepe-studio.html', { timeout: 150000 }); await p.waitForFunction('window.pronto', { timeout: 90000 })
  // la via scende verso +z e i segni partono da s=10, cioè z=-20
  const VISTE = [['crepe', [0, 3.2, -14], [0, -4]], ['crepe', [1, 1.6, -8.2], [0, -5.5]], ['crepe', [0.5, .5, -6.6], [0.2, -5.9]], ['tonfo', [0, 2.6, -18], [0, -12.5]], ['cede', [0, 4, -34], [0, -22]], ['distacco', [0, 3, -18], [0, -11.5]]]
  const F = []; for (const [i, x] of VISTE.entries()) { const f = `${usc}.${i}.jpg`; writeFileSync(f, Buffer.from((await p.evaluate((a) => foto(...a), x)).split(',')[1], 'base64')); F.push(f) }
  execFileSync('python', ['-I', '-c', 'import sys,os\nfrom PIL import Image\nF=sys.argv[2:];I=[Image.open(f) for f in F];w,h=I[0].size;c=Image.new("RGB",(w*2,h*3))\nfor k,i in enumerate(I):c.paste(i,(k%2*w,k//2*h))\nc.save(sys.argv[1],quality=88)\nfor i in I:i.close()\nfor f in F:os.remove(f)', usc, ...F]); console.log('foglio', usc)
} finally { await b.close(); await v.close() } process.exit(male ? 1 : 0)
