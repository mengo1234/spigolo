// I luoghi veri: la camera del gioco negli stessi punti e versi di foto sferiche, Street View e foto pubbliche.
// Le foto vere non sono qui dentro (si guardano soltanto): qui c'è dove stare e dove guardare.
// node prove/luoghi.mjs cartella [nomi o prefissi separati da virgola] [misura]   (server acceso; PORTA per cambiare porta, CIME=1 scrive i nomi delle cime)
import puppeteer from 'puppeteer-core'
import { mkdirSync } from 'node:fs'

// nome: [lat, lon, metri sopra la neve, direzione della bussola, sguardo su/giù, campo verticale]
export const LUOGHI = {
  // sfera invernale dall'alto sopra la stazione a monte della cabinovia (la sua bussola è avanti di 49°)
  'monte-ovest': [46.84782, 11.30487, 45, 266, 0, 80], 'monte-nord': [46.84782, 11.30487, 45, 341, 0, 80], 'monte-est': [46.84782, 11.30487, 45, 61, 0, 80], 'monte-sud': [46.84782, 11.30487, 45, 171, 0, 80],
  // sfera di novembre dall'alto sopra la cima Rinneralm (bussola girata di 180°)
  'rinner-nordovest': [46.84006, 11.31403, 40, 290, 0, 80], 'rinner-nord': [46.84006, 11.31403, 40, 10, 0, 80], 'rinner-est': [46.84006, 11.31403, 40, 80, 0, 80], 'rinner-sud': [46.84006, 11.31403, 40, 150, 0, 80],
  // le stesse sfere, da vicino: pareti e bordi del bosco
  'tele-parete': [46.84006, 11.31403, 40, 325, -3, 24], 'tele-botzer': [46.84006, 11.31403, 40, 312, 2, 20], 'tele-tribulaun': [46.84006, 11.31403, 40, 352, 1, 24], 'tele-valle': [46.84782, 11.30487, 45, 350, -6, 26], 'tele-hochwart': [46.84006, 11.31403, 40, 172, 1, 28], 'tele-dosso': [46.84574, 11.29638, 10, 292, 4, 20], 'tele-est': [46.84006, 11.31403, 40, 40, 0, 40],
  // sfere e Street View ad altezza d'uomo
  'kalcher': [46.85001, 11.32216, 2, 0, 0, 80], 'wasserfaller': [46.84574, 11.29638, 2, 290, 0, 80], 'saxner-cima': [46.8414, 11.2843, 2, 300, 0, 80], 'laghetto': [46.84846, 11.3107, 2, 330, 0, 80],
  'statale-sud': [46.83909, 11.30442, 2.4, 190, 0, 80], 'statale-ovest': [46.83909, 11.30442, 2.4, 250, 0, 80], 'passo': [46.83985, 11.32191, 2.4, 340, 0, 80], 'paese-ovest': [46.86531, 11.31158, 2.4, 250, 5, 80], 'paese-nord': [46.86531, 11.31158, 2.4, 335, 10, 80],
}
const [, , cartella = 'prove/uscite', scelti = '', misura] = process.argv, PORTA = process.env.PORTA ?? 5410
mkdirSync(cartella, { recursive: true })
const CE = 675714, CN = 5191346 // il centro della zona (strumenti/aperto.py), UTM 32
function utm32(lat, lon) {
  const a = 6378137, f = 1 / 298.257223563, e2 = f * (2 - f), ep = e2 / (1 - e2), k = 0.9996, p = lat * Math.PI / 180, l = (lon - 9) * Math.PI / 180
  const N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2), T = Math.tan(p) ** 2, C = ep * Math.cos(p) ** 2, A = l * Math.cos(p)
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * p - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * p) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * p) - (35 * e2 ** 3 / 3072) * Math.sin(6 * p))
  return [k * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5 / 120) + 500000, k * (M + N * Math.tan(p) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep) * A ** 6 / 720))]
}
// le cime principali (OpenStreetMap): [nome, est, sud, quota]
const CIME = [['Botzer', -8397, -8509, 3251], ['Hohe Kreuzspitze', -6909, -77, 2743], ['Weißen', -7268, -2339, 2822], ['Zirmaid', -7465, -1781, 2793], ['Rinner Spitz', -8024, -3902, 2822], ['Moarer', -6204, -6785, 2808], ['Hochgewänd', -7699, -8807, 3189], ['Wilder Freiger', -9130, -12870, 3418], ['Hochwart', 1220, 6727, 2748], ['Alplerspitz', -39, 10069, 2750], ['Tribulaun', 2147, -14839, 3097], ['Weißwand', -782, -14558, 3016], ['Lorenzen', -3475, -11647, 2926], ['Ö.Feuerstein', -5009, -13119, 3267], ['Schwarzseesp.', -8148, -6635, 2988], ['Timmels', -8168, -7280, 3037], ['Kolbensp.', -11764, 9213, 2868], ['Königshof', -9286, -9121, 3133]]

