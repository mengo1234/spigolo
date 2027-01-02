// Dalla pista al sedile, nel gioco vero: si arriva sciando in ogni stazione a valle, da più parti, e si guarda com'è fino alla partenza.
//   PORTA=5410 USCITE=… node prove/spigolo-impianti.mjs prima|dopo        SOLO=Saxner,Enzian   (giro sui Mac: bash strumenti/giro-mac.sh impianti)
// Un foglio per arrivo, otto istanti. Conti: salti del corpo e della camera fra due quadri, muri attraversati, quanto dura, quanto dista il sedile quando ci si siede.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
if (process.argv[2] === 'prima' && !process.env.PRIMA) { console.log('prima: le foto sono già nel foglio; con PRIMA=1 si rifanno'); process.exit(0) }
const E = process.env, quando = process.argv[2] ?? 'dopo', dove = join(E.USCITE ?? 'prove/uscite/impianti', quando); mkdirSync(dove, { recursive: true }); let ko = 0; const t0 = Date.now(), ore = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`, errori = new Set()
const SCELTE = E.SOLO?.split(',') ?? ['Racines-Giovo', 'Saxner', 'Enzian', 'Wasserfalleralm', 'Malga Calice', 'Rinneralm', 'Blosegg'], ARRIVI = [[0.15, 7, 17], [0.9, 5, 17], [-0.7, 4, 14.2]] // [da che parte rispetto alla coda, a che velocità, da quanti metri]
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 420000, args: ['--no-sandbox', '--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 1280, height: 720 }); p.on('pageerror', (e) => errori.add(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { if (/^CICLO|shader error/i.test(m.text())) errori.add(m.text().slice(0, 500)) })
  await p.evaluateOnNewDocument((a) => { window.__attrezzo = a }, E.ATTREZZO ?? 'sci')
  await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.__seme = (n) => { s = n }; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: window.__attrezzo ?? 'sci', monete: 400 })); const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && window.__s?.scena && document.body.dataset.schermo === 'casa'"); await p.evaluate((l) => { __s.scena.scegli(l); __s.scena.bloccaQualita = true }, E.QUALITA ?? 'alta')
  await p.evaluate(() => document.querySelector('#aperta').click()); await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario') && __s.S.R.extra.vivi?.H"); console.log('in pista', ore())
  await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, X = S.R.extra, d = S.d; S.passi = null; S.demo = false; window.__fermo = true; await new Promise((r) => setTimeout(r, 250)); X.gare.tregua = X.giochi.percorsi.tregua = 1e9; M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0); let ora = performance.now() + 100
    const T = (window.T = { S, sc, M, X, d }); T.riposa = (ms = 0) => new Promise((r) => setTimeout(r, ms)); T.passo = () => { ora += 1000 / 30; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
    T.muto = async (n, basta, ms = 0) => { const q = sc.disegna; sc.disegna = () => {}; try { for (let i = 0; i < n; i++) { T.passo(); if (ms || i % 4 === 0) await T.riposa(ms); if (basta?.(i)) return true } } finally { sc.disegna = q } return !basta }
    T.scatto = async () => { const da = Date.now(); for (let i = 0; i < 2 || !sc.guardia.libera && Date.now() - da < 6000; i++) { sc.disegna(0); await T.riposa(20) } sc.disegna(0); return sc.r.domElement }
  })
  for (const [n, nome] of SCELTE.entries()) for (const [k, [lato, v, lontano]] of ARRIVI.entries()) {
    const r = await p.evaluate(async ([nome, lato, v, seme, lontano]) => {
      const { S, sc, M, d, X } = T, G = S.giro, imp = M.impianti.find((i) => i.nome === nome), [vx, vz] = imp.valle, a = Math.atan2(-imp.ux, -imp.uz) + lato, r0 = [17, 16, 15, 14.2].filter((r) => r <= lontano).find((r) => !M.barriere.tocca(vx + Math.sin(a) * r, vz + Math.cos(a) * r, vx + Math.sin(a) * 12, vz + Math.cos(a) * 12) && !M.urto(vx + Math.sin(a) * r, vz + Math.cos(a) * r)) ?? 13.5, x = vx + Math.sin(a) * r0, z = vz + Math.cos(a) * r0, rot = Math.atan2(vx - x, z - vz)
      X.vivi.H.interrompi?.(); d.caduta = null; for (const i of M.impianti) i.mia = null; G.vai(x, z, rot); d.v = 0; sc.salta = true; M.prepara(x, z); d.trattieni = true; await T.muto(90, () => { d.trattieni = true; G.riposo = 2; return false }, 8); __seme(seme); d.trattieni = false
      d.x = x; d.z = z; d.rotta = rot; d.v = v; G.riposo = 0; sc.salta = true
      const F = document.createElement('canvas'), c = F.getContext('2d'), w = 640, h = 360; F.width = 4 * w; F.height = (lato < 0.5 ? 4 : 2) * (h + 26); c.fillStyle = '#111'; c.fillRect(0, 0, 9999, 9999); c.font = '18px sans-serif'; let foto = 0
      const scatta = async (che) => { if (foto > 15) return; const E = await T.scatto(), X = (foto % 4) * w, Y = (foto >> 2) * (h + 26); c.drawImage(E, X, Y + 26, w, h); c.fillStyle = '#fff'; c.fillText(che, X + 8, Y + 19); foto++ }
      const R = { nome, lato, entra: null, siede: null, muri: [], saltoTu: 0, saltoCam: 0, seduta: null, perche: null }; const A_PIEDI = imp.tipo === 'cabinovia'; let t = 0, tp = null, cp = null, q = null, ultima = -9, fatti = new Set()
      R.fuori = R.coperto = 0; const vede = () => { const v = sc.tu.gruppo.position.clone(); v.y += 1; sc.c.updateMatrixWorld(); v.project(sc.c); if (Math.abs(v.x) > 0.88 || Math.abs(v.y) > 0.95 || v.z > 1) { R.fuori++; R.quandoFuori ??= +t.toFixed(1) } // coperto davvero: fra la camera e il petto c'è un ostacolo pieno, più alto dello sguardo in quel punto
        const o = sc.tu.gruppo.position, C = sc.c.position, dx = o.x - C.x, dz = o.z - C.z
        for (const q of M.barriere.lista) { if (q.maglia || Math.abs(q.ax - o.x) > 12 || Math.abs(q.az - o.z) > 12) continue; const ex = q.bx - q.ax, ez = q.bz - q.az, D = dx * ez - dz * ex; if (!D) continue; const f = ((q.ax - C.x) * ez - (q.az - C.z) * ex) / D, g = ((q.ax - C.x) * dz - (q.az - C.z) * dx) / D; if (f < 0 || f > 1 || g < 0 || g > 1) continue
          if (C.y + (o.y + 1.1 - C.y) * f > M.altezza(C.x + dx * f, C.z + dz * f) + q.alto) continue; const A = G.salita?.verso; if (A && A.q < A.qV) R.copertoPrima = (R.copertoPrima ?? 0) + 1; else if (!A) { R.copertoDopo = (R.copertoDopo ?? 0) + 1; R.palo = [+f.toFixed(2), +t.toFixed(1)] } else { R.coperto++; R.quandoCoperto ??= +t.toFixed(1); R.da ??= q.tipo } break } }
      const una = async (chiave, che) => { if (fatti.has(chiave)) return; fatti.add(chiave); await scatta(che) }
      for (let i = 0; i < 30 * 60; i++) {
        await T.muto(1); t += 1 / 30; const s = G.salita; if (!s) { if (q) { R.perche = 'finita'; break } if (t > 8) { R.perche = 'non entra'; break } continue }
        if (!q) { q = s; R.entra = +t.toFixed(1); R.vera = !!s.verso; await una('entra', `${nome} · entra nell'area`) }
        vede(); const A = s.verso, tu = sc.tu.gruppo.position.clone(), cam = sc.c.position.clone()
        if (tp && !(s.k > 0)) { const u = tu.distanceTo(tp), y = cam.distanceTo(cp); if (u > R.saltoTu) { R.saltoTu = +u.toFixed(2); R.quandoTu = +t.toFixed(1) } if (y > R.saltoCam) { R.saltoCam = +y.toFixed(2); R.quandoCam = +t.toFixed(1) } if (A && A.q < A.qV - 1.5) { const m = M.barriere.tocca(tp.x, tp.z, tu.x, tu.z); if (m && R.muri.length < 4) R.muri.push([+A.q.toFixed(1), m.s.tipo]) } }
        tp = tu; cp = cam
        if (A) { const L = A.via.L; R.lunga = +L.toFixed(1); if (A.q > A.qV * 0.55) await una('coda', `verso il varco · ${t.toFixed(1)} s`); if (A.q > A.qV + 0.3) await una('varco', `varco · ${t.toFixed(1)} s`); if (A.q > L - 3) await una('tappeto', `tappeto · ${t.toFixed(1)} s`); if (A.q > L - 0.2 && A.vicina < 2.2) await una('aspetta', `aspetta · la seggiola fra ${A.vicina.toFixed(1)} s`); R.attesa = +A.attesa.toFixed(1) }
        else { R.siede ??= +t.toFixed(1); const k = s.t ?? 0; if (k > 0.3) await una('siede', `si siede · ${t.toFixed(1)} s`); if (k > (A_PIEDI ? 1.15 : 1.3)) await una('seduto', `seduto · ${t.toFixed(1)} s`); if (A_PIEDI ? k > 2.3 : s.s > 11 || s.k) await una('barra', `${A_PIEDI ? 'dentro' : 'barra'} · ${t.toFixed(1)} s`); if (s.k) { R.parte = +t.toFixed(1); break } }
      }
      // l'arrivo: si salta alla cima e si guarda la discesa fino a quando si scia da soli
      if (G.salita?.k && lato < 0.5) { const s = G.salita; if (s.k < s.scene.length - 1) s.vai = s.scene.length - 1; let u = -1, j = 0; tp = null; foto = 8; R.cima = 0; R.saltoTu2 = R.saltoCam2 = 0; const tempi = A_PIEDI ? [0.9, 1.7, 2.4, 3.1, 3.9, 5, 6.2, 7.6] : [0.3, 0.9, 1.3, 1.8, 2.4, 3.1, 4, 5.2]
        for (let i = 0; i < 30 * 16; i++) { await T.muto(1); if (s.k < s.scene.length - 1 || s.taglia || s.nuova) continue; u += u < 0 ? 1 : 1 / 30; vede(); const tu = sc.tu.gruppo.position.clone(), cam = sc.c.position.clone(); if (tp && u > 0.15) { const a = tu.distanceTo(tp), b = cam.distanceTo(cp); if (a > R.saltoTu2) { R.saltoTu2 = +a.toFixed(2); R.q2 = +u.toFixed(1) } if (b > R.saltoCam2) { R.saltoCam2 = +b.toFixed(2); R.qc2 = +u.toFixed(1) } } tp = tu; cp = cam
          if (!G.salita && !R.cima) R.cima = +u.toFixed(1); if (j < 8 && u >= tempi[j]) { j++; await scatta(`cima · ${u.toFixed(1)} s${G.salita ? '' : ' · scii tu'}`) } if (j > 7) break } }
      G.salita = null; G.riposo = 1e9; for (const i of M.impianti) i.mia = null; document.body.classList.remove('seggiovia'); return { ...R, foto, jpg: F.toDataURL('image/jpeg', 0.88) }
    }, [nome, lato, v, 11 + n * 31 + k * 7, lontano]).catch((e) => { errori.add(String(e).slice(0, 400)); return null }); if (!r) { ko++; continue }
    writeFileSync(join(dove, `${nome.toLowerCase().replace(/\W+/g, '-')}-${k}.jpg`), Buffer.from(r.jpg.split(',')[1], 'base64')); delete r.jpg
    const bene = quando === 'prima' || (r.vera && r.siede && r.parte && !r.muri.length && !r.fuori && !r.coperto && !(r.copertoDopo > 8) && r.saltoTu < 0.35 && r.saltoCam < 0.7 && !(r.saltoTu2 > 0.35) && !(r.saltoCam2 > 0.8) && r.attesa < 14); if (!bene) ko++; console.log(bene ? 'ok  ' : 'MALE', JSON.stringify(r), ore())
  }
} catch (e) { ko++; console.log('ERR', String(e.stack ?? e).slice(0, 800)) } finally { await b.close().catch(() => {}) }
for (const e of errori) console.log('ERR', e); console.log(ko || errori.size ? `non passa: ${ko} arrivi, ${errori.size} errori` : 'passa'); process.exit(quando === 'dopo' && (ko || errori.size) ? 1 : 0)
