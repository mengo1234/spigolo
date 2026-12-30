// Il primo vertice (src/primo-vertice.js) nel gioco vero, in Ultra: stesso fotogramma fermo con e senza, punto per punto, e quanti ms costa, a coppie. POSTI=festa,paese,bosco,rifugio,ferito  GIRI=10  PORTA, CHROME, ANGOLO, USCITE
//   MISURA=1 node …/turno-pc.mjs primo-vertice --minuti 6 -- node prove/spigolo-primo-vertice.mjs dopo      Rossa se l'immagine cambia più di quanto cambia rifacendo la stessa foto.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const E = process.env; if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
const U = `${E.USCITE ?? 'prove/uscite/spigolo'}/primo-vertice`, PORTA = (E.PORTA ??= '5447'), POSTI = (E.POSTI ?? 'festa,paese,bosco,rifugio,ferito').split(','), T0 = Date.now(), TETTO = +(E.TETTO ?? 3000) * 1000, dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(U, { recursive: true })
E.SPIA = '9347'; E.MISURA = '1920x1080'; E.LIVELLO = E.APRE = 'ultra'; E.SU = 'spento'; E.APERTURA ??= '700'; E.ANGOLO ??= 'd3d11'; const dice = (...q) => console.log(((Date.now() - T0) / 1000).toFixed(0).padStart(5), ...q), esiti = []; let V = null, G = null, b = null, male = 0
try {
  if (!await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) { const vite = ['node_modules/vite/bin/vite.js', '../../../node_modules/vite/bin/vite.js'].find((f) => existsSync(f)); V = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', PORTA, '--strictPort', '--config', 'prove/vite45.config.js'], { stdio: 'ignore' }); for (let k = 0; k < 60 && !await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false); k++) await dormi(500) }
  { const h = (x) => createHash('sha1').update(x.replace(/\r/g, '')).digest('hex'), la = await fetch(`http://127.0.0.1:${PORTA}/prove/primo45.js?raw`).then((r) => r.text()); if (!la.includes('ultimo vertice') || !(await fetch(`http://127.0.0.1:${PORTA}/src/scena.js`).then((r) => r.text())).includes('primoVertice(this.r)')) throw Error('il codice servito non è di questa cartella ' + h(la)) }
  G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env: E }); await new Promise((si, no) => { G.stdout.on('data', (d) => { const x = String(d); if (!/^·/.test(x)) dice(x.trim().slice(0, 300)); if (/pronta in/.test(x)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${E.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + PORTA)), cd = await p.createCDPSession(); p.on('pageerror', (e) => dice('ERRORE', String(e.stack ?? e).slice(0, 300)))
  await cd.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }); await p.bringToFront(); await p.evaluate(() => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona() }); const L = (f, ...a) => p.evaluate(async (f, a) => (await import('/prove/leve45.js'))[f](...a), f, a)
  for (const n of POSTI) {
    if (Date.now() - T0 > TETTO) { dice('tempo finito prima di', n); break }
    try {
      if (n === 'ferito') { await L('scongela'); await p.evaluate(() => __giro.vai('bosco')); const c = await p.waitForFunction(() => __s.scena.ap.animali?.vivi.some((o) => o.vivo && o.nome !== 'cane' && !o.magica), { timeout: 40000, polling: 500 }).catch(() => null); if (!c) { dice('ferito: nessun animale in giro, saltato'); continue } }
      const c = await L('congela', n), D = await p.evaluate(async () => { await import('/prove/primo45.js'); return globalThis.__preparaLeve(__s.scena) }); dice(`■ ${n}: ${JSON.stringify(c)}`); dice('  maglie', JSON.stringify(D.conta), 'estensione', D.estensione, 'accesa', D.accesa); for (const r of D.male) dice('  DIVERSI', r); if (D.estensione && !D.accesa) { male++; dice('NO la riga non è accesa') }
      const { foto, ...f } = await L('foto', 'ultimo vertice'); foto.forEach((u, i) => writeFileSync(`${U}/${n}-${i ? 'ultimo' : 'primo'}.png`, Buffer.from(u.split(',')[1], 'base64'))); dice('  foto', JSON.stringify(f)); if (f.con.oltre3 > f.rumore.oltre3 + 200) { male++; dice('NO l\'immagine cambia') }
      const o = await L('coppie', 'ultimo vertice', +(E.GIRI ?? 10)).catch((e) => ({ guasto: e.message.slice(0, 200) })); dice('  ms scheda primo, ultimo', JSON.stringify(o)); esiti.push({ posto: n, ...f, ...o, conta: D.conta, male: D.male })
    } catch (e) { male++; dice('NO', n, String(e.stack ?? e).slice(0, 400)) }
  } if (!esiti.length) male++
} catch (e) { male++; dice('INTERROTTA', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); G?.kill(); V?.kill() }
writeFileSync(U + '/esiti.json', JSON.stringify(esiti, null, 1)); for (const e of esiti) console.log(`${e.posto}: punti diversi ${e.con?.punti} (oltre tre gradini ${e.con?.oltre3}; rifacendo la foto ${e.rumore?.punti}, ${e.rumore?.oltre3}) · scheda ${e.gpu?.[0]} ms col primo, ${e.gpu?.[1]} con l'ultimo, scarto ${e.scarto}`)
console.log(male ? 'ROSSA' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
