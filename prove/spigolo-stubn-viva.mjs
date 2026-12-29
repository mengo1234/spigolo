// PORTA=5410 USCITE=… node prove/spigolo-stubn-viva.mjs prima|dopo [vista …]
// La Stubn da dietro i vetri: 10 m, 2 m e 50 cm, di giorno e di sera, dalle tre facciate; il passaggio fra immagine e stanza; quanto costa un fotogramma; i civici delle case.
// Stesse camere, stessa ora e stesso livello sulla versione vecchia e su quella nuova. Una foto nera, una stanza che non arriva o un errore fanno fallire la prova.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// occhio x, y, z, mira x, y, z, campo: nelle coordinate del rifugio
export const VISTE = {
  'sala-10m': [-5.78, -3.38, -22.28, -1.6, -4.58, -13.64, 40], 'sala-2m': [-2.56, -4.18, -15.62, -1.6, -4.68, -13.64, 55], 'sala-50cm': [-1.75, -4.2, -14.1, -1.2, -4.75, -10.5, 65], 'sala-lato-50cm': [-2.6, -4.3, -14.1, 0.4, -4.9, -10.2, 65],
  'stube-10m': [9.5, -3.38, -22.8, 7.1, -4.58, -13.64, 40], 'stube-2m': [6.2, -4.18, -15.62, 7.1, -4.68, -13.64, 55], 'stube-50cm': [7.2, -4.2, -14.1, 6.8, -4.75, -10.5, 65],
  'passaggio-22m': [1.5, -2.2, -35.2, -1.6, -4.58, -13.64, 12], 'passaggio-28m': [1.8, -2.0, -41.2, -1.6, -4.58, -13.64, 10], 'passaggio-34m': [2.1, -1.8, -47.2, -1.6, -4.58, -13.64, 8],
  'casa-2m': [-6.4, 2.2, -1.2, -7, 2, -3.36, 50], 'casa-50cm': [-7.05, 2.15, -2.86, -6.6, 1.7, -6, 65], 'bar-2m': [3.2, 2.1, 3.4, 3.8, 1.95, 1.44, 50], 'bar-50cm': [3.75, 2.05, 1.94, 4.2, 1.6, -1.5, 65],
}
const SERA = ['sala-10m', 'sala-2m', 'sala-50cm', 'stube-10m', 'stube-2m', 'stube-50cm', 'bar-50cm'], COSTI = ['sala-2m', 'sala-10m', 'stube-2m'], NOME = "Ratschingser Stub'n"

