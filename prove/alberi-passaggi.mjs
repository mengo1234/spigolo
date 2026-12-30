// Il passaggio fra una versione e l'altra degli alberi: lo stesso albero inquadrato sempre grande uguale mentre ci si avvicina, e quanto cambia fra un passo e l'altro.
// PORTA=5410 [LIVELLO=alta] [TIPO=0,3] [DA=190] [FINO=6] [NUDO=5 metri di fusto senza rami] node prove/alberi-passaggi.mjs uscita.jpg   (server acceso) · scrive il foglio e i numeri: salto = differenza media fra due passi vicini, 0-255
import puppeteer from 'puppeteer-core'
const [, , uscita = 'prove/uscite/alberi-passaggi.jpg'] = process.argv, A = +(process.env.L ?? 200), H = A * 1.5, tipi = (process.env.TIPO ?? '0,2').split(',').map(Number)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 100000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
const p = await b.newPage(); await p.setViewport({ width: A, height: H }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500))); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/alberi-banco.html?livello=${process.env.LIVELLO ?? 'alta'}`); await p.waitForFunction('window.pronto', { timeout: 60000 }); if (process.env.INTERO) await p.evaluate(async () => { const { PASSAGGIO } = await import('/src/alberi.js'); PASSAGGIO.arriva = PASSAGGIO.va = 1; B.distanze() }) // INTERO=1: la fascia fra vicini e medi larga com'era
const o = await p.evaluate(async (tipi, A, H, DA, FINO, NUDO) => {
  const passi = []; for (let d = DA; d > FINO; d *= d > 60 ? 0.96 : 0.95) passi.push(d)
  const tela = document.createElement('canvas'); tela.width = A; tela.height = H; const k = tela.getContext('2d', { willReadFrequently: true }), righe = [], C = document.getElementById('c')
  for (const t of tipi) { const h = 14, x = 13.7, z = -90; pianta([[x, z, h, t, NUDO]]); const foto = [], salti = []; let prima = null
    for (const d of passi) { const tri = guarda(x, h * 0.42, z + d, x, h * 0.48, z, 2 * Math.atan(h * 0.58 / d) * 180 / Math.PI)
      k.drawImage(C, 0, 0, A, H); const D = k.getImageData(0, 0, A, H).data; if (prima) { let s = 0; for (let i = 0; i < D.length; i += 4) s += Math.abs(D[i] - prima[i]) + Math.abs(D[i + 1] - prima[i + 1]) + Math.abs(D[i + 2] - prima[i + 2]); salti.push([+d.toFixed(1), +(s / D.length / 0.75).toFixed(1)]) } prima = D
      foto.push([`${d.toFixed(0)} m · ${tri}`, tela.toDataURL('image/jpeg', 0.9)]) } righe.push({ t, salti, foto }) }
  return righe }, tipi, A, H, +(process.env.DA ?? 190), +(process.env.FINO ?? 6), +(process.env.NUDO ?? 0))
for (const r of o) { const v = r.salti.map((s) => s[1]).sort((a, b) => a - b), m = v[v.length >> 1]; console.log(`tipo ${r.t} · salto di mezzo ${m} · peggiore ${v.at(-1)} (${(v.at(-1) / m).toFixed(1)} volte)\n  ${r.salti.map(([d, s]) => `${d}:${s}`).join(' ')}`) }
await p.setContent(`<style>body{margin:0;background:#10151d;color:#fff;font:600 13px sans-serif}.r{display:flex;flex-wrap:wrap;width:${A * 0.75 * 12}px}div>div{position:relative}img{width:${A * 0.75}px;display:block}b{position:absolute;left:4px;top:2px;text-shadow:0 0 3px #000}</style>${o.map((r) => `<div class=r>${r.foto.map(([d, u]) => `<div><b>${d}</b><img src="${u}"></div>`).join('')}</div>`).join('<br>')}`)
await p.setViewport({ width: A * 0.75 * 12, height: 200 }); await p.screenshot({ path: uscita, type: 'jpeg', quality: 86, fullPage: true }); await b.close()
