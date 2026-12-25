// node prove/salti.mjs (server acceso): i trampolini fanno volare uguale a qualunque fluidità? Calcolo senza orologio.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915 })
p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000)
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.schermo==='casa'")
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("__s.S?.fase === 'scia'")
const r = await p.evaluate(() => {
  const D = __s.S.d, m = { piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, giroSpalle: 0, base: 0.85, visto: 1 }
  return __s.S.R.extra.sorprese.rampe.map((r, i) => [i, ...[120, 60, 30, 20].map((hz) => {
    const d = new D.constructor(D.mondo); if (D.extra) d.extra = D.extra; if (D.terreno) d.terreno = D.terreno
    d.metti(r.x - r.tx * 9, r.z - r.tz * 9, Math.atan2(r.tx, -r.tz)); d.v = 10; d.immune = 9
    let aria = 0, alto = 0
    for (let k = 0; k < 2.2 * hz; k++) { d.passo(m, 1 / hz); if (d.aria) { aria = Math.max(aria, d.aria); alto = Math.max(alto, d.y - d.mondo.altezza(d.x, d.z)) } }
    return [+aria.toFixed(2), +alto.toFixed(2)]
  })])
})
let male = 0
for (const [i, ...v] of r) { const a = v.map((x) => x[0]), ok = Math.min(...a) > 0.45 && Math.max(...a) - Math.min(...a) < 0.5; if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', i, '120/60/30/20 fps →', v.map((x) => `${x[0]}s ${x[1]}m`).join(' · ')) }
console.log(male ? `${male} trampolini cambiano con la fluidità o non fanno volare` : 'TUTTO BENE'); await b.close(); process.exitCode = male ? 1 : 0
