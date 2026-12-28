// Il Bivio della Ghiandaia in partita: node prove/spigolo-bivio.mjs prima|dopo (server acceso, porta in PORTA, uscite in USCITE).
// Fotografa gli stessi dieci punti del bosco nelle due versioni e poi una discesa intera a fotogrammi, coi comandi di chi scia.
// Sulla versione vecchia il bivio non c'è: si scrive che cosa manca e si va avanti. Tempo a passi fissi, quindi uguale su ogni computer.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { OROLOGIO } from './orologio.js'
const quale = process.argv[2] === 'prima' ? 'prima' : 'dopo', USCITE = `${process.env.USCITE ?? 'prove/uscite'}/bivio-${quale}`; mkdirSync(USCITE, { recursive: true })
const PUNTI = { a_dalla_pista: [-320.3, 540.1, 0.19], b_porta: [-318.7, 531.8, 0.19], c_divisione: [-315.7, 484.6, -0.14], d_penne: [-312.4, 467, -0.12], e_nascosta: [-313.8, 423, -0.31], f_primo_incrocio: [-337.2, 409.9, -0.01], g_salto: [-309.9, 354, 0.25], h_radura: [-332.6, 267.8, -0.2], i_larice: [-326.5, 211.2, 0.31], l_secondo_incrocio: [-329.9, 160.4, -0.36], m_uscita: [-357.4, 116.7, -0.77] }
const DISCESE = { morbida: { rami: [[0, 'morbida']] }, tutta: { rami: [[0, 'morbida'], [60, 'nascosta'], [158, 'tecnica'], [250, 'morbida']], salto: true, campanaccio: true } }
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const referto = { quale, errori: [], manca: [], punti: {}, discese: {} }, dormi = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 }); await p.evaluateOnNewDocument(OROLOGIO); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000)
  p.on('pageerror', (e) => referto.errori.length < 12 && referto.errori.push(String(e.stack ?? e).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text()) && referto.errori.length < 12) referto.errori.push(m.text().slice(0, 300)) })
  const foto = async (n, quality = 86) => { await p.evaluate(() => window.unPasso()); writeFileSync(`${USCITE}/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality })) }
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction('document.body.dataset.vivo'); await dormi(1000)
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.R?.extra?.giochi?.percorsi", { timeout: 240000 }); await dormi(6000)
  await p.evaluate(() => {
    const S = __s.S; S.durata = 1e9; const dritto = () => ({ t: performance.now(), piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, giroSpalle: 0, base: 0.85, visto: 1, polsiSu: false, spostato: 0, braccia: S.m.braccia, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, asseGinocchia: 1, spalle: 0, largo: 1, lato: 0 })
    window.gira = 0; S.pilota = () => Object.assign(dritto(), { gambe: window.gira, busto: -window.gira * 0.4, angolazione: Math.abs(window.gira) > 2 ? window.gira * 1.3 : 0, caricoD: 0.5 - 0.24 * Math.sign(window.gira) * Math.min(1, Math.abs(window.gira) / 8) })
    window.porta = (x, z, r, v) => { S.giro.vai(x, z, r); S.d.v = v; S.d.immune = 0; __s.scena.salta = true; __s.scena.trAp?.azzera?.(); __s.scena.ap.prepara(x, z); window.gira = 0 }
    window.via = () => S.R.extra.giochi.percorsi.lista.find((V) => V.id === 'bivio')
  })
  const c = await p.evaluate(() => { const V = window.via(); return V ? { lunga: V.lunga, rami: V.rami.map((r) => r.id), monete: V.monete.length, ostacoli: V.ostacoli.length } : null }); referto.bivio = c
  if (!c) referto.manca.push('il bivio non esiste in questa versione: niente porta, linee, monete, campanacci e larice; restano le foto del bosco negli stessi punti')
  for (const [nome, [x, z, r]] of Object.entries(PUNTI)) { // fermi: il bosco finisce di crescere e poi si scatta
    await p.evaluate((x, z, r) => window.porta(x, z, r, 0), x, z, r); await dormi(1500); await p.evaluate((x, z, r) => { window.corri(0.6, (d) => { d.x = x; d.z = z; d.rotta = r; d.v = 0; d.caduta = null }) }, x, z, r); await foto(nome); referto.punti[nome] = await p.evaluate(() => +(__s.S.d.y ?? 0).toFixed(1)) }
  for (const [nome, D] of Object.entries(DISCESE)) {
    await p.evaluate((q) => { const P = __s.S.R.extra.giochi.percorsi; P.lascia(); P.tregua = 0; window.porta(...q, 7); window.R = { t: 0, cadute: 0, voli: 0, monete: __s.io?.monete ?? 0, eventi: [], fine: null, fuori: 0 }; if (!window.ascolta) { window.ascolta = true; const passo = P.passo.bind(P); P.passo = (...a) => { const E = passo(...a); for (const e of E) { window.R.eventi.push(e.tipo); if (e.tipo === 'fine') window.R.fine = { tempo: +e.tempo.toFixed(1), cadute: e.cadute, gioco: e.gioco, fila: e.fila } } return E } } }, PUNTI.a_dalla_pista)
    let k = 0; for (; k < 150; k++) {
      const s = await p.evaluate((D) => { const P = __s.S.R.extra.giochi.percorsi, V = window.via(), R = window.R; let giu = false, aria = false
        R.t += window.corri(0.5, (d) => { if (d.caduta && !giu) R.cadute++; giu = !!d.caduta; if (d.aria > 0.2 && !aria) R.voli++; aria = d.aria > 0.2; window.gira = 0; const e = V && P.dove(d.x, d.z); if (!e || e.V !== V || e.s < 1) return false; R.fuori = Math.max(R.fuori, e.a)
          const id = D.rami.reduce((q, [a, n]) => (e.s >= a ? n : q), 'morbida'), r = V.ramo[id], a = Math.min(r.a, V.lunga + 5, e.s + 6 + d.v * 0.55); let lato = 0; if (D.salto && id === 'tecnica' && a > 180 && a < 226) lato = 2.6; if (D.campanaccio && a > 268 && a < 312) lato = 6
          const q = V.posto(a, r.f(Math.min(a, V.lunga)) + lato), g = Math.atan2(q.x - d.x, d.z - q.z) - d.rotta, w = Math.atan2(Math.sin(g), Math.cos(g)); window.gira = Math.abs(w) < 0.035 ? 0 : Math.max(-26, Math.min(26, w * 150 + Math.sign(w) * 1.6)); return false })
        const d = __s.S.d, e = V && P.dove(d.x, d.z); return { x: +d.x.toFixed(1), z: +d.z.toFixed(1), v: +d.v.toFixed(1), s: e?.V === V && e ? +e.s.toFixed(0) : null, fine: !!R.fine, t: R.t } }, D)
      await foto(`${nome}-${String(k).padStart(3, '0')}`, 72); if (s.fine && (R0(s) || k > 140)) break; if (!c && s.t > 25) break; if (s.t > 74) break
    }
    referto.discese[nome] = await p.evaluate(() => window.R); console.log(nome, JSON.stringify(referto.discese[nome]))
  }
  referto.premi = await p.evaluate(() => { const g = __s.S.R.extra.giochi, r = g.record ?? {}; return { tempo: r["segreto:bivio"] ?? null, guadagno: (__s.io?.monete ?? 0) - window.R.monete, casco: __s.io?.pro?.miei?.includes("ghiandaia") ?? false, campanacci: r['gioco:bivio'] ?? null } })
  if (c) { const T = referto.discese.tutta, M = referto.discese.morbida; if (!M.fine) referto.manca.push('la discesa morbida non è arrivata in fondo'); if (!T.fine || T.fine.gioco?.[0] !== 3) referto.manca.push(`la discesa intera ha suonato ${T.fine?.gioco?.[0] ?? 'nessun'} campanacci su 3`) }
} catch (e) { referto.errori.push(`prova interrotta: ${String(e.stack ?? e).slice(0, 600)}`) } finally { writeFileSync(`${USCITE}/referto.json`, JSON.stringify(referto, null, 2)); await b.close() }
console.log(JSON.stringify({ ...referto, discese: undefined }, null, 1)); process.exit(quale === 'dopo' && (referto.errori.length || referto.manca.length) ? 1 : 0)
/** Si filma ancora un paio di secondi dopo l'arrivo, per il baule e il rientro in pista. */
function R0(s) { R0.da ??= {}; const n = (R0.da[Object.keys(referto.discese).length] ??= s.t); return s.t - n >= 2 }
