// node prove/finale-foto.mjs cartella [secondi,…]   (server acceso): il finale fotografato a quei secondi, più chi è a terra visto da vicino di lato
import puppeteer from 'puppeteer-core'
import { writeFileSync, mkdirSync } from 'node:fs'
const [, , dir = 'prove/uscite/finale', quando = '5.5,8.9,9.8,11.2'] = process.argv; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); p.setDefaultTimeout(120000); await p.setViewport({ width: 800, height: 450, deviceScaleFactor: 1 }); p.on('pageerror', (e) => console.log('ERR', e.stack.split('\n').slice(0, 3).join(' | ')))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti")
await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, V = await import('/src/sopravvivi.js'), { vivo } = await import('/src/vivo.js'), { incontri } = await import('/src/avventura.js'), { Aiuto } = await import('/src/aiuto.js'), { BRACCIA } = await import('/src/sciatore.js'); S.fase = 'prova'; S.demo = false; S.passi = null; const X = S.R.extra; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; for (const n of S.gente.lista) { n.vivo = false; n.g.visible = false } S.gente.semina = () => false
    // Calcola la posa anche fra gli scatti. Su una cattura a fotogrammi radi
    // il preriscaldamento asincrono altrimenti nasconde pezzi del modello.
    sc.guardia.spenta = true; sc.guardia.accesa = false
    const vero = sc.scorri.bind(sc); sc.passo = () => {}; const aiuto = new Aiuto({ livello: 'medio' }); let ora = 1000
    window.corpo = (lato = 0, altro = {}) => ({ t: (ora += 1000 / 60), piegaS: 48, piegaD: 48, gambe: lato, busto: lato, angolazione: 0, spalle: 0, bustoAvanti: 30, caricoD: 0.5, giroSpalle: 0, base: 0.85, largo: 1, lato: 0, asseGinocchia: 1, visto: 1, polsiSu: false, spostato: 0, uovo: 0, spazza: 0, braccia: S.m?.braccia ?? BRACCIA, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, ...altro })
    // un passo di gioco: la discesa, l'aiuto, la vita; si disegna solo se serve
    window.passo = (m = corpo(), dt = 1 / 60, scia = true) => { S.m = S.fluida = m; if (scia) S.giro.passo(m, dt); if (!S.giro.salita && scia) aiuto.passo(dt, S.d); V.vivi(S, dt, __s.incontri, sc, __s.io); if (!S.giro.salita && !S.fermati) incontri(S, dt, __s.incontri); S.d.eventi.length = 0 }
    window.vai = (sec, m, f) => { for (let t = 0; t < sec; t += 1 / 60) { passo(m?.(t)); if (f?.(t)) return t } return sec }; window.disegna = () => vero(1 / 60, { piega: 45, angolazione: 0, bustoAvanti: 28, giroSpalle: 0, avanti: 0, base: 1, braccia: S.m.braccia })
    window.vivo = vivo; window.V = V; window.vita = V.dentro; window.preme = (che) => { vivo.manda('comando', { che, giu: true, dx: 0, dy: 0 }); vivo.manda('comando', { che, giu: false, dx: 0, dy: 0 }) }
})
await p.evaluate(() => { const q = __s.S; q.giro.vai(q.d.x, q.d.z, 0); passo() }); await p.waitForFunction('passo(), !!vita()?.fiato && !!vita()?.finale')
const foto = await p.evaluate(async (tempi, X, Z) => {
  const S = __s.S, sc = __s.scena, io = __s.io, W = vita(), f = W.fiato, F = W.finale, out = []; S.giro.vai(X ?? S.d.x, Z ?? S.d.z, 0.4); W.mondo.prepara(S.d.x, S.d.z); F.prepara(); await F.arriva
  io.monete = 100; f.v.zaino = {}; f.v.tasca = false; f.v.energia = 0.0001; f.sfinito = 99; vai(40, null, () => F.attivo); const r = sc.r, c = sc.c, gira = sc.finitura
  const scatta = () => { gira.ritrae(sc.scenaAp ?? W.mondo.scena, c, sc.Q ?? {}, true, 0); return r.domElement.toDataURL('image/jpeg', 0.9) }
  for (const t of tempi) { while (F.t < t && F.attivo) { passo(undefined, 1 / 30); disegna() }
    sc.salta = true; disegna(); sc.t += 1 / 30; sc.ap.aggiorna(c, sc.tu.gruppo.position, sc.t); sc.ritrae(); out.push([`t${t}`, r.domElement.toDataURL('image/jpeg', 0.9)])
    if (t > 6.4 && !F.vicino) { F.vicino = 1; const g = sc.tu.gruppo, G = sc.tu.punti, m = W.mondo; g.updateMatrixWorld(true); const alto = (v) => { const q = g.localToWorld(v.clone()); return +(q.y - m.altezza(q.x, q.z)).toFixed(3) }
      out.push(['quote', JSON.stringify({ ginocchia: G.ginocchia.map(alto), petto: alto(G.petto), testa: G.testa?.isVector3 ? alto(G.testa) : null, scarponi: sc.tu.piedi.map((p) => alto(p.position)), pendenza: +((m.altezza(g.position.x + 1, g.position.z) - m.altezza(g.position.x - 1, g.position.z)) / 2).toFixed(2) + ' ' + +((m.altezza(g.position.x, g.position.z + 1) - m.altezza(g.position.x, g.position.z - 1)) / 2).toFixed(2), giro: g.rotation.toArray().slice(0, 3).map((x) => +x.toFixed(2)) })])
      const cp = c.position.clone(), cq = c.quaternion.clone(), zo = c.zoom; c.zoom = 1; c.updateProjectionMatrix()
      for (const [n, a, d, h] of [['lato1', 1.57, 1.9, 0.35], ['lato2', -1.57, 1.9, 0.35], ['piedi', 0.5, 2.0, 0.6]]) { const w = g.rotation.y, x = g.position.x + Math.sin(a - w) * d, z = g.position.z + Math.cos(a - w) * d; c.position.set(x, m.altezza(x, z) + h, z); c.lookAt(g.position.x, g.position.y + 0.12, g.position.z); c.updateMatrixWorld(); const luce = r.toneMappingExposure; r.toneMappingExposure = luce * 2.6; r.setRenderTarget(null); r.render(W.mondo.scena, c); out.push([n, r.domElement.toDataURL('image/jpeg', 0.92)]); r.toneMappingExposure = luce }
      c.position.copy(cp); c.quaternion.copy(cq); c.zoom = zo; c.updateProjectionMatrix() } }
  return out
}, quando.split(',').map(Number), process.env.X ? +process.env.X : null, process.env.Z ? +process.env.Z : null)
for (const [n, u] of foto) if (n === 'quote') console.log(u); else writeFileSync(`${dir}/${n}.jpg`, Buffer.from(u.split(',')[1], 'base64'))
await b.close()
