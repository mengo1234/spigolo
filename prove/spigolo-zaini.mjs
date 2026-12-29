// Lo zaino di chi scia, da vicino: dietro, di tre quarti, di fianco e davanti; fermo, in curva e con le braccia larghe. In qualità leggera e ultra.
// CHROME=… PORTA=… USCITE=cartella node prove/spigolo-zaini.mjs <prima|dopo>
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = (process.env.USCITE ?? 'prove/uscite/zaino') + '/' + (process.argv[2] ?? 'dopo'); mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'default'}`, '--ignore-gpu-blocklist'] })
let male = 0; try {
  const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.message) }); p.on('console', (m) => { const t = m.text(); if (['error', 'warn', 'warning'].includes(m.type()) && !/404|GPU stall/.test(t)) { console.log(m.type(), t.slice(0, 400)); if (/shader|program/i.test(t)) male++ } })
  await p.evaluateOnNewDocument(() => { window.__gente = 'ultra'; let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5420}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 240000 })
  await p.evaluate(async () => {
    const { A, F, S, x0, y0, z0 } = window.palestra, C = A.corpi, K = await import('/src/persone-corpo.js'); await Promise.all([K.caricaTrame(), K.carica()]); for (const n of A.lista) A.spegni(n)
    window.chi = { cresta: [], lampo: [] }; for (const n of A.lista) { const c = F.corporatura(n.i, n.taglia); if (c.zaino) chi[c.zaino]?.push(n.i) }
    window.fila = async (i, q, mossa, sagoma) => {
      S.scegli(q); C.qualita(q); const n = A.lista.find((n) => n.i === i), w = 560, h = 640, f = document.createElement('canvas'), g = f.getContext('2d'); f.width = 4 * w; f.height = h; if (C.pronti.has(n)) { C.svesti(n); C.butta(C.pronti.get(n)) }
      A.parte(n, 0, 10, A.livello(n)); n.vivo = n.g.visible = true; Object.assign(n, { giu: 0, fai: 'riposa', vc: 8, v: 8, x: x0, z: z0, alto: 0, curva: 0, spinta: 0, plow: 0, frenata: 0 }); A.posa(n, x0, z0, 0); n.g.rotation.set(0, 0, 0); n.corpo.rotation.set(0, 0, 0); n.corpo.scale.x = 1
      n.maglie[0].morphTargetInfluences.fill(0); A.muovi(n, mossa === 'curva' ? .9 : 0, 0, 0, mossa === 'raccolto' ? .9 : 0); C.giro = 0; n.stoffa = F.corporatura(n.i, n.taglia); const t0 = performance.now(); await C.cuci(n); const ms = performance.now() - t0; await C.pronti.get(n).rifinisci(); for (let k = 0; k < 30; k++) { C.veste(n, n.stoffa, 1.6, 1 / 60); C.fine() } const z = n.corpoVero.zaini; if (sagoma) { C.svesti(n); n.maglie[0].parent.visible = true }
      for (const [j, [az, d, y]] of [[180, 1.75, 1.2], [140, 1.6, 1.22], [92, 1.75, 1.2], [25, 1.7, 1.2]].entries()) { const a = az * Math.PI / 180; S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.c.fov = 38; S.c.near = .04; S.c.aspect = w / h; S.c.updateProjectionMatrix(); S.c.position.set(x0 + Math.sin(a) * d, y0 + y + .3, z0 + Math.cos(a) * d); S.c.lookAt(x0, y0 + y - .02, z0); S.mondo.aggiorna(S.c, S.casa, S.t); n.g.updateWorldMatrix(true, true); for (let k = 0; k < 3; k++) S.r.render(S.s, S.c); g.drawImage(S.r.domElement, j * w, 0) }
      g.font = '600 20px sans-serif'; g.fillStyle = '#000a'; g.fillRect(0, 0, 330, 30); g.fillStyle = '#fff'; g.fillText(`${n.stoffa.zaino} ${i} · ${q} · ${sagoma ? 'sagoma' : mossa}`, 8, 22); const r = { ms: Math.round(ms), visibili: z.map((m) => m.visible), jpg: f.toDataURL('image/jpeg', .93).split(',')[1] }; A.spegni(n); return r
    }
  })
  const chi = await p.evaluate(() => chi); console.log('chi porta lo zaino', JSON.stringify(chi)); const L = [...chi.cresta.slice(0, 2), ...chi.lampo.slice(0, 2)]
  for (const [k, i] of L.entries()) for (const [q, m, s] of [['leggera', 'fermo', 1], ['leggera', 'curva', 1], ['leggera', 'fermo'], ['ultra', ['curva', 'raccolto'][k % 2]]]) { const r = await p.evaluate((i, q, m, s) => fila(i, q, m, s), i, q, m, s); console.log(i, q, m, s ? 'sagoma' : 'corpo', 'cucito in', r.ms, 'ms', r.visibili); writeFileSync(`${dir}/zaino-${i}-${q}-${m}${s ? '-sagoma' : ''}.jpg`, Buffer.from(r.jpg, 'base64')) }
} finally { await b.close() }
// la stessa scena in partita: dal menu, qualità leggera, la gente attorno alla partenza
if ((process.argv[2] ?? 'dopo') === 'dopo' && process.env.GIOCO !== '0') { const { spawnSync } = await import('node:child_process'); spawnSync(process.execPath, ['prove/spigolo-tavola-visibile.mjs', 'dopo'], { stdio: 'inherit', timeout: 8 * 60000, env: { ...process.env, SALTO: '0', USCITE: (process.env.USCITE ?? 'prove/uscite/zaino') + '/gioco' } }) } // le foto servono allo zaino; l'esito della tavola si legge a parte
console.log(male ? `NO: ${male} errori` : 'tutto ok'); process.exit(male ? 1 : 0)
