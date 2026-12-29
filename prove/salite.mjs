// node prove/salite.mjs (server acceso, PORTA=5410): una salita intera su tutti gli impianti, a passi di 1/30 s, con la camera del gioco: scatti, salti di camera, quote, tempi.
// Poi la risalita vera del gioco, quella breve a inquadrature: deve durare fra 9 e 15 secondi su tutti gli impianti e arrivare senza stacchi.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 480, height: 320 }); p.setDefaultTimeout(200000); p.setDefaultNavigationTimeout(200000)
p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo")
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci'"); await new Promise((r) => setTimeout(r, 8000)); await p.waitForFunction("__s.S?.fase === 'scia'") // il sipario si apre quando la scheda grafica è pronta: fermando il gioco prima, ripartirebbe da solo sotto la prova
await p.evaluate(() => { const S = __s.S, sc = __s.scena; S.fase = 'foto'; sc.vero = sc.passo.bind(sc); sc.passo = () => {}; sc.bloccaQualita = true; sc.rr = sc.r.render.bind(sc.r) })
const nomi = await p.evaluate(() => __s.scena.ap.impianti.map((i) => i.nome))
let male = 0
for (const n of nomi) { const r = await p.evaluate((n) => {
  const S = __s.S, sc = __s.scena, M = sc.ap, imp = M.impianti.find((i) => i.nome === n), posa = { piega: 45, angolazione: 0, bustoAvanti: 30, giroSpalle: 0, avanti: 0, base: 1, braccia: sc.tu.posa.braccia, piegaS: 45, piegaD: 45, caricoD: 0.5 }
  S.giro.salita = { imp, s: 1.5, velocita: Math.max(14, imp.L / 75), intera: true }; const q = S.giro.salita; sc.salta = true
  let t = 0, esito, maxB = 0, maxR = 0, rulli = 0, salto = 0, sotto = 9, prima = null, viste = new Set(), dv = 0, vp = 0, tuS = 0, tp = null
  while (t < 300) {
    esito = S.giro.passo(posa, 1 / 30, posa); t += 1 / 30; if (esito === 'cima' || !S.giro.salita) break
    if (q.tocca) { rulli++; q.tocca = 0 }
    sc.r.render = () => {}; if (sc.composer) sc.composer.render = () => {}; const cambio = q.quadro; sc.vero(1 / 30, posa); viste.add(q.quadro)
    const c = sc.c.position; if (prima && cambio === q.quadro) salto = Math.max(salto, c.distanceTo(prima)); prima = c.clone(); sotto = Math.min(sotto, c.y - M.altezza(c.x, c.z))
    const g = sc.tu.gruppo.position; if (tp) tuS = Math.max(tuS, g.distanceTo(tp)); tp = g.clone()
    dv = Math.max(dv, Math.abs((q.v ?? 0) - vp) * 30); vp = q.v ?? 0; maxB = Math.max(maxB, Math.abs(q.b ?? 0)); maxR = Math.max(maxR, Math.abs(q.r ?? 0))
  }
  const d = S.d ?? S.giro.d
  const r = { L: Math.round(imp.L), t: +t.toFixed(0), esito, viste: [...viste], piloni: imp.piloni.length, rulli, becc: +maxB.toFixed(3), roll: +maxR.toFixed(3), accel: +dv.toFixed(1), saltoCam: +salto.toFixed(2), saltoTu: +tuS.toFixed(2), camSulTerreno: +sotto.toFixed(2), stacco: d && tp ? +Math.hypot(d.x - tp.x, d.z - tp.z).toFixed(1) : null }
  return r
}, n); const bene = r.esito === 'cima' && r.camSulTerreno > 0.6; if (!bene) male++; console.log(bene ? 'OK  ' : 'MALE', n.padEnd(18), JSON.stringify(r)) } // l'inquadratura non va mai sotto la neve
for (const n of nomi) for (let giro = 0; giro < 2; giro++) {
  const r = await p.evaluate(async (n) => {
    const S = __s.S, sc = __s.scena, G = S.giro, M = sc.ap, imp = M.impianti.find((i) => i.nome === n), posa = { piega: 45, angolazione: 0, bustoAvanti: 30, giroSpalle: 0, avanti: 0, base: 1, braccia: sc.tu.posa.braccia, piegaS: 45, piegaD: 45, caricoD: 0.5 }
    G.salita = null; G.d.x = imp.valle[0] + 9; G.d.z = imp.valle[1] + 6; M.prepara(G.d.x, G.d.z); sc.salta = true; sc.vero(1 / 30, posa); G.sali(imp); const q = G.salita
    let t = 0, fine = 0, tuS = 0, cam = 0, tp = null, cp = null, k = -1, indietro = 0, vMin = 9, fuori = 0
    while (t < 40 && (!fine || t < fine + 3)) {
      const e = G.passo(null, 1 / 30); t += 1 / 30; if (e === 'cima') fine = t; sc.vero(1 / 30, posa); if (Math.round(t * 30) % 6 === 0) await new Promise((r) => setTimeout(r))
      const g = sc.tu.gruppo.position, c = sc.c.position; if (q.k === q.scene.length - 1 && k === q.k && q.tk > 0.1) { tuS = Math.max(tuS, g.distanceTo(tp)); cam = Math.max(cam, c.distanceTo(cp)) } // dall'arrivo in poi nessuno stacco, né tuo né della camera
      if (fine) { vMin = Math.min(vMin, G.d.v); if (G.d.caduta) fuori++ } k = q.k; tp = g.clone(); cp = c.clone()
    }
    return { t: +fine.toFixed(1), scene: q.scene.map((s) => s.tipo).join(' '), pronta: M.pronta(...imp.uscita.p[0]), saltoTu: +tuS.toFixed(2), saltoCam: +cam.toFixed(2), vMin: +vMin.toFixed(1), cadute: fuori }
  }, n)
  const bene = r.t >= 9 && r.t <= 15 && r.saltoTu < 0.45 && r.saltoCam < 0.6 && !r.cadute; if (!bene) male++; console.log(bene ? 'OK  ' : 'MALE', 'breve', n.padEnd(18), JSON.stringify(r))
}
console.log(male ? `${male} risalite fuori misura` : 'Risalite brevi: tutte fra 9 e 15 secondi, senza stacchi in cima'); await b.close(); process.exitCode = male ? 1 : 0
