// Chi costa in un fotogramma: chiamate e triangoli per la scena e per le ombre, sommati per famiglia di oggetti, e quanto ci mette il processore a mandarli. Luogo per luogo, livello per livello.
// PORTA=5424 LIVELLI=alta,estrema LUOGHI=0,3 node prove/costo-quadro.mjs [quante righe]   (server acceso; senza scheda grafica i tempi della scheda non ci sono, i conti sì)
import puppeteer from 'puppeteer-core'
import { OROLOGIO } from './orologio.js'
const PORTA = process.env.PORTA ?? 5410, LIVELLI = (process.env.LIVELLI ?? 'estrema').split(','), LUOGHI = (process.env.LUOGHI ?? '0').split(',').map(Number), RIGHE = +(process.argv[2] ?? 14)
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.setViewport({ width: 640, height: 360 }) // piccolo apposta: chiamate e triangoli non dipendono dalla finestra
await p.evaluateOnNewDocument((q) => localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', qualita: q })), LIVELLI[0]); await p.evaluateOnNewDocument(OROLOGIO)
await p.goto(`http://127.0.0.1:${PORTA}/`); await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.vivo', { timeout: 200000 })
await p.evaluate('__s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO)'); await p.waitForFunction('__s.S?.fase === "scia" && !document.body.classList.contains("sipario")', { timeout: 600000 })
for (const n of LUOGHI) for (const l of LIVELLI) {
  const q = await p.evaluate(async ([n, l]) => {
    const s = __s.scena, S = __s.S, r = s.r, M = s.ap, I = M.impianti[n % M.impianti.length]; S.passi = null; s.scegli(l); S.R.giro.parti(I); corri(0.5); await new Promise((f) => setTimeout(f, 400)); await M.pronto; S.d.v = 12; corri(3); for (let i = 0; i < 6; i++) { unPasso(); await new Promise((f) => setTimeout(f, 30)) }
    const vero = r.renderBufferDirect, F = new Map(), tot = { scena: [0, 0], ombre: [0, 0], ore: 0 }
    const radice = (o) => { let a = o; const via = []; while (a && a !== M.scena) { if (a.name) via.unshift(a.name); a = a.parent } return via[0] }
    r.renderBufferDirect = function (cam, sc, g, m, o, gr) { const prima = r.info.render.triangles, c0 = r.info.render.calls; vero.call(this, cam, sc, g, m, o, gr); const dove = cam.isOrthographicCamera ? 'ombre' : 'scena', t = r.info.render.triangles - prima, c = r.info.render.calls - c0
      tot[dove][0] += c; tot[dove][1] += t; const k = `${dove} · ${radice(o) ?? '—'} · ${m.name || o.material?.name || m.type} · ${o.isInstancedMesh ? 'serie' : o.isSkinnedMesh ? 'ossa' : g.index ? 'maglia' : 'sciolta'} ${o.userData.famiglia ?? ''}${Object.keys(g.attributes).filter((a) => !/^(position|normal|uv|color)$/.test(a)).slice(0, 3).join('+')}`; const v = F.get(k) ?? [0, 0]; v[0] += c; v[1] += t; F.set(k, v) }
    const Q = 3; for (let i = 0; i < Q; i++) { const t = performance.timeOrigin ? Date.now() : 0; unPasso(); tot.ore += Date.now() - t } r.renderBufferDirect = vero
    return { nome: I.nome, Q, tot, L: [...F].map(([k, v]) => [k, v[0] / Q, v[1] / Q]) }
  }, [n, l])
  const T = q.tot, f = (v) => (v / 1e6).toFixed(2); console.log(`\n■ ${q.nome} · ${l}: scena ${(T.scena[0] / q.Q).toFixed(0)} chiamate ${f(T.scena[1] / q.Q)} M · ombre ${(T.ombre[0] / q.Q).toFixed(0)} chiamate ${f(T.ombre[1] / q.Q)} M`)
  const righe = (i) => q.L.sort((a, c) => c[i] - a[i]).slice(0, RIGHE).map(([k, c, t]) => `  ${String(Math.round(c)).padStart(5)} ch ${f(t).padStart(6)} M  ${k}`).join('\n'); console.log(' per triangoli\n' + righe(2) + '\n per chiamate\n' + righe(1))
}
await b.close()
