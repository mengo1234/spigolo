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
const VISTE = {
  pose: (s, [y, d]) => [{ prop: { bruca: 1 } }, { prop: { gYaw: 1.1, gSu: 0.3 } }, { crolla: 0.3, v: 1 }, { crolla: 0.8, v: 1 }, { crolla: 3, v: 1 }, { crolla: 3, v: 7, andatura: 'galoppo', lato: -1, sangue: 1, ferita: [0.15, 0.95 * y / 1.15, 0.2, 0.3] }].map((q, i) => ({ et: `${s} ${i}`, specie: s, az: 20, rot: 90, d: d * 1.1, y: q.crolla ? y * 0.6 : y * 0.8, alzo: q.crolla ? 0.35 : 0.12, bx: q.v === 7 ? 1.2 : 0, ...q })),
  uccello: (s) => { const g = s === 'aquila' ? 1 : 0.42, c = { specie: s }, V = { aperte: 1, zampe: 0, diedro: 0.12 }; return [{ az: 0, rot: 0, d: 2.6, alto: 1.3, y: 1.3, prop: V, alzo: -0.25 }, { az: 20, rot: 0, d: 2.6, alto: 1.3, y: 1.3, prop: V, alzo: 0.5 }, { az: 150, rot: 0, d: 2.4, alto: 1.3, y: 1.3, prop: { ...V, batte: 1, w: 1.5 }, alzo: 0.1 }, { az: 40, rot: 0, d: 2.4, alto: 1.3, y: 1.3, prop: { ...V, batte: 1, w: 4.6 }, alzo: 0.1 }, { az: 0, rot: 60, d: 1.35, y: 0.28, prop: { aperte: 0, zampe: 1, becca: s === 'aquila' ? 0.75 : 0.35 }, alzo: 0.1 }, { az: 0, rot: 90, d: 0.62, y: 0.42, bx: 0.22, prop: { aperte: 0, zampe: 1, becca: s === 'aquila' ? 0.75 : 0.35 }, alzo: 0.05 }].map((q, i) => ({ ...c, ...q, d: q.d * g, y: i < 4 ? 1.3 : q.y * g, bx: (q.bx ?? 0) * g, et: s + ' ' + i })) },
  testa: (s) => { const [y, bx, d] = TESTA[s] ?? [1, 0.6, 1]; return [0, 38, 80].map((az) => ({ et: `${s} testa ${az}`, specie: s, az, rot: 90, d, y, bx, alzo: 0.05, fov: 34 })) },
  giro: (s, [y, d]) => [[0, 90], [-35, 90], [-90, 90], [90, 90], [145, 90], [-52, 90]].map(([az, rot], i) => ({ et: `${s} ${az}`, specie: s, az: i === 2 ? 90 : i === 3 ? -90 : i === 1 ? 40 : i === 4 ? -40 : az + 95, rot, d: i === 5 ? d * 0.40 : d, y: i === 5 ? y * (T[s] ?? 1.5) : y, bx: i === 5 ? y * 0.75 : 0 })),
  profilo: (s, [y, d]) => [0, 35].map((az) => ({ et: s, specie: s, az, rot: 90, d: d * 1.05, y })),
  moto: (s, [y, d]) => [['passo', 1.1], ['trotto', 3], ['galoppo', 9], ['balzi', 8]].flatMap(([a, v]) => [0.05, 0.3, 0.55, 0.8].map((fase) => ({ et: `${a} ${fase}`, specie: s, az: 0, rot: 90, d: d * 1.15, y, v: v * Math.sqrt(y), andatura: a, fase }))),
}
const celle = chi.split(',').flatMap((s) => VISTE[vista](s, M[s])), col = vista === 'giro' || vista === 'uccello' || vista === 'pose' ? 3 : Math.min(4, celle.length), w = +(process.env.L ?? 560), h = +(process.env.A ?? 440)
const u = await p.evaluate((c, col, w, h) => foglio(c, col, w, h), celle, col, w, h); writeFileSync(file, Buffer.from(u.split(',')[1], 'base64')); await b.close()
