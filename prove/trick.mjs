// I trick con il riconoscimento vero: un attore fa le figure davanti alla finta fotocamera. node prove/trick.mjs (server acceso)
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const PAZIENZA = +(process.env.PAZIENZA ?? (process.env.ANGOLO === 'swiftshader' ? 6 : 1)) // senza scheda grafica il riconoscimento parte e gira molto più piano: si aspetta di più, si pretende lo stesso
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1.5 })
let n = 0; p.on('pageerror', (e) => { if (n++ < 3) console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) })
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), foto = async (n) => writeFileSync(`prove/uscite/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 84 }))
p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo", { timeout: 40000 * PAZIENZA }); await dormi(1000)
await p.addScriptTag({ type: 'module', url: '/prove/attore.js' }); await p.waitForFunction('window.attore')
await p.evaluate(async () => { window.T = (await import('/src/trick.js')).TRICK; attore.posa(attore.POSE.dritto) }); p.evaluate(() => __s.avvia(__s.GARE.find((l) => l.id === 'parco')))
await p.waitForFunction("window.__s && __s.S?.passo === 'sci'", { timeout: 60000 * PAZIENZA }); await p.evaluate(() => attore.posa({}))
await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.m", { timeout: 40000 * PAZIENZA }); await dormi(1500)
await p.evaluate(() => { __s.S.d.cade = false; __s.S.gente?.togli(); __s.S.gente = null })
// 1) ogni figura, vista dalla fotocamera: la riconosce? e le altre pose no?
const leggi = () => p.evaluate(() => T.filter((t) => __s.S.m.manoS && t.ok(__s.S.m)).map((t) => t.id).join(',') || '-')
// come nel gioco, che non chiede un istante solo: si guarda per 1,2 s, la durata di un volo, e la figura deve reggere almeno la metà del tempo
const guarda = () => p.evaluate(async () => { const n = {}, fine = performance.now() + 1200; let q = 0; while (performance.now() < fine) { q++; for (const t of T) if (__s.S.m.manoS && t.ok(__s.S.m)) n[t.id] = (n[t.id] ?? 0) + 1; await new Promise((r) => setTimeout(r, 30)) } return Object.entries(n).filter(([, k]) => k > q / 2).map(([id, k]) => `${id} ${Math.round(100 * k / q)}%`).join(',') || '-' })
console.log('in posizione da sci riconosce:', await leggi())
for (let i of [1, 2, 4]) {
  const id = await p.evaluate((i) => { attore.posa(T[i].posa); return T[i].id }, i); await dormi(2200)
  const m = await p.evaluate(() => { const m = __s.S.m; return [m.manoS.alta, m.manoD.alta, m.manoS.larga, m.manoD.larga, m.manoS.basso, m.manoD.basso, m.piegaS, m.giroSpalle].map((v) => +(v ?? 0).toFixed(2)).join(' ') })
  console.log(id, '→', await guarda(), '| mani alte, larghe, sul ginocchio, piega, giro:', m, '| fase', await p.evaluate(() => __s.S.fase))
  await p.evaluate(() => attore.posa({})); await dormi(900)
  if (await p.evaluate(() => __s.S.fase !== 'scia')) await p.evaluate(() => { document.getElementById('riprendi').click() })
}
// 2) il salto intero: anteprima, volo, riuscito o caduta
const prova = async (fa, nome) => {
  await p.evaluate(() => { const S = __s.S, d = S.d, j = S.lezione.gara.salti.filter((q) => q.h >= 1)[window.k = (window.k ?? -1) + 1]; d.caduta = null; d.immune = 0; d.cade = true; d.s = j.s - 34; d.x = j.l; d.rotta = 0; d.y = null; d.v = 14; d.trick = null; S.io = S.lezione.gara.oggetti.findIndex((o) => o.s > d.s); __s.scena.salta = true })
  await p.waitForFunction("window.__s && __s.S.d.trick", { timeout: 8000 * PAZIENZA }).catch(() => {})
  const id = await p.evaluate((fa) => { const t = __s.S.d.trick?.t; if (t && fa) attore.posa(t.posa); return t?.id }, fa)
  await dormi(350); await foto(`t_${nome}_anteprima`)
  await p.waitForFunction("window.__s && __s.S.d.aria > 0.35", { timeout: 8000 * PAZIENZA, polling: 'raf' }).catch(() => {}); await foto(`t_${nome}_volo`)
  // riuscita la figura si scende piegando le ginocchia, come si deve: a gambe dritte da un salto lungo si cade, ed è giusto
  const visto = p.waitForFunction(() => { const c = document.getElementById('avviso').textContent; return /\+500|mancato/.test(c) && c }, { timeout: 8000 * PAZIENZA, polling: 'raf' }).then((h) => h.jsonValue()).catch(() => 'nessun esito')
  if (fa) { await p.waitForFunction("!__s.S.d.trick || __s.S.d.trick.fatto", { timeout: 8000 * PAZIENZA, polling: 'raf' }).catch(() => {}); await p.evaluate(() => attore.posa({ piega: 62, bustoAvanti: 34 })) }
  await p.waitForFunction("!__s.S.d.trick", { timeout: 8000 * PAZIENZA }).catch(() => {}); await dormi(500); await foto(`t_${nome}_dopo`)
  console.log(nome, id, '→', await visto, '|', await p.evaluate(() => [document.getElementById('avviso').textContent, __s.S.d.caduta?.causa ?? 'in piedi', __s.S.fase].join(' | ')))
  await p.evaluate(() => attore.posa({})); await dormi(4000)
}
await prova(true, 'fatto1'); await prova(false, 'niente')
await b.close()