const { default: puppeteer } = await import('puppeteer-core')
const E = process.env, [quando, ...solo] = process.argv.slice(2); if (!['prima', 'dopo'].includes(quando)) { console.error('Uso: node prove/spigolo-stubn-viva.mjs prima|dopo [vista …]'); process.exit(2) }
const cartella = join(E.USCITE || 'prove/uscite/spigolo-stubn-viva', quando), livello = E.LIVELLO || 'ultra', esiti = { quando, livello, foto: {}, mancano: [], errori: [] }, t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'; mkdirSync(cartella, { recursive: true })
let b, p
async function apri() {
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
  p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 })
  p.on('pageerror', (e) => esiti.errori.push(e.message)); p.on('console', (m) => { const t = m.text(); if ((m.type() === 'error' && !/Failed to load resource/.test(t)) || /\[stubn\]|\[persone\]/.test(t)) { esiti.errori.push(t.slice(0, 1500)); console.log('  !', t.slice(0, 700)) } })
  await p.goto(`http://127.0.0.1:${E.PORTA || 5410}/?edifici=${livello}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 })
  await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => p.evaluate(() => document.body.classList.remove('sipario')))
  await p.evaluate(async (livello, nome) => {
    const sc = window.__s.scena, M = sc.ap; window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {}; sc.tu.gruppo.visible = false
    sc.bloccaQualita = true; sc.scegli(livello); if (livello === 'alta' || livello === 'ultra') await sc.finitura.prepara()
    const finito = () => window.__fabbrica?.finito() ?? new Promise((r) => setTimeout(r, 2500)), k = M.case.find((o) => o.n === nome); M.prepara(...k.p); await M.pronto; M.prepara(...k.p); await finito()
    window.__viva = await import('/src/stubn-viva.js').then((m) => m.STUBN).catch(() => null)
    window.__scatta = async (v, sera, misura, mondo) => {
      const y0 = k.o.children[0].position.y, s = Math.sin(k.rot), q = Math.cos(k.rot), w = (x, y, z) => [k.p[0] + x * q + z * s, y0 + y, k.p[1] - x * s + z * q], P = mondo ? v.slice(0, 3) : w(...v), T = mondo ? v.slice(3, 6) : w(...v.slice(3)), c = sc.c, r = sc.r
      if (mondo) { M.prepara(P[0], P[2]); await M.pronto; M.prepara(P[0], P[2]) } else P[1] = Math.max(P[1], M.altezza(P[0], P[2]) + 0.4)
      if (window.__ora !== sera) { window.__ora = sera; M.cielo.ora(sera ? 18.5 : 12) }
      c.position.set(...P); c.up.set(0, 1, 0); c.fov = v[6]; c.near = 0.05; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(...T); c.updateMatrixWorld(true)
      for (let i = 0; i < 3; i++) M.aggiorna(c, { x: P[0], y: P[1], z: P[2] }, 3)
      M.paese?.quartiere?.aggiorna(P[0], P[2], true); for (const o of M.case) o.distanza?.(Math.hypot(o.p[0] - P[0], o.p[1] - P[2]), P[0], P[2]); await finito()
      sc.meteoAp?.vel.set(0, 0, 0); for (const o of M.case) for (const g of o.o?.children[0]?.children ?? []) if (g.isSprite) g.visible = false
      const viva = window.__viva?.viva, uno = () => { r.shadowMap.needsUpdate = true; sc.ritrae() }, aspetta = !mondo && viva && Math.hypot(P[0] - k.p[0], P[2] - k.p[1]) < 60; let attesa = 0
      if (aspetta) { await viva.lavoro; const t = performance.now(); let g0 = viva.conti.giri; uno(); if (viva.conti.giri > g0) while (!viva.finita && performance.now() - t < 240000) { uno(); await new Promise((f) => setTimeout(f, 30)) } attesa = Math.round(performance.now() - t); for (let i = 0; i < 25; i++) { uno(); await new Promise((f) => setTimeout(f, 20)) } }
      for (let i = 0; i < 3; i++) { uno(); await new Promise((f) => setTimeout(f, 30)) }
      const I = r.info; I.autoReset = false; I.reset(); uno()
      const o = { triangoli: I.render.triangles, chiamate: I.render.calls, attesa, foto: r.domElement.toDataURL('image/jpeg', 0.92) }; I.autoReset = true
      { const t = document.createElement('canvas'); t.width = 32; t.height = 20; const x = t.getContext('2d'); x.drawImage(r.domElement, 0, 0, 32, 20); const D = x.getImageData(0, 0, 32, 20).data; let l = 0; for (let i = 0; i < D.length; i += 4) l = Math.max(l, D[i], D[i + 1], D[i + 2]); o.nera = l < 12 || r.getContext().isContextLost() }
      if (viva && !mondo) { o.stanza = { d: viva.conti.d, giri: viva.conti.giri, quanto: viva.vista?.U.vivaQuanto.value, finita: viva.finita, gente: viva.nuovi?.map((g) => g.gente.length), tela: viva.tela && [viva.tela.width, viva.tela.height] }; if (aspetta && viva.conti.giri && !viva.finita) o.incompleta = true }
      if (misura) {
        const gl = r.getContext(), pt = new Uint8Array(4), giro = async () => { const ms = [], js = []; for (let i = 0; i < 48; i++) { const t = performance.now(); r.shadowMap.needsUpdate = true; sc.ritrae(); js.push(performance.now() - t); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pt); if (i > 7) ms.push(performance.now() - t); if (i % 8 === 7) await new Promise((f) => setTimeout(f)) } ms.sort((a, b) => a - b); js.sort((a, b) => a - b); return { ms: +ms[20].toFixed(2), ms90: +ms[36].toFixed(2), js: +js[24].toFixed(2) } }
        Object.assign(o, await giro()); if (window.__viva) { window.__viva.spenta = true; o.spenta = await giro(); window.__viva.spenta = false; o.accesa = await giro() }
      }
      return o
    }
    window.__casa = (n) => { const Q = M.paese, L = Q.quartiere.lista.flatMap((q) => q.case).filter((o) => o.che === 'casa' && o.c.uscio?.porta && o.c.uscio.via && !o.c.sotto).map((o) => o.c).sort((a, b) => a.x0 - b.x0), c = L[Math.floor(L.length * [0.25, 0.5, 0.75][n - 1])], o = c.uscio.porta, q = c.parti[0], [cx, cz, g] = { F: [0, q.d / 2, 0], D: [q.w / 2, 0, Math.PI / 2], R: [0, -q.d / 2, Math.PI], S: [-q.w / 2, 0, -Math.PI / 2] }[o.l]
      const ruota = (u, v, g) => [u * Math.cos(g) + v * Math.sin(g), -u * Math.sin(g) + v * Math.cos(g)], dove = (u, v) => { const [e, f] = ruota(u, v, g), [h, k] = ruota(cx + e, cz + f, q.g), [m, n] = ruota(q.u + h, q.v + k, c.giro); return [c.x + m, c.z + n] }, y = c.y + o.k * q.hp, x = o.x - o.w / 2 - 0.44, [PX, PZ] = dove(x + 0.6, 1.9), [TX, TZ] = dove(x, 0); return [PX, Math.max(M.altezza(PX, PZ) + 0.4, y + 1.65), PZ, TX, y + 1.65, TZ, 50] }
  }, livello, NOME)
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)), .schermo, .schermo * { visibility: hidden !important }' }); console.log('gioco pronto', ora())
}
async function foto(nome, f) {
  if (solo.length && !solo.some((s) => nome.startsWith(s))) return
  for (let volta = 0; volta < 3; volta++) try {
    const r = await f(); if (r.nera) { console.log('foto nera', nome, ora()); if (volta < 2) { await apri(); continue } esiti.mancano.push(nome + ': foto nera'); return }
    writeFileSync(join(cartella, nome + '.jpg'), Buffer.from(r.foto.split(',')[1], 'base64')); delete r.foto; delete r.nera; if (r.incompleta) esiti.mancano.push(nome + ': stanza incompleta'); esiti.foto[nome] = r; console.log(nome, JSON.stringify(r), ora()); return
  } catch (e) { esiti.mancano.push(nome + ': ' + e.message.slice(0, 300)); console.log('manca', nome, e.message.slice(0, 500)); return } finally { writeFileSync(join(cartella, 'misure.json'), JSON.stringify(esiti, null, 1)) }
}
try {
  await apri()
  for (const [n, v] of Object.entries(VISTE)) await foto(n + '-giorno', () => p.evaluate((v, m) => window.__scatta(v, false, m), v, COSTI.includes(n)))
  for (const n of SERA) await foto(n + '-sera', () => p.evaluate((v) => window.__scatta(v, true, false), VISTE[n]))
  for (const n of [1, 2, 3]) await foto(`civico-${n}`, () => p.evaluate((n) => window.__scatta(window.__casa(n), false, false, true), n))
  console.log('fatto', Object.keys(esiti.foto).length, 'foto,', esiti.mancano.length, 'mancano,', esiti.errori.length, 'errori,', ora())
} finally { writeFileSync(join(cartella, 'misure.json'), JSON.stringify(esiti, null, 1)); await b?.close() }
if (esiti.mancano.length || !Object.keys(esiti.foto).length || (quando === 'dopo' && esiti.errori.length)) process.exitCode = 1
