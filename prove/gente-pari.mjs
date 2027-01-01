// node prove/gente-pari.mjs <uscita> [cartella di prima]   Il programma della gente di main e quello di qui, stesse persone e stesse inquadrature: foto e quanti punti cambiano, a 1, 4 e 10 metri, con neve addosso e con ferite.
// Senza cartella prende origin/main in una copia di passaggio. QUANTI=12 persone · PARTE=0 PARTI=1 per dividerle fra più macchine · ANGOLO · CHROME. In studio, non in partita.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { programmiNati } from './programmi-nati.js'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [, , fuori = 'prove/uscite/gente-pari', data] = process.argv, E = process.env, prima = resolve(data ?? '../gente-prima'); mkdirSync(fuori, { recursive: true })
if (!existsSync(prima)) { execFileSync('git', ['worktree', 'add', '-q', '--detach', prima, 'origin/main'], { stdio: 'inherit' }); if (!existsSync(prima + '/node_modules')) symlinkSync(resolve('node_modules'), prima + '/node_modules', 'junction') }
const foto = {}, W = 560, H = 700, b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1500000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0; try {
  for (const [nome, radice] of [['prima', prima], ['dopo', resolve('.')]]) {
    const v = await createServer({ root: radice, configFile: radice + '/vite.config.js', cacheDir: resolve(fuori, '../cache-' + nome), server: { port: nome === 'prima' ? 5461 : 5462, watch: null, hmr: false, fs: { strict: false } }, logLevel: 'error' }); await v.listen()
    const p = await b.newPage(); await p.setViewport({ width: W, height: H }); p.on('pageerror', (e) => { male++; console.log('ERR', nome, e.message.slice(0, 300)) }); p.on('console', (m) => m.type() === 'error' && (/Shader Error|NON NATO/.test(m.text()) && male++, 1) && console.log('console', nome, m.text().slice(0, 500)))
    await p.goto(v.resolvedUrls.local[0] + 'prove/persone-studio.html', { timeout: 300000 }); await p.waitForFunction('window.pronto', { timeout: 300000 })
    foto[nome] = await p.evaluate(async (quanti, parte, parti) => {
      await import('/src/ferite-ossa.js'); const { K, TIPI } = ST, F = [], scatta = (n, ...a) => { ST.scatta(...a); F.push([n, ST.r.domElement.toDataURL('image/png')]) }, passo = Math.max(1, TIPI.length / quanti)
      for (let i = parte; i < quanti; i += parti) { const t = TIPI[Math.floor(i * passo) % TIPI.length]; ST.pulisci(); const q = ST.aggiungi(t, 3 + i * 7), S = q.riga * K.RIGA, D = K.datiOssa; D.fill(0, S, S + K.RIGA); q.posa.avanti(); q.posa.scrivi(q.riga); const su = () => { K.comune.ossaT.value.needsUpdate = true }; su()
        const n = `${String(i).padStart(2, '0')}-${t}`; scatta(n + '-viso-1m', [0, 1.55, 0], 25, 1, .05, 34); scatta(n + '-busto-1m', [0, 1.2, 0], -20, 1, .1, 34); scatta(n + '-gambe-1m', [0, .6, 0], 40, 1, .3, 40); scatta(n + '-dietro-1m', [0, 1.1, 0], 180, 1.2, .1, 40); scatta(n + '-4m', [0, .95, 0], 20, 4, .1, 30); scatta(n + '-10m', [0, .95, 0], 20, 10, .05, 14)
        if (i % 3 === 0) { D[S + 221 * 4 + 2] = .8; su(); scatta(n + '-neve-1m', [0, 1.35, 0], 25, 1, .3, 40); D[S + 221 * 4 + 2] = 0
          ;[[.05, 1.25, .13, .045], [-.08, 1.05, .12, .05], [.1, .6, .06, .04]].forEach((f, k) => { D.set(f, S + (198 + k) * 4); D.set([1, k * 3.1, .14, 0], S + (202 + k) * 4) }); D[S + 206 * 4] = 1; su(); scatta(n + '-ferite-1m', [0, 1.1, 0], 15, 1, .1, 40); D.fill(0, S + 198 * 4, S + 207 * 4) } }
      return F }, +(E.QUANTI ?? 12), +(E.PARTE ?? 0), +(E.PARTI ?? 1)); console.log(nome, foto[nome].length, 'foto'); { const o = await p.evaluate(programmiNati); console.log(nome, 'programmi', JSON.stringify(o)); if (o.rotti.length || !o.persone) male++ } await p.close(); await v.close() }
  const p = await b.newPage(), conti = {}; for (let i = 0; i < foto.dopo.length; i++) { const [n, B] = foto.dopo[i], A = foto.prima[i][1], r = await p.evaluate(async (A, B) => { const px = async (u) => { const im = await createImageBitmap(await (await fetch(u)).blob()), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data }, a = await px(A), b = await px(B); let s = 0, n4 = 0, n16 = 0, corpo = 0, max = 0; for (let k = 0; k < a.length; k += 4) { const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])); s += d; if (d > 4) n4++; if (d > 16) n16++; if (d > max) max = d } return { media: s / (a.length / 4), piu4: n4 / (a.length / 400), piu16: n16 / (a.length / 400), max } }, A, B)
    for (const [k, u] of [['prima', A], ['dopo', B]]) writeFileSync(`${fuori}/${n}-${k}.png`, Buffer.from(u.split(',')[1], 'base64')); conti[n] = r; console.log(n.padEnd(34), `media ${r.media.toFixed(3)}  oltre 4: ${r.piu4.toFixed(2)}%  oltre 16: ${r.piu16.toFixed(2)}%  max ${r.max}`) }
  writeFileSync(fuori + '/conti.json', JSON.stringify(conti, null, 1)); const V = Object.values(conti); console.log(`IN TUTTO ${V.length} foto: media ${(V.reduce((s, r) => s + r.media, 0) / V.length).toFixed(3)}, la peggiore ${Math.max(...V.map((r) => r.media)).toFixed(3)}, oltre 16 al massimo ${Math.max(...V.map((r) => r.piu16)).toFixed(2)}% dei punti`)
} finally { await b.close() }
process.exit(male ? 1 : 0)
