// Il programma della gente nel gioco vero: nasce davvero, sta nelle immagini che la scheda permette, e la gente si vede.   POSTI=festa,paese  LIVELLO=ultra  PORTA, CHROME, ANGOLO, USCITE
//   …/turno-pc.mjs gente-veloce --minuti 6 -- node prove/spigolo-gente-veloce.mjs dopo       Rossa se un programma qualunque non nasce, se manca quello della gente o se un programma legge più di 15 immagini.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { programmiNati } from './programmi-nati.js'
const E = process.env; if (process.argv[2] === 'prima') { console.log('qui non c’è un prima'); process.exit(0) }
const U = `${E.USCITE ?? 'prove/uscite/spigolo'}/gente-veloce`, PORTA = (E.PORTA ??= '5449'), POSTI = (E.POSTI ?? 'festa,paese').split(','), T0 = Date.now(), TETTO = +(E.TETTO ?? 2400) * 1000, dormi = (ms) => new Promise((f) => setTimeout(f, ms)); mkdirSync(U, { recursive: true })
E.SPIA = '9349'; E.MISURA = '1920x1080'; E.LIVELLO = E.APRE = E.LIVELLO ?? 'ultra'; E.SU = 'spento'; E.APERTURA ??= '700'; E.ANGOLO ??= 'd3d11'; const dice = (...q) => console.log(((Date.now() - T0) / 1000).toFixed(0).padStart(5), ...q), esiti = []; let V = null, G = null, b = null, male = 0
try {
  const su = () => fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)
  if (!await su()) { const vite = ['node_modules/vite/bin/vite.js', '../../../node_modules/vite/bin/vite.js'].find((f) => existsSync(f)); V = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', PORTA, '--strictPort', '--config', 'prove/vite45.config.js'], { stdio: 'ignore' }); for (let k = 0; k < 60 && !await su(); k++) await dormi(500) } // sul Mac il server l'ha già acceso il giro
  for (const f of ['src/persone-corpo.js', 'src/tabelle-rumore.js', 'src/guardia.js']) if (!(await fetch(`http://127.0.0.1:${PORTA}/${f}?raw`).then((r) => r.text())).includes(JSON.stringify(readFileSync(f, 'utf8')))) throw Error('il codice servito non è di questa cartella: ' + f)
  G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env: E }); await new Promise((si, no) => { G.stdout.on('data', (d) => { const x = String(d); if (/NON NATO|Shader Error/.test(x)) { male++; dice('NO', x.slice(0, 700)) } else if (!/^·/.test(x)) dice(x.trim().slice(0, 300)); if (/pronta in/.test(x)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${E.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + PORTA)), cd = await p.createCDPSession(); p.on('pageerror', (e) => { male++; dice('ERRORE', String(e.stack ?? e).slice(0, 300)) })
  await cd.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false }); await p.bringToFront(); await p.evaluate((l) => { __giro.regola(l, 'spento'); __s.scena.dimensiona() }, E.LIVELLO)
  for (const n of POSTI) {
    if (Date.now() - T0 > TETTO) { dice('tempo finito prima di', n); male++; break }
    try {
      await p.evaluate((q) => __giro.vai(q), n); let fermo = 0; for (let k = 0; k < 80 && fermo < 3; k++) { await dormi(1500); const [a, c] = await p.evaluate(() => [__s.scena.guardia.fila.length, __s.scena.guardia.corso.length]); fermo = a + c ? 0 : fermo + 1 } // la fila dei programmi è vuota da qualche secondo
      const o = await p.evaluate(programmiNati), u = await p.evaluate((q) => __giro.foto(q), n); writeFileSync(`${U}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); dice(`■ ${n}: ${o.provati} programmi, i più carichi ${o.piu?.nome} ${o.piu?.n} di ${o.massimo} · gente ${o.persone?.n} (${o.persone?.quali.join(' ')})${fermo < 3 ? ' · la fila non si è svuotata' : ''}`); esiti.push({ posto: n, ...o })
      for (const r of o.rotti) { male++; dice('NO non nato', r.chi, r.detto) } if (!o.persone) { male++; dice('NO il programma della gente non c’è') } for (const r of o.pieni) dice('  pieno (non è la gente, c’era già):', r); for (const c of o.troppo) { male++; dice('NO troppe immagini:', c.nome, c.n, c.quali.join(' ')) }
    } catch (e) { male++; dice('NO', n, String(e.stack ?? e).slice(0, 400)) }
  } if (!esiti.length) male++
} catch (e) { male++; dice('INTERROTTA', String(e.stack ?? e).slice(0, 600)) } finally { await b?.close().catch(() => {}); G?.kill(); V?.kill() }
writeFileSync(U + '/esiti.json', JSON.stringify(esiti, null, 1)); console.log(male ? 'ROSSA' : 'TUTTO BENE'); process.exit(male ? 1 : 0)
