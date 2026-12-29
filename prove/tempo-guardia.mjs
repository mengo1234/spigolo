// Quanto ci mette la prima guardia a comparire GIOCANDO: ciclo vero del gioco, orologio vero, nessun fotogramma fermato. Una pagina nuova per ogni giro, come la prima volta.
// PORTA=5410 USCITE=cartella [GIRI=3] [SCHERMI=telefono,computer] node prove/tempo-guardia.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const DOVE = join(process.env.USCITE ?? fileURLToPath(new URL('uscite/trama', import.meta.url)), 'guardia'); mkdirSync(DOVE, { recursive: true })
const MISURE = { telefono: [412, 915], steso: [915, 412], computer: [1280, 800] }, esiti = []; let no = 0
for (const m of (process.env.SCHERMI ?? 'telefono,computer').split(',')) for (let giro = 0; giro < +(process.env.GIRI ?? 3); giro++) {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
  try {
    const p = await b.newPage(); p.setDefaultNavigationTimeout(150000); await p.setViewport({ width: MISURE[m][0], height: MISURE[m][1], deviceScaleFactor: 1 }); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`)
    await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'", { timeout: 200000 }); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')", { timeout: 400000 })
    const r = await p.evaluate(async () => {
      const { sciatore } = await import('/prove/pilota.mjs'), { MISSIONI } = await import('/src/trama.js'), S = __s.S, vivi = S.R.extra.vivi, H = vivi.H, d = S.d, A = vivi.compagnia; H.salva = () => {}; S.demo = false; S.leva = true; document.body.classList.remove('demo'); H.incontri.attesa = 1e9
      const passo = S.giro.passo.bind(S.giro); S.giro.passo = (q, dt) => { const mio = H.storia.ora ? sciatore(H, S, true) : { ...sciatore(H, S, true) }; S.m = S.fluida = mio; return passo(mio, dt) }
      const id = 'ufficio', T = H.storia.T; T.scelte = { registro: 1, nastro: 1, giacca: 0, loris: 1, milo: 1 }; T.fatte = Object.fromEntries(MISSIONI.slice(0, MISSIONI.findIndex((q) => q.id === id)).map((q) => [q.id, 3])); T.ora = null; H.storia.aggiorna(); const g = H.storia.datori.find((q) => q.M.id === id)
      S.giro.vai(g.x - g.tx * 5, g.z - g.tz * 5, Math.atan2(g.tx, -g.tz)); await new Promise((r) => setTimeout(r, 4000)) // il tempo di arrivare e guardarsi attorno
      const i = g.M.tappe.findIndex((t) => t.tipo === 'passaggio'), da = performance.now(); T.ora = { id, tappa: i, s: 40, arrivo: null }; H.storia.parte(g, i); const primo = H.storia.ora.t, out = { guardie: [], quadri: 0, segno: null }, visti = new Map()
      await new Promise((fine) => { const giro = () => { const t = (performance.now() - da) / 1000, O = H.storia.ora?.t; out.quadri++; if (O?.q.tipo === 'passaggio') for (const C of H.tutte()) { const r = Math.hypot(C.x - d.x, C.z - d.z); if (r < 110 && !visti.has(C)) visti.set(C, { chi: C.chi.id, entra: +t.toFixed(1), a: Math.round(r) }); const v = visti.get(C), a = A.attori?.get?.(C); if (v && !v.pronta && a?.pronto) { v.pronta = +t.toFixed(1); v.dista = Math.round(r) } if (v && C.scruta && out.segno === null && a?.pronto) out.segno = +t.toFixed(1) } if (t > 90 || O !== primo) return fine(); requestAnimationFrame(giro) }; giro() })
      out.guardie = [...visti.values()]; out.durata = +((performance.now() - da) / 1000).toFixed(1); out.fps = Math.round(out.quadri / out.durata); out.fine = H.storia.ora?.i !== i ? 'passata' : H.dialogo ? 'persa' : 'in corso'; out.qualita = __s.scena.scelta; return out
    })
    const prima = r.guardie[0], ok = !!prima?.pronta; if (!ok) no++; esiti.push({ m, giro, ...r }); console.log(ok ? '✓' : '✗ NO', m, giro + 1, prima ? `prima guardia (${prima.chi}): a tiro dopo ${prima.entra} s, si vede dopo ${prima.pronta} s, a ${prima.dista} m` : 'nessuna guardia', JSON.stringify(r)); await p.screenshot({ path: join(DOVE, `${m}-${giro + 1}.jpg`), type: 'jpeg', quality: 85 }).catch(() => {})
  } catch (e) { no++; console.log('✗ NO', m, giro + 1, e.message.slice(0, 300)) } finally { await b.close().catch(() => {}) }
}
writeFileSync(join(DOVE, 'guardia.json'), JSON.stringify(esiti, null, 1)); process.exit(no ? 1 : 0)
