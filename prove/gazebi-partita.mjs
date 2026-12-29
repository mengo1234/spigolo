// PORTA=5410 USCITE=… node prove/gazebi-partita.mjs [Kalcheralm …]
// I quattordici gazebi dentro al gioco vero, davanti al loro rifugio, con l'oste e l'insegna: da come si arriva, da due metri, da chi ordina. E quanto costano, con e senza.
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import puppeteer from 'puppeteer-core'
const E = process.env, dir = join(E.USCITE || 'prove/uscite', 'gazebi-partita'), livello = E.LIVELLO || 'ultra', chiesti = process.argv.slice(2), t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s', errori = [], mancano = []; mkdirSync(dir, { recursive: true })
const TUTTI = ['Flecknerhütte', 'Kalcheralm', 'Enzianhütte', 'Wasserfaller Alm', "Ratschingser Stub'n", 'Jaufenalm', 'Edelweisshütte', 'Panorama-Hütte', 'Saxnerhütte', 'Bergrestaurant Rinneralm', 'Midls Kostn', 'Pizzeria zum Sepp', 'Waldhütte', 'Tenne Lodges'], NOMI = TUTTI.filter((n) => !chiesti.length || chiesti.includes(n))
const VISTE = { arrivo: [[-1.8, 2.4, 6], [0, 1.4, 0], 60], due: [[0.9, 1.75, 2.5], [0, 1.4, 0], 62], ordini: [[0.05, 1.62, 1.35], [0, 1.4, -1], 64] }
let b, p, foto = 0
const apri = async () => { // si rifà da capo quando la scheda grafica cede: da quel momento le foto escono nere
  await b?.close().catch(() => {}); b = await puppeteer.launch({ executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO || 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] })
  p = await b.newPage(); await p.setViewport({ width: 1200, height: 800 }); p.on('pageerror', (e) => errori.push(e.message.slice(0, 400))); p.on('console', (m) => { if (/\[chiosco\]|VALIDATE_STATUS|GL_INVALID/.test(m.text())) errori.push(m.text().slice(0, 400)) })
  await p.goto(`http://127.0.0.1:${E.PORTA || 5410}/?edifici=${livello}`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 }); await p.waitForFunction("!document.body.classList.contains('sipario')", { timeout: 60000 }).catch(() => p.evaluate(() => document.body.classList.remove('sipario')))
  await p.evaluate(async (livello) => {
    const sc = window.__s.scena, M = sc.ap, aspetta = (ms) => new Promise((r) => setTimeout(r, ms)), finito = () => window.__fabbrica?.finito() ?? aspetta(2500); window.__s.S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.scorri = () => {}; sc.tu.gruppo.visible = false; sc.bloccaQualita = true; sc.scegli(livello); await sc.finitura.prepara()
    const { Bancone, cercaPosti } = await import('/src/bancone.js'), B = new Bancone(M, cercaPosti(M, {}))
    window.__vai = async (nome) => { const k = M.case.find((o) => o.n === nome), q = k && B.posti.find((o) => o.c === k); if (!q) return null; M.prepara(...k.p); await M.pronto; M.prepara(...k.p); M.paesaggio.filari?.aggiorna(...k.p, true); await finito(); B.verifica(q); B.pronta = -1; B.sposta(q); const t = performance.now(); while (B.pronta < 0 && performance.now() - t < 60000) await aspetta(50); const ms = performance.now() - t; for (let i = 0; i < 40; i++) { B.passo(1 / 30, q.x + Math.sin(q.rot) * 2, q.z + Math.cos(q.rot) * 2, { segno: false }); await aspetta(10) } return { pronta: B.pronta, ms: Math.round(ms) } }
    window.__foto = async (P0, T0, fov, misura) => {
      const G = B.G, c = sc.c, w = (v) => G.localToWorld(G.position.clone().set(...v)).toArray(); G.updateMatrixWorld(true); const P = w(P0), T = w(T0); P[1] = Math.max(P[1], M.altezza(P[0], P[2]) + 1.2)
      c.position.set(...P); c.up.set(0, 1, 0); c.fov = fov; c.near = 0.05; c.far = 60000; c.updateProjectionMatrix(); c.lookAt(...T); c.updateMatrixWorld(true); for (let i = 0; i < 3 || (M.boschi?.coda?.length && i < 400); i++) M.aggiorna(c, { x: P[0], y: P[1], z: P[2] }, 3)
      for (let k = 0; k < 2; k++) { for (const o of M.case) o.distanza?.(Math.hypot(o.p[0] - P[0], o.p[1] - P[2]), P[0], P[2]); await finito() } sc.meteoAp?.vel.set(0, 0, 0); sc.meteoAp?.fiocchi?.u.uCorsa.value.set(0, 0, 0); for (const q of M.case) for (const s of q.o?.children[0]?.children ?? []) if (s.isSprite) s.visible = false
      for (let i = 0; i < 4; i++) { sc.r.shadowMap.needsUpdate = true; sc.ritrae(); await aspetta(30) } sc.ritrae(); const o = { foto: sc.r.domElement.toDataURL('image/jpeg', 0.9) }
      { const q = document.createElement('canvas'); q.width = 32; q.height = 20; const x = q.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 20); const D = x.getImageData(0, 0, 32, 20).data; let l = 0; for (let i = 0; i < D.length; i += 4) l = Math.max(l, D[i], D[i + 1], D[i + 2]); o.nera = l < 12 || sc.r.getContext().isContextLost() }
      if (misura && !o.nera) { const gl = sc.r.getContext(), px = new Uint8Array(4), S = [], C = [], giro = (si) => { G.visible = si; sc.r.shadowMap.needsUpdate = true; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }, m = (a) => a.sort((x, y) => x - y)[a.length >> 1]; giro(true); giro(false); for (let i = 0; i < misura; i++) { C.push(giro(true)); S.push(giro(false)); if (i % 6 === 5) await aspetta(1) } G.visible = true; o.ms = [+m(C).toFixed(2), +(m(C) - m(S)).toFixed(2)] }
      return o
    }
  }, livello); await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)), .schermo, .schermo * { visibility: hidden !important }' }); console.log('gioco pronto', ora())
}
try {
  await apri(); for (const nome of NOMI) for (let volta = 0; volta < 3; volta++) try {
    const m = await p.evaluate((n) => window.__vai(n), nome); if (!m || m.pronta < 0) { mancano.push(nome); break } let nera = false; const costo = []
    for (const [v, q] of Object.entries(VISTE)) { const r = await p.evaluate((q) => window.__foto(...q), [...q, v === 'due' ? 0 : 20]); if (r.nera) { nera = true; break } writeFileSync(join(dir, `${TUTTI.indexOf(nome) + 5}-${v}.jpg`), Buffer.from(r.foto.split(',')[1], 'base64')); foto++; if (r.ms) costo.push(`${v}: fotogramma ${r.ms[0]} ms, gazebo ${r.ms[1]} ms`) }
    if (nera) { console.log('foto nera, riapro', nome, ora()); if (volta === 2) mancano.push(nome + ': nera'); else await apri(); continue } console.log(nome, 'arredo', m.pronta, 'pronto in', m.ms, 'ms ·', costo.join(' · '), ora()); break
  } catch (e) { console.log('manca', nome, e.message.slice(0, 200)); if (volta === 2) mancano.push(nome); else await apri() }
} finally { await b?.close() }
console.log(`${foto} foto, mancano: ${mancano.join(', ') || 'nessuno'}, errori: ${errori.length ? '\n' + [...new Set(errori)].join('\n') : 0}, ${ora()}`); process.exit(mancano.length || errori.length ? 1 : 0)
