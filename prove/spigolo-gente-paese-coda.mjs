// Alla festa in paese, quanti secondi passano prima che tutti entro 25 metri abbiano un corpo e non la figura da lontano. PORTA=5410 USCITE=cartella node prove/spigolo-gente-paese-coda.mjs prima|dopo
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/paese-coda'; mkdirSync(dir, { recursive: true }); 
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; let s = 20261230; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? 'ultra')
  await p.setViewport({ width: 1920, height: 1080 }); let n = 0; p.on('pageerror', (e) => { male++; if (n++ < 8) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
  let rotti = 0; p.on('console', (m) => { const t = m.text(); if (/Shader Error|not compiled|INVALID_OPERATION.*program/i.test(t)) { male++; if (rotti++ < 3) console.log('ERR programma:', t.slice(0, 1800)) } }) // un programma che non compila lascia la gente invisibile
  await p.exposeFunction('salva', (nome, foto) => { writeFileSync(`${dir}/paese-${versione}-${nome}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log('foto', nome) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 600000 })
  await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 900000 })
  const r = await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), disegna = sc.disegna.bind(sc), c = sc.c, X = 256, Z = -1346; S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false
    const tu = { x: X + 12, y: M.altezza(X + 12, Z + 24), z: Z + 24 }, guarda = () => { c.position.set(tu.x, tu.y + 3, tu.z); c.up.set(0, 1, 0); c.lookAt(X, M.altezza(X, Z) + 1, Z); c.fov = 46; c.updateProjectionMatrix(); c.updateMatrixWorld() }, u = () => sc.r.domElement.toDataURL('image/jpeg', .93)
    guarda(); M.prepara(tu.x, tu.z); await M.pronto; const righe = [], t0 = performance.now(), sec = () => (performance.now() - t0) / 1000; let pieno = null, medi = null, foto = false, quadri = 0
    while (sec() < 150 && pieno === null) { guarda(); M.aggiorna(c, tu, sc.t += 1 / 60); if (quadri++ % 6 === 0) disegna(1 / 60); await dormi(4)
      const D = P.ordine.filter((q) => q.davanti && q.rif.stato !== 'via'), V = D.filter((q) => q.dist < 25), L = V.filter((q) => !q.maglie[1] && !q.maglie[0]).length, chiusa = !P.coda.length && !P.fetta; if (quadri % 25 === 0) righe.push([+sec().toFixed(1), V.length, L, P.coda.length])
      if (V.length > 20 && !L && medi === null) { medi = +sec().toFixed(1) } if (!foto && sec() > 15) { foto = true; disegna(0); await window.salva('15s', u()) } if (V.length > 20 && chiusa && !L) pieno = +sec().toFixed(1) }
    disegna(0); await window.salva('fine', u()); return { secondi_al_corpo_di_tutti_entro_25_m: medi, secondi_a_coda_finita: pieno, quadri, persa: !!sc.guardia.persa, righe: righe.filter((_, k) => k % Math.ceil(righe.length / 25) === 0).map((x) => x.join('/')) } })
  console.log(JSON.stringify(r)); writeFileSync(`${dir}/paese-${versione}.json`, JSON.stringify(r)); if (r.persa) { male++; console.log('NO la scheda grafica è caduta') }
} catch (e) { male++; console.log('NO', e.message) } finally { await b.close() }
process.exit(male ? 1 : 0)
