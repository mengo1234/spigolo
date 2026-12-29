// Le palle di neve nel gioco intero, con la camera e i comandi veri: PORTA=5410 USCITE=cartella node prove/spigolo-palle-partita.mjs prima|dopo
// Si entra in pista, si tira col comando «usa» a chi scia e a chi è fermo, e se ne ricevono da veloci, da fermi e in faccia. Strisce di fotogrammi vicini e i millisecondi del pezzo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, prima = process.argv[2] === 'prima', dove = E.USCITE ?? 'prove/uscite/palle-neve', casi = (E.CASI ?? 'tiro-veloce2,tiro-veloce0,tiro-fermo5,presa-veloce,presa-ferma,presa-viso').split(','); mkdirSync(dove, { recursive: true }); let male = 0
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 280000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--no-sandbox'] })
try {
  const p = await b.newPage(), errori = []; p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: 960, height: 600 }); p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|^CICLO/i.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo')
  await p.evaluate((l) => { __s.scena.scegli?.(l); __s.scena.bloccaQualita = true; document.getElementById('giretto').click() }, E.LIVELLO ?? 'ultra')
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.giro && __s.S.gente?.pronti && __s.S.R?.extra?.giochi && !document.body.classList.contains('sipario')")
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra, C = X.giochi.cubi, A = S.gente; window.__fermo = true; await new Promise((r) => setTimeout(r, 200)); S.demo = false; S.passi = null; S.leva = true; __s.comandi?.accendi?.(true); S.durata = 1e9; d.cade = true
    try { X.gare.tregua = X.giochi.percorsi.tregua = 1e9; X.vivi.tregua = 1e9 } catch { /* non c'è */ } if (M.cielo) { M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0) }
    const T = window.T = { usa: false, cam: null, tempi: [] }; let ora = performance.now() + 100
    const leggi = __s.comandi.leggi.bind(__s.comandi); __s.comandi.leggi = (q, dt) => { const m = leggi(q, dt); if (T.usa) { m.usa = true; T.usa = false } return m }
    const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!T.cam) return guarda(...a); const q = T.cam(); sc.c.position.set(...q.da); sc.c.up.set(0, 1, 0); guarda(...q.a) }
    const cp = C.passo.bind(C); C.passo = (...a) => { const t = performance.now(), r = cp(...a); T.tempi.push(performance.now() - t); return r }
    const disegna = sc.disegna.bind(sc); let mostra = false; sc.disegna = (...a) => { if (mostra) disegna(...a) }
    T.passo = (vedi) => { mostra = vedi; ora += 1000 / 60; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
    const E_ = { reale: true }, respira = () => new Promise((r) => setTimeout(r, 15)), W = 480, H = 300
    T.fai = async (caso) => {
      const q = A.percorsi.filter((o) => o.lunga > 500)[0], s = 170, [x, z] = q.p(s), [x2, z2] = q.p(s + 4), rotta = Math.atan2(x2 - x, z - z2), tiro = caso.startsWith('tiro'), corre = caso.includes('veloce'), v = corre ? 12 : 0
      C.corpo?.via(); C.palle.length = 0; C.posa(); d.caduta = null; T.cam = null; A.semina = A.semina; for (const o of A.lista) { if (o.azione || o.giu) A.spegni(o); o.vivo = false; o.g.visible = false } S.giro.vai(x, z, rotta); d.v = v; d.immune = 0; sc.salta = true; sc.trAp?.azzera?.(); M.prepara(x, z)
      const quale = +(caso.match(/\d+$/)?.[0] ?? 2), n = A.lista.filter((o) => o.ruolo === 'scia' && !o.servizio && !o.bimbo)[quale], su = tiro ? 9 : -300, [xn, zn] = q.p(s + Math.max(0, su)); if (tiro) { A.libera?.(n); Object.assign(n, { vivo: true, stato: 'scia', q, s: s + su, x: xn, z: zn, v: 0.9 * v, vc: 0.9 * v, scarto: 0, giu: 0, protesta: 0, tregua: 0, fermo: !v }); n.g.visible = true }
      const tieni = () => { for (const o of A.lista) if (o !== n || !tiro) { o.vivo = false; o.g.visible = false } if (!d.caduta) { d.v = v; if (!v && tiro) d.rotta = Math.atan2(n.x - d.x, d.z - n.z) } if (tiro && !n.azione && !n.giu) { n.vc = n.v = 0.9 * v; if (!v) n.fermo = true } }
      for (let i = 0; i < 50; i++) { tieni(); if (corre && i < 45) { const [a, c] = q.p(s); d.x = a; d.z = c; if (tiro) { n.s = s + su } } T.passo(i % 10 === 0); await respira() }
      const chi = () => (tiro ? n : d); if (tiro) { T.cam = () => { const l = rotta + 1.2, y = n.y ?? M.altezza(n.x, n.z); return { da: [n.x + Math.sin(l) * 4.2, Math.max(y + 1.5, M.altezza(n.x + Math.sin(l) * 4.2, n.z - Math.cos(l) * 4.2) + 0.7), n.z - Math.cos(l) * 4.2], a: [n.x, y + 0.8, n.z] } }; C.dai('palla'); if (C.palla) C.palla.stretta = 1 }
      const TEMPI = [0, 2, 4, 8, 14, 22, 32, 44, 60, 80, 105, 135, 170, 210, 260], foto = document.createElement('canvas'), g = foto.getContext('2d'); foto.width = 5 * W; foto.height = 3 * H; const visto = []; let f = -999, salto = 0, attesa = 0; T.tempi.length = 0
      const scrivi = (i, t) => { g.drawImage(sc.r.domElement, i % 5 * W, (i / 5 | 0) * H, W, H); g.fillStyle = '#132c40c8'; g.fillRect(i % 5 * W, (i / 5 | 0) * H, 120, 24); g.fillStyle = '#fff'; g.font = '16px sans-serif'; g.fillText(t, i % 5 * W + 8, (i / 5 | 0) * H + 17) }
      if (!tiro) { const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta), viso = caso.endsWith('viso'), k = viso || !corre ? 1 : -1, tt = 0.4, y = (d.y ?? M.altezza(d.x, d.z)) + (viso ? 1.62 : 1.3), bx = d.x + fx * k * 7, bz = d.z + fz * k * 7; C.palle.push({ x: bx, y, z: bz, vx: -fx * k * 17.5 + fx * v, vy: 3.6 * tt - (corre ? 0.2 * v : 0), vz: -fz * k * 17.5 + fz * v, r: 0.09, t: 0, a: 0, da: { vivo: false } }) }
      const esito = () => (C.corpo ? (tiro ? n.addosso?.C.esito : C.corpo.esito?.E?.esito) : tiro ? (n.giu > 0 || n.protesta > 0 ? 'giù ' + n.giu : null) : null); let cosa = null, volo = tiro ? 0 : 1
      for (let i = 0; i < 620 && f <= TEMPI.at(-1); i++) {
        if (tiro && !volo && i > 20 && i % 15 === 0 && C.ho) T.usa = true; if (tiro && C.palle.length) volo = 1; const a = [chi().x, chi().z], prende = f === -999 && volo && !C.palle.length && (attesa || !tiro || i > 5); if (prende) { f = 0; cosa = esito() } if (volo && C.palle.length) attesa = 1
        if (f === -999 && i > 300) break
        tieni(); const k = TEMPI.indexOf(f); T.passo(k >= 0 || i % 30 === 0); if (k >= 0 && tiro) { const V = sc.c.position.clone(), o = n.corpoVero ?? n.ossuto, terra = M.altezza(n.x, n.z); (o?.g ?? n.corpo).getWorldPosition(V); visto.push([f, n.azione?.fa ?? n.stato, n.g.visible ? 1 : 0, n.maglie[0].parent.visible ? 1 : 0, n.corpoVero ? +n.corpoVero.mix.toFixed(2) : -1, n.ossuto ? +n.ossuto.mix.toFixed(2) : -1, +(n.g.position.y - terra).toFixed(2), +n.corpo.position.y.toFixed(2), +(V.y - terra).toFixed(2), +(Math.hypot(V.x - n.x, V.z - n.z)).toFixed(2), +n.g.scale.x.toFixed(2), +(n.alto ?? 0).toFixed(2)]) } if (k >= 0) scrivi(k, `+${Math.round(f * 1000 / 60)} ms`); if (f >= 0) f++; salto = Math.max(salto, Math.hypot(chi().x - a[0], chi().z - a[1])); if (E_.reale || i % 4 === 0) await respira()
      }
      T.cam = null; const O = T.tempi.slice().sort((a, c) => a - c); return { jpg: foto.toDataURL('image/jpeg', 0.88).split(',')[1], preso: f > 0, visto: visto.length ? JSON.stringify(visto) : undefined, esito: cosa, caduto: tiro ? !!(n.azione?.terra || n.giu) : d.eventi?.length ?? 0, salto: +salto.toFixed(2), ms: { mediana: +O[O.length >> 1].toFixed(3), p95: +O[O.length * 0.95 | 0].toFixed(3) } }
    }
  })
  for (const c of casi) { const e = await p.evaluate((c) => T.fai(c), c).catch((e) => ({ errore: e.message.slice(0, 600) })); if (e.jpg) writeFileSync(`${dove}/${prima ? 'prima' : 'dopo'}-partita-${c}.jpg`, Buffer.from(e.jpg, 'base64')); delete e.jpg; if (!prima && (e.errore || !e.preso)) male++; console.log('partita', c, JSON.stringify(e)) }
  if (errori.length) { console.log('ERRORI', [...new Set(errori)].slice(0, 5).join('\n')); if (!prima) male++ }
} catch (e) { console.log('partita: ' + e.message); if (!prima) male++ } finally { await b.close() } process.exit(male ? 1 : 0)
