// Alla festa in paese, arrivando con gli sci, passando in auto o già lì, per quanti secondi qualcuno resta senza corpo entro 25 metri, o al medio entro 5. PORTA=5410 USCITE=cartella node prove/spigolo-gente-paese-coda.mjs prima|dopo
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/paese-coda'; mkdirSync(dir, { recursive: true }); 
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; const tutto = {}; for (const come of (E.COME ?? 'sci,auto,fermi').split(',')) try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; let s = 20261230; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? 'ultra')
  await p.setViewport({ width: 1920, height: 1080 }); let n = 0; p.on('pageerror', (e) => { male++; if (n++ < 8) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
  let rotti = 0; p.on('console', (m) => { const t = m.text(); if (/Shader Error|not compiled|INVALID_OPERATION.*program/i.test(t)) { male++; if (rotti++ < 3) console.log('ERR programma:', t.slice(0, 1800)) } }) // un programma che non compila lascia la gente invisibile
  await p.exposeFunction('salva', (nome, foto) => { writeFileSync(`${dir}/paese-${versione}-${nome}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log('foto', nome) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 600000 })
  await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 900000 })
  const r = await p.evaluate(async (come) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), disegna = sc.disegna.bind(sc), c = sc.c, X = 256, Z = -1346; S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false
    // si arriva sull'orologio vero, perché vero è il tempo di cucitura: con gli sci dritti in mezzo e fermi a un passo, in auto di fianco senza fermarsi, o già lì
    const via = { sci: (t) => [X, Z + Math.max(5, 130 - 12 * t)], auto: (t) => [X - 130 + 10 * t, Z + 16], fermi: () => [X + 12, Z + 24] }[come], durata = { sci: 60, auto: 24, fermi: 60 }[come], u = () => sc.r.domElement.toDataURL('image/jpeg', .93)
    const guarda = (t) => { const [x, z] = via(t), y = M.altezza(x, z), [a, b] = come === 'fermi' ? [X, Z] : via(t + 1).map((q, k) => q === [x, z][k] ? [X, Z][k] : q); c.position.set(x, y + 2.4, z); c.up.set(0, 1, 0); if (come === 'auto') c.lookAt(x + 8, y + 1.2, z - 9); else if (come === 'sci') c.lookAt(X, y + 1.4, z - 10); else c.lookAt(X, M.altezza(X, Z) + 1, Z); c.fov = 46; c.updateProjectionMatrix(); c.updateMatrixWorld(); return { x, y, z } }
    const giu = come === 'fermi' ? null : via(0); if (giu) { M.prepara(...giu); await M.pronto; const t1 = performance.now(); while (performance.now() - t1 < 12e3) { const tu = guarda(0); M.aggiorna(c, tu, sc.t += 1 / 60); disegna(1 / 60); await dormi(4) } } else { M.prepara(...via(0)); await M.pronto }
    const t0 = performance.now(), male25 = [], righe = [], A = new Map(); let senza25 = 0, quadri = 0, prima = 0, scattate = 0, primoPieno = null, peggio5 = 0; const scatti = { sci: [11, 14, 20], auto: [11, 13, 15], fermi: [4, 8, 15] }[come]
    for (;;) { const t = (performance.now() - t0) / 1000, dt = t - prima; prima = t; if (t > durata) break; const tu = guarda(t); M.aggiorna(c, tu, sc.t += Math.min(.1, dt)); disegna(1 / 60); quadri++
      const V = P.ordine.filter((q) => q.davanti && q.rif.stato !== 'via'), S25 = V.filter((q) => q.dist < 25 && !q.maglie[1] && !q.maglie[0]).length, in5 = V.filter((q) => q.dist < 5); if (S25) senza25 += dt; for (const q of P.ordine) { const k = q.dist < 5 && q.davanti && !q.maglie[0] && q.rif.stato !== 'via' ? (A.get(q) ?? 0) + dt : 0; A.set(q, k); peggio5 = Math.max(peggio5, k) }
      if (V.some((q) => q.dist < 25) && !S25 && primoPieno === null && t > 1) primoPieno = +t.toFixed(1); if (quadri % 8 === 0) righe.push([t.toFixed(1), V.filter((q) => q.dist < 25).length, S25, in5.length, in5.filter((q) => !q.maglie[0]).length, P.coda.length].join('/'))
      if (scattate < scatti.length && t > scatti[scattate]) { disegna(0); await window.salva(`${come}-${scatti[scattate]}s`, u()); scattate++ } await dormi(2) }
    return { come, fotogrammi: +(quadri / durata).toFixed(1), secondi_con_qualcuno_senza_corpo_entro_25_m: +senza25.toFixed(1), tutti_col_corpo_dopo: primoPieno, il_peggiore_al_medio_entro_5_m: +peggio5.toFixed(1), persa: !!sc.guardia.persa, legenda: 'secondi/entro 25 m/senza corpo/entro 5 m/di questi al medio/coda', righe: righe.filter((_, k) => k % Math.ceil(righe.length / 30) === 0) } }, come)
  await p.close(); tutto[come] = r; console.log(JSON.stringify(r)); writeFileSync(`${dir}/paese-${versione}.json`, JSON.stringify(tutto)); if (r.persa) { male++; console.log('NO la scheda grafica è caduta') }
} catch (e) { male++; console.log('NO', e.message) }
await b.close()
process.exit(male ? 1 : 0)
