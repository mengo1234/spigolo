// L'aereo che lancia il pacco, prima e dopo: stesso seme, stessa ora, stessa camera, stesso percorso. node prove/spigolo-aereo.mjs prima|dopo (server acceso su PORTA; foto e conti in USCITE)
//   A · vai alla radura e apri la cassa       B · tiri dritto senza fermarti: la apre chi passava, e tornando trovi le tracce
// Sulla versione di prima l'aereo non c'è: si scattano gli stessi posti agli stessi secondi e si annota che manca.
import { OROLOGIO } from './orologio.js'
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const versione = process.argv[2] === 'prima' ? 'prima' : 'dopo', USCITE = process.env.USCITE ?? 'prove/uscite/spigolo', LIVELLO = process.env.LIVELLO ?? 'ultra'; mkdirSync(USCITE, { recursive: true })
const RADURA = [605.6, 857.5], GIOCA = [647.5, 1044.6], SEME = 20261228, note = { versione, livello: LIVELLO, seme: SEME, radura: RADURA, gioca: GIOCA, manca: [], errori: [], foto: [], esiti: {} }; let ko = 0
const ok = (v, che) => { console.log(`${v ? '  ok' : '  NO'}  ${che}`); if (!v) ko++ }, dice = (che) => { note.manca.push(che); console.log(`  manca  ${che}`) }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
  p.on('pageerror', (e) => { note.errori.push(String(e.stack).slice(0, 700)); console.log('ERR', String(e.stack).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => m.type() === 'error' && !/404|ERR_/.test(m.text()) && console.log('·', m.text().slice(0, 400)))
  await p.evaluateOnNewDocument(OROLOGIO)
  await p.evaluateOnNewDocument((seme) => { let s = seme; window.risemina = (n) => { s = n }; Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }, SEME)
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo'); await p.evaluate((n) => { __s.scena.scegli?.(n) }, LIVELLO)
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.giro && __s.S.R?.extra?.giochi"); await new Promise((r) => setTimeout(r, 4000))
  // mondo aperto con le levette, senza nessuno che tocchi niente; ora e tempo fermi
  await p.evaluate(async ([gx, gz]) => {
    const S = __s.S, sc = __s.scena, M = sc.ap; S.demo = false; S.passi = null; S.leva = true; __s.comandi?.accendi?.(true); S.durata = 1e9; S.fase = 'scia'; sc.bloccaQualita = true; if (M.cielo) { M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0) }
    window.vaiA = (x, z, tx, tz) => { S.giro.vai(x, z, Math.atan2(tx - x, -(tz - z))); S.d.v = 0; S.d.caduta = null; sc.salta = true; sc.trAp?.azzera?.(); M.prepara(x, z) }
    /** Fermo lì, qualunque cosa faccia la pendenza. */
    window.sta = (x, z) => () => { const d = S.d; d.x = x; d.z = z; d.v = 0; d.caduta = null; d.immune = 1 }
    window.guarda = async (da, a, su, alto, fov = 45) => { const c = sc.c, y = M.altezza(da[0], da[1]) + su; M.prepara(da[0], da[1]); await M.pronto; c.position.set(da[0], y, da[1]); c.up.set(0, 1, 0); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(a[0], alto, a[1]); c.updateMatrixWorld(); M.ombre?.aggiorna?.(c, a[0], alto, a[1], true); M.suolo?.aggiorna?.(a[0], a[1], true) }
    window.scatta = () => { const f = () => (sc.ritrae ? sc.ritrae() : sc.r.render(M.scena, sc.c)); f(); f(); return sc.r.domElement.toDataURL('image/jpeg', 0.9) }
    window.fatti = []; const { vivo } = await import('/src/vivo.js'); for (const t of ['motore', 'aereo', 'paracadute', 'pacco']) vivo.su(t, (d) => { if (t !== 'motore' || !fatti.some((f) => f.t === t && f.g === window.giro)) fatti.push({ g: window.giro, t, stato: d.stato, da: d.da, premio: d.premio, dist: Math.round(d.dist ?? 0) }) })
    vaiA(gx, gz, gx, gz - 50); await M.pronto; unPasso()
  }, GIOCA)
  const foto = async (nome) => { const u = await p.evaluate(() => scatta()); writeFileSync(`${USCITE}/${versione}-${nome}.jpg`, Buffer.from(u.split(',')[1], 'base64')); note.foto.push(nome); console.log(`  foto  ${versione}-${nome}.jpg`) }
  const c = await p.evaluate(() => { const R = __s.scena.ap.montagna; if (!R) return null; corri(20, () => R.aereo.luoghi.finito); return { radure: R.aereo.luoghi.lista.length, finito: R.aereo.luoghi.finito } }); if (c) { note.radure = c.radure; ok(c.finito && c.radure > 40, `radure trovate giocando: ${c.radure}`) } else dice('regia della montagna e aereo')
  for (const [k, giro] of ['A', 'B'].entries()) {
    console.log(`\nGiro ${giro}`)
    const partito = await p.evaluate(([gx, gz], [rx, rz], giro, seme) => {
      window.giro = giro; risemina(seme); vaiA(gx, gz, rx, rz); const R = __s.scena.ap.montagna; corri(1.5, sta(gx, gz)); if (!R) return null
      R.regia.azzera(); R.regia.quiete = 1e9; const E = R.aereo.E, L = R.aereo.luoghi, vicine = L.vicine; E.traccia = null; R.k.d = __s.S.d; const q = [...L.lista].sort((a, b) => Math.hypot(a.x - rx, a.z - rz) - Math.hypot(b.x - rx, b.z - rz))[0]; L.vicine = () => [q]; const scarta = R.aereo.fatti; R.aereo.fatti = ['precisione', 'indizio', 'comica'].slice(-2); const caso = E.caso; E.caso = () => 0.1; const si = R.parti('aereo'); E.caso = caso; R.aereo.fatti = scarta; L.vicine = vicine; return { si, contenuto: E.contenuto, radura: [q.x, q.z], vento: E.ventoAlto(q.x, q.z) }
    }, GIOCA, RADURA, giro, SEME + k)
    if (partito) { note.esiti[giro] = partito; ok(partito.si, `l’aereo parte (vento ${partito.vento.toFixed(1)} m/s, dentro: ${partito.contenuto})`) }
    // gli stessi secondi nelle due versioni: col pacco vero ci si ferma quando succede, altrimenti al tempo scritto qui
    const fino = (stato, max, muovi) => p.evaluate((stato, max, muovi, [gx, gz]) => { const E = __s.scena.ap.montagna?.aereo.E, f = muovi === 'fermo' ? sta(gx, gz) : muovi === 'scia' ? () => { const d = __s.S.d; d.v = Math.max(d.v, 5); d.caduta = null; d.immune = 1 } : null; const passa = () => ['fermo', 'aperto'].includes(E.stato) || stato !== 'posato' && E.stato === 'posato' || stato === 'vicino' ? E.vola && E.s > -230 : stato === 'aperto a mezz’aria' ? E.pacco?.telo > 0.98 && E.pacco.h < 34 : E.stato === stato; return corri(max, () => { f?.(); return E ? passa() : false }) }, stato, max, muovi, GIOCA)
    const muovi = giro === 'A' ? 'fermo' : 'scia', T = [36, 13, 9]
    await fino('vicino', E0(partito, T[0]), 'fermo'); await foto(`${giro}1-arriva-dagli-occhi`); if (giro === 'A') { await p.evaluate(async ([gx, gz]) => { const v = __s.scena.ap.montagna?.aereo.E.volo, t = v?.x ? [v.x, v.z] : [620, 900], y = v?.x ? v.y : __s.scena.ap.altezza(605.6, 857.5) + 85; await guarda([gx - 6, gz - 8], t, 2.2, y, 22) }, GIOCA); await foto('A2-aereo-col-teleobiettivo') }
    await fino('aperto a mezz’aria', E0(partito, T[1] + 8), muovi); await foto(`${giro}3-telo-dagli-occhi`)
    const vista = (nome, dist, ang, su, fov) => p.evaluate(async ([rx, rz], dist, ang, su, fov) => { const P = __s.scena.ap.montagna?.aereo.E.pacco, x = P?.x ?? rx, z = P?.z ?? rz, y0 = __s.scena.ap.altezza(x, z), y = P ? P.y + 1 : y0 + 1; await guarda([x + dist * Math.sin(ang), z + dist * Math.cos(ang)], [x, z], su, P && !P.terra ? P.y + 3.5 : y, fov) }, RADURA, dist, ang, su, fov).then(() => foto(nome))
    await vista(`${giro}4-telo-dalla-radura`, 26, 0.7, 1.7, 50)
    await fino('posato', E0(partito, T[2] + 12), muovi); await p.evaluate((m, g) => { corri(1.2, m === 'fermo' ? sta(...g) : undefined) }, muovi, GIOCA); await vista(`${giro}5-posato`, 13, 0.7, 1.7, 50)
    if (giro === 'A') {
      await p.evaluate(([rx, rz]) => { const P = __s.scena.ap.montagna?.aereo.E.pacco, x = P?.x ?? rx, z = P?.z ?? rz; vaiA(x + 1.6, z + 2.2, x, z); corri(4, sta(x + 1.6, z + 2.2)) }, RADURA); await foto('A6-davanti-alla-cassa'); await vista('A7-aperta-da-te', 6.5, 0.9, 1.6, 50)
      if (partito) { const f = await p.evaluate(() => fatti.filter((q) => q.g === 'A')); note.esiti.A.fatti = f; ok(f.some((q) => q.t === 'pacco' && q.stato === 'aperto' && q.da === 'tu' && q.premio > 0), 'esito A: ci vai e la apri tu') }
    } else {
      const s = await p.evaluate(() => { const E = __s.scena.ap.montagna?.aereo.E, da = [__s.S.d.x, __s.S.d.z]; corri(100, () => { const d = __s.S.d; d.v = Math.max(d.v, 4); d.caduta = null; d.immune = 1; return E?.npc?.fa === 'apre' && E.npc.t > 3 }); return Math.round(Math.hypot(__s.S.d.x - da[0], __s.S.d.z - da[1])) }); note.esiti.metriSenzaFermarsi = s
      await vista('B6-qualcuno-la-apre', 9, 1.2, 1.7, 45)
      await p.evaluate(() => { const E = __s.scena.ap.montagna?.aereo.E; corri(60, () => { const d = __s.S.d; d.v = Math.max(d.v, 4); d.caduta = null; d.immune = 1; return !!fatti.find((f) => f.g === 'B' && f.stato === 'portato via') || (!E && fatti.length < 0) }) }); await vista('B7-se-la-portano-via', 14, 1.2, 1.9, 50)
      await p.evaluate(([rx, rz]) => { const E = __s.scena.ap.montagna?.aereo.E, x = E?.pacco?.x ?? rx, z = E?.pacco?.z ?? rz; vaiA(x + 2, z + 3.5, x, z); corri(3, sta(x + 2, z + 3.5)) }, RADURA); await foto('B8-arrivi-tardi')
      if (partito) { const f = await p.evaluate(() => fatti.filter((q) => q.g === 'B')); note.esiti.B.fatti = f; ok(f.some((q) => q.t === 'pacco' && q.stato === 'aperto' && q.da === 'altri'), 'esito B: tiri dritto e la apre qualcun altro'); ok(f.some((q) => q.stato === 'trovato' && q.premio > 0), 'e arrivando tardi trovi comunque qualcosa') }
    }
  }
  if (c) { note.costo = await p.evaluate(() => { const R = __s.scena.ap.montagna, vero = R.passo, L = []; R.passo = function (...a) { const t = Date.now(), n = 20; vero.apply(this, a); L.push(Date.now() - t, n) }; corri(5); R.passo = vero; return { fotogrammi: L.length / 2, millisecondi: L.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0) } }); console.log(`  costo della regia: ${note.costo.millisecondi} ms in ${note.costo.fotogrammi} passi`) }
  ok(!note.errori.length, 'nessun errore nella pagina')
} catch (e) { ko++; console.log('INTERROTTA', e.stack); note.errori.push(String(e.stack).slice(0, 900)) } finally { writeFileSync(`${USCITE}/${versione}-aereo.json`, JSON.stringify(note, null, 1)); await b.close() }
/** Quanto aspettare: nella versione di prima il tempo fisso, in quella nuova un tetto largo (ci si ferma quando succede). */
function E0(partito, secondi) { return partito ? secondi * 2.5 : secondi }
console.log(ko ? `\n${ko} cose non vanno` : '\ntutto bene'); process.exit(versione === 'dopo' && ko ? 1 : 0)
