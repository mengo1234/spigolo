// I rifugi sul telefono: arrivano dall'operaio, fanno ombra gli stessi pezzi che sul computer, e l'ombra coi triangoli corti è uguale a quella piena.
// CHROME=… ANGOLO=swiftshader node prove/edifici-telefono.mjs     (apre da sola il server; FOTO=1 tiene le ombre in prove/uscite/nuvola)
// Il nome del telefono si dà a tutto il browser: dato alla sola pagina può non arrivare all'operaio, e la prova guarderebbe la strada del computer.
import puppeteer from 'puppeteer-core'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, PORTA = E.PORTA ?? 5449, ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10 Pro XL) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36'
let male = 0; const ok = (si, che, nota = '') => { console.log(si ? 'ok ' : 'NO ', che, nota && '· ' + nota); if (!si) male++ }
const vite = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(PORTA), '--strictPort'], { stdio: 'ignore' })
for (let i = 0; i < 90; i++) { if (await fetch(`http://127.0.0.1:${PORTA}/`).then((r) => r.ok, () => false)) break; await new Promise((f) => setTimeout(f, 1000)) }

async function guarda(chi, nome) {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1200000, args: ['--no-sandbox', `--use-angle=${E.ANGOLO ?? 'swiftshader'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(nome ? [`--user-agent=${nome}`] : [])] })
  try {
    const p = await b.newPage(), guai = []; p.on('console', (m) => { if (/^\[fabbrica\]/.test(m.text())) guai.push(m.text().split('\n')[0].slice(0, 160)) }); p.on('pageerror', (e) => guai.push(e.message.slice(0, 160)))
    await p.setRequestInterception(true); p.on('request', (q) => (q.url().endsWith('/vuota') ? q.respond({ status: 200, contentType: 'text/html', body: '<!doctype html>' }) : q.continue())); await p.goto(`http://127.0.0.1:${PORTA}/vuota`)
    const r = await p.evaluate(async (telefono) => {
      const T = await import('/node_modules/three/build/three.module.js').then(() => import('/prove/edifici-telefono-pagina.js')); return T.gira(telefono)
    }, !!nome)
    return { ...r, guai }
  } finally { await b.close() }
}
try {
  const pc = await guarda('computer', null), tel = await guarda('telefono', ANDROID)
  ok(!pc.telefono && tel.telefono, 'l’operaio sa dov’è', `computer: ${pc.telefono ? 'telefono' : 'computer'}, telefono: ${tel.telefono ? 'telefono' : 'computer'}`)
  ok(!pc.guai.length && !tel.guai.length, 'nessun errore dall’operaio', [...new Set([...pc.guai, ...tel.guai])].join(' | '))
  for (const t of tel.case) {
    const c = pc.case.find((q) => q.nome === t.nome), uguali = JSON.stringify(c.pezzi) === JSON.stringify(t.pezzi)
    ok(c.operaio > 3 && t.operaio === c.operaio, `${t.nome}: arriva dall’operaio`, `${t.operaio} pezzi, ${t.fanno} fanno ombra${t.senza.length ? ', montati nella pagina: ' + t.senza.join(', ') : ''}`)
    ok(uguali && t.fanno > 0, `${t.nome}: stessi pezzi e stesse ombre del computer`, uguali ? '' : `computer ${JSON.stringify(c.pezzi)} telefono ${JSON.stringify(t.pezzi)}`.slice(0, 500))
    ok(t.piena > 200 && t.diversi / t.piena < .02, `${t.nome}: l’ombra corta è quella piena`, `${(t.diversi / t.piena * 100).toFixed(2)}% di punti diversi su ${t.piena}, triangoli ${t.triPieni} → ${t.triCorti}`)
    if (E.FOTO) { mkdirSync('prove/uscite/nuvola', { recursive: true }); for (const k of ['fotoCorta', 'fotoPiena']) writeFileSync(`prove/uscite/nuvola/${t.nome}-${k}.png`, Buffer.from(t[k].split(',')[1], 'base64')) }
  }
  ok(tel.case.some((t) => t.triCorti < t.triPieni * .6), 'e i triangoli corti si usano davvero')
} catch (e) { male++; console.log('NO ', String(e.stack ?? e).slice(0, 600)) } finally { vite.kill() }
console.log(male ? `edifici sul telefono: ROSSA (${male})` : 'edifici sul telefono: ci sono tutti'); process.exit(male ? 1 : 0)