const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 1200, height: 900 })
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => /error/i.test(m.type()) && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 900)))
p.setDefaultNavigationTimeout(90000); await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 120000 })
const t0 = Date.now(); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 200000 })
await new Promise((r) => setTimeout(r, 2500)); await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
const prefissi = scelti.split(',').filter(Boolean), esiti = []
for (const [nome, [lat, lon, su, dir, tilt, fov]] of Object.entries(LUOGHI)) {
  if (prefissi.length && !prefissi.some((q) => nome.startsWith(q))) continue
  const [E, N] = utm32(lat, lon), x = E - CE, z = CN - N
  const r = await p.evaluate(async ([x, z, su, dir, tilt, fov, CIME, misura]) => {
    const S = window.__s.S, sc = window.__s.scena, M = sc.ap, rad = Math.PI / 180; S.fase = 'foto'; sc.passo = () => {}; sc.tu.gruppo.visible = false
    const dentro = x > M.min[0] && x < M.max[0] && z > M.min[1] && z < M.max[1], y = (dentro ? M.altezza(x, z) : M.paesaggio.quotaLontana(x, z)) + su
    M.prepara(x, z); await M.pronto; M.prepara(x, z); M.paesaggio.filari?.aggiorna(x, z, true); sc.c.position.set(x, y, z); sc.c.up.set(0, 1, 0); sc.c.fov = fov; sc.c.near = 0.4; sc.c.far = 60000; sc.c.updateProjectionMatrix()
    const v = [Math.sin(dir * rad) * Math.cos(tilt * rad), Math.sin(tilt * rad), -Math.cos(dir * rad) * Math.cos(tilt * rad)]; sc.c.lookAt(x + v[0] * 100, y + v[1] * 100, z + v[2] * 100)
    for (let k = 0; k < 4 || (M.boschi?.coda?.length && k < 600); k++) { M.aggiorna(sc.c, { x: x + v[0] * 9, y: y + v[1] * 9, z: z + v[2] * 9 }, 3); if (k < 4 || !M.boschi?.coda?.length) sc.r.render(M.scena, sc.c) }
    for (let k = 0; k < 2; k++) sc.r.render(M.scena, sc.c) // boschi tutti piantati
    const out = { quota: Math.round(y + M.M.h0), tri: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls }
    if (misura) { const gl = sc.r.getContext(), px = new Uint8Array(4), giri = []; for (let k = 0; k < 24; k++) { const t = performance.now(); sc.r.render(M.scena, sc.c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); giri.push(performance.now() - t) } giri.sort((a, b) => a - b); out.ms = +giri[12].toFixed(1) }
    document.getElementById('cimeProva')?.remove()
    if (CIME) { const d = document.createElement('div'); d.id = 'cimeProva'; d.style.cssText = 'position:fixed;inset:0;z-index:99999;visibility:visible!important'; const P = sc.c.position.clone()
      for (const [n, a, c, q] of CIME) { P.set(a, q - M.M.h0, c).project(sc.c); if (P.z > 1 || Math.abs(P.x) > 1) continue; d.innerHTML += `<span style="visibility:visible!important;position:absolute;left:${(P.x + 1) * 50}%;top:${(1 - P.y) * 50}%;color:#f00;font:11px sans-serif;border-left:1px solid red;height:1px">${n}</span>` } document.body.append(d) }
    return out
  }, [x, z, su, dir, tilt, fov, process.env.CIME ? CIME : null, misura])
  await p.screenshot({ path: `${cartella}/${nome}.jpg`, quality: 90 }); esiti.push(`${nome} x ${Math.round(x)} z ${Math.round(z)} quota ${r.quota} · ${(r.tri / 1e6).toFixed(2)} M triangoli, ${r.chiamate} chiamate${r.ms ? `, ${r.ms} ms` : ''}`)
}
console.log(esiti.join('\n')); await b.close()
