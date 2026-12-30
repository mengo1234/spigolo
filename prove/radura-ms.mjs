// Chi pesa nella radura del mammut (senza bestie), nel gioco vero in Ultra: prima il tempo di scheda di ogni passata, poi lo stesso quadro con e senza ogni cosa della scena, a turno.
//   MISURA=1 node …/turno-pc.mjs <tema> --minuti 6 -- node prove/radura-ms.mjs [cartella]      LIVELLO=alta  POSTI=dieci,tre  QUANTI=16 (cose provate per posto)
import { mkdirSync, writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { OROLOGIO } from './orologio.js'
import { orologio } from './mammut-partita.js'
const E = process.env, dir = process.argv[2] ?? 'prove/uscite/radura'; mkdirSync(dir, { recursive: true }); let ko = 0
const v = await (await createServer({ logLevel: 'error', server: { host: '127.0.0.1', port: 0, watch: null, hmr: false } })).listen(), porta = v.httpServer.address().port
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
const POSTI = { dieci: [-252.7, 1.9, 462.3], tre: [-251.2, 1.7, 455.7] } // camera; guarda verso x +0,21 z -0,98
try {
  const p = await b.newPage(); await p.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 }); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); p.on('pageerror', (e) => { ko++; console.log('ERR', e.message) })
  await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${porta}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo'); await p.evaluate((n) => { __s.scena.scegli?.(n); document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.giro && __s.S.R?.extra?.giochi"); await new Promise((r) => setTimeout(r, 3000))
  await p.evaluate(async () => { const S = __s.S, sc = __s.scena, M = sc.ap; S.demo = false; S.passi = null; S.leva = true; S.durata = 1e9; sc.bloccaQualita = true; M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0); S.giro.vai(-250, 450, 0); sc.salta = true; M.prepara(-250, 450); await M.pronto }); await orologio(p)
  for (let i = 0; i < 160; i++) { await p.evaluate(() => { Object.assign(__s.S.d, { x: -262, z: 470, v: 0, caduta: null, immune: 1 }); unPasso() }); await new Promise((r) => setTimeout(r, 30)) }
  for (const n of (E.POSTI ?? 'dieci,tre').split(',')) {
    const r = await p.evaluate(async ([x, su, z], quanti) => { const sc = __s.scena, M = sc.ap, R = sc.r, gl = R.getContext(), X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), k = sc.c, B = M.montagna.mammut, y = M.altezza(x, z) + su
      if (B?.m) for (const c of [B.m, ...(B.L ?? [])]) (c.o ?? c.g).visible = false
      k.position.set(x, y, z); k.up.set(0, 1, 0); k.lookAt(x + 2.1, y - .25, z - 9.8); k.updateMatrixWorld(true); for (let i = 0; i < 6; i++) { sc.ritrae(); await new Promise((f) => setTimeout(f, 60)) }
      const foto = R.domElement.toDataURL('image/jpeg', .9), leggi = async (q) => { for (let i = 0; i < 400; i++) { if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) return gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; await new Promise((f) => setTimeout(f, 2)) } return NaN }, med = (L) => +[...L].sort((a, c) => a - c)[L.length >> 1].toFixed(2)
      // una passata per volta
      const P = new Map(), vero = R.render; let dentro = 0, Q = [], conto
      R.render = function (s, c) { if (dentro++) { vero.call(R, s, c); dentro--; return } const q = gl.createQuery(), t = R.getRenderTarget(), n = `${conto++} ${s === M.scena ? 'MONDO' : s.name || s.children?.[0]?.material?.name || s.material?.name || s.type} ${t ? t.width + 'x' + t.height : 'schermo'}`; gl.beginQuery(X.TIME_ELAPSED_EXT, q); const c0 = R.info.render.calls, g0 = R.info.render.triangles; vero.call(R, s, c); gl.endQuery(X.TIME_ELAPSED_EXT); Q.push([n, q, R.info.render.calls, R.info.render.triangles]); dentro-- }
      for (let i = 0; i < 9; i++) { Q = []; conto = 0; sc.ritrae(); for (const [n, q, c, t] of Q) { const ms = await leggi(q); if (!P.has(n)) P.set(n, { L: [], c, t }); P.get(n).L.push(ms) } } R.render = vero
      const passate = [...P].map(([n, o]) => [n, med(o.L), o.c, o.t]).filter((q) => q[1] > .15).sort((a, c) => c[1] - a[1])
      // chi disegna qualcosa: ramo per ramo, si scende finché un ramo è un contenitore grosso; triangoli mandati alla scheda in tutto il quadro
      const auto = R.info.autoReset, tri = () => { R.info.autoReset = false; R.info.reset(); sc.ritrae(); const t = [R.info.render.triangles, R.info.render.calls]; R.info.autoReset = auto; return t }; tri(); const T0 = tri(), chi = [], nome = (o, su) => `${su}/${o.name || o.material?.name || o.type}${o.parent ? '#' + o.parent.children.indexOf(o) : ''}`
      const guarda = (o, su, giu) => { if (!o.visible || !o.children) return; o.visible = false; const t = tri(); o.visible = true; const dt = T0[0] - t[0], dc = T0[1] - t[1]; if (dc < 1) return; if (giu && o.children.length > 1 && !o.isMesh && dc > 6) for (const f of [...o.children]) guarda(f, nome(o, su), giu - 1); else chi.push([nome(o, su), dt, dc, o]) }
      for (const o of [...M.scena.children]) guarda(o, '', 2)
      chi.sort((a, c) => c[1] - a[1]); const righe = [], prova = [...chi.slice(0, quanti - 6), ...chi.slice(quanti - 6).filter((q) => q[2] > 0).sort((a, c) => c[2] - a[2]).slice(0, 6)]
      const intero = await pesaGioco(() => {}, 6)
      righe.push(['OMBRE (senza rifarle)', 0, 0, await pesaGioco((n) => { R.shadowMap.autoUpdate = !!n; if (!n) R.shadowMap.needsUpdate = false }, 6)])
      for (const [n, dt, dc, o] of prova) righe.push([n, dt, dc, await pesaGioco((s) => { o.visible = !!s }, 6)])
      const alberi = chi.filter((q) => /alber|abet|chiom|fronda|bosc/i.test(q[0])); if (alberi.length) righe.push([`TUTTI GLI ALBERI (${alberi.length})`, 0, 0, await pesaGioco((s) => { for (const q of alberi) q[3].visible = !!s }, 6)])
      return { foto, intero, T0, passate, righe: righe.sort((a, c) => (c[3]?.pesa ?? 0) - (a[3]?.pesa ?? 0)), altri: chi.length } }, POSTI[n], +(E.QUANTI ?? 16))
    writeFileSync(`${dir}/radura-${n}.jpg`, Buffer.from(r.foto.split(',')[1], 'base64')); console.log(`\n== ${n}: quadro ${JSON.stringify(r.intero)}, triangoli ${r.T0[0]}, disegni ${r.T0[1]}, cose ${r.altri}`)
    for (const q of r.passate.slice(0, 22)) console.log(`  passata ${String(q[1]).padStart(6)} ms  ${q[0]}  (${q[2]} disegni, ${q[3]} triangoli)`); for (const q of r.righe) console.log(`  pesa ${String(q[3]?.pesa).padStart(6)} ms  ${q[0]}  (${q[1]} triangoli, ${q[2]} disegni)`)
  }
} catch (e) { ko++; console.log('NO', e.stack) } finally { await b.close(); await v.close() }
process.exit(ko ? 1 : 0)
