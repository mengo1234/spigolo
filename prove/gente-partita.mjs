// La gente nel gioco vero, a un rifugio: le stesse persone col programma svelto e con quello vero, intere e con l'ombra (4 m) e da vicino (2 m). Rossa se un programma non compila, se la scheda cade o se la pagina dà errore.
//   USCITE=cartella node prove/gente-partita.mjs      si accende il server da sola, a porta libera (CHROME, ANGOLO, LIVELLO; FERITI=1: prima colpisce le persone fotografate)
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
const E = process.env, dir = E.USCITE ?? 'prove/uscite/gente-partita', LIV = E.LIVELLO ?? 'ultra'; mkdirSync(dir, { recursive: true }); let male = 0
const v = await (await createServer({ server: { port: 5490, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' })).listen(), b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', (e) => { if (male++ < 6) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => { const t = m.text(); if (/Shader Error|not compiled/i.test(t) && male++ < 6) console.log('ERR programma:', t.slice(0, 900)) })
  await p.exposeFunction('salva', (n, f) => writeFileSync(`${dir}/${n}.jpg`, Buffer.from(f.split(',')[1], 'base64')))
  await p.goto(`http://127.0.0.1:${v.config.server.port}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 300000 })
  await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }, LIV)
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 300000 })
  const r = await p.evaluate(async (feriti) => { const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, K = await import('/src/persone-corpo.js'), dormi = (ms) => new Promise((r) => setTimeout(r, ms)), c = sc.c, disegna = sc.disegna.bind(sc), F = S.R.extra.festa.posti, posto = F.find((o) => o.nome.startsWith('Kalcher')) ?? F[0], X = posto.x, Z = posto.z
    S.giro.vai(X + 12, Z + 12, 0); await dormi(9000); S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false; const tu = { x: X + 12, y: M.altezza(X + 12, Z + 12), z: Z + 12 }
    const guarda = (a, d, f) => { c.position.set(...a); c.up.set(0, 1, 0); c.lookAt(...d); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() }, gira = async (n, G) => { for (let k = 0; k < n; k++) { G(); M.aggiorna(c, tu, sc.t += 1 / 60); if (k % 4 === 0) disegna(1 / 60); await dormi(8) } }
    M.prepara(tu.x, tu.z); await gira(300, () => guarda([tu.x, tu.y + 3, tu.z], [X, M.altezza(X, Z) + 1, Z], 46))
    const nel = ({ g, p }, x, y, z) => { g.G.updateWorldMatrix(true, false); return c.position.clone().set(p.corpo.x + x, p.corpo.y + y, p.corpo.z + z).applyMatrix4(g.G.matrixWorld).toArray() }
    const L = P.gruppi.flatMap((g) => g.pronto ? g.gente.map((p) => ({ g, p })) : []).filter(({ p }) => p.liv < 4 && p.spec.forma && !p.spec.bambino).sort((a, d) => a.p.dist - d.p.dist).slice(0, 3), m = P.mat.m, tempi = []
    const metti = async (q, G) => { K.passaA(q); const t0 = performance.now(); G(); disegna(0); for (let f = 0; f < 9000; f++) { disegna(0); await dormi(16); if (f > 12 && sc.r.properties.get(m).currentProgram?.isReady?.() !== false) break; if (performance.now() - t0 > 150e3) return false } tempi.push(Math.round(performance.now() - t0)); return true }
    if (feriti) for (const q of L) { const C = q.p.carne; if (!C) continue; const w = nel(q, 0, 0, 2), o = nel(q, 0, 0, 0); for (const y of [1.25, .8]) { const D = c.position.clone().set(o[0] - w[0], 0, o[2] - w[2]).normalize(), T = C.tocca(c.position.clone().set(w[0], w[1] + y, w[2]), D); if (T) { const i = y > 1 ? 0 : 1; C.ferite.posti[i].set(T.entra.p.x, T.entra.p.y, T.entra.p.z, .09); C.ferite.tempi[i].set(1, i, .3, 0) } } C.scrivi() }
    const viste = L.flatMap((q, i) => [[`${i}-intera`, 4, .9, 38], [`${i}-vicina`, 2, 1.35, 34]].map(([n, d, y, f]) => { const a = q.p.corpo.giro + .5; return [n, () => guarda(nel(q, Math.sin(a) * d, 1.7, Math.cos(a) * d), nel(q, 0, y, 0), f)] })), fatti = []
    for (const [nome, q] of [['svelto', { RIPIEGO: '' }], ['vero', { CON_FERITE: '' }]]) { if (!await metti(q, viste[0][1])) { fatti.push('NO ' + nome + ': non pronto in 150 s'); continue } for (const [n, G] of viste) { await gira(1, G); G(); disegna(0); await window.salva(`${n}-${nome}`, sc.r.domElement.toDataURL('image/jpeg', .93)) } fatti.push(nome) }
    return { dove: posto.nome, gente: L.map((q) => q.p.spec.tipo), fatti, tempi, persa: !!sc.guardia.persa } }, !!E.FERITI)
  console.log(JSON.stringify(r)); if (r.persa || !r.gente.length || !r.fatti.includes('svelto')) { male++; console.log('NO') }
} catch (e) { male++; console.log('NO', e.message) } finally { await b.close(); await v.close() }
console.log(male ? 'ROTTO: ' + male : 'tutto ok'); process.exit(male ? 1 : 0)
