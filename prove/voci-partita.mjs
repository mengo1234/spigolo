// Le voci della gente nella partita vera: si gira fra la gente e si conta chi ha un fumetto, chi si sente, quanto aspetta e con quale voce.
// node strumenti/turno-pc.mjs audio --minuti 5 -- node prove/voci-partita.mjs [secondi]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const SEC = +(process.argv[2] ?? 90), dorme = (t) => new Promise((f) => setTimeout(f, t)); mkdirSync('prove/uscite', { recursive: true })
const V = await createServer({ server: { port: 5477, strictPort: true, hmr: false, watch: null }, logLevel: 'error' }); await V.listen()
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--mute-audio', '--window-size=960,540'] })
let esce = 0
try {
  const p = await b.newPage(), errori = []; await p.setViewport({ width: 960, height: 540 }); p.on('pageerror', (e) => errori.push(String(e.message).slice(0, 200)))
  await p.goto('http://127.0.0.1:5477/', { timeout: 120000 }); await p.waitForFunction('document.body.dataset.vivo', { timeout: 120000 }); await p.evaluate(() => document.getElementById('aperta').click())
  await p.waitForFunction("window.__s?.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.R.mondo.mezzi?.A?.voce?.attorno && !document.body.classList.contains('sipario')", { timeout: 180000 })
  await p.evaluate(() => {
    const S = __s.S, X = S.R.extra, W = S.R.mondo.mezzi.A.voce, A = W.attorno, L = window.__voci = { fumetti: 0, sentite: [], perse: [], finite: 0, tagliate: 0, insieme: 0, prima: 0 }
    if (X.gare) X.gare.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; if (X.giochi?.yeti) X.giochi.yeti.riposo = 1e9
    const f = A.fumetto.bind(A), s = A.suona.bind(A), t = () => performance.now()
    A.fumetto = (n, testo, m) => { const q = f(n, testo, m), r = Math.hypot((n.x ?? 1e9) - S.d.x, (n.z ?? 1e9) - S.d.z); if (r < 30 || q) { L.fumetti++; if (q) q.nato = t(); else L.perse.push([testo, n.ruolo ?? '', m]) } return q }
    A.suona = (q, ...a) => { const ok = s(q, ...a); if (ok) { L.sentite.push([q.voce, q.testo, Math.round(t() - (q.nato ?? t())), q.taglio[0]]); L.insieme = Math.max(L.insieme, A.vive.length); if (!q.taglio[0].startsWith('gente-')) L.prima++ } return ok }
  })
  const fine = Date.now() + SEC * 1000; let k = 0
  while (Date.now() < fine) { // ogni otto secondi vicino a un'altra persona: prima anziani, turisti e bambini, poi chi capita
    const chi = await p.evaluate(async (k) => { const { voceDi } = await import('/src/voci-gente.js'), S = __s.S, L = S.gente.lista.filter((n) => n.vivo && n.x !== undefined && !(n.giu > 0)), P = L.filter((n) => /^[ntb][mf]$/.test(voceDi(n, []))), G = k % 3 < 2 && P.length ? P : L, n = G[k * 7 % G.length]; if (!n) return null; S.giro.vai(n.x + 2.5, n.z + 1.5, 0); S.d.v = 0; S.d.caduta = null; return voceDi(n, []) }, k++); if (k === 2) await p.screenshot({ path: 'prove/uscite/voci-partita.jpg', quality: 80, type: 'jpeg' }); void chi; await dorme(8000)
  }
  const r = await p.evaluate(() => ({ ...__voci, accesa: __s.S.R.mondo.mezzi.A.voce.accesa, contesto: __s.S.R.mondo.mezzi.A.voce.suono?.c?.state })); writeFileSync('prove/uscite/voci-partita.json', JSON.stringify({ ...r, errori }, null, 1))
  const voci = {}; for (const [v] of r.sentite) voci[v] = (voci[v] ?? 0) + 1; const att = r.sentite.map((x) => x[2]).sort((a, c) => a - c)
  console.log(`fumetti vicini ${r.fumetti}, sentiti ${r.sentite.length} (${r.prima} con l’incisione di prima), senza voce ${r.perse.length}, insieme al massimo ${r.insieme}; attesa a metà ${att[att.length >> 1]} ms, peggiore ${att.at(-1)} ms`, voci, r.accesa, r.contesto)
  console.log('senza voce', JSON.stringify(r.perse.slice(0, 12))); console.log('errori', errori.slice(0, 5)); const ok = r.sentite.length > 3 && r.insieme <= 3 && !errori.length; console.log(ok ? 'ok' : 'NO'); esce = ok ? 0 : 1
} catch (e) { console.log('NO', String(e.stack).slice(0, 600)); esce = 1 }
await b.close(); await V.close(); process.exit(esce)
