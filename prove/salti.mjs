// node prove/salti.mjs (server acceso): i trampolini fanno volare uguale a qualunque fluidità? E la rincorsa è libera da reti, alberi e rocce? Calcolo senza orologio.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915 })
p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000)
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo")
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia'")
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
// la rincorsa e l'atterraggio: tre righe affiancate, ogni mezzo metro. Il giro si sposta su ogni trampolino, così bosco e rocce di lì ci sono davvero
await p.waitForFunction('__s.S.d.mondo.paesaggio.scogli && __s.S.d.mondo.barriere && __s.S.d.mondo.boschi') // le rocce si scaricano dopo l'avvio
const sbarrate = await p.evaluate(() => {
  const S = __s.S, M = S.d.mondo, out = []
  for (const [k, r] of S.R.extra.sorprese.rampe.entries()) {
    const visto = new Map(), nota = (n, u) => { if (!visto.has(n)) visto.set(n, u) }; M.paesaggio.aggiornaAffioramenti(r.x, r.z, true)
    for (let u = -32; u <= 16; u += 0.5) for (const q of [-1.3, 0, 1.3]) {
      const x = r.x + r.tx * u + r.tz * q, z = r.z + r.tz * u - r.tx * q
      M.boschi.foresta(Math.floor((x - M.min[0]) / 160), Math.floor((z - M.min[1]) / 160))
      M.paesaggio.semina(Math.floor(x / 80), Math.floor(z / 80)) // i massi, a riquadri di 80 metri
      if (M.paesaggio.urto(x, z)) nota('roccia', u); else if (M.urto(x, z)) nota('ostacolo', u)
      const b = M.barriere.tocca(x, z, x + r.tx * 0.5, z + r.tz * 0.5, M.altezza(x, z)); if (b) nota(b.s.tipo, u)
    }
    if (visto.size) out.push(`${k}: ${[...visto].map(([n, u]) => `${n} a ${u} m`).join(', ')}`)
  }
  return out
})
let male = 0
for (const q of sbarrate) { male++; console.log('NO  rincorsa sbarrata', q) }
if (!sbarrate.length) console.log('ok  rincorse e atterraggi liberi')
for (const [i, ...v] of r) { const a = v.map((x) => x[0]), ok = Math.min(...a) > 0.45 && Math.max(...a) - Math.min(...a) < 0.5; if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', i, '120/60/30/20 fps →', v.map((x) => `${x[0]}s ${x[1]}m`).join(' · ')) }
console.log(male ? `${male} cose da sistemare` : 'TUTTO BENE'); await b.close(); process.exitCode = male ? 1 : 0
