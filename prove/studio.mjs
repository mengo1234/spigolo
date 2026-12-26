// node prove/studio.mjs cartella [foglio ...]  → fogli di primi piani dello sciatore (server acceso; PORTA per cambiare porta)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'studio', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`
mkdirSync(dir, { recursive: true })
const INTERO = (az, y = 0.85) => [az, y, 4.5, 0.12, 27]
const viste = { davanti: 180, tre4: 140, lato: 90, dietro3: 40, dietro: 0 }
const giro = (chi, posa, extra) => Object.entries(viste).map(([n, az]) => [`${posa} ${n}`, chi, posa, INTERO(az), extra])
const TEMPI = [0.18, 0.4, 0.6, 0.95, 1.25, 1.65, 2.05, 2.55]
const AZ = Number(process.env.AZ ?? 140)
const caduta = (cause) => [8, 300, 270, cause.flatMap((c) => TEMPI.map((t) => [`${c} ${t}`, 'tu', `c:${c}:${t}:1`, [AZ, 0.45, 4.6, 0.3, 27]]))]
const FOGLI = {
  pose: [5, 320, 420, [...giro('tu', 'dritto'), ...giro('tu', 'sci'), ...giro('tu', 'curva'), ...giro('tu', 'uovo')]],
  pose2: [5, 320, 420, [...giro('tu', 'salto'), ...giro('tu', 'spazza'), ...giro('tu', 'caduta'), ...['stella', 'razzo', 'grab', 'aereo', 'giro'].map((p) => [p, 'tu', p, INTERO(150)])]],
  maestro: [5, 320, 420, [...giro('maestro', 'sci'), ...giro('maestro', 'curva')]],
  busto: [4, 420, 500, [180, 130, 90, 40, 0, -40].map((a) => [`busto ${a}`, 'tu', 'sci', [a, 1.12, 2.0, 0.12, 30, 0, -0.1]]).concat([[`busto dritto 0`, 'tu', 'dritto', [0, 1.25, 2.0, 0.1, 30]], [`busto dritto 180`, 'tu', 'dritto', [180, 1.25, 2.0, 0.1, 30]]])],
  mani: [4, 420, 420, [['mano dx fuori', 'tu', 'sci', [90, 0, 0.55, 0.15, 30, 'm1']], ['mano dx davanti', 'tu', 'sci', [160, 0, 0.6, 0.2, 30, 'm1']], ['mano dx dietro', 'tu', 'sci', [25, 0, 0.6, 0.45, 30, 'm1']], ['mano sx dentro', 'tu', 'sci', [95, 0, 0.6, 0.2, 30, 'm0']],
    ['mano sx davanti', 'tu', 'sci', [200, 0, 0.6, 0.3, 30, 'm0']], ['mano dritto', 'tu', 'dritto', [120, 0, 0.8, 0.2, 30, 'm1']], ['razzo mani', 'tu', 'razzo', [160, 0, 1.1, 0, 30, 'm1']], ['stella mano', 'tu', 'stella', [180, 0, 0.9, 0.1, 30, 'm1']]]],
  testa: [4, 420, 420, [180, 140, 90, 40, 0].map((a) => [`testa ${a}`, 'tu', 'sci', [a, -0.04, 1.0, 0.05, 30, 't']]).concat([180, 125, 90].map((a) => [`maestro ${a}`, 'maestro', 'dritto', [a, -0.04, 1.0, 0.05, 30, 't']]))],
  gambe: [4, 420, 500, [180, 130, 90, 40, 0].map((a) => [`gambe ${a}`, 'tu', 'sci', [a, 0.45, 2.0, 0.12, 30, 0, 0]]).concat([['anche uovo', 'tu', 'uovo', [60, 0.6, 2.0, 0.2, 30]], ['anche curva', 'tu', 'curva', [15, 0.6, 2.2, 0.15, 30]], ['anche dritto', 'tu', 'dritto', [20, 0.8, 1.8, 0.1, 30]]])],
  scarponi: [4, 420, 420, [['scarpone lato', 'tu', 'sci', [90, 0.25, 1.1, 0.15, 30]], ['scarpone davanti', 'tu', 'sci', [165, 0.25, 1.2, 0.2, 30]], ['scarpone dietro', 'tu', 'sci', [20, 0.25, 1.2, 0.25, 30]], ['uovo', 'tu', 'uovo', [105, 0.25, 1.2, 0.2, 30]],
    ['sci punte', 'tu', 'sci', [150, 0.1, 2.4, 0.5, 35, 0, -0.7]], ['spazza alto', 'tu', 'spazza', [0, 0.1, 3.0, 1.0, 35, 0, -0.3]], ['spazza davanti', 'tu', 'spazza', [180, 0.4, 3.2, 0.35, 30]], ['spazza 0.5', 'tu', 'spazza5', [0, 0.1, 3.0, 1.0, 35, 0, -0.3]]]],
  nuovi: [4, 420, 480, [['spazza alto', 'tu', 'spazza', [0, 0.3, 4.2, 0.7, 30, 0, -0.3]], ['spazza davanti', 'tu', 'spazza', [180, 0.6, 3.8, 0.25, 30]], ['spazza 3/4', 'tu', 'spazza', [140, 0.5, 3.8, 0.3, 30]], ['spazza 0.5', 'tu', 'spazza5', [0, 0.3, 4.2, 0.7, 30, 0, -0.3]],
    ['piede sx alto', 'tu', 'alzaS', [180, 0.8, 4.0, 0.12, 30]], ['piede dx alto', 'tu', 'alzaD', [90, 0.8, 4.0, 0.12, 30]], ['testa a destra', 'tu', 'testaD', [180, -0.1, 1.5, 0.1, 30, 't']], ['testa sx su piegata', 'tu', 'testaS', [180, -0.1, 1.5, 0.1, 30, 't']]]],
  cadute1: caduta(['interno', 'busto', 'avanti', 'atterraggio']),
  cadute2: caduta(['urto', 'scontro', 'trick']),
  terra: [5, 480, 360, [['interno', 1.0], ['busto', 0.95], ['busto', 1.4], ['avanti', 0.55], ['avanti', 1.2], ['atterraggio', 0.5], ['atterraggio', 1.05], ['urto', 0.7], ['urto', 1.25], ['scontro', 0.55], ['scontro', 1.1], ['trick', 0.55], ['trick', 1.1], ['interno', 2.05], ['urto', 1.68]].map(([c, t]) => [`${c} ${t}`, 'tu', `c:${c}:${t}:1`, [Number(process.env.AZ ?? 90), 0.3, 3.4, 0.07, 30]])],
  schiena: [5, 420, 460, [...['dritto', 'sci', 'curva', 'uovo', 'salto'].map((p) => [`${p} profilo`, 'tu', p, [90, 1.0, 1.9, 0.02, 30, 0, -0.1]]), ...['dritto', 'sci', 'curva', 'uovo', 'salto'].map((p) => [`${p} orlo`, 'tu', p, [35, 0.95, 1.5, 0.1, 30]]), ...['dritto', 'sci', 'curva', 'uovo', 'salto'].map((p) => [`${p} collo`, 'tu', p, [30, -0.14, 1.15, 0.45, 30, 't']])]],
  spalle: [5, 420, 460, [...['uovo', 'razzo', 'stella', 'aereo', 'grab'].map((p) => [`${p} davanti`, 'tu', p, [180, 1.15, 1.9, 0.15, 30]]), ...['uovo', 'razzo', 'stella', 'aereo', 'grab'].map((p) => [`${p} dietro`, 'tu', p, [25, 1.15, 1.9, 0.3, 30]]), ...['uovo', 'curva', 'curvaS', 'spazza', 'alzaD'].map((p) => [`${p} fianco`, 'tu', p, [-90, 0.75, 2.1, 0.1, 30]])]],
  pieghe: [5, 420, 420, [...['gom45', 'gom90', 'gom130', 'uovo', 'suG'].map((p) => [`${p} fuori`, 'tu', p, [-90, 0.08, 1.0, 0.1, 34, 'g0']]), ...['gom45', 'gom90', 'gom130', 'uovo', 'suG'].map((p) => [`${p} davanti`, 'tu', p, [190, 0.08, 1.0, 0.15, 34, 'g0']]), ...['sci', 'gin60', 'gin90', 'uovo', 'curva'].map((p) => [`${p} ginocchia lato`, 'tu', p, [-80, 0.5, 1.5, 0.08, 30]]), ...['sci', 'gin60', 'gin90', 'uovo', 'curva'].map((p) => [`${p} ginocchia dietro`, 'tu', p, [-20, 0.5, 1.5, 0.12, 30]])]],
  omeri: [5, 420, 420, [[-90, 'fuori'], [185, 'davanti'], [-20, 'dietro']].flatMap(([az, n]) => ['gom45', 'sci', 'uovo', 'suG', 'stella'].map((p) => [`${p} ${n}`, 'tu', p, [az, -0.05, 1.15, 0.18, 34, 'o0']]))],
  dorso: [4, 480, 480, [...['gom90', 'gom130', 'sci', 'curva'].map((p) => [`${p} dietro`, 'tu', p, [-15, 0.02, 1.0, 0.1, 34, 'g0']]), ...['gin60', 'uovo', 'gom90', 'sci'].map((p) => [`${p} intero`, 'tu', p, [-25, 0.85, 3.2, 0.12, 34]])]],
  stacco: [6, 330, 420, [40, 150].flatMap((a) => [0.12, 0.2, 0.42, 0.62, 0.8, 1].map((u) => [`u ${u}`, 'tu', `s:${u}`, [a, 0.85, 4.3, 0.12, 30]]))],
  vita: [4, 420, 420, [...['uovo', 'grab', 'sci', 'curva'].map((p) => [`${p} vita davanti`, 'tu', p, [150, 0.72, 1.3, 0.25, 30]]), ...['uovo', 'grab', 'sci', 'curva'].map((p) => [`${p} vita lato`, 'tu', p, [95, 0.72, 1.4, 0.15, 30]])]],
  casa: [3, 480, 640, [['tu 3/4', 'tu', 'sci', [145, 0.85, 3.4, 0.18, 30]], ['tu dietro (gioco)', 'tu', 'curva', [8, 0.95, 4.4, 0.35, 34]], ['maestro', 'maestro', 'sci', [200, 0.85, 3.4, 0.18, 30]]]],
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 800, height: 900 })
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && console.log(m.text().slice(0, 500))); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5424}/prove/studio.html`); await p.waitForFunction('window.pronto', { timeout: 120000, polling: 200 })
  if (process.env.DIMMI) console.log(JSON.stringify(await p.evaluate(process.env.DIMMI)))
  for (const n of voglio.length ? voglio : Object.keys(FOGLI)) {
    const [col, w, h, celle] = FOGLI[n]
    const u = await p.evaluate((c, k, w, h) => window.foglio(c, k, w, h), celle, col, w, h)
    writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`)
  }
} finally { await b.close() }
