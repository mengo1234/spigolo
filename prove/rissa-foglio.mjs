// Il foglio della rissa: lo stesso colpo su otto punti, da due lati, in studio. node prove/con-server.mjs prove/rissa-foglio.mjs [cartella]   (su Linux: ANGOLO=swiftshader)
// Una riga per punto e lato, una colonna per istante. Il caso è uguale in tutte le righe: quello che cambia fra due righe lo fa il colpo. Misura anche piedi, ginocchia, tempo e quanto due punti si somigliano.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const dir = process.argv[2] ?? process.env.USCITE ?? 'prove/uscite/rissa'; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 1200000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let male = 0
try {
  const p = await b.newPage(); await p.setViewport({ width: 210, height: 250 }); p.on('pageerror', (e) => { male++; console.log('ERRORE', e.message) }); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) console.log('ERR', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/persone-studio.html`); await p.waitForFunction('window.pronto', { timeout: 120000 })
  const R = await p.evaluate(async (parte) => { // PARTE=0 o 1: metà foglio per volta, senza PARTE tutto
    const { Corpo, AZIONI } = await import('/src/movimenti.js'), { Reazione } = await import('/src/reazione.js'), T = ST.THREE, dt = 1 / 60, TEMPI = [0, .07, .13, .2, .33, .5, .8, 1.2, 1.8]
    // punto, quello che si passa alla Reazione, mossa, osso e scarto dove si vede la freccia (x per la sua sinistra)
    const COLPI = [['mandibola', 'mandibola', 'gancio', 'Head', .07, .02, .07], ['naso', 'naso', 'diretto', 'Head', 0, .07, .12], ['nuca', 'nuca', 'gancio', 'Head', 0, .06, -.1], ['plesso', 'plesso', 'corpo', 'Spine1', 0, .02, .14], ['fegato', 'fegato', 'corpo', 'Spine1', -.1, -.03, .11], ['spalla', 'spalla', 'diretto', 'UpperArm', 0, 0, .07], ['schiena', 'schiena', 'diretto', 'Spine2', 0, .02, -.13], ['ginocchio', 'ginocchio', 'calcio', 'Calf', 0, 0, .07]]
    const via = parte === '' ? null : +parte; if (via !== null) COLPI.splice(via ? 0 : 4, 4)
    const freccia = new T.Mesh(new T.ConeGeometry(.035, .16, 10).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xe02020, depthTest: false })); freccia.renderOrder = 9; ST.s.add(freccia)
    const W = 210, H = 250, foglio = document.createElement('canvas'), RESTO = [['ginocchio', 'vattene', 'se ne va zoppicando'], ['braccio', 'affronta', 'guardia: braccio sin. male'], ['plesso', 'affronta', 'guardia: senza fiato']].slice(0, via === 0 ? 0 : 3), righe = COLPI.length * 2 + RESTO.length; foglio.width = W * TEMPI.length; foglio.height = H * righe; const G = foglio.getContext('2d'), vero = Math.random, dati = [], tracce = {}, U = {}
    let r = 0; for (const [punto, zona, che, osso, ox, oy, oz] of COLPI) for (const lato of [1, -1]) {
      let s = 4242; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
      ST.pulisci(); const q = ST.aggiungi('montanaro', 3), c = new Corpo(q.posa, 2.4); c.suolo = () => 0; c.x = c.y = c.z = 0; c.giro = 0; let t = 5; const m = {}; for (let i = 0; i < 60; i++) { t += dt; AZIONI.sta(c, t, m); c.quadro(dt, q.riga) }
      const dietro = punto === 'nuca' || punto === 'schiena', fianco = che === 'gancio' ? .8 : .35, l = Math.hypot(1, fianco), x = -lato * fianco / l, z = (dietro ? 1 : -1) / l // il verso del colpo: da davanti (o da dietro) e dal suo lato
      const N = { x: -x * .85, y: 0, z: -z * .85 }, X = new Reazione(c, { nemico: () => N, colpisce: () => 0, ostacoli: [], muro: null }, { coraggio: .5, robusto: .5, nervi: .5 }); X.vita = X.pieno = 5; X.mancino = false
      const nome = osso === 'UpperArm' || osso === 'Calf' ? (lato > 0 ? 'L_' : 'R_') + osso : osso, D = { riga: `${punto} ${lato > 0 ? 'sin' : 'des'}`, zona, scivola: 0, ginocchio: 0, ms: 0, fasi: [] }, tr = tracce[D.riga] = [], piedi = [{}, {}]; let k = 0, tt = 0, passi = 0
      const foto = () => { ST.scatta([c.x * .6, .95, c.z * .6], dietro ? 205 : 25, 5.4, .1, 24); G.drawImage(ST.r.domElement, k * W, r * H, W, H); G.fillStyle = '#000a'; G.fillRect(k * W, r * H, k ? 46 : 150, 17); G.fillStyle = '#fff'; G.font = '600 12px sans-serif'; G.fillText(k ? TEMPI[k].toFixed(2) + ' s' : D.riga, k * W + 4, r * H + 13); k++ }
      q.posa.punto(U, nome, punto === 'mandibola' ? ox * lato : ox, oy, oz); freccia.position.set(U.x - x * .09, U.y, U.z - z * .09); freccia.rotation.y = Math.atan2(x, z); freccia.visible = true; foto(); freccia.visible = false
      X.prende({ che, dove: zona, x, z, lato, forza: 1, fermo: .05 })
      while (k < TEMPI.length) { const t0 = performance.now(); X.passo(dt); D.ms = Math.max(D.ms * (passi > 5 ? 1 : 0), performance.now() - t0); passi++; c.quadro(dt, q.riga); tt += dt; if (D.fasi.at(-1) !== X.fase) D.fasi.push(X.fase)
        const o = []; for (const a of ['Head', 'Spine2', 'L_Hand', 'R_Hand', 'L_Calf', 'R_Calf']) { q.posa.punto(U, a); o.push(U.x - c.x, U.y, U.z - c.z) } tr.push(o)
        for (const i of [0, 1]) { const f = c.piedi[i], e = piedi[i]; if (f.t >= 1 && e.t >= 1) D.scivola = Math.max(D.scivola, Math.hypot(f.x - e.x, f.z - e.z)); e.x = f.x; e.z = f.z; e.t = f.t
          const P = {}; for (const a of ['Thigh', 'Calf', 'Foot']) { q.posa.punto(P[a] = {}, (i ? 'R_' : 'L_') + a) } const sn = Math.sin(c.giro), cs = Math.cos(c.giro); D.ginocchio = Math.max(D.ginocchio, -((P.Calf.x - (P.Thigh.x + P.Foot.x) / 2) * sn + (P.Calf.z - (P.Thigh.z + P.Foot.z) / 2) * cs)) }
        if (tt + 1e-6 >= TEMPI[k]) foto() }
      dati.push(D); r++ }
    for (const [punto, fase, nome] of RESTO) { // il male che resta, due secondi dopo
      let s = 4242; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
      ST.pulisci(); const q = ST.aggiungi('montanaro', 3), c = new Corpo(q.posa, 2.4); c.suolo = () => 0; c.x = c.y = c.z = 0; c.giro = 0; let t = 5; const m = {}; for (let i = 0; i < 60; i++) { t += dt; AZIONI.sta(c, t, m); c.quadro(dt, q.riga) }
      const N = { x: 0, y: 0, z: fase === 'vattene' ? -1 : 1 }, X = new Reazione(c, { nemico: () => N, colpisce: () => 0, ostacoli: [], muro: null }, { coraggio: .5, robusto: .5, nervi: .5 }); X.vita = X.pieno = 5; X.mancino = false; X.prende({ che: 'calcio', dove: punto, x: 0, z: -1, lato: 1, forza: 1 }); for (let i = 0; i < 130; i++) { X.passo(dt); c.quadro(dt, q.riga) }
      X.va(fase, 99); X.attesa = 99; for (let i = 0; i < 70; i++) { X.passo(dt); c.quadro(dt, q.riga) }
      for (let k = 0; k < TEMPI.length; k++) { ST.scatta([c.x, .95, c.z], fase === 'vattene' ? c.giro * 57.3 + 35 : 25, 5.4, .1, 24); G.drawImage(ST.r.domElement, k * W, r * H, W, H); G.fillStyle = '#000a'; G.fillRect(k * W, r * H, k ? 46 : 190, 17); G.fillStyle = '#fff'; G.font = '600 12px sans-serif'; G.fillText(k ? (k * 7 / 60).toFixed(2) + ' s' : nome, k * W + 4, r * H + 13); for (let i = 0; i < 7; i++) { X.passo(dt); c.quadro(dt, q.riga) } } r++ }
    Math.random = vero; const diff = (a, b) => { const A = tracce[a], B = tracce[b]; if (!A || !B) return null; const n = Math.min(A.length, B.length, 60); let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < 18; j += 3) s += Math.hypot(A[i][j] - B[i][j], A[i][j + 1] - B[i][j + 1], A[i][j + 2] - B[i][j + 2]); return +(s / n / 6 * 100).toFixed(1) }
    return { dati, somiglia: { 'plesso/fegato': diff('plesso des', 'fegato des'), 'spalla sin/des': diff('spalla sin', 'spalla des'), 'spalla/ginocchio': diff('spalla sin', 'ginocchio sin'), 'mandibola sin/des': diff('mandibola sin', 'mandibola des'), 'naso/mandibola': diff('naso sin', 'mandibola sin') }, foglio: foglio.toDataURL('image/jpeg', .9) }
  }, process.env.PARTE ?? '')
  writeFileSync(`${dir}/rissa-foglio${process.env.PARTE ?? ''}.jpg`, Buffer.from(R.foglio.split(',')[1], 'base64')); for (const d of R.dati) console.log(`${d.riga} · ${d.zona} · scivola ${(d.scivola * 1000).toFixed(1)} mm · ginocchio indietro ${(d.ginocchio * 1000).toFixed(0)} mm · ${d.ms.toFixed(2)} ms · ${d.fasi.join(' ')}`)
  console.log('distanza media fra due reazioni, in cm:', JSON.stringify(R.somiglia))
} catch (e) { male++; console.log('ROTTO', e.message.slice(0, 600)) } finally { await b.close() }
console.log(male ? 'MALE ' + male : 'fatto'); process.exit(male ? 1 : 0)
