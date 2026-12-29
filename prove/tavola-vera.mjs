// La tavola col corpo e il riconoscimento vero: un attore di fianco davanti alla finta fotocamera. node prove/tavola-vera.mjs   (server acceso)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/tavola-vera.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 })
let male = 0; const ok = (n, si, d) => { if (!si) male++; console.log(si ? 'ok ' : 'NO ', n, JSON.stringify(d)) }
console.log('riconoscimento su', await p.evaluate(() => window.delegato))
for (const goofy of [false, true]) {
  const chi = goofy ? 'goofy' : 'regular', F = goofy ? -1 : 1
  const r = await p.evaluate((g) => prova(g, [{ nome: 'fermo' }, { nome: 'punte', pende: 5 }, { nome: 'talloni', pende: -5 }, { nome: 'giu', posa: { piega: 82, bustoAvanti: 44 } }, { nome: 'petto', apre: 60 }, { nome: 'schiena', apre: -55 }]), goofy), q = Object.fromEntries(r.map((e) => [e.nome, e]))
  if (process.env.FOTO) await p.screenshot({ path: `${process.env.FOTO}/vera-${chi}.png` })
  ok(`${chi}: riconosce la guardia`, q.guardia?.guardia === chi && q.guardia.diLato, q.guardia); ok(`${chi}: fermo è piatto`, Math.abs(q.fermo.spigolo) < 13 && q.fermo.traverso < 0.15, q.fermo)
  ok(`${chi}: punte`, q.punte.spigolo * F > 14 && q.punte.traverso < 0.3, q.punte); ok(`${chi}: talloni`, q.talloni.spigolo * F < -14 && q.talloni.traverso < 0.3, q.talloni); ok(`${chi}: giù`, q.giu.piega > 60, q.giu)
  ok(`${chi}: petto al telefono, frena sui talloni`, q.petto.traverso > 0.5 && q.petto.verso === -F, q.petto); ok(`${chi}: schiena al telefono, frena sulle punte`, q.schiena.traverso > 0.5 && q.schiena.verso === F, q.schiena)
}
await b.close(); console.log(male ? `${male} DA GUARDARE` : 'TUTTO BENE'); process.exit(male ? 1 : 0)
