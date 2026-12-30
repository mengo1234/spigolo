// MISURA=1 node …/turno-pc.mjs <tema> --minuti 6 -- node prove/gente-primo-disegno.mjs [cartella]   Un programma della gente già «pronto» quanto costa ancora al primo disegno, e di chi è la colpa: un programma nato lì, o la scheda che ne rifà un pezzo?
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { resolve } from 'node:path'
const E = process.env, radice = resolve(process.argv[2] ?? '.'), b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache', '--disable-features=CalculateNativeWinOcclusion', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] })
let male = 0, v; try {
  v = await createServer({ root: radice, configFile: radice + '/vite.config.js', cacheDir: resolve('prove/uscite/cache-primo-disegno'), server: { port: 5465, strictPort: true, host: '127.0.0.1', watch: null, hmr: false, fs: { strict: false } }, logLevel: 'error' }); await v.listen()
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080 }); p.on('console', (m) => { if (m.text().startsWith('::')) console.log(m.text().slice(2)) }); p.on('pageerror', (e) => { male++; console.log('ERR', e.message.slice(0, 200)) })
  await p.goto('http://127.0.0.1:5465/prove/persone-studio.html', { timeout: 120000 }); await p.waitForFunction('window.pronto', { timeout: 120000 })
  await p.evaluate(async () => {
    await import('/src/ferite-ossa.js'); const { K, TIPI, r } = ST, g = r.getContext(), dico = (...a) => console.log('::' + a.join(' ')), ms = (t) => Math.round(performance.now() - t) + ' ms', aspetta = () => g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4))
    { const t = performance.now(); aspetta(); dico('coda all’inizio', ms(t)) }
    K.passaA({ CON_FERITE: '' }); for (let i = 0; i < 24; i++) { const q = ST.aggiungi(TIPI[i % TIPI.length], 3 + i * 7, (i % 8 - 3.5) * .62, -Math.floor(i / 8) * 1.1); q.posa.avanti(); q.posa.scrivi(q.riga) } K.comune.ossaT.value.needsUpdate = true
    const di = () => r.info.programs.map((w) => w), nome = (w) => { const f = g.getShaderSource(g.getAttachedShaders(w.program).at(-1)); return `${w.name || w.type} ${f.split('\n').length} righe …${w.cacheKey.replace(/\s+/g, ' ').slice(-60)}` }
    const era = di(); dico('prima:', era.length, 'programmi'); let t = performance.now(); await r.compileAsync(ST.s, ST.c); dico('preparazione', ms(t)); const nati = di().filter((w) => !era.includes(w)); for (const w of nati) dico('  preparato', nome(w))
    const draw = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'], veri = {}, visti = new Set(); let corrente = null; const usa = g.useProgram; g.useProgram = function (q) { corrente = q; return usa.call(this, q) }
    for (const k of draw) { veri[k] = g[k]; g[k] = function (...a) { if (visti.has(corrente)) return veri[k].apply(this, a); visti.add(corrente); let t = performance.now(); g.getError(); const coda = ms(t); t = performance.now(); veri[k].apply(this, a); g.getError(); const w = r.info.programs.find((q) => q.program === corrente); dico(`  primo disegno di ${w ? nome(w) : '?'}: coda ${coda}, disegno ${ms(t)}${nati.includes(w) || era.includes(w) ? '' : ' (NATO ORA)'}`) } }
    for (let i = 0; i < 3; i++) { t = performance.now(); ST.scatta([0, 1, 0], i * 9, 3.2, .12, 60); const c = ms(t); aspetta(); dico(`fotogramma ${i + 1}: chiamata ${c}, in tutto ${ms(t)}, programmi ${r.info.programs.length}`) }
  })
} catch (e) { male++; console.log('INTERROTTA', String(e).slice(0, 300)) } finally { await b.close(); await v?.close() }
process.exit(male ? 1 : 0)
