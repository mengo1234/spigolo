// node prove/tele-lette.mjs   Le tele rilette dall'operaio (src/tele-lette.js) sono uguali al bit a quelle rilette lì per lì, e three.js non chiede più niente alla scheda per mandare un'immagine (src/memoria-gl.js). Browser vero, senza il gioco. CHROME=…
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { existsSync } from 'node:fs'
const chrome = process.env.CHROME ?? ['/opt/pw-browsers/chromium', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync), fine = setTimeout(() => { console.log('NO tempo finito'); process.exit(1) }, 90000)
const V = await createServer({ server: { port: 5497, strictPort: false }, logLevel: 'error', appType: 'custom', plugins: [{ name: 'vuota', configureServer(s) { s.middlewares.use('/__vuota', (q, r) => { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><body></body>') }) } }] }); await V.listen()
const b = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--ignore-gpu-blocklist'] }), p = await b.newPage(); let ko = 0; const di = (si, t) => { console.log(si ? 'ok' : 'NO', t); if (!si) ko++ }
p.on('pageerror', (e) => di(false, String(e.stack ?? e).slice(0, 400)))
try {
  await p.goto(`http://localhost:${V.config.server.port ?? 5497}/__vuota`); const r = await p.evaluate(async () => {
    const { leggi, punti } = await import('/src/tele-lette.js'), { ricorda } = await import('/src/memoria-gl.js'), T = await import('/node_modules/three/build/three.module.js'), L = []
    const tela = (w, h, k) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), dado = (i) => { const s = Math.sin(i * 91.7 + k) * 43758.5453; return s - Math.floor(s) }
      if (k % 2) { x.fillStyle = '#c1121f'; x.fillRect(0, 0, w, h) } for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${dado(i) * 255 | 0},${dado(i + 1) * 255 | 0},${dado(i + 2) * 255 | 0},${dado(i + 3)})`; x.beginPath(); x.arc(dado(i + 4) * w, dado(i + 5) * h, dado(i + 6) * 60, 0, 7); x.fill() }
      x.fillStyle = '#fff'; x.font = 'italic 800 40px sans-serif'; x.fillText('SPIGOLO', 40, 90); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(w / 2, h / 2, 30, 0, 7); x.fill(); return new T.CanvasTexture(c) }
    const vere = (t) => t.image.getContext('2d').getImageData(0, 0, t.image.width, t.image.height).data, uguali = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return a.length === b.length ? n : -1 }
    for (const [w, h, k] of [[2048, 1024, 1], [1024, 512, 2], [512, 256, 3]]) { const t = tela(w, h, k), x = t.image.getContext('2d'); let chieste = 0; const g = x.getImageData; x.getImageData = function (...a) { chieste++; return g.apply(this, a) }; await leggi(t, t, null, undefined); const q = punti(t), senza = chieste; L.push([`tela ${w}×${h}: ${senza} letture qui`, senza === 0 && uguali(q.d, vere(t)) === 0]); x.fillStyle = '#0f0'; x.fillRect(5, 5, 50, 50); t.needsUpdate = true; L.push(['ridipinta: riletta', uguali(punti(t).d, vere(t)) === 0]); x.fillStyle = '#00f'; x.fillRect(9, 9, 50, 50); t.needsUpdate = true; await Promise.all([leggi(t), leggi(t)]); L.push(['ridipinta e chiesta due volte', uguali(punti(t).d, vere(t)) === 0]) }
    const r = new T.WebGLRenderer(), g = r.getContext(), conta = Object.getPrototypeOf(g).getParameter; ricorda(r)
    const N = ['UNPACK_ALIGNMENT', 'UNPACK_ROW_LENGTH', 'UNPACK_IMAGE_HEIGHT', 'UNPACK_SKIP_PIXELS', 'UNPACK_SKIP_ROWS', 'UNPACK_SKIP_IMAGES'], pari = (d) => L.push(['stessi numeri della scheda ' + d, N.every((n) => g.getParameter(g[n]) === conta.call(g, g[n]))]); pari('appena accesa')
    const A = new T.DataTexture(new Uint8Array(64 * 64 * 4).fill(9), 64, 64), B = new T.DataTexture(new Uint8Array(16 * 16 * 4).fill(200), 16, 16); A.needsUpdate = B.needsUpdate = true; r.initTexture(A); r.initTexture(B); pari('dopo due immagini'); r.copyTextureToTexture(B, A, new T.Box2(new T.Vector2(2, 3), new T.Vector2(9, 9)), new T.Vector2(5, 6)); pari('dopo un pezzo'); L.push(['nessun errore della scheda', g.getError() === 0])
    g.pixelStorei(g.UNPACK_ROW_LENGTH, 7); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); pari('cambiati a mano'); return L
  }); for (const [t, si] of r) di(si, t)
} catch (e) { di(false, String(e.stack ?? e).slice(0, 500)) }
clearTimeout(fine); await b.close(); await V.close(); console.log(ko ? 'MALE' : 'TUTTO BENE'); process.exit(ko ? 1 : 0)
