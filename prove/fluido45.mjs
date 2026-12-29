// La 890M in Ultra nativa: apre server e gioco da sé, misura e chiude solo quello che ha aperto. Un comando, un turno:
//   node <coordinamento>/strumenti/turno-pc.mjs fluido-45 --minuti 20 -- node prove/fluido45.mjs nome fase fase…
// fasi: vivo:1080 vivo:fabio (gioco in moto) · fette · leve=bordi,niente… · foto=bordi · conti · oggetti   POSTI=saxner,bosco,stazione,festa   GIRI=12   SECONDI=10
// Accanto a ogni misura c'è quanto correva il processore (100 = la velocità di targa): sotto, il PC si stava frenando.
import puppeteer from 'puppeteer-core'
import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const E = process.env, PORTA = E.PORTA ??= '5445'; E.SPIA ??= '9345'; E.APRE = 'ultra'; E.LIVELLO = 'ultra'; E.SU = 'spento'; E.MISURA = '1920x1080'; E.ANGOLO ??= 'd3d11'
const [nome, ...fasi] = process.argv.slice(2), POSTI = (E.POSTI ?? 'saxner,bosco,stazione,festa').split(','), GIRI = +(E.GIRI ?? 12), SECONDI = +(E.SECONDI ?? 10), DOVE = 'prove/uscite/fluido45'; mkdirSync(DOVE, { recursive: true })
const dormi = (ms) => new Promise((f) => setTimeout(f, ms)), esito = { nome, quando: new Date().toISOString(), righe: [] }, scrivi = (o) => { esito.righe.push(o); writeFileSync(`${DOVE}/${nome}.json`, JSON.stringify(esito, null, 1)) }
// un errore di scrittura nelle leve costa un turno intero: si scopre prima di aprire il gioco
for (const f of ['leve45.js', ...(process.env.NUOVE?.split(',') ?? [])]) { const c = spawnSync(process.execPath, ['--input-type=module', '--check', '-'], { input: readFileSync('prove/' + f), encoding: 'utf8' }); if (c.status) { console.log(`■ GUASTO ${f} non si legge: ${c.stderr.slice(0, 400)}`); process.exit(2) } }
if (process.argv.includes('sintassi')) { console.log('sintassi buona'); process.exit(0) }
// il termometro: una PowerShell sola che resta aperta, una lettura ogni due secondi
const freno = []; const T = spawn('powershell.exe', ['-NoProfile', '-Command', "while($true){ $p=Get-CimInstance Win32_PerfFormattedData_Counters_ProcessorInformation -Filter \"Name='_Total'\"; $m=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory).AvailableMBytes; Write-Output ('{0} {1} {2}' -f $p.PercentProcessorPerformance,$p.PercentProcessorUtility,$m); Start-Sleep 2 }"], { stdio: ['ignore', 'pipe', 'ignore'] })
T.stdout.on('data', (d) => { for (const r of String(d).trim().split(/\r?\n/)) { const [p, u, m] = r.split(' ').map(Number); if (p > 0) freno.push({ t: Date.now(), p, u, m }) } })
const clima = (da) => { const L = freno.filter((f) => f.t >= da - 1000); return L.length ? { corre: Math.min(...L.map((f) => f.p)), usato: Math.round(L.reduce((a, f) => a + f.u, 0) / L.length), libera: L.at(-1).m } : null }
const V = spawn(process.execPath, ['../../../node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', PORTA, '--strictPort', '--config', 'prove/vite45.config.js'], { stdio: ['ignore', 'pipe', 'pipe'] }); let b = null, G = null
const chiudi = async () => { try { await b?.close() } catch {} G?.kill(); V.kill(); T.kill() }
for (const k of ['SIGINT', 'SIGTERM']) process.on(k, () => chiudi().then(() => process.exit(130)))
// Le altre chat lavorano sullo stesso PC e la scheda divide i watt col processore: a gioco fermo si guarda quanto lavorano gli altri, e se è troppo si aspetta
const calma = async (max = +(E.CALMA ?? 25), minuti = +(E.PAZIENZA ?? 2)) => { const t0 = Date.now(); for (;;) { const da = Date.now(); await dormi(5000); const v = freno.filter((f) => f.t > da + 800).map((f) => f.u), a = v.length ? Math.round(v.reduce((x, y) => x + y, 0) / v.length) : 999; if (a <= max || Date.now() - t0 > minuti * 60e3) return a } }
const pct = (v, q) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * q))] ?? 0, t1 = (v) => +v.toFixed(1)
try {
  await new Promise((si, no) => { V.stdout.on('data', (d) => /ready|Local/.test(d) && si()); V.on('exit', () => no(Error('porta occupata o server fermo'))); setTimeout(() => no(Error('server lento')), 40000) })
  for (const f of ['prove/leve45.js', 'public/manifest.json'].slice(0, 1)) { const h = (x) => createHash('sha1').update(x).digest('hex'), qui = readFileSync(f, 'utf8').split('\n')[5], la = await (await fetch(`http://127.0.0.1:${PORTA}/${f}`)).text(); if (!la.includes(qui)) throw Error('il codice servito non è di questa cartella ' + h(la)) }
  G = spawn(process.execPath, ['prove/giro-fluido.mjs', 'apri'], { stdio: ['ignore', 'pipe', 'inherit'], env: E }); let t = Date.now()
  await new Promise((si, no) => { G.stdout.on('data', (d) => { const x = String(d); if (!/^·/.test(x)) process.stdout.write(x.slice(0, 700)); if (/pronta in/.test(x)) si() }); G.on('exit', () => no(Error('il gioco non è partito'))) })
  b = await puppeteer.connect({ browserURL: `http://127.0.0.1:${E.SPIA}`, defaultViewport: null, protocolTimeout: 1200000 }); const p = (await b.pages()).find((q) => q.url().includes(':' + PORTA)), cd = await p.createCDPSession()
  const misura = async (come) => { const [w, h, d] = come === 'fabio' ? [1463, 780, 1.75] : [1920, 1080, 1]; await cd.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: d, mobile: false }); await dormi(800); return p.evaluate(async () => { __giro.regola('ultra', 'spento'); __s.scena.dimensiona(); await new Promise((f) => setTimeout(f, 1500)); const q = __giro.dati(); if (__s.scena.scelta !== 'ultra') throw Error('non è Ultra'); return { tela: q.tela, disegna: q.disegna, campioni: q.campioni, gpu: q.gpu, livello: __s.scena.qualita.livello } }) }
  await p.bringToFront(); const L = (f, ...a) => p.evaluate(async (f, a) => (await import('/prove/leve45.js'))[f](...a), f, a)
  if (E.NUOVE && E.POSTI) { await misura('1080'); await L('congela', POSTI[0]) } // chi prepara leve sulla gente deve trovarla
  if (E.NUOVE) for (const u of E.NUOVE.split(',')) { await p.evaluate((u) => import(u), '/prove/' + u); console.log('leve nuove', u, JSON.stringify(await p.evaluate(() => { const f = globalThis.__preparaLeve; globalThis.__preparaLeve = null; return f?.(__s.scena) }))) }
  console.log('avvio', Math.round((Date.now() - t) / 1000), 's')
  for (const fase of fasi) {
    const [che, arg] = fase.split(/[:=]/), M = await misura(che === 'vivo' ? arg : E.VISTA ?? '1080'); console.log(`\n■■ ${fase} ${JSON.stringify(M)}`)
    if (che === 'spia') { await p.evaluate(() => __spiaAvvia()); for (const n of arg.split(',')) { await L('scongela').catch(() => {}); await p.evaluate((q) => __giro.vai(q), n); await dormi(SECONDI * 1000); const f = await p.evaluate(() => __spiaLeggi()); scrivi({ fase, posto: n, ...f }); console.log(`■ ${n} seguiti ${f.seguiti} letture ${f.letture}`); for (const [k, v] of f.chi) console.log(`  ${v.volte} ${v.di} · ${k}`) } }
    else if (che === 'vivo') for (let g = 1; g <= +(E.PASSATE ?? 2); g++) for (const n of [...POSTI, ...(E.POSTI ? [] : ['veloce'])]) {
      await L('congela', n, 6000); const altri = await calma(); await L('scongela'); await p.evaluate((q) => __giro.vai(q), n); await dormi(g === 1 ? 6000 : 3000); const da = Date.now(), q = (await p.evaluate((x) => __giro.conta(x), SECONDI)).slice(2).filter((o) => o.t > 0), k = clima(da), tt = q.map((o) => o.t), peggio = [...tt].sort((x, y) => y - x).slice(0, Math.max(1, Math.round(tt.length / 100)))
      const o = { fase, posto: n, giro: g, altri, quadri: q.length, fpsMediani: t1(1000 / pct(tt, 0.5)), fpsMedi: t1(1000 * tt.length / tt.reduce((x, y) => x + y, 0)), peggio1: t1(1000 * peggio.length / peggio.reduce((x, y) => x + y, 0)), cpu: t1(pct(q.map((x) => x.c), 0.5)), gpu: t1(pct(q.map((x) => x.g).filter((v) => v > 0), 0.5)), fermate: tt.filter((v) => v > 100).length, max: Math.round(Math.max(...tt)), chiamate: pct(q.map((x) => x.ch), 0.5), Mtri: +(pct(q.map((x) => x.tr), 0.5) / 1e6).toFixed(2), ...k }; scrivi(o); console.log(JSON.stringify(o)) }
    else if (che === 'conti') { const O = E; for (const n of POSTI) await new Promise((si) => { const c = spawn(process.execPath, ['prove/giro-fluido.mjs', 'conti', nome], { stdio: 'inherit', env: { ...O, POSTI: n } }); c.on('close', si) }) }
    else for (const n of POSTI) {
      const da = Date.now(), c = await L('congela', n); console.log(`■ ${n} ferma: ${JSON.stringify(c)} altri ${E.CALMA ? await calma() : '?'}`)
      if (che === 'fette') { const f = await L('fette', 8); scrivi({ fase, posto: n, fette: f, ...clima(da) }); console.log(`  somma ${t1(f.reduce((x, y) => x + y[1], 0))} ms · ` + f.slice(0, 34).map(([k, v]) => `${k} ${v}`).join(' · ')) }
      if (che === 'pesi' || che === 'vertici') { const f = await L('fette', 5, true, che === 'vertici'); scrivi({ fase, posto: n, pesi: f, ...clima(da) }); for (const [k, ms, tr, ch] of f.slice(0, +(E.RIGHE ?? 40))) console.log(`  ${String(ms).padStart(6)} ms ${String(((tr ?? 0) / 1e6).toFixed(3)).padStart(7)} M ${String(ch).padStart(4)}  ${k}`) }
      if (che === 'oggetti') { const f = await L('oggetti'); scrivi({ fase, posto: n, ...f, ...clima(da) }); console.log(JSON.stringify(f, null, 1)) }
      if (che === 'leve') for (const l of arg.split(',')) { const d0 = Date.now(), o = await L('coppie', l, GIRI).catch((e) => ({ guasto: e.message.slice(0, 200) })), k = clima(d0); scrivi({ fase: 'leve', posto: n, leva: l, ...o, ...k }); console.log(`  ${l.padEnd(24)} ${JSON.stringify(o)} corre ${k?.corre}`) }
      if (che === 'foto') for (const l of arg.split(',')) { const { foto, ...o } = await L('foto', l); foto.forEach((u, i) => writeFileSync(`${DOVE}/${nome}-${n}-${l.replaceAll(' ', '-')}-${i ? 'con' : 'senza'}.png`, Buffer.from(u.split(',')[1], 'base64'))); scrivi({ fase: 'foto', posto: n, leva: l, ...o }); console.log(`  foto ${l} ${JSON.stringify(o)}`) }
      await L('scongela')
    }
  }
} catch (e) { console.error('■ GUASTO', e.stack); process.exitCode = 1 } finally { await chiudi(); setTimeout(() => process.exit(), 1500) }
