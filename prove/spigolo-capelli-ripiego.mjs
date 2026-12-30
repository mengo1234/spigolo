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
  const r = await p.evaluate(async (aspetta) => {
    const su = performance.now(), S = __s.S, sc = __s.scena, P = sc.ap.persone, K = await import('/src/persone-corpo.js'), dormi = (ms) => new Promise((r) => setTimeout(r, ms)), sec = (t) => t === undefined ? null : +((t - su) / 1000).toFixed(1), passati = []
    let q0 = 0, giri = 0, vivo = true; const conta = () => { giri++; if (vivo) requestAnimationFrame(conta) }; requestAnimationFrame(conta)
    const X = 256, Z = -1346; S.giro.vai(X + 12, Z + 24, 0) // la terrazza più piena, col gioco che gira da sé
    const gente = () => P.gruppi.flatMap((g) => g.pronto ? g.gente.map((p) => ({ g, p })) : []).filter(({ p }) => p.liv < 4 && p.spec.forma), nel = ({ g, p }, x, y, z) => { g.G.updateWorldMatrix(true, false); return sc.c.position.clone().set(p.corpo.x + x, p.corpo.y + y, p.corpo.z + z).applyMatrix4(g.G.matrixWorld) }
    const nome = () => 'RIPIEGO' in P.mat.m.defines ? 'svelto' : 'vero', scatta = (chi, m) => { const c = sc.c, f = c.fov, a = chi.p.corpo.giro + .5; c.position.copy(nel(chi, Math.sin(a) * m, 1.6, Math.cos(a) * m)); c.up.set(0, 1, 0); c.lookAt(nel(chi, 0, chi.p.corpo.siede ? 1.05 : 1.45, 0)); c.fov = 40; c.updateProjectionMatrix(); c.updateMatrixWorld(); sc.disegna(1 / 60); const u = sc.r.domElement.toDataURL('image/jpeg', .92); c.fov = f; c.updateProjectionMatrix(); return u }
    while (performance.now() - su < 60e3 && gente().length < 20) await dormi(250); await dormi(4000); const scelti = () => gente().sort((a, b) => a.p.dist - b.p.dist).filter((_, k) => k % 3 === 0).slice(0, 6)
    const giro = async (che, L) => { const riga = []; for (const [k, chi] of L.entries()) { scatta(chi, 2.6); await dormi(120); await window.salva(`${che}-${k}`, scatta(chi, 2.6)); riga.push(`${chi.p.spec.tipo} ${chi.p.spec.chioma} cappello ${chi.p.spec.cappello ?? '-'} livello ${chi.p.liv}`) } return riga }
    const L = scelti(), subito = nome(), fps = giri / ((performance.now() - su) / 1000), vivi = await giro('subito-' + subito, L); while (!P.stadi?.length && performance.now() - su < aspetta * 1000) await dormi(250)
    const out = { fotogrammi: +fps.toFixed(1), quando_foto: subito, svelto_pronto_dopo_il_sipario: sec(sc.gentePronta), vero_dopo_il_sipario: sec(P.stadi?.[0]), ferite: sec(P.stadi?.[1]), gente: vivi }
    if (P.stadi?.length) { await dormi(1500); await giro('vero', L); P.leggera(); for (let k = 0; k < 120 && !(sc.r.properties.get(P.mat.m).currentProgram?.cacheKey ?? '').includes('RIPIEGO'); k++) { scatta(L[0], 2.6); await dormi(250) } await dormi(1500); await giro('svelto', L) } vivo = false; return out
  }, +(E.ASPETTA ?? 240)); console.log(JSON.stringify(r, null, 1)); writeFileSync(`${dir}/capelli.json`, JSON.stringify(r))
} catch (e) { male++; console.log('NO', e.message) } finally { await b.close() }
process.exit(male ? 1 : 0)
