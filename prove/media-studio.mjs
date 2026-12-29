// La gente fra 8 e 60 metri senza il gioco intero: le stesse persone con le tre figure (corpo vero, leggera, media), nella palestra di prove/gente.html con la luce del gioco.
//   ANGOLO=swiftshader node prove/media-studio.mjs <cartella> [file dietro cambio figure]     va sulle macchine di GitHub (giro-nuvola.sh); i tempi lì non valgono
//   file    8, 15, 25, 40 e 60 m, ritagli ingranditi · dietro  gli stessi da dietro a 15 e 25 m · cambio  il passaggio fra leggera, media e vero, un fotogramma per volta · figure  dodici persone a 15 m, solo media
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, dir = process.argv[2] ?? 'prove/uscite/media', parti = process.argv.slice(3), PORTA = E.PORTA ?? '5486', W = +(E.L ?? 1920), H = +(E.A ?? 1080); mkdirSync(dir, { recursive: true })
const vite = E.PORTA ? null : spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', PORTA, '--strictPort', '--host', '127.0.0.1'], { stdio: 'ignore' })
for (let i = 0; i < 60; i++) { try { if ((await fetch(`http://127.0.0.1:${PORTA}/`)).ok) break } catch {} await new Promise((r) => setTimeout(r, 500)) }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1700000, args: [`--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox'] })
let male = 0; const t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 }); await p.evaluateOnNewDocument(() => { let s = 20261229; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 })
  p.on('pageerror', (e) => { male++; console.log('▪ ERR', (e.stack ?? e.message).slice(0, 500)) }); p.on('console', (m) => { if (/^\[prova\]|corpi in pista|media|Shader Error|ERROR:/.test(m.text())) console.log('▪', m.text().slice(0, 900)) })
  await p.exposeFunction('salva', (nome, foto) => { writeFileSync(`${dir}/media-${nome}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log('▪ foto', nome, ora()) })
  await p.goto(`http://127.0.0.1:${PORTA}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 900000 }); console.log('▪ palestra pronta', ora())
  const r = await p.evaluate(async (parti, W, H) => {
    const vuole = (n) => !parti.length || parti.includes(n), { A: G, F, S, x0, z0 } = window.palestra, C = G.corpi, M = S.mondo, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), di = (n) => F.corporatura(n.i, n.taglia)
    S.scegli?.('ultra'); C.qualita('ultra'); C.Q = { ...C.Q, quanti: 14, tieni: 20 }; S.r.setPixelRatio(1); S.r.setSize(W, H, false); const c = S.c; c.aspect = W / H; c.near = .1; c.fov = 46; c.updateProjectionMatrix()
    while (G.lista.length < 40) G.aggiungi('solo'); for (const n of G.lista) { G.spegni(n); n.stoffa = di(n) }
    const uno = (f) => G.lista.find((n) => !n.panni?.divisa && f(di(n))), chi = [uno((q) => !q.donna && !q.tavola && !q.bimbo && q.casco), uno((q) => q.donna && !q.tavola && !q.bimbo), uno((q) => q.tavola && !q.bimbo), uno((q) => q.bimbo)].filter(Boolean)
    const occhio = [x0, M.altezza(x0, z0 + 8) + 1.9, z0 + 8], disegna = () => { c.position.set(...occhio); c.up.set(0, 1, 0); c.lookAt(x0, M.altezza(x0, z0 - 30) + 1, z0 - 30); c.updateMatrixWorld(); M.aggiorna(c, S.casa, S.t += 1 / 60); S.r.render(S.s, c) }
    const posa = (n, k, D, n_ = 4, gira = 0) => { G.parte(n, 0, 10, G.livello(n)); Object.assign(n, { vivo: true, giu: 0, fai: 'riposa', vc: 8, v: 8, alto: 0, curva: 0, spinta: 0, plow: 0, frenata: 0, stato: 'scia' }); G.posa(n, x0 + (k - (n_ - 1) / 2) * 1.25, occhio[2] - D, (k % 4 - 1.5) * .35 + gira); n.g.visible = true; n.g.scale.setScalar(1); n.corpo.scale.x = 1; n.maglie[0].morphTargetInfluences.fill(0); G.muovi(n, [.55, -.4, .5, 0][k % 4], 0, 0, k % 4 === 3 ? .4 : 0); n.g.updateMatrixWorld(true) }
    const vesti = async (fig, L, D, n_, gira) => { for (const [k, n] of L.entries()) { posa(n, k, D, n_, gira); C.medie?.togli(n)
      if (fig === 'vero') { for (let j = 0; j < 4000 && (j < 6 || !(n.corpoVero?.copre >= 1 && n.corpoVero.cose)); j++) { C.veste(n, n.stoffa, Math.min(D, C.Q.entra - 1), .1); C.fine(); if (!n.corpoVero) await dormi(15) } if (!n.corpoVero) throw Error('corpo non arrivato ' + n.i) }
      else { C.svesti(n); n.maglie[0].parent.visible = true; if (fig === 'media') { await C.medie.lavoro; if (!n.media) await C.medie.cuoci(n); n.media.nasce = 1; n.media.quando = -1 } } }
      if (fig === 'media') C.conMedie(G.scena, L, 1 / 30) }
    const punti = (D) => H / (2 * Math.tan(c.fov * Math.PI / 360) * D), ritaglia = (g, D, X, Y, w, h, largo, et) => { const v = c.position.clone().set(x0, M.altezza(x0, occhio[2] - D) + .9, occhio[2] - D).project(c), m = punti(D), a = largo * m, b_ = a * h / w; g.drawImage(S.r.domElement, (v.x * .5 + .5) * W - a / 2, (.5 - v.y * .5) * H - b_ * .52, a, b_, X, Y, w, h); g.font = '600 17px sans-serif'; g.fillStyle = '#000a'; g.fillRect(X, Y, g.measureText(et).width + 14, 26); g.fillStyle = '#fff'; g.fillText(et, X + 7, Y + 19) }
    const tela = (col, rig, w, h) => { const t = document.createElement('canvas'); t.width = col * w; t.height = rig * h; const g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; return [t, g] }
    C.conMedie(G.scena, [], 1 / 30); for (let i = 0; i < 3; i++) disegna(); const out = { chi: chi.map((n) => n.i), punti: {} }, FIG = ['leggera', 'media', 'vero']
    if (vuole('file')) { const L = [8, 15, 25, 40, 60], [t, g] = tela(3, 5, 620, 400); for (const [r, D] of L.entries()) for (const [k, fig] of FIG.entries()) { await vesti(fig, chi, D, 4, 0); disegna(); disegna(); out.punti[D] = Math.round(punti(D) * 1.75); ritaglia(g, D, k * 620, r * 400, 620, 400, 4.9, `${D} m · ${fig}${fig === 'media' ? ' ' + 'ABC'[chi[0].media.liv] : ''}`) } await window.salva('file', t.toDataURL('image/jpeg', .94)) }
    if (vuole('dietro')) { const [t, g] = tela(3, 2, 620, 400); for (const [r, D] of [15, 25].entries()) for (const [k, fig] of FIG.entries()) { await vesti(fig, chi, D, 4, Math.PI); disegna(); disegna(); ritaglia(g, D, k * 620, r * 400, 620, 400, 4.9, `${D} m · ${fig}`) } await window.salva('dietro', t.toDataURL('image/jpeg', .94)) }
    if (vuole('cambio')) { const n = chi[0], [t, g] = tela(6, 2, 320, 420); await vesti('media', [n], 20, 1, 0); for (let k = 0; k < 6; k++) { n.media.nasce = k / 5 - 1 / 7.5; C.conMedie(G.scena, [n], 1 / 30); disegna(); ritaglia(g, 20, k * 320, 0, 320, 420, 1.7, `leggera → media ${k}`) } n.media.nasce = 1
      for (let j = 0; j < 4000 && !n.corpoVero; j++) { C.veste(n, n.stoffa, 20, 1e-4); C.fine(); await dormi(15) } for (let k = 0; k < 6; k++) { if (k) C.veste(n, n.stoffa, 20, .06); C.conMedie(G.scena, [n], 1 / 30); disegna(); ritaglia(g, 20, k * 320, 420, 320, 420, 1.7, `media → vero ${n.corpoVero?.copre?.toFixed(2)}`) } await window.salva('cambio', t.toDataURL('image/jpeg', .94)) }
    for (const n of chi) G.spegni(n)
    if (vuole('figure')) { const L = G.lista.filter((n) => !chi.includes(n)).slice(0, 12), [t, g] = tela(1, 4, 1860, 460); for (let r = 0; r < 4; r++) { const X = L.slice((r >> 1) * 6, (r >> 1) * 6 + 6); for (const n of L) G.spegni(n); await vesti('media', X, 15, 6, r & 1 ? Math.PI : 0); disegna(); disegna(); ritaglia(g, 15, 0, r * 460, 1860, 460, 8.2, `15 m · media · ${X.map((n) => n.i).join(' ')}`) } await window.salva('figure', t.toDataURL('image/jpeg', .94)) }
    return { ...out, mb: C.medie?.mb, conto: C.medie?.conto }
  }, parti, W, H); console.log('▪', JSON.stringify(r), ora())
} catch (e) { male++; console.log('▪ ERR', (e.stack ?? e.message).slice(0, 1500).replace(/\n/g, ' | ')) } finally { await b.close(); vite?.kill() }
process.exit(male ? 1 : 0)
