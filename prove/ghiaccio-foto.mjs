// Le lastre di ghiaccio nel gioco vero, da lontano e da un passo (server acceso; PORTA, CHROME, ANGOLO).
// node prove/ghiaccio-foto.mjs [cartella] → prove/uscite/<cartella>/<nome>.jpg · W, H, LIVELLO, ORA=9.5, SCIA=sopra,piano,botto,giu (con te sopra) · SOLO=lontano,arrivo,vicino,passo,terra,contro,seconda
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, [cartella = 'ghiaccio'] = process.argv.slice(2), dir = `prove/uscite/${cartella}`; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 960), height: +(E.H ?? 540) }); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(400000)
  let n = 0; p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 5).join(' | ')) }); p.on('console', (m) => { if (m.type() === 'error' && /shader|GLSL|program/i.test(m.text()) && n++ < 4) console.log('GL', m.text().slice(0, 900)) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
  console.log(await p.evaluate(async ([livello]) => {
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1000))
    const S = __s.S, sc = __s.scena, d = S.d, posa = (await import('/src/sciatore.js')).posaIdeale(0), disegna = sc.disegna.bind(sc), G = S.gente; S.fase = 'prova'; S.demo = false; sc.bloccaQualita = true; if (livello) sc.scegli(livello); sc.disegna = () => {}
    document.querySelectorAll('body > *:not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden' })
    // le lastre più grandi al centro delle piste, con la neve prima
    const V = []; for (const q of G.percorsi) for (let a = 60; a < q.lunga - 60; a += 6) { const [x, z, tx, tz] = q.qui(a, []); let k = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) k += G.gelo(x + i * 2.5, z + j * 2.5); V.push({ k: k / 25 - 0.4 * G.gelo(x - tx * 22, z - tz * 22), x, z, tx, tz, nome: q.nome }) }
    V.sort((a, b) => b.k - a.k); const L = [V[0], V.find((q) => Math.hypot(q.x - V[0].x, q.z - V[0].z) > 300)]; window.__L = L
    const h = (x, z) => sc.ap.altezza(x, z)
    window.__foto = async (dietro, lato, su, avanti, fov, quale = 0, gira = 0) => {
      const q = L[quale], c = Math.cos(gira), s = Math.sin(gira), tx = q.tx * c - q.tz * s, tz = q.tx * s + q.tz * c, ox = q.x - tx * dietro - tz * lato, oz = q.z - tz * dietro + tx * lato, mx = q.x + tx * avanti, mz = q.z + tz * avanti
      Object.assign(d, { x: ox, z: oz, rotta: Math.atan2(tx, -tz), v: 0, y: h(ox, oz), caduta: null, aria: 0 }); for (const g of G.lista) if (g.vivo && Math.hypot(g.x - q.x, g.z - q.z) < 60) G.spegni(g)
      for (let k = 0; k < 80; k++) { sc.passo(0.05, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false; const C = sc.c; C.position.set(ox, h(ox, oz) + su, oz); C.up.set(0, 1, 0); C.lookAt(mx, h(mx, mz), mz); C.fov = fov; C.updateProjectionMatrix(); C.updateMatrixWorld(); disegna(1 / 60); if (k > 10 && sc.guardia.libera !== false) break; await new Promise((r) => setTimeout(r, 25)) }
      return sc.r.domElement.toDataURL('image/jpeg', 0.93)
    }
    // chi scia davvero sulla lastra: la fisica vera, le levette finte, la camera del gioco
    const { misura } = await import('/src/comandi.js')
    for (let k = 0; k < 400 && !G.fermiPronti; k++) await new Promise((r) => setTimeout(r, 100))
    window.__scia = async (leva, sec, quale = 1) => {
      const q = L[quale], D = 26, x = q.x - q.tx * D, z = q.z - q.tz * D; d.metti(x, z, Math.atan2(q.tx, -q.tz)); Object.assign(d, { v: 11, cade: true, caduta: null, immune: 0, aiuto: 0, attrezzo: 'sci', y: null }); for (const g of G.lista) if (g.vivo && Math.hypot(g.x - q.x, g.z - q.z) < 90) G.spegni(g)
      let t = 0, su = -1, m; const scendi = () => { if (su < 0 && (d.lastra ?? 0) > 0.6) su = t; const y = su < 0 ? 0 : leva === 'botto' ? -1 : leva === 'piano' ? -Math.min(0.5, (t - su) * 0.6) : 0; m = misura({ x: 0, y }, d); d.passo(m, 1 / 60); t += 1 / 60 }
      sc.tu.gruppo.visible = true; while (t < 9 && (su < 0 || t - su < sec)) { scendi(); sc.passo(1 / 60, { ...posa, ...m, base: 1 }) } for (let k = 0; k < 40; k++) { disegna(1 / 600); if (k > 6 && sc.guardia.libera !== false) break; await new Promise((r) => setTimeout(r, 25)) }
      return [`v ${(d.v * 3.6).toFixed(0)} km/h · barcolla ${(d.barcolla ?? 0).toFixed(2)} · ghiaccio ${(d.gelo ?? 0).toFixed(2)} · ${d.caduta ? 'a terra: ' + d.caduta.causa + ' ' + d.caduta.modo : 'in piedi'}`, sc.r.domElement.toDataURL('image/jpeg', 0.93)]
    }
    return L.map((q) => `${q.nome} ${q.k.toFixed(2)}`).join(' · ')
  }, [E.LIVELLO]))
  const M = { lontano: [55, 3, 3.2, 10, 45], arrivo: [22, 2, 2.4, 6, 50], vicino: [9, 1.5, 1.9, 2, 50], passo: [2.6, 0.3, 1.6, 1.4, 48], terra: [2.2, 0.4, 0.55, 3, 45], contro: [14, 0, 1.7, 0, 50, 0, Math.PI * 0.75], seconda: [16, -2, 2.4, 4, 50, 1] }
  const scia = { sopra: ['nulla', 0.4], piano: ['piano', 1], botto: ['botto', 0.75], giu: ['botto', 1.5] }; for (const k of (E.SCIA ?? 'sopra,piano,botto,giu').split(',').filter(Boolean)) { const [detto, f] = await p.evaluate((a) => window.__scia(...a), scia[k]); writeFileSync(`${dir}/scia-${k}.jpg`, Buffer.from(f.split(',')[1], 'base64')); console.log(k, detto) }
  for (const k of (E.SOLO ?? Object.keys(M).join()).split(',').filter(Boolean)) { const f = await p.evaluate((a) => window.__foto(...a), M[k]); writeFileSync(`${dir}/${k}.jpg`, Buffer.from(f.split(',')[1], 'base64')); console.log(k) }
} finally { await b.close() }
