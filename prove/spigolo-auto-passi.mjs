// Le auto che si preparano mentre si gioca: quanto si ferma la pagina, e se targhe, stampati e trama sono gli stessi. Poi le foto da dentro e da fuori. Apre un browser.
// PORTA=5410 USCITE=cartella node prove/spigolo-auto-passi.mjs prima|dopo
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/auto-passi'; mkdirSync(dir, { recursive: true }); let male = 0
const apri = () => puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
for (let giro = 1; giro <= 3; giro++) { // ogni giro una pagina nuova: la preparazione avviene una volta sola
  const b = await apri()
  try {
    const p = await b.newPage(); p.on('pageerror', (e) => { male++; console.log('ERR', e.message.slice(0, 400)) }); p.on('console', (m) => { if (/^\[macchine\]/.test(m.text())) { male++; console.log('ERR', m.text().slice(0, 600)) } })
    await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/prove/teste.html`); await p.waitForFunction('window.pronto', { timeout: 240000, polling: 200 })
    const r = await p.evaluate(async () => {
      const { Macchine } = await import('/src/auto.js'), M = new Macchine({ add() {} }); document.body.dataset.schermo = 'pista'; await new Promise((r) => setTimeout(r, 1500))
      const blocchi = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) blocchi.push(Math.round(e.duration)) }).observe({ entryTypes: ['longtask'] })
      let vivo = true, prima = performance.now(), fermo = 0; (function giro() { if (!vivo) return; const t = performance.now(); fermo = Math.max(fermo, t - prima); prima = t; setTimeout(giro, 0) })()
      const t0 = performance.now(); M.aggiungi([{ m: { elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] }, seme: 2 }]); M.monta = function (m) { this.modelli = m; this.maglie = []; this.aggiorna = () => {} } // qui si guarda solo la preparazione
      await M.aggiorna(0, 0); const ms = performance.now() - t0; await new Promise((r) => setTimeout(r, 300)); vivo = false
      const firma = async (t) => { const i = t.image, d = i.data ?? i.getContext('2d').getImageData(0, 0, i.width, i.height).data; return [...new Uint8Array(await crypto.subtle.digest('SHA-1', d))].slice(0, 6).map((x) => x.toString(16).padStart(2, '0')).join('') }
      const firme = {}, m = M.modelli[0]; for (const [n, q] of [['fuori', m.materiali[0]], ['dentro', m.dentro.materiale]]) { const s = { uniforms: {}, vertexShader: '', fragmentShader: '' }; try { q.onBeforeCompile(s) } catch { /* servono solo le immagini */ } for (const [k, u] of Object.entries(s.uniforms)) if (u?.value?.image && (u.value.image.data || u.value.image.getContext)) firme[`${n} ${k}`] = await firma(u.value) }
      const tela = (() => { const s = { uniforms: {}, vertexShader: '', fragmentShader: '' }; try { m.dentro.materiale.onBeforeCompile(s) } catch { /* basta la tela */ } return s.uniforms.stampati.value.image.toDataURL('image/png').split(',')[1] })()
      return { tela, ms: Math.round(ms), fermo: Math.round(fermo), blocchi: blocchi.sort((a, b) => b - a), firme, auto: M.modelli.length }
    })
    writeFileSync(`${dir}/${versione}-stampati-${giro}.png`, Buffer.from(r.tela, 'base64')); delete r.tela
    console.log(`${versione} giro ${giro}: ${JSON.stringify(r)}`); if (r.auto !== 8) male++
    if (Object.keys(r.firme).length < 3) { male++; console.log('NO mancano le firme delle tele') }
  } catch (e) { male++; console.log('NO', e.message.slice(0, 500)) } finally { await b.close() }
}
const q = spawnSync(process.execPath, ['prove/mezzi-studio.mjs', 'auto-passi', 'compatta:dentro,sedili50,targa50', 'suv:dentro,davanti2'], { encoding: 'utf8', timeout: 900000, maxBuffer: 1 << 26, env: { ...E, FOTO: `${dir}/${versione}` } })
console.log(q.stdout?.slice(-2500), q.stderr?.slice(-1500), 'mezzi-studio esce', q.status); if (q.status) male++
process.exit(male ? 1 : 0)
