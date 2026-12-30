// Una partita sola per i sedili, tre gazebi e il fumo: node …/turno-pc.mjs <tema> --minuti 6 -- node prove/rifiniture-partita.mjs [cabina seggiola gazebi fumo]
// Dentro con la gente, fuori a 10 e 40 m, e appena prima e appena dopo il cambio di forma. Poi quanto costano i veicoli, con e senza.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, dir = join(E.USCITE || 'prove/uscite', 'rifiniture-partita'), livello = E.LIVELLO || 'ultra', chiesti = process.argv.slice(2), t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', errori = []; mkdirSync(dir, { recursive: true })
// da dove e verso dove, nelle coordinate del veicolo; oppure la distanza da fuori, di tre quarti
const VISTE = {
  cabina: { dentro: [[0.45, -2.0, -0.55], [-0.1, -2.9, 0.8], 70], seduto: [[0.27, -2.55, -0.3], [0, -2.75, 0.95], 72], 'fuori-3': [3, 46], 'fuori-10': [10, 24], 'fuori-40': [40, 6.5], 'prima-del-cambio': [91, 3], 'dopo-il-cambio': [99, 2.76] },
  seggiola: { 'dietro-3': [[1.6, -1.9, -3.4], [0, -2.6, 0], 52], 'dietro-1': [[0.5, -2.1, -1.5], [0.1, -2.6, -0.3], 52], 'dietro-10': [[4, -1.4, -9.2], [0, -2.5, 0], 22], 'dietro-40': [[13, 0, -37.8], [0, -2.4, 0], 6.5] },
}
// senza PORTA il gioco lo serve lei
const server = E.PORTA ? null : await createServer({ server: { port: 5483, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await server?.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1500000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
const GAZEBI = E.GAZEBO ? [E.GAZEBO] : ['Jaufenalm', 'Pizzeria zum Sepp'], BANCO = { ordini: [[0.05, 1.62, 1.35], [0, 1.4, -1], 64], cliente: [[2.35, 1.55, 2.0], [0.75, 1.05, 0.7], 42], passo: [[1.2, 1.65, 5.5], [0, 1.3, 0], 55] }
const GIRI = +(E.GIRI ?? 16) // coppie di fotogrammi con e senza; sul Linux senza scheda grafica bastano 1: là si guarda solo che lo script giri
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
      M.prepara(x, z); await M.pronto; M.prepara(x, z); await finito(); imp.sempre = true; for (let k = 0; k < 480 && !(imp.gente.length && imp.vivi); k++) await aspetta(250) // sempre: tutti i veicoli pieni
      await metti(new T3(x + 14, y, z + 14), new T3(x, y - 2, z), 80, 6)
      // il più vicino con gente a bordo
      let m = null; for (const g of imp.gente) for (let i = 0; i < g.count; i++) { const M4 = c.matrix.clone(); g.getMatrixAt(i, M4); const e = M4.elements, d = Math.hypot(e[12] - x, e[14] - z); if (!m || d < m.d) m = { d, e: [...e], q: imp.gente.indexOf(g) } }
      if (!m) return { male: `squadre ${imp.gente.length}, in vista ${imp.gente.map((g) => g.count)}, veicoli ${imp.veicoli[0].count}, sagome ${imp.leggeri.map((g) => g?.count)}` }; qui = new T3(m.e[12], m.e[13], m.e[14]); return { nome: imp.nome, posti: imp.posti, gente: m.q, d: +m.d.toFixed(1) }
    }
    /** Quanto costano: O tutti insieme, poi ogni voce da sola. Un giro con e uno senza, alternati. */
    const pesa = async (voci, n) => { const gl = sc.r.getContext(), px = new Uint8Array(4), me = (a) => a.sort((x, y) => x - y)[a.length >> 1], R = {}, giro = () => { sc.r.shadowMap.needsUpdate = true; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }
      for (const [k, metti] of Object.entries(voci)) { const A = [], Z = []; metti(true); giro(); metti(false); giro(); for (let i = 0; i < n; i++) { metti(true); A.push(giro()); metti(false); Z.push(giro()); if (i % 6 === 5) await aspetta(1) } metti(true); R[k] = +(me(A) - me(Z)).toFixed(2); R.fotogramma ??= +me(A).toFixed(1) } return R }
    const ritrai = async () => { await finito(); sc.meteoAp?.fiocchi?.u.uCorsa.value.set(0, 0, 0); for (let i = 0; i < 4; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await aspetta(30) } sc.ritrae(); return sc.r.domElement.toDataURL('image/jpeg', 0.92) }
    /** Ogni altro pezzo visibile del gruppo, col suo nome e i suoi triangoli: abito e mani dell'oste, carte, attrezzi. */
    const figli = (G, noti) => Object.fromEntries(G.children.filter((o) => o.visible && !noti.includes(o)).map((o, i) => { let n = 0; o.traverseVisible((q) => { const g = q.geometry; if (g) n += Math.min(g.drawRange.count, g.index?.count ?? g.attributes.position?.count ?? 0) / 3 * (q.count ?? 1) }); return [`${i} ${o.name || o.material?.type || o.type} ${Math.round(n)}t`, (v) => { o.visible = v }] }))
    window.__gazebo = async (nome, viste, misura) => {
      const { Bancone, cercaPosti } = await import('/src/bancone.js'), B = window.__B ??= new Bancone(M, cercaPosti(M, {})), k = M.case.find((o) => o.n === nome), q = k && B.posti.find((o) => o.c === k); if (!q) return null
      M.prepara(...k.p); await M.pronto; M.prepara(...k.p); await finito(); B.verifica(q); B.pronta = -1; B.sposta(q); const X = q.x + Math.sin(q.rot) * 2, Z = q.z + Math.cos(q.rot) * 2, t = performance.now(), passo = () => { M.persone?.passo(1 / 30, c, { x: X, y: q.visto, z: Z }); B.passo(1 / 30, X, Z, { segno: false }) }
      while ((B.pronta < 0 || !B.oste.gruppo?.pronto) && performance.now() - t < 45000) { c.position.set(X, q.visto + 1.6, Z); c.updateMatrixWorld(true); passo(); await aspetta(20) } B.fai('aspetta'); const { GRADINI } = await import('/src/gradini-armi.js'); GRADINI.gazebi = true; for (const da = performance.now(); !B.dentro.geometry.userData.gradini && performance.now() - da < 20000;) await aspetta(100); const G = B.G, w = (v) => G.localToWorld(new T3(...v)), o = { oste: !!B.oste.gruppo?.pronto, foto: {} }; G.updateMatrixWorld(true)
      for (const [n, v] of Object.entries(viste)) { await metti(w(v[0]), w(v[1]), v[2]); const Q = M.persone, f = Q.fretta, da = performance.now(); Q.fretta = true; for (let i = 0; performance.now() - da < 12000 && (i < 30 || !B.oste.vicino); i++) { passo(); await aspetta(5) } Q.fretta = f; o.foto[n] = await ritrai(); if (B.dentro.geometry.userData.gradini) { GRADINI.gazebi = false; o.foto[n + '-intero'] = await ritrai(); GRADINI.gazebi = true } o.gradini = B.dentro.geometry.userData.gradini?.map((q) => q[1] / 3); if ((n === 'ordini' || n === 'passo') && misura) (o.ms ??= {})[n] = await pesa({ 'intero meno leggero': (v) => { GRADINI.gazebi = !v }, niente: () => {}, gazebo: (v) => { G.visible = v }, 'gazebo ancora': (v) => { G.visible = v }, casa: (v) => { B.casa.visible = v }, merce: (v) => { B.dentro.visible = v }, ...(n === 'ordini' ? figli(G, [B.casa, B.dentro, B.vetri]) : {}), 'ombra casa': (v) => { B.casa.castShadow = v }, 'ombra merce': (v) => { B.dentro.castShadow = v }, vetri: (v) => { B.vetri.visible = v } }, misura) }
      if (o.ms) o.ms.gradini = o.gradini; G.visible = false; return o
    }
    /** La nube sulla neve dove sta l'ultimo gazebo: da dieci metri e a due passi. */
    window.__fumo = async (misura) => {
      const { Cortina, CORTINA } = await import('/src/cortina.js'), P = window.__B.G.localToWorld(new T3(0, 0, 9)), alt = (x, z) => M.altezza(x, z), N = new Cortina(M.scena, alt), q = { x: P.x, y: alt(P.x, P.z) + 0.03, z: P.z }; N.vento = () => [1.2, 0.3]; const o = { foto: {} }
      for (let k = 0; k < 7 * 60; k++) { if (k < CORTINA.dura * 60) N.soffia(q, 1 / 60, 1, 0); N.passo(1 / 60) }
      for (const [n, d] of [['da-dieci', 10], ['a-tre', 3]]) { const x = P.x + d * 0.6, z = P.z + d * 0.8; await metti(new T3(x, alt(x, z) + 1.65, z), new T3(P.x, q.y + 1.1, P.z), 60); o.foto[n] = await ritrai(); o[n] = await pesa({ fumo: (v) => { N.m.visible = v } }, misura) } N.spegni(); return o
    }
    /** Da lontano, di tre quarti: il punto da cui fra l'occhio e la cabina non ci sono abeti né dossi. */
    const libera = (D, R) => { let meglio = 1e9, P = null; for (const su of [0, 0.15, 0.3]) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, L = new T3(Math.sin(a) * D * (1 - su * 0.3), su * D - 1.6, Math.cos(a) * D * (1 - su * 0.3)); if (Math.abs(Math.cos(a)) < 0.7 || Math.abs(Math.sin(a)) < 0.2) continue; const w = L.clone().applyMatrix4(R); let m = su * 3; for (let t = 0; t < 0.95; t += 0.04) { const X = w.x + (qui.x - w.x) * t, Z = w.z + (qui.z - w.z) * t, y = w.y + (qui.y - 2.4 - w.y) * t - M.altezza(X, Z); if (y < 1.5) m += 50; else if (y < 26) m += 4 * M.coperto(X, Z) } if (m < meglio) { meglio = m; P = L } } return P }
    window.__foto = async (v, misura) => {
      const lontana = typeof v[0] === 'number', D = v[0]; let P, T
      for (let g = 0; g < 3; g++) { const m = cerca(), R = m && m.d < 6 ? m.M4 : c.matrix.clone().setPosition(qui); if (lontana) { P = D > 20 ? libera(D, R) : new T3(0.38 * D, -1.6, 0.92 * D); T = new T3(0, -2.4, 0) } else { P = new T3(...v[0]); T = new T3(...v[1]) } P.applyMatrix4(R); T.applyMatrix4(R); if (lontana || D[2] < -3) P.y = Math.max(P.y, M.altezza(P.x, P.z) + 1.5); await metti(P, T, v.at(-1)) }
      await finito(); sc.meteoAp?.fiocchi?.u.uCorsa.value.set(0, 0, 0); for (let i = 0; i < 4; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await aspetta(30) } sc.ritrae(); const m = cerca(), o = { foto: sc.r.domElement.toDataURL('image/jpeg', 0.92), intero: m?.intero, scarto: m && +m.d.toFixed(2), persa: sc.r.getContext().isContextLost() }
      if (misura) { const gl = sc.r.getContext(), px = new Uint8Array(4), O = [...imp.veicoli, ...(imp.ante ?? []), ...imp.leggeri].filter((q) => q?.visible), giro = (si) => { for (const q of O) q.visible = si; sc.r.shadowMap.needsUpdate = true; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }, me = (a) => a.sort((x, y) => x - y)[a.length >> 1], S = [], C = []; giro(true); giro(false); for (let i = 0; i < misura; i++) { C.push(giro(true)); S.push(giro(false)); if (i % 6 === 5) await aspetta(1) } for (const q of O) q.visible = true; o.ms = [+me(C).toFixed(2), +(me(C) - me(S)).toFixed(2)] }
      return o
    }
  }, livello); await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)), .schermo, .schermo * { visibility: hidden !important }' }); console.log('gioco pronto', ora())
  const salva = (n, f) => { writeFileSync(join(dir, n + '.jpg'), Buffer.from(f.split(',')[1], 'base64')); foto++ }, vuole = (n) => !chiesti.length || chiesti.includes(n)
  for (const tipo of ['cabina', 'seggiola'].filter(vuole)) {
    const q = await p.evaluate((t) => window.__vai(t), tipo); console.log(tipo, JSON.stringify(q)); if (q.male) { errori.push(tipo + ': nessuno a bordo'); continue }
    for (const [n, v] of Object.entries(VISTE[tipo])) { if (!E.TUTTE && /seduto|fuori-3|dietro-3|dietro-1$/.test(n)) continue; const r = await p.evaluate((v, k) => window.__foto(v, k), v, /^dentro|-10$|-40$|dietro-3/.test(n) ? GIRI : 0); writeFileSync(join(dir, `${tipo}-${n}.jpg`), Buffer.from(r.foto.split(',')[1], 'base64')); foto++
      console.log(tipo, n, r.intero ? 'intera' : 'sagoma', 'scarto', r.scarto, r.ms ? `fotogramma ${r.ms[0]} ms, veicoli ${r.ms[1]} ms` : '', ora()); if (r.persa) errori.push('scheda persa a ' + n); if (n === 'prima-del-cambio' && !r.intero || n === 'dopo-il-cambio' && r.intero) errori.push(n + ': forma sbagliata') }
  }
  if (vuole('gazebi') || vuole('fumo')) for (const [i, nome] of (vuole('gazebi') ? GAZEBI : GAZEBI.slice(0, 1)).entries()) { const r = await p.evaluate((n, v, m) => window.__gazebo(n, v, m), nome, BANCO, GIRI); if (!r?.oste) errori.push(nome + ': oste non arrivato'); for (const [n, f] of Object.entries(r?.foto ?? {})) salva(`gazebo-${i}-${n}`, f); console.log(nome, 'ms', JSON.stringify(r?.ms), ora()) }
  if (vuole('fumo')) { const { foto: F, ...ms } = await p.evaluate((m) => window.__fumo(m), GIRI); for (const [n, f] of Object.entries(F)) salva('fumo-' + n, f); console.log('fumo ms', JSON.stringify(ms), ora()) }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close(); await server?.close() }
console.log(`${foto} foto, errori: ${errori.length ? '\n' + [...new Set(errori)].join('\n') : 0}, ${ora()}`); process.exit(errori.length ? 1 : 0)
