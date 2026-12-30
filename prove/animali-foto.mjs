// node prove/animali-foto.mjs file.jpg specie[,specie] [vista]   (server acceso): fogli di primi piani con la luce del gioco
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname } from 'node:path'
const [, , file = 'prove/uscite/animali.jpg', chi = 'cervo', vista = 'giro'] = process.argv, PORTA = process.env.PORTA ?? 5410; mkdirSync(dirname(file), { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/404|GPU stall|non-indexed/.test(m.text()) && console.log(m.text().slice(0, 1200)))
await p.goto(`http://127.0.0.1:${PORTA}/prove/animali.html`); await p.waitForFunction('window.pronto', { timeout: 40000 })
const UNO = process.env.UNO, M = { cervo: [1.15, 3.9], cerva: [0.9, 3], capriolo: [0.62, 2.2], camoscio: [0.65, 2.2], stambecco: [0.85, 3.0], volpe: [0.35, 1.4], lepre: [0.2, 0.9], marmotta: [0.15, 0.8], lupo: [0.6, 2.1], cane: [0.5, 1.8], aquila: [0.2, 3], gracchio: [0.1, 1] }
const T = {}
const TESTA = { cervo: [1.45, 1.0, 1.15], capriolo: [0.95, 0.56, 0.75], camoscio: [0.97, 0.62, 0.85], stambecco: [1.03, 0.75, 1.0], lupo: [0.84, 0.67, 0.8], volpe: [0.41, 0.34, 0.45], cane: [0.77, 0.6, 0.8], lepre: [0.23, 0.23, 0.38], marmotta: [0.17, 0.26, 0.36] }
const AZ = process.env.AZ, VISTE = {
  distanze: (s, [y, d]) => { const [ty, tx] = TESTA[s]; return (process.env.METRI?.split(',').map(Number) ?? [2, 5, 15]).map((m, i) => ({ et: `${s} ${m} m${process.env.NOTA ? ' · ' + process.env.NOTA : ''}`, specie: s, az: +(AZ ?? 40), rot: 90, d: m, y: i ? y : (ty + y) / 2, bx: i ? 0 : tx * 0.55, alzo: i ? 0.12 : 0.08, fov: i ? Math.min(52, 2 * Math.atan(d * 0.36 / m) * 57.3) : Math.min(46, Math.max(14, 2 * Math.atan(y * 0.95 / m) * 57.3)) })) },
  pose: (s, [y, d]) => [{ prop: { bruca: 1 } }, { prop: { gYaw: 1.1, gSu: 0.3 } }, { crolla: 0.3, v: 1 }, { crolla: 0.8, v: 1 }, { crolla: 3, v: 1 }, { crolla: 3, v: 2.5, andatura: 'galoppo', lato: -1, sangue: 1, ferita: [0.15, 0.95 * y / 1.15, 0.2, 0.3] }].map((q, i) => ({ et: `${s} ${i}`, specie: s, az: 20, rot: 90, d: d * 1.1, y: q.crolla ? y * 0.6 : y * 0.8, alzo: q.crolla ? 0.35 : 0.12, bx: q.v === 2.5 ? y * 1.6 : q.crolla ? y * 0.6 : 0, ...q })),
  piume: s => {
    const aq = s === 'aquila', scala = aq ? 1 : .42, terra = { aperte: 0, zampe: 1, t: 1.25, w: 1.25 }
    const volo = { aperte: 1, zampe: 0, t: 1.25, w: 1.25 }
    return [
      { az: 48, d: .31 * scala, y: aq ? .295 : .141, bz: aq ? .325 : .14, prop: { ...terra, becca: 0 } },
      aq ? { az: 165, alzo: 1.15, d: 2, alto: 2, y: 2, prop: { ...volo, indietro: .54 } }
        : { az: 82, d: .62, y: .115, bz: -.03, prop: { ...terra, becca: -.91 } },
      { az: 16, d: 2.7 * scala, alto: 1.3, y: 1.3, alzo: .62, prop: { ...volo, batte: .75, w: .25 } },
      { az: 11, d: 2.75 * scala, alto: 1.3, y: 1.3, alzo: .85, prop: volo },
    ].map((q, i) => ({ specie: s, et: s + ' ' + i, alzo: .06, ...q }))
  },
  uccello: (s) => { const g = s === 'aquila' ? 1 : 0.42, c = { specie: s }, V = { aperte: 1, zampe: 0, diedro: 0.12 }; return [{ az: 0, rot: 0, d: 2.6, alto: 1.3, y: 1.3, prop: V, alzo: -0.25 }, { az: 20, rot: 0, d: 2.6, alto: 1.3, y: 1.3, prop: V, alzo: 0.5 }, { az: 150, rot: 0, d: 2.4, alto: 1.3, y: 1.3, prop: { ...V, batte: 1, w: 1.5 }, alzo: 0.1 }, { az: 40, rot: 0, d: 2.4, alto: 1.3, y: 1.3, prop: { ...V, batte: 1, w: 4.6 }, alzo: 0.1 }, { az: 0, rot: 60, d: 1.35, y: 0.28, prop: { aperte: 0, zampe: 1, becca: s === 'aquila' ? 0.75 : 0.35 }, alzo: 0.1 }, { az: 0, rot: 90, d: 0.62, y: 0.42, bx: 0.22, prop: { aperte: 0, zampe: 1, becca: s === 'aquila' ? 0.75 : 0.35 }, alzo: 0.05 }].map((q, i) => ({ ...c, ...q, d: q.d * g, y: i < 4 ? 1.3 : q.y * g, bx: (q.bx ?? 0) * g, et: s + ' ' + i })) },
  testa: (s) => { const [y, bx, d] = TESTA[s] ?? [1, 0.6, 1]; return [0, 38, 80].map((az) => ({ et: `${s} testa ${az}`, specie: s, az, rot: 90, d, y, bx, alzo: 0.05, fov: 34 })) },
  ululato: (s) => [[0, .81, .59], [.38, .86, .55], [.70, .92, .50], [1, .97, .44]].flatMap(([ulula, y, bx]) =>
    [0, 38].map(az => ({ et: s + ' · richiamo ' + Math.round(100 * ulula) + '%', specie: s, az, rot: 90, d: .92, y, bx, alzo: .045, fov: 34, prop: { ulula, t: 1.25 } }))),
  fuga: (s, [y, d]) => [.04, .20, .36, .51, .67, .86].map(fase =>
    ({ et: s + ' · ' + fase, specie: s, az: 0, rot: 90, d: d * 1.35, y: y * .78, alzo: .035, fase, v: 13, andatura: 'galoppo', prop: { t: 1.25 } })),
  ringhio: (s) => { const [y, bx, d] = TESTA[s]; return [[0, 0, 0], [38, 0, 0], [0, 0.42, 1], [38, 0.42, 1], [80, 0.42, 1], [38, 0.8, 1], [20, 0.25, 0.6], [60, 0.25, 0.6]].map(([az, bocca, ringhio]) => ({ et: `${s} bocca ${bocca} ringhio ${ringhio}`, specie: s, az, rot: 90, d, y, bx, alzo: 0.05, fov: 34, prop: { bocca, ringhio } })) },
  agguato: (s, [y, d]) => [0.05, 0.3, 0.55, 0.8].flatMap((fase) => [0, 1].map((k) => ({ et: `${k ? 'agguato' : 'passo'} ${fase}`, specie: s, az: k ? 0 : 0, rot: 90, d: d * 1.05, y: y * 0.8, v: 1, andatura: k ? 'agguato' : 'passo', fase, prop: { agguato: k, accucciato: 0.35 * k, ringhio: 0.5 * k, bocca: 0.2 * k } }))),
  giro: (s, [y, d]) => [[0, 90], [-35, 90], [-90, 90], [90, 90], [145, 90], [-52, 90]].map(([az, rot], i) => ({ et: `${s} ${az}`, specie: s, az: i === 2 ? 90 : i === 3 ? -90 : i === 1 ? 40 : i === 4 ? -40 : az + 95, rot, d: i === 5 ? d * 0.40 : d, y: i === 5 ? y * (T[s] ?? 1.5) : y, bx: i === 5 ? y * 0.75 : 0 })),
  profilo: (s, [y, d]) => [0, 35].map((az) => ({ et: s, specie: s, az, rot: 90, d: d * 1.05, y })),
  moto: (s, [y, d]) => [['passo', 1.1], ['trotto', 3], ['galoppo', 9], ['balzi', 8]].flatMap(([a, v]) => [0.05, 0.3, 0.55, 0.8].map((fase) => ({ et: `${a} ${fase}`, specie: s, az: 0, rot: 90, d: d * 1.15, y, v: v * Math.sqrt(y), andatura: a, fase }))),
}
const celle = chi.split(',').flatMap((s) => VISTE[vista](s, M[s])), col = vista === 'giro' || vista === 'uccello' || vista === 'pose' ? 3 : Math.min(4, celle.length), w = +(process.env.L ?? 560), h = +(process.env.A ?? 440)
const u = await p.evaluate((c, col, w, h) => foglio(c, col, w, h), celle, col, w, h); writeFileSync(file, Buffer.from(u.split(',')[1], 'base64')); await b.close()
