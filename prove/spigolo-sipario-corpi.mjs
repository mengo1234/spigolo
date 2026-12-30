// Quanto allunga l'apertura il sipario che aspetta i corpi (persone.js, aspettaCorpi), e chi si vede appena si alza. Tre aperture del gioco vero.
// PORTA=5410 USCITE=cartella node prove/spigolo-sipario-corpi.mjs dopo|prima   (server acceso; CHROME, ANGOLO, LIVELLO, VOLTE)
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/sipario-corpi', R = []; mkdirSync(dir, { recursive: true }); let male = 0
for (let k = 0; k < +(E.VOLTE ?? 3); k++) {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 }); p.on('pageerror', (e) => { male++; console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 3).join(' | ')) }); await p.evaluateOnNewDocument((l) => { window.__gente = l }, E.LIVELLO ?? 'ultra')
    await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`, { timeout: 300000 }); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 400000 })
    const r = await p.evaluate(async (l) => {
      const sc = __s.scena; sc.scegli?.(l); sc.bloccaQualita = true; const t0 = performance.now(), C = document.body.classList; document.getElementById('giretto').click()
      const quadro = () => new Promise((f) => requestAnimationFrame(f)), conta = () => { const P = sc.ap.persone; let vicini = 0, senza = 0; for (const q of P.ordine) if (q.davanti && q.dist < 25) { vicini++; if (!q.maglie[0] && !q.maglie[1]) senza++ } return { vicini, senza, in_coda: P.coda.length } }
      while (!C.contains('sipario')) await quadro(); const giu = performance.now(); let quadri = 0; while (C.contains('sipario')) { await quadro(); quadri++ }
      const su = performance.now(), a = conta(); return { dal_clic_s: +((su - t0) / 1000).toFixed(1), sipario_s: +((su - giu) / 1000).toFixed(1), quadri, aspettati_ms: Math.round(sc.ap.persone.attesi ?? 0), sul_momento: a, gruppi: sc.ap.persone.gruppi.length, montati: sc.ap.persone.gruppi.filter((g) => g.pronto).length, persa: !!sc.guardia.persa }
    }, E.LIVELLO ?? 'ultra')
    await p.screenshot({ path: `${dir}/${versione}-${k}-su.jpg`, type: 'jpeg', quality: 85 }); R.push(r); console.log(versione, JSON.stringify(r)); writeFileSync(`${dir}/${versione}.json`, JSON.stringify(R, null, 1)); if (r.persa) male++
  } catch (e) { male++; console.log('NO', e.message) } finally { await b.close() }
}
process.exit(male ? 1 : 0)
