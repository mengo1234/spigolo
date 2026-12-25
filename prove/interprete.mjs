// Prova completa con il riconoscimento vero. node prove/interprete.mjs [misura|errori|profilo|demo]
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const quale = process.argv[2] ?? 'misura', [w, h] = (process.argv[3] ?? '1280x800').split('x').map(Number)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: w, height: h, deviceScaleFactor: w < 600 ? 2 : 1 })
p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GL Driver|404|GPU stall/.test(m.text()) && console.log('·', m.text().slice(0, 300))); p.on('pageerror', (e) => console.log('ERR', e.message))
const reti = new Set(); p.on('request', (r) => { const u = new URL(r.url()); if (u.protocol.startsWith('http') && u.host !== '127.0.0.1:5410') reti.add(u.host) })
const foto = async (n) => writeFileSync(`prove/uscite/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 85 }))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), stato = () => p.evaluate(() => { const S = __s.S; return S && { fase: S.fase, passo: S.passo, tempo: S.tempo, guida: gTitolo.textContent, avviso: avviso.className.includes('su') ? avviso.textContent : '', ms: Math.round(__s.posa.ms), fps: Math.round(__s.posa.fps), mod: `${__s.posa.modello}/${__s.posa.delegato}`, quadro: Math.round(__s.scena.media) } })
const attendi = async (f, ms, n) => { const t = Date.now(); while (Date.now() - t < ms) { const s = await stato(); if (f(s)) return s; await dormi(150) } console.log('SCADUTO', n, JSON.stringify(await stato()), await p.evaluate(() => { const S = __s.S; return S?.c ? JSON.stringify(S.corpo.grezze(S.c), (k, v) => typeof v === 'number' ? +v.toFixed(3) : v) : JSON.stringify(window.detti) })); await foto('scaduto_' + n); await b.close(); process.exit(1) }
await p.goto((process.env.INDIRIZZO ?? 'http://127.0.0.1:5410/') + ''); await p.waitForFunction("document.body.dataset.schermo==='casa'", { timeout: 40000 })
if (quale === 'demo') {
  await dormi(1200); await foto(`casa_${w}`); await p.evaluate(() => { window.detti = []; new MutationObserver(() => { const a = document.getElementById('avviso'); if (a.className.includes('su') && detti.at(-1)?.[1] !== a.textContent) detti.push([__s.S.tempo.toFixed(1), a.textContent]) }).observe(document.getElementById('avviso'), { attributes: true, childList: true }) })
  await p.evaluate(() => document.getElementById('demo').click()); await attendi((s) => s?.avviso === 'Piega di più le gambe', 30000, 'gambe'); await dormi(500); await foto(`demo1_${w}`)
  await attendi((s) => s?.tempo > 27 && /spalla|piede|Bacino/.test(s.avviso), 26000, 'moto'); await dormi(400); await foto(`demo2_${w}`)
  await p.waitForFunction("document.body.dataset.schermo==='fine'", { timeout: 60000 }); await dormi(1500); await foto(`fine_${w}`); console.log(JSON.stringify(await p.evaluate(() => detti)), 'quadro ms', await p.evaluate(() => __s.scena.media.toFixed(1)))
} else {
  await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
  const id = quale === 'profilo' ? 'posizione' : 'spigolo'
  if (quale === 'profilo') await p.evaluate(() => { attore.profilo(true); attore.posa({}) }); else await p.evaluate(() => attore.posa(attore.POSE.dritto))
  p.evaluate((i) => { __s.io.livello = 'medio'; __s.avvia(__s.LEZIONI.find((l) => l.id === i)) }, id); const t0 = Date.now()
  if (quale !== 'profilo') { await attendi((s) => s?.passo === 'dritto', 40000, 'inquadra'); await foto('prepara'); await attendi((s) => s?.passo === 'sci', 9000, 'dritto'); await p.evaluate(() => attore.posa({})) }
  const s = await attendi((s) => s?.fase === 'scia', 40000, 'partenza'); console.log('pronto in', ((Date.now() - t0) / 1000).toFixed(1), 's', JSON.stringify(s))
  if (quale === 'misura') {
    const err = {}; let n = 0
    for (const q of [{}, { piega: 20 }, { piega: 70 }, { spigolo: 18, angolazione: 10 }, { spigolo: -18, angolazione: -10 }, { spigolo: 18, angolazione: 0 }, { spigolo: -24, angolazione: -16, piega: 55 }]) {
      await p.evaluate((x) => attore.posa(x), q); await dormi(1300)
      const [v, m] = await p.evaluate(async () => { const v = attore.vero(), k = {}, N = 15; for (let i = 0; i < N; i++) { for (const q of ['piegaS', 'piegaD', 'gambe', 'busto', 'caricoD', 'avanti', 'giroSpalle', 'bustoAvanti']) k[q] = (k[q] ?? 0) + __s.S.m[q] / N; await new Promise((r) => setTimeout(r, 40)) } return [v, k] })
      n++; for (const k of ['piegaS', 'piegaD', 'gambe', 'busto']) (err[k] ??= []).push(m[k] - v[k])
      console.log(JSON.stringify(q).padEnd(48), Object.keys(v).map((k) => `${k} ${v[k].toFixed(0)}→${m[k].toFixed(0)}`).join('  '), `| caricoD ${m.caricoD.toFixed(2)} avanti ${m.avanti?.toFixed(0) ?? 'non si vede'} giro ${m.giroSpalle.toFixed(0)} bustoAv ${m.bustoAvanti.toFixed(0)}`)
    }
    for (const k in err) console.log(k, 'errore medio', (err[k].reduce((a, c) => a + Math.abs(c), 0) / n).toFixed(1) + '°'); await foto('sci_vero')
  } else if (quale === 'errori') {
    await p.evaluate(() => { window.detti = []; new MutationObserver(() => { const a = document.getElementById('avviso'); if (a.className.includes('su') && detti.at(-1)?.[1] !== a.textContent) detti.push([__s.S.tempo.toFixed(1), a.textContent]) }).observe(document.getElementById('avviso'), { attributes: true, childList: true })
      attore.copione = () => { const S = __s.S, d = S?.d; if (!d) return {}; const a = 7 + d.v * 0.6, mira = Math.atan2(d.linea(d.s + a) - d.x, a) - d.rotta, e = Math.max(-22, Math.min(22, mira * 60)), t = S.tempo; return { spigolo: e, piega: 50, angolazione: t > 16 && t < 34 ? -e * 0.25 : e * 0.85 } } })
    for (const t of [12, 26, 40]) { await attendi((s) => s?.tempo > t || !s, 60000, 't' + t); await foto('errori_' + t); console.log(JSON.stringify(await stato()), await p.evaluate(() => [__s.S.d.v * 3.6, __s.S.d.linea(__s.S.d.s) - __s.S.d.x].map((q) => q.toFixed(1)).join(' km/h scarto '))) }
    console.log(JSON.stringify(await p.evaluate(() => detti))); await p.click('#sci [data-esci]'); await dormi(1500); await foto('errori_fine')
  } else { await dormi(5000); await foto('profilo_ok'); console.log('giusto', await p.evaluate(() => JSON.stringify(__s.S.stato?.map((q) => [q.id, q.val, q.ok])))); await p.evaluate(() => attore.posa({ piega: 50, avanti: -28 })); await dormi(3500); await foto('profilo_indietro'); console.log('indietro', await p.evaluate(() => JSON.stringify([avviso.textContent, __s.S.stato?.map((q) => [q.id, q.val, q.ok])]))) }
}
console.log('host esterni contattati:', [...reti].join(',') || 'nessuno'); await b.close()
