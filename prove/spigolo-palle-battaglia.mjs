// La battaglia nel gioco vero: tre persone ferme davanti a te, tu tiri, loro si riparano, schivano e rispondono. PORTA=5410 USCITE=cartella CASO=battaglia|albero node prove/spigolo-palle-battaglia.mjs
// Foglio di fotogrammi presi quando succede qualcosa, e il conto di quello che è successo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const E = process.env, DOVE = E.USCITE ?? 'prove/uscite/palle-neve', caso = E.CASO ?? 'battaglia', errori = []; mkdirSync(DOVE, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); await p.setViewport({ width: 640, height: 480 }); p.on('pageerror', (e) => errori.push(String(e.stack).slice(0, 400)))
  await p.evaluateOnNewDocument((q) => localStorage.setItem('spigolo', JSON.stringify({ modo: 'joystick', scelto: true, pratico: true, qualita: q, attrezzo: 'sci' })), E.LIVELLO ?? 'leggera'); await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`)
  await p.waitForFunction('window.__s?.scena?.mondo && document.body.dataset.schermo === "casa" && document.body.dataset.vivo', { polling: 200 }); await p.evaluate('__s.scena.bloccaQualita = true'); await p.click('#aperta'); await p.waitForFunction('__s.S?.fase === "scia" && __s.S.R?.extra?.inGiro', { polling: 200 })
  await p.evaluate((caso) => {
    const S = window.S = __s.S, sc = __s.scena, X = S.R.extra, C = window.C = X.giochi.cubi, G = S.gente, d = S.d, M = sc.mondo ?? sc.ap; window.M = C.mondo; X.gare.tregua = 1e4; try { X.vivi.H.basta = true } catch { /* non c'è */ } X.azione.carabinieri.reato = () => {}
    const g = X.gare.lista[0], P = X.gare.posto(g, 120), a = Math.atan2(P.tx, -P.tz); S.giro.vai(P.x, P.z, a); d.v = 0; window.a0 = a; sc.scala = 0.3; sc.dimensiona(); window.conti = { schiva: 0, ripara: 0, tirate: 0, prese: 0, insieme: 0, mie: 0 }
    if (caso === 'albero') return
    const buoni = G.lista.filter((n) => !n.bimbo && !n.tavola && !n.servizio && n.ruolo !== 'allievo' && n.ruolo !== 'maestro').slice(0, 3); window.L = buoni; window.posti = [[-1.9, 8.5], [0.2, 9.5], [2.3, 8.2]]
    const fx = Math.sin(a), fz = -Math.cos(a); window.fermi = () => { for (const n of G.lista) if (!L.includes(n)) { n.vivo = false; n.g.visible = false } L.forEach((n, k) => { const [l, v] = posti[k], x = P.x + fx * v - fz * l, z = P.z + fz * v + fx * l; if (!n.q) { n.q = G.percorsi[0]; n.qi = 0; n.s = 40 } n.vivo = true; n.g.visible = true; n.giu = 0; G.fermati(n, x, z, -a, 'guarda') }) }; fermi()
    window.tieni = () => { for (const n of G.lista) if (!L.includes(n)) { n.vivo = false; n.g.visible = false } d.trattieni = true; if (!d.caduta) { d.x = P.x; d.z = P.z; d.v = 0; d.rotta = a } for (const n of L) { n.t = 0 } }
    window.muovi = () => { tieni(); const q = sc.ritrae; sc.ritrae = () => {}; try { unPasso() } finally { sc.ritrae = q } }
    window.foto = (da, verso) => { const k = sc.c, f = k.fov; k.position.copy(da); k.up.set(0, 1, 0); k.fov = 42; k.aspect = 4 / 3; k.updateProjectionMatrix(); k.lookAt(verso); k.updateMatrixWorld(); sc.ritrae(); const u = sc.r.domElement.toDataURL('image/jpeg', 0.88); k.fov = f; k.updateProjectionMatrix(); return u }
  }, caso)
  const T0 = Date.now(); if (caso !== 'albero') for (let i = 0; i < 240; i++) { const pronti = await p.evaluate(() => { corri(0.05, tieni); tieni(); unPasso(); return L.every((n) => (n.corpoVero ?? n.ossuto)?.mix > 0.95) }); if (pronti) { console.log('  corpi pronti dopo', i, 'giri', Date.now() - T0, 'ms'); break } if (Date.now() - T0 > 90e3) { console.log('  corpi non tutti pronti', i); break }; await new Promise((r) => setTimeout(r, 80)) }
  const r = await p.evaluate(async (caso) => {
    const sc = __s.scena, d = S.d, B = C.corpo, V = sc.c.position.constructor, F = [], fx = Math.sin(a0), fz = -Math.cos(a0), q = (x, z, su) => new V(x, M.altezza(x, z) + su, z); sc.scala = 1; sc.dimensiona()
    const scatta = (nome, n) => { if (F.length >= 15) return; const l = [L[0], L[1], L[2]], cx = n ? n.x : d.x + fx * 7, cz = n ? n.z : d.z + fz * 7, k = n ? 3.4 : 7; F.push([nome, foto(q(cx - fx * k * 0.75 - fz * k * 0.7, cz - fz * k * 0.75 + fx * k * 0.7, n ? 1.5 : 2.6), q(cx, cz, 0.9))]) }
    const tiro = (n, su = 1.15) => { const o = [d.x + fx * 0.5, (d.y ?? M.altezza(d.x, d.z)) + 1.7, d.z + fz * 0.5], t = Math.hypot(n.x - o[0], n.z - o[2]) / 17; C.palle.push({ x: o[0], y: o[1], z: o[2], vx: (n.x - o[0]) / t, vy: (n.y + su - o[1]) / t + 3.6 * t, vz: (n.z - o[2]) / t, r: 0.1, t: 0, a: 0, b: { o: n } }); conti.mie++ }
    if (caso === 'albero') {
      const armi = S.R.extra.azione.armi; let T = null; for (let k = 0; k < 360 && !T; k += 3) { const v = { x: Math.sin(k / 57.3), y: 0, z: -Math.cos(k / 57.3) }, h = armi.tronco({ x: d.x, y: M.altezza(d.x, d.z) + 1.5, z: d.z }, v, 40); if (h) T = { ...h, v } } if (!T) throw Error('nessun albero vicino')
      let x = T.x - T.v.x * 6, z = T.z - T.v.z * 6; const y = M.altezza(T.x, T.z) + 1.3, y0 = M.altezza(x, z) + 1.7, t = 6 / 17; C.palle.push({ x, y: y0, z, vx: T.v.x * 17, vy: (y - y0) / t + 3.6 * t, vz: T.v.z * 17, r: 0.1, t: 0, a: 0 }); let passata = false, i = 0, rotta = null
      const scena = (nome) => F.push([nome, foto(new V(T.x - T.v.x * 3 + T.v.z * 1.6, y + 0.3, T.z - T.v.z * 3 - T.v.x * 1.6), new V(T.x, y, T.z))]); for (; i < 90; i++) { const b = C.palle[0]; if (b && (b.x - T.x) * T.v.x + (b.z - T.z) * T.v.z > 0.05) passata = true; if ([14, 17].includes(i)) scena('in volo'); muovi(); if (rotta === null && !C.palle.length) { rotta = i; scena('rotta') } if (rotta !== null && [2, 5, 10, 24, 60].includes(i - rotta)) scena('+' + Math.round((i - rotta) * 16.7) + ' ms') } conti.passata = passata; conti.rotta = rotta; conti.neve = B.neve.lista.length
    } else {
      const visti = new Set(), mie = new Set(); let prossima = 20, ult = -99, da = new Map(), prende = B.ricevi.bind(B); B.ricevi = (...a) => { conti.prese++; return prende(...a) }
      for (let i = 0; i < 1500 && F.length < 15; i++) {
        if (i >= prossima && !d.caduta) { tiro(L[conti.mie % 3]); prossima = i + 100 } muovi(); const caricano = L.filter((n) => n.addosso?.tiro && n.addosso.tiro.t < 2.48).length; conti.insieme = Math.max(conti.insieme, caricano)
        for (const b of C.palle) if (b.da && !visti.has(b)) { visti.add(b); conti.tirate++ }
        for (const n of L) { const s = n.azione?.fa === 'schiva' ? 'schiva' : n.addosso?.fino > 0 ? 'ripara' : n.addosso?.tiro ? 'tira' : null, e = da.get(n); if (s !== e?.s) { da.set(n, { s, i }); if (s === 'schiva') conti.schiva++; if (s === 'ripara') conti.ripara++ } const q = da.get(n); if (s === 'schiva' && i - q.i === 14 && conti.schiva <= 2) scatta('si scansa', n); if (s === 'ripara' && i - q.i === 9 && conti.ripara <= 3) scatta('si ripara', n); if (s === 'tira' && conti.tirate < 2 && [70, 110, 140, 148, 156].includes(i - q.i)) scatta('tira ' + ((i - q.i) / 60).toFixed(1) + ' s', n) }
        if (i % 260 === 200) scatta('tutti')
      }
    }
    const w = 400, h = 300, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * 5; c.height = h * Math.ceil(F.length / 5); for (let k = 0; k < F.length; k++) { const m = new Image(); m.src = F[k][1]; await m.decode(); x.drawImage(m, k % 5 * w, (k / 5 | 0) * h, w, h); x.fillStyle = '#000b'; x.fillRect(k % 5 * w, (k / 5 | 0) * h, 92, 22); x.fillStyle = '#fff'; x.font = '600 15px sans-serif'; x.fillText(F[k][0], k % 5 * w + 6, (k / 5 | 0) * h + 16) }
    return { jpg: c.toDataURL('image/jpeg', 0.9).split(',')[1], ...conti }
  }, caso); writeFileSync(`${DOVE}/${caso}.jpg`, Buffer.from(r.jpg, 'base64')); delete r.jpg; const ok = caso === 'albero' ? !r.passata && r.rotta !== null && r.neve > 0 : r.tirate > 0 && r.insieme < 2 && r.schiva + r.ripara > 0; if (!ok) male++; console.log(ok ? 'ok ' : 'NO ', caso, JSON.stringify(r))
} catch (e) { male++; console.log('NO ', caso, e.message.slice(0, 700)) } finally { await b.close() } if (errori.length) { male++; console.log('ERRORI', [...new Set(errori)].slice(0, 4).join('\n')) } process.exit(male ? 1 : 0)
