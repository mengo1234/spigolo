// I sedili nel gioco vero, su una cabina e una seggiola in linea: node …/turno-pc.mjs <tema> --minuti 5 -- node prove/sedili-partita.mjs [cabina seggiola]
// Dentro con la gente, fuori a 10 e 40 m, e appena prima e appena dopo il cambio di forma. Poi quanto costano i veicoli, con e senza.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, dir = join(E.USCITE || 'prove/uscite', 'sedili-partita'), livello = E.LIVELLO || 'ultra', chiesti = process.argv.slice(2), t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', errori = []; mkdirSync(dir, { recursive: true })
// da dove e verso dove, nelle coordinate del veicolo; oppure la distanza da fuori, di tre quarti
const VISTE = {
  cabina: { dentro: [[0.45, -2.0, -0.55], [-0.1, -2.9, 0.8], 70], seduto: [[0.27, -2.55, -0.3], [0, -2.75, 0.95], 72], 'fuori-3': [3, 46], 'fuori-10': [10, 24], 'fuori-40': [40, 6.5], 'prima-del-cambio': [91, 3], 'dopo-il-cambio': [99, 2.76] },
  seggiola: { 'dietro-3': [[1.6, -1.9, -3.4], [0, -2.6, 0], 52], 'dietro-1': [[0.5, -2.1, -1.5], [0.1, -2.6, -0.3], 52], 'dietro-10': [[4, -1.4, -9.2], [0, -2.5, 0], 22], 'dietro-40': [[13, 0, -37.8], [0, -2.4, 0], 6.5] },
}
// senza PORTA il gioco lo serve lei
const server = E.PORTA ? null : await createServer({ server: { port: 5483, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await server?.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
let foto = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: 1600, height: 900 }); p.on('pageerror', (e) => errori.push(e.message.slice(0, 400))); p.on('console', (m) => { if (/VALIDATE_STATUS|GL_INVALID|ERROR:/.test(m.text())) errori.push(m.text().slice(0, 400)) })
  await p.goto(`http://127.0.0.1:${E.PORTA || 5483}/?edifici=${livello}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 }); await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => p.evaluate(() => document.body.classList.remove('sipario')))
  await p.evaluate(async (livello) => {
    const sc = window.__s.scena, M = sc.ap, T3 = sc.c.position.constructor, aspetta = (ms) => new Promise((r) => setTimeout(r, ms)), finito = () => window.__fabbrica?.finito() ?? aspetta(2500); window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {}; sc.tu.gruppo.visible = false; sc.bloccaQualita = true; sc.scegli(livello); await sc.finitura.prepara()
    let imp, qui, TM = 3; const c = sc.c, fermo = () => { for (const i of M.impianti) i.tempo = i.__t ??= i.tempo }
    const metti = async (P, T, fov, giri = 3) => { c.position.copy(P); c.up.set(0, 1, 0); c.fov = fov; c.near = 0.05; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(T); c.updateMatrixWorld(true); for (let i = 0; i < giri || (M.boschi?.coda?.length && i < 300); i++) { fermo(); M.aggiorna(c, { x: P.x, y: P.y, z: P.z }, TM) } }
    // il veicolo di quel posto, dopo ogni aggiornamento: intero o sagoma
    const cerca = () => { let m = null; for (const [o, intero] of [[imp.veicoli[0], true], ...imp.leggeri.filter(Boolean).slice(0, 2).map((o) => [o, false])]) for (let i = 0; i < o.count; i++) { const M4 = c.matrix.clone(); o.getMatrixAt(i, M4); const e = M4.elements, d = Math.hypot(e[12] - qui.x, e[13] - qui.y, e[14] - qui.z); if (!m || d < m.d) m = { d, M4, intero } } return m }
    window.__vai = async (tipo) => {
      imp = tipo === 'cabina' ? M.impianti.find((i) => i.tipo === 'cabinovia') : M.impianti.find((i) => i.nome === 'Saxner') ?? M.impianti.find((i) => i.tipo !== 'cabinovia' && i.posti >= 6); const s = imp.L * 0.4, [x, z] = imp.punto(s), y = imp.quota(s)
      M.prepara(x, z); await M.pronto; M.prepara(x, z); await finito(); for (let k = 0; k < 40 && !(imp.gente.length && imp.vivi); k++) await aspetta(250)
      await metti(new T3(x + 14, y, z + 14), new T3(x, y - 2, z), 80, 6)
      // il più vicino con gente a bordo
      let m = null; for (const g of imp.gente) for (let i = 0; i < g.count; i++) { const M4 = c.matrix.clone(); g.getMatrixAt(i, M4); const e = M4.elements, d = Math.hypot(e[12] - x, e[14] - z); if (!m || d < m.d) m = { d, e: [...e], q: imp.gente.indexOf(g) } }
      if (!m) return null; qui = new T3(m.e[12], m.e[13], m.e[14]); return { nome: imp.nome, posti: imp.posti, gente: m.q, d: +m.d.toFixed(1) }
    }
    window.__foto = async (v, misura) => {
      const lontana = typeof v[0] === 'number', D = v[0]; let P, T
      for (let g = 0; g < 3; g++) { const m = cerca(), R = m && m.d < 6 ? m.M4 : c.matrix.clone().setPosition(qui); if (lontana) { P = new T3(0.38 * D, -1.6, 0.92 * D); T = new T3(0, -2.4, 0) } else { P = new T3(...v[0]); T = new T3(...v[1]) } P.applyMatrix4(R); T.applyMatrix4(R); if (lontana || D[2] < -3) P.y = Math.max(P.y, M.altezza(P.x, P.z) + 1.5); await metti(P, T, v.at(-1)) }
      await finito(); sc.meteoAp?.fiocchi?.u.uCorsa.value.set(0, 0, 0); for (let i = 0; i < 4; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await aspetta(30) } sc.ritrae(); const m = cerca(), o = { foto: sc.r.domElement.toDataURL('image/jpeg', 0.92), intero: m?.intero, scarto: m && +m.d.toFixed(2), persa: sc.r.getContext().isContextLost() }
      if (misura) { const gl = sc.r.getContext(), px = new Uint8Array(4), O = [...imp.veicoli, ...(imp.ante ?? []), ...imp.leggeri].filter((q) => q?.visible), giro = (si) => { for (const q of O) q.visible = si; sc.r.shadowMap.needsUpdate = true; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }, me = (a) => a.sort((x, y) => x - y)[a.length >> 1], S = [], C = []; giro(true); giro(false); for (let i = 0; i < misura; i++) { C.push(giro(true)); S.push(giro(false)); if (i % 6 === 5) await aspetta(1) } for (const q of O) q.visible = true; o.ms = [+me(C).toFixed(2), +(me(C) - me(S)).toFixed(2)] }
      return o
    }
  }, livello); await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)), .schermo, .schermo * { visibility: hidden !important }' }); console.log('gioco pronto', ora())
  for (const tipo of chiesti.length ? chiesti : ['cabina', 'seggiola']) {
    const q = await p.evaluate((t) => window.__vai(t), tipo); console.log(tipo, JSON.stringify(q)); if (!q) { errori.push(tipo + ': nessuno a bordo'); continue }
    for (const [n, v] of Object.entries(VISTE[tipo])) { const r = await p.evaluate((v, k) => window.__foto(v, k), v, /^dentro|-10$|-40$|dietro-3/.test(n) ? 24 : 0); writeFileSync(join(dir, `${tipo}-${n}.jpg`), Buffer.from(r.foto.split(',')[1], 'base64')); foto++
      console.log(tipo, n, r.intero ? 'intera' : 'sagoma', 'scarto', r.scarto, r.ms ? `fotogramma ${r.ms[0]} ms, veicoli ${r.ms[1]} ms` : '', ora()); if (r.persa) errori.push('scheda persa a ' + n); if (n === 'prima-del-cambio' && !r.intero || n === 'dopo-il-cambio' && r.intero) errori.push(n + ': forma sbagliata') }
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close(); await server?.close() }
console.log(`${foto} foto, errori: ${errori.length ? '\n' + [...new Set(errori)].join('\n') : 0}, ${ora()}`); process.exit(errori.length ? 1 : 0)
