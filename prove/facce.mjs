// node prove/facce.mjs cartella [foglio ...]  → i volti di chi incontri, da vicino (server acceso; PORTA per cambiare porta)
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const [cartella = 'volti', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const CAST = ['toni', 'greta', 'volpe', 'sepp', 'cardamone', 'milo', 'fumagalli'], P = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5']
const FOGLI = {
  cast: [4, 400, 440, CAST.map((c) => [c, 180])], lato: [4, 400, 440, CAST.map((c) => [c, 125])], passanti: [6, 330, 380, [...P.map((c) => [c, 180]), ...P.map((c) => [c, 130])]],
  mosse: [5, 330, 380, ['toni', 'greta', 'volpe'].flatMap((c) => [{ apri: 0.7 }, { stretta: 1, apri: 0.25 }, { sorriso: 1, sopracciglia: 0.5 }, { palpebre: 1 }, { rabbia: 1, broncio: 1, guardaX: 0.8 }].map((m) => [c, 180, m]))],
  risata: [4, 400, 420, ['greta', 'volpe', 'milo', 'p1'].map((c) => [c, 180, { apri: 0.5, sorriso: 1.2 }]).concat(['greta', 'volpe', 'milo', 'p1'].map((c) => [c, 140, { apri: 0.35, sorriso: 1 }]))],
  bocca: [4, 400, 300, ['greta', 'volpe', 'milo', 'p1'].map((c) => [c, 180, { apri: 0.5, sorriso: 1.2 }, null, [0.6, 0.02, 14, -0.115]]).concat(['greta', 'volpe', 'milo', 'p1'].map((c) => [c, 145, { apri: 0.35, sorriso: 0.6 }, null, [0.6, 0.02, 14, -0.115]]))],
  occhi: [4, 400, 210, ['toni', 'greta', 'sepp', 'p4'].flatMap((c) => [[180, {}], [140, { guardaX: 0.6 }], [205, { guardaX: -0.5, guardaY: 0.4 }], [165, { palpebre: 0.35, guardaY: -0.5 }]].map(([a, m]) => [c, a, m, null, [0.5, 0.02, 13, -0.034]]))],
  barbe: [4, 400, 400, ['toni', 'sepp', 'p5', 'fumagalli', 'milo', 'cardamone', 'p3', 'rudi'].map((c, i) => [c, i % 2 ? 125 : 150, { apri: 0.2 }, null, [0.7, 0.03, 20, -0.075]])],
  busto: [4, 400, 520, CAST.map((c) => [c, 160, {}, {}, [2.6, 0.06, 30, -0.42]])],
}
const N = ['parla', 'spiega', 'mostra', 'indica', 'saluta', 'aiuto', 'spalle', 'pugno', 'accusa', 'fianchi', 'conserte', 'petto', 'calma', 'dito', 'testa', 'gratta', 'freddo', 'applaude', 'abbraccia', 'beve', 'filma', 'orologio', 'ride', 'spinta', 'raccoglie', 'lancio', 'getta', 'cartina']
const vicino = ([c, a], i) => [c, { bastoni: 'no' }, null, i % 3 ? null : 'Allora, andiamo', [1.05, 0.03, 26, 1.62, 1], a] // testa e spalle di chi parla, coi capelli veri
const COSE = { beve: 'boccale', filma: 'telecamera', lancio: 'palla', cartina: 'cartina' }
const AZIONI = {
  sguardi: [3, 560, 560, ['toni', 'greta', 'p0', 'volpe', 'sepp', 'p1'].map((c, i) => [c, { bastoni: 'no', umore: { sorriso: i % 2 ? .72 : .12 } }, null, i > 2 ? 'Vieni, ti aspetto su!' : null, [.87, .026, 23, 1.63, 1], [169, 193, 159, 151, 185, 171][i]])],
  luca: [2, 650, 625, [180,126,205,172].map((angolo,i) => ['p0', { bastoni:'no' }, null, i > 1 ? 'Sali, ti aspetto su!' : null, [.87, .026, 23, 1.63, 1], angolo])],
  gesti: [7, 260, 340, N.map((n, i) => [CAST[i % 7], { cosa: COSE[n], bastoni: 'no', umore: /pugno|accusa|spinta|getta|lancio/.test(n) ? { rabbia: 1 } : /abbraccia|applaude|saluta/.test(n) ? { sorriso: 1 } : {} }, { nome: n, dura: 2, t: n === 'spinta' ? 1.2 : n === 'lancio' ? 0.8 : n === 'getta' ? 0.7 : 1.05, v: 0.7 }])],
  chiome: [5, 380, 400, [['toni', 165], ['toni', 100], ['greta', 160], ['greta', 60], ['volpe', 130], ['sepp', 160], ['cardamone', 165], ['cardamone', 60], ['milo', 150], ['fumagalli', 165]].map(vicino)],
  chiome2: [5, 380, 400, [['rudi', 160], ['p0', 130], ['p1', 160], ['p1', 40], ['p2', 160], ['p3', 160], ['p4', 160], ['p4', 60], ['p5', 160], ['p5', 60]].map(vicino)],
  figura: [7, 260, 420, CAST.map((c) => [c, { bastoni: 'no' }, { nome: 'parla', dura: 9, t: 1.2 }, null, [3.6, 0.04, 34, 0.95], 155])],
  gente: [7, 260, 420, [...P, 'rudi'].map((c) => [c, { bastoni: 'no' }, { nome: 'parla', dura: 9, t: 1.2 }, null, [3.6, 0.04, 34, 0.95], 155])],
  giacca: [3, 700, 800, [['volpe', 'dito', 172], ['milo', 'spiega', 172], ['p0', 'parla', 215]].map(([c, n, a]) => [c, { bastoni: 'no' }, { nome: n, dura: 2, t: 1.05, v: .3 }, null, [1.45, 0.03, 36, 1.22], a])],
  gomito: [3, 640, 640, [['volpe', 'dito', 172], ['volpe', 'dito', 205], ['toni', 'parla', 185]].map(([c, n, a]) => [c, { bastoni: 'no' }, { nome: n, dura: 2, t: 1.05, v: .3 }, null, [1.35, 0.03, 30, 1.32], a])],
  berretto: [4, 480, 480, [['volpe', 172], ['volpe', 130], ['volpe', 60], ['fumagalli', 150]].map(([c, a]) => [c, { bastoni: 'no' }, null, null, [.95, 0.05, 26, 1.66, 1], a])],
  mani: [4, 480, 480, [['volpe', 'cartina', 'cartina', 1.05, 150, [-0.2, -0.03, 0], 1.3, 0.1, 15], ['volpe', 'cartina', 'cartina', 1.05, 35, [-0.22, -0.03, 0], 1.3, 0.9, 13], ['volpe', 'cartina', 'cartina', 1.05, 90, [0.22, -0.03, 0], 1.3, 0.3, 13], ['volpe', 'cartina', 'cartina', 1.05, 180, [0, 0, 0], 1.5, 0.1, 26],
    ['volpe', 'parla', 'boccale', 1.2, 175, [0, 0.01, 0], 1.3, 0.15, 12], ['volpe', 'parla', 'boccale', 1.2, 235, [0, 0.01, 0], 1.3, 0.35, 12], ['volpe', 'beve', 'thermos', 0.3, 170, [0, 0.02, 0], 1.3, 0.1, 13], ['volpe', 'beve', 'thermos', 0.3, 110, [0, 0.02, 0], 1.3, 0.2, 13]].map(([c, n, o, t, a, p, d, z, f]) => [c, { cosa: o, bastoni: 'no' }, { nome: n, dura: 2, t, v: 0.3 }, null, [d, z, f, 1.2, 'cosa', p], a])],
  sorso: [4, 480, 480, [['volpe', 'boccale', 172], ['volpe', 'boccale', 95], ['p1', 'boccale', 265], ['cardamone', 'boccale', 215], ['volpe', 'thermos', 172], ['volpe', 'thermos', 95], ['p1', 'thermos', 265], ['toni', 'thermos', 215]].map(([c, o, a]) => [c, { cosa: o, bastoni: 'no' }, { nome: 'beve', dura: 2.4, t: 1.35, v: 0.3 }, null, [1.45, 0.02, 14, 1.5, 1], a])],
  piumino: [2, 900, 900, [['toni', 'parla'], ['sepp', 'parla']].map(([c, n]) => [c, { bastoni: 'no' }, { nome: n, dura: 2, t: 1.05 }, null, [1.2, 0.03, 34, 1.2], 172])],
  vestiti: [4, 480, 600, [['toni', 'accusa'], ['volpe', 'dito'], ['milo', 'spiega'], ['sepp', 'fianchi'], ['p1', 'parla'], ['cardamone', 'fianchi'], ['p0', 'spiega'], ['p3', 'parla']].map(([c, n]) => [c, { bastoni: 'no' }, { nome: n, dura: 2, t: 1.05, v: 0.3 }, null, [1.75, 0.03, 36, 1.24], 172])],
  prese: [4, 480, 480, [['cardamone', 'beve', 'boccale', 1.05, 172], ['cardamone', 'parla', 'boccale', 1.2, 165, 1.22], ['cardamone', 'beve', 'boccale', 1.05, 225], ['toni', 'beve', undefined, 1.05, 200], ['p3', 'cartina', 'cartina', 1.05, 172, 1.28], ['p3', 'cartina', 'cartina', 1.6, 235, 1.28], ['cardamone', 'parla', 'boccale', 1.2, 240, 1.22], ['p1', 'cartina', 'cartina', 1.05, 200, 1.2]].map(([c, n, o, t, a, y]) => [c, { cosa: o, bastoni: 'no' }, { nome: n, dura: 2, t, v: 0.3 }, null, y ? [1.25, 0.05, 36, y] : [1.05, 0.03, 34, 1.5, 1], a])],
  vicino: [4, 450, 450, [['toni', 'accusa'], ['greta', 'spiega'], ['volpe', 'dito'], ['sepp', 'saluta'], ['milo', 'filma'], ['p3', 'cartina'], ['p1', 'calma'], ['cardamone', 'beve']].map(([c, n]) => [c, { cosa: COSE[n], bastoni: 'no' }, { nome: n, dura: 2, t: 1.05, v: 0.3 }, 'Allora, andiamo', [1.75, 0.03, 36, 1.42], 172])],
  colli: [4, 400, 330, [['p3', { fa: 'seduto' }], ['p3', {}], ['greta', { fa: 'seduto' }], ['greta', {}], ['toni', { fa: 'seduto' }], ['p1', { fa: 'seduto' }], ['cardamone', {}], ['volpe', { fa: 'scia', spigolo: 45 }]].map(([c, q], i) => [c, { ...q, bastoni: 'no' }, { nome: i % 2 ? 'nega' : 'parla', dura: 3, t: 1.1 }, 'Ahi', q.fa === 'seduto' ? [2.1, 0.03, 34, 0.75] : [1.5, 0.03, 34, 1.45], 165])],
  corpi: [4, 330, 360, [['fumagalli', { fa: 'seduto', umore: { triste: 1 } }], ['volpe', { fa: 'scia', bastoni: 'mano', spigolo: 40 }], ['milo', { fa: 'scia', bastoni: 'mano', uovo: true }], ['sepp', { fa: 'caduto', bastoni: 'mano' }, { nome: 'parla', t: 1.2 }]].map(([a, b, c]) => [a, b, c, null, null, 150])],
}
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 240000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 800, height: 900 })
  p.on('console', (m) => ['error', 'warn'].includes(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.text().slice(0, 900))); p.on('pageerror', (e) => console.log('ERR', e.message))
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5424}/prove/facce.html${process.env.STUDIO ? '?studio' : process.env.TUTA ? '?tuta' : ''}`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  for (const n of voglio.length ? voglio : Object.keys({ ...FOGLI, ...AZIONI })) {
    if (AZIONI[n]) { const [col, w, h, celle] = AZIONI[n], u = await p.evaluate((c, k, w, h) => window.azioni(c, k, w, h), celle, col, w, h); writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`); continue }
    const [col, w, h, celle] = FOGLI[n], u = await p.evaluate((c, k, w, h) => window.foglio(c, k, w, h), celle, col, w, h); writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`${dir}/${n}.jpg`) }
} finally { await b.close() }
