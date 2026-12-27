// Gli alberi a un palmo dagli occhi, sul banco: 12, 6, 2 e mezzo metro dai rami, da sotto e in controluce, una riga per specie.
// PORTA=5410 [TIPO=0,3,4,5] [LIVELLO=alta] [L=480] [VISTE=12,6,2,0.5,sotto,contro,taglio] node prove/alberi-vicino.mjs uscita.jpg   (tipo 5 = alberello)
import puppeteer from 'puppeteer-core'
import { writeFileSync } from 'node:fs'
const [, , uscita = 'prove/uscite/alberi-vicino.jpg'] = process.argv, tipi = (process.env.TIPO ?? '0,3,4,5').split(',').map(Number), viste = (process.env.VISTE ?? '12,6,2,0.5,sotto,contro').split(','), W = +(process.env.L ?? 480)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 110000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({ width: W, height: W }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 700))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 1500)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 })
const u = await p.evaluate(async (tipi, viste, W) => {
  const f = Object.assign(document.createElement('canvas'), { width: W * viste.length, height: W * tipi.length }), g = f.getContext('2d'), nota = []
  for (const [j, t] of tipi.entries()) for (const [i, v] of viste.entries()) {
    const x = 13.7, z = -90, h = t === 5 ? 2.4 : 13, R = t === 5 ? 0.55 : t === 3 ? 1.9 : t === 4 ? 3 : 2.3; pianta([...(t === 5 ? [] : [[x, z, h, t]]), [x - 16, z - 30, 15, 0], [x + 14, z - 34, 14, 1], [x + 3, z - 60, 16, 2], [x - 30, z - 70, 15, 4]], t === 5 ? [[x, z, h]] : [])
    const d = +v, occhi = t === 5 ? 1.2 : 1.75, a = 0.35; let n
    if (d) n = guarda(x + Math.sin(a) * (R * (d < 6) + d), occhi, z + Math.cos(a) * (R * (d < 6) + d), x, d > 8 && t !== 5 ? 5 : d > 4 && t !== 5 ? 2.8 : t === 5 ? 1 : 2, z, 58)
    else if (v === 'sotto') n = guarda(x + Math.sin(a) * R * 0.75, t === 5 ? 0.5 : 1.2, z + Math.cos(a) * R * 0.75, x - 0.3, t === 5 ? 2 : 6, z, 66)
    else if (v === 'contro') n = guarda(x - Math.sin(a + 0.35) * -(R + 2.2) * -1, occhi, z - Math.cos(a + 0.35) * (R + 2.2), x, t === 5 ? 1.3 : 3.2, z, 58)
    else n = guarda(x + Math.cos(a) * (R + 1), t === 5 ? 1.1 : 2.6, z - Math.sin(a) * (R + 1), x, t === 5 ? 1.1 : 2.4, z + 1, 50)
    g.drawImage(document.getElementById('c'), i * W, j * W); nota.push(`${t}/${v} ${n}`) }
  return [f.toDataURL('image/jpeg', 0.92), nota.join(' · ')] }, tipi, viste, W)
writeFileSync(uscita, Buffer.from(u[0].split(',')[1], 'base64')); console.log(u[1]); await b.close()
