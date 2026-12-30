// I capelli della gente al rifugio, nel gioco vero: quanti secondi dal sipario dura il programma svelto (persone-corpo.js, RIPIEGO), e la stessa terrazza con quello e con quello vero.
// PORTA=5410 USCITE=cartella node prove/spigolo-capelli-ripiego.mjs dopo   (server acceso; CHROME, ANGOLO, LIVELLO; ASPETTA=secondi al massimo per il programma vero)
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
const E = process.env, versione = process.argv[2] ?? 'dopo', dir = E.USCITE ?? 'prove/uscite/capelli-ripiego'; mkdirSync(dir, { recursive: true }); if (versione !== 'dopo') process.exit(0)
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0; try {
  const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; let s = 20261230; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 }, E.LIVELLO ?? 'ultra')
  await p.setViewport({ width: 1920, height: 1080 }); let n = 0; p.on('pageerror', (e) => { male++; if (n++ < 8) console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
  await p.exposeFunction('salva', (nome, foto) => { writeFileSync(`${dir}/capelli-${nome}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log('foto', nome) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 600000 })
  await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario') && __s.scena.modo === 'libero'", { timeout: 900000 })
  const r = await p.evaluate(async (aspetta) => { // prima il gioco gira da sé: quando arrivano i programmi
    const su = performance.now(), S = __s.S, sc = __s.scena, P = sc.ap.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), sec = (t) => t === undefined ? null : +((t - su) / 1000).toFixed(1)
    let giri = 0, vivo = true; const conta = () => { giri++; if (vivo) requestAnimationFrame(conta) }; requestAnimationFrame(conta); const R0 = S.R.extra.festa.posti, q0 = R0.find((o) => o.nome.startsWith('Kalcher')) ?? R0[0]; window.__posto = q0; S.giro.vai(q0.x + 12, q0.z + 12, 0) // un rifugio con poca gente: alla terrazza più piena sui Mac la scheda grafica cade
    while ((!P.stadi?.length || performance.now() - su < 20e3) && performance.now() - su < aspetta * 1000) await dormi(100); vivo = false
    return { fotogrammi: +(giri / ((performance.now() - su) / 1000)).toFixed(1), svelto_pronto_dopo_il_sipario: sec(sc.gentePronta), vero_dopo_il_sipario: sec(P.stadi?.[0]), ferite: sec(P.stadi?.[1]), persa: !!sc.guardia.persa } }, +(E.ASPETTA ?? 240))
  console.log(JSON.stringify(r)); writeFileSync(`${dir}/capelli.json`, JSON.stringify(r))
  r.foto = await p.evaluate(async () => { // poi si ferma, e le stesse persone coi due programmi
    const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, K = await import('/src/persone-corpo.js'), dormi = (ms) => new Promise((r) => setTimeout(r, ms)), disegna = sc.disegna.bind(sc), c = sc.c, X = window.__posto.x, Z = window.__posto.z; S.fase = 'foto'; sc.passo = () => {}; sc.disegna = () => {}; sc.tu.gruppo.visible = false
    const tu = { x: X + 12, y: M.altezza(X + 12, Z + 12), z: Z + 12 }, guarda = (a, b, f) => { c.position.set(...a); c.up.set(0, 1, 0); c.lookAt(...b); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() }, gira = async (n, G, ms = 12) => { for (let k = 0; k < n; k++) { G(); M.aggiorna(c, tu, sc.t += 1 / 60); if (k % 4 === 0) disegna(1 / 60); await dormi(ms) } }
    M.prepara(tu.x, tu.z); await M.pronto; await gira(400, () => guarda([tu.x, tu.y + 3, tu.z], [X, M.altezza(X, Z) + 1, Z], 46))
    const nel = ({ g, p }, x, y, z) => { g.G.updateWorldMatrix(true, false); return c.position.clone().set(p.corpo.x + x, p.corpo.y + y, p.corpo.z + z).applyMatrix4(g.G.matrixWorld).toArray() }, tutti = P.gruppi.flatMap((g) => g.pronto ? g.gente.map((p) => ({ g, p })) : []).filter(({ p }) => p.liv < 4 && p.spec.forma && !p.spec.bambino).sort((a, b) => a.p.dist - b.p.dist)
    const visti = new Set(), L = tutti.filter(({ p }) => { const k = p.spec.chioma + (p.spec.cappello ?? ''); return !visti.has(k) && visti.add(k) }).slice(0, 8), da = (q, m) => () => { const a = q.p.corpo.giro + .5; guarda(nel(q, Math.sin(a) * m, 1.7, Math.cos(a) * m), nel(q, 0, 1.4, 0), 38) }, out = [], u = () => sc.r.domElement.toDataURL('image/jpeg', .93)
    for (const [k, q] of L.entries()) { const G = da(q, 3); K.passaA({}); await gira(160, G); const riga = `${q.p.spec.tipo} ${q.p.spec.chioma} cappello ${q.p.spec.cappello ?? '-'} livello ${q.p.liv}`; disegna(0); await window.salva(`${k}-vero`, u()); K.passaA({ RIPIEGO: '' }); for (let f = 0; f < 200; f++) { disegna(0); await dormi(20) } disegna(0); /* si scatta subito: dopo un'attesa il browser ha già svuotato il quadro */ await window.salva(`${k}-svelto`, u()); out.push(riga) }
    return { visti: tutti.length, persa: !!sc.guardia.persa, dove: window.__posto.nome, out } }); console.log(JSON.stringify(r.foto, null, 1)); writeFileSync(`${dir}/capelli.json`, JSON.stringify(r)); if (r.foto.persa) { male++; console.log('NO la scheda grafica è caduta: le foto non valgono') }
} catch (e) { male++; console.log('NO', e.message) } finally { await b.close() }
process.exit(male ? 1 : 0)
