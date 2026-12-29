// L'autobus: prima il viaggio nel gioco vero (si aspetta alla fermata, si sale, si cammina, ci si siede, si scende), poi le viste nello studio (prove/autobus-studio.txt).
// PORTA=5410 USCITE=… node prove/spigolo-autobus.mjs prima|dopo [gioco|studio]
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const [versione, cosa] = process.argv.slice(2), E = process.env, FOTO = `${E.USCITE ?? 'prove/uscite/spigolo'}/autobus-${versione}`; mkdirSync(FOTO, { recursive: true }); if (versione === 'prima') process.exit(0)
let male = 0; const t0 = Date.now(), dice = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(0) + ' s', ...a)
if (cosa !== 'studio') {
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  try {
    const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: +(E.L ?? 1280), height: +(E.A ?? 720) }); const errori = new Set()
    p.on('pageerror', (e) => errori.add(String(e.stack ?? e.message).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|\[autobus\]|^CICLO/i.test(m.text())) errori.add(m.text().slice(0, 500)) })
    await p.evaluateOnNewDocument(() => { let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
    await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate((l) => { __s.io.attrezzo = 'sci'; __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'ultra')
    await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
    await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); dice('avvio')
    await p.evaluate(async () => {
      const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra; S.passi = null; window.__fermo = true; await new Promise((r) => setTimeout(r, 150)); try { X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9 } catch { /* non c'è */ }
      M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0); let ora = performance.now() + 100; const T = window.T = { S, sc, M, d, X, L: { x: 0, y: 0 } }, C = __s.comandi, leggi = C.leggi.bind(C); C.leggi = (q, dt) => { const t = C.tasti; t.clear(); if (T.L.y > 0.3) t.add('KeyW'); if (T.L.x > 0.3) t.add('KeyD'); if (T.L.x < -0.3) t.add('KeyA'); return leggi(q, dt) }
      T.passo = () => { ora += 1000 / 30; { const c = T.tieni && T.bus?.(); if (c?.ferma) c.ferma.t = Math.min(c.ferma.t, 2) } // finché si fotografa l'autobus aspetta
        try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }
      T.muto = async (n, basta) => { const q = sc.disegna; sc.disegna = () => {}; try { for (let i = 0; i < n; i++) { T.passo(); if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0)); if (basta?.(i)) return i } } finally { sc.disegna = q } return -1 }
      T.calma = () => { if (sc.guardia && !sc.guardia.libera) { T.zitta = 0; return false } return (T.zitta = (T.zitta ?? 0) + 1) > 4 }
      /** Una foto, quando la guardia ha finito di preparare i programmi. */
      T.scatta = async () => { for (let i = 0; i < 3; i++) T.passo(); for (let i = 0; i < 90 && !T.calma(); i++) { T.passo(); await new Promise((r) => setTimeout(r, 25)) } sc.disegna(0); return { jpg: sc.r.domElement.toDataURL('image/jpeg', 0.92), triangoli: sc.r.info.render.triangles, chiamate: sc.r.info.render.calls } }
      T.B = () => M.paese.traffico.viaggio
    })
    const foto = async (n) => { const r = await p.evaluate(() => T.scatta()), q = await p.evaluate(() => { const B = T.B(), c = B?.c ?? T.bus?.(); return { stato: B?.stato ?? null, v: c && +c.v.toFixed(1), x: B?.x?.toFixed(2), z: B?.z?.toFixed(2) } }); writeFileSync(`${FOTO}/gioco-${n}.jpg`, Buffer.from(r.jpg.split(',')[1], 'base64')); dice(n, 'a bordo', await p.evaluate(() => { const b = T.M.paese.traffico.viaggio?.vive.bordo; return b ? b.dentro.map((p) => p.m.bus.f + (p.m.bus.k ?? '')).join(' ') + ' | ' + b.fila.length : '-' }), r.triangoli, 'triangoli', r.chiamate, 'chiamate', JSON.stringify(q)) }
    const arriva = await p.evaluate(async () => {
      const { M, S, d, sc } = T; S.giro.vai(256, -1340, 0); d.v = 0; sc.salta = true; M.prepara(256, -1340); await T.muto(900, () => { d.v = 0; return M.paese?.traffico?.bus && M.paese.traffico.viaggio && M.paese.gente?.gruppo?.pronto }); const F = M.paese.traffico?.bus; if (!F) return 'niente fermata'; T.bus = () => M.paese.traffico.auto.find((c) => c.bus); const nx = -F.tz, nz = F.tx, x = F.x + nx * 6, z = F.z + nz * 6; S.giro.vai(x, z, Math.atan2(-nx, nz)); d.v = 0; sc.salta = true; M.prepara(x, z); await T.muto(60, () => { d.v = 0 })
      const P = M.pedone; if (!P) return 'niente pedone'; P.scendi(Math.atan2(-nx, nz)); d.x = x; d.z = z; const n = await T.muto(30 * 150, () => T.bus()?.porte && T.B()?.mezzo?.g.visible); return n < 0 ? 'non è arrivato' : 'arrivato dopo ' + (n / 30).toFixed(0) + ' s'
    }); dice('autobus', arriva); if (!arriva.startsWith('arrivato')) male++
    else {
      await p.evaluate(() => { T.tieni = true }); await foto('fermata')
      const sale = await p.evaluate(async () => { const { M, d } = T, B = T.B(), c = T.bus(), P = M.pedone, [x, z] = B.mondo(c, -3.0, 2.6); d.x = x; d.z = z; P.yaw = B.gira0(c) - Math.PI / 2 + 0.5; T.passo(); T.passo(); const q = P.vicino(); if (!q) return 'niente offerta'; q.fai(); await T.muto(300, () => B.x > -1.12); return B.stato }); dice('sale', sale); if (sale !== 'sale') male++
      await foto('gradino'); await p.evaluate(async () => { T.tieni = false; const B = T.B(); await T.muto(300, () => B.stato === 'piedi'); T.tieni = true; T.M.pedone.yaw = B.volta; T.M.pedone.alza = 0; await T.muto(20) }); await foto('dentro')
      await p.evaluate(async () => { const B = T.B(), P = T.M.pedone; for (let i = 0; i < 240 && B.z > -0.75; i++) { P.yaw = B.volta + Math.atan2(-0.03 - B.x, B.z + 1.4); T.L.y = 1; await T.muto(1) } T.L.y = 0; T.tieni = false; await T.muto(3600, () => B.c.v > 6); await T.muto(40); P.yaw = B.volta + 0.25 }); await foto('in-piedi-in-marcia')
      await p.evaluate(async () => { const B = T.B(), P = T.M.pedone; P.yaw = B.volta + Math.PI - 0.5; await T.muto(12) }); await foto('in-piedi-davanti')
      const siede = await p.evaluate(async () => { const B = T.B(), P = T.M.pedone, q = P.vicino(); q?.fai(); await T.muto(75, () => B.k > 0.45); return q?.nome }); dice('posto', siede); await foto('si-siede'); if (siede !== 'Siediti') male++
      await p.evaluate(async () => { const B = T.B(), P = T.M.pedone; await T.muto(200, () => B.stato === 'seduto'); P.yaw = B.volta + Math.PI; P.alza = 0; await T.muto(15) }); await foto('seduto-avanti')
      for (const [n, a, su] of [['finestrino', 1.25, 0], ['gambe', 0.1, -0.7], ['corridoio', -0.9, 0]]) { await p.evaluate(async (a, su) => { const B = T.B(), P = T.M.pedone; P.yaw = B.volta + Math.PI + a * (B.x > 0 ? -1 : 1); P.alza = su; await T.muto(6) }, a, su); await foto('seduto-' + n) }
      const giu = await p.evaluate(async () => { const B = T.B(), P = T.M.pedone, c = B.c; P.alza = 0; P.vicino()?.fai(); await T.muto(200, () => B.stato === 'piedi'); for (let i = 0; i < 300 && B.z < 0.3; i++) { P.yaw = B.volta + Math.atan2(-0.03 - B.x, B.z - 0.4); T.L.y = 1; await T.muto(1) } P.yaw = B.volta - Math.PI / 2; await T.muto(25); T.L.y = 0; await T.muto(3); const n = []; n.push(P.vicino()?.nome); if (n[0] === 'Prenota la fermata') P.vicino().fai(); await T.muto(5); T.prenota = 1; await T.muto(4500, () => c.porte && c.v < 0.1); n.push(P.vicino()?.nome); return n.join(' → ') }); dice('scende', giu); if (!giu.endsWith('Scendi')) male++
      await p.evaluate(() => { T.tieni = true }); await foto('porta-aperta'); const fine = await p.evaluate(async () => { const B = T.B(), P = T.M.pedone; P.vicino()?.fai(); await T.muto(240, () => !B.c); await T.muto(20); const d = T.d, M = T.M; T.nota = [d.x, d.y, d.z, M.altezza(d.x, d.z)].map((v) => v?.toFixed(1)).join(' '); return `${B.c ? 'ancora a bordo' : 'a terra'}, a piedi: ${P.attivo}, ${T.nota}` }); dice(fine); await foto('sceso'); await p.evaluate(async () => { T.M.pedone.yaw += Math.PI * 0.8; await T.muto(6) }); await foto('sceso-autobus'); if (!fine.startsWith('a terra')) male++
    }
    if (errori.size) { male++; console.error([...errori].slice(0, 10).join('\n')) }
  } catch (e) { male++; console.error(e) } finally { await b.close() }
}
if (cosa !== 'gioco') { const r = spawnSync(process.execPath, ['prove/mezzi-studio.mjs', 'studio', ...readFileSync('prove/autobus-studio.txt', 'utf8').trim().split(/\s+/)], { stdio: 'inherit', timeout: 30 * 60e3, env: { ...E, PORTA: '', FOTO, ANGOLO: E.ANGOLO ?? 'swiftshader' } }); if (r.status) male++ }
process.exit(male ? 1 : 0)
