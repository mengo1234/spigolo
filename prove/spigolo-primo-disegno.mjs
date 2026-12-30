// Dall'apertura a quando si scia, nel gioco vero: quanto ci mette, il fermo più lungo, chi si disegna prima di essere pronto. E chi lascia la pagina mentre carica, poi torna: il gioco parte lo stesso.
// PORTA=5410 USCITE=cartella node prove/spigolo-primo-disegno.mjs dopo|prima   (server acceso; CHROME, ANGOLO, LIVELLO, CASI=dritto,copertina,sipario, VIA=secondi fuori dalla pagina)
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/primo-disegno'; mkdirSync(dir, { recursive: true })
let male = 0; const R = [], dormi = (ms) => new Promise((r) => setTimeout(r, ms)), ok = (n, v) => { console.log(v ? 'ok' : 'NO', n); if (!v && versione === 'dopo') male++ }
const spia = (l) => {
  window.__gente = l; const X = window.__x = { quadri: [], attese: [], nascosta: 0, t0: performance.now() }
  document.addEventListener('visibilitychange', () => { if (document.hidden) X.da = performance.now(); else if (X.da) X.nascosta += performance.now() - X.da })
  let p = performance.now(), v = document.hidden; const q = () => { const t = performance.now(); if (t - p > 200 && !v && !document.hidden && !(X.da && X.da > p)) X.quadri.push([Math.round(p), Math.round(t - p)]); p = t; v = document.hidden; requestAnimationFrame(q) }; requestAnimationFrame(q)
  const metti = setInterval(() => { const r = window.__s?.scena?.r; if (!r) return; clearInterval(metti); const era = r.renderBufferDirect // chi tiene fermo il disegno, per nome
    r.renderBufferDirect = function (c, s, g, m, o, k) { const t = performance.now(); era.call(this, c, s, g, m, o, k); const d = performance.now() - t; if (d > 60) { const via = []; for (let z = o; z && via.length < 5; z = z.parent) via.push(z.name || z.type); X.attese.push([Math.round(t), Math.round(d), s ? '' : 'OMBRA', m.type, m.name, Object.keys(m.defines ?? {}).join('+'), via.join('<'), String(m.customProgramCacheKey()).slice(0, 60)].join(' ')) } } }, 1)
}
for (const caso of (E.CASI ?? 'dritto,copertina,sipario').split(',')) {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
  try {
    const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 }); p.on('pageerror', (e) => { male++; console.log('ERR', caso, (e.stack ?? e.message).split('\n').slice(0, 3).join(' | ')) }); await p.evaluateOnNewDocument(spia, E.LIVELLO ?? 'ultra')
    const via = async () => { const q = await b.newPage(); await q.bringToFront(); await dormi(300); const h = await p.evaluate('document.hidden'); await dormi(1000 * (E.VIA ?? 60)); await q.close(); await p.bringToFront(); await dormi(300); ok(`${caso}: la pagina è stata davvero nascosta, e ora si vede`, h && !(await p.evaluate('document.hidden'))) }
    await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`, { timeout: 300000 }); if (caso === 'copertina') { await p.waitForFunction('window.__s?.scena', { timeout: 300000, polling: 20 }); await via() }
    await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 400000, polling: 50 }); const vivo = await p.evaluate('performance.now()'); await dormi(200); await p.screenshot({ path: `${dir}/${versione}-${caso}-copertina.jpg`, type: 'jpeg', quality: 80 })
    const clic = await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; const t = performance.now(); document.getElementById('giretto').click(); return t }, E.LIVELLO ?? 'ultra'); if (caso === 'sipario') { await p.waitForFunction("document.body.classList.contains('sipario')", { timeout: 600000, polling: 20 }); await via() }
    await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 600000, polling: 50 })
    const X = await p.evaluate(() => ({ ...window.__x, ora: performance.now(), manca: !!__s.scena.guardia.manca?.(__s.scena.ap.matNeve), persa: !!__s.scena.guardia.persa })); await p.screenshot({ path: `${dir}/${versione}-${caso}-scia.jpg`, type: 'jpeg', quality: 80 }); await dormi(5000); await p.screenshot({ path: `${dir}/${versione}-${caso}-dopo5s.jpg`, type: 'jpeg', quality: 80 })
    const s = (t) => +(t / 1000).toFixed(1), r = { versione, caso, copertina_s: s(vivo), dal_clic_s: s(X.ora - clic), scia_s: s(X.ora), nascosta_s: s(X.nascosta), scia_senza_la_pausa_s: s(X.ora - X.nascosta), manca_ancora: X.manca, persa: X.persa, fermi: X.quadri.sort((a, c) => c[1] - a[1]).slice(0, 8).map(([t, d]) => `${s(t)}s ${d} ms`), aspettati_disegnando: X.attese.length, attese: X.attese.sort((a, c) => +c.split(' ')[1] - +a.split(' ')[1]).slice(0, 25) }
    R.push(r); console.log(JSON.stringify(r, null, 1)); writeFileSync(`${dir}/${versione}.json`, JSON.stringify(R, null, 1)); ok(`${caso}: si scia, con la neve e lo sciatore pronti`, !X.manca && !X.persa)
  } catch (e) { male++; console.log('NO', caso, e.message) } finally { await b.close() }
}
if (E.ATTESI !== '0') { const { spawnSync } = await import('node:child_process'), q = spawnSync(process.execPath, ['prove/programmi-attesi.mjs'], { encoding: 'utf8', timeout: 1500000, maxBuffer: 1 << 26, env: { ...E, USCITE: `${dir}/attesi-${versione}`, DOPO: E.DOPO ?? '70' } }); console.log(q.stdout, q.stderr?.slice(-600)); ok('nessun programma preteso prima del tempo (programmi-attesi)', q.status === 0) }
process.exit(male ? 1 : 0)
