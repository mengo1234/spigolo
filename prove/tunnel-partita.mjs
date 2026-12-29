// L'Organo di Ghiaccio nel gioco vero: si scende da fuori a fuori, si guarda che la neve disegnata stia sotto gli sci e che entrando e uscendo non ci siano scatti.
// node prove/tunnel-partita.mjs (server acceso su PORTA; foto in USCITE, CHROME, ANGOLO, LIVELLO, ID=organo)
import { OROLOGIO } from './orologio.js'
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, USCITE = E.USCITE ?? 'prove/uscite/spigolo', ID = E.ID ?? 'organo'; mkdirSync(USCITE, { recursive: true }); let ko = 0; const ok = (v, t) => { console.log(`${v ? '  ok ' : '  NO '} ${t}`); if (!v) ko++ }
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 }); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
  p.on('pageerror', (e) => { ko++; console.log('ERR', String(e.stack).split('\n').slice(0, 4).join(' | ')) }); p.on('console', (m) => m.type() === 'error' && !/404|ERR_/.test(m.text()) && console.log('·', m.text().slice(0, 400)))
  await p.evaluateOnNewDocument(OROLOGIO); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo'); await p.evaluate((n) => { __s.scena.scegli?.(n) }, E.LIVELLO ?? 'ultra')
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.giro && __s.S.R?.extra?.giochi"); await new Promise((r) => setTimeout(r, 4000))
  const inizio = await p.evaluate(async (ID) => {
    const S = __s.S, sc = __s.scena, M = sc.ap; S.demo = false; S.passi = null; S.leva = true; __s.comandi?.accendi?.(true); S.durata = 1e9; sc.bloccaQualita = true; if (M.cielo) { M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora?.(11.5, 0) }
    const T = window.T = M.montagna?.tunnel?.lista.find((t) => t.G.id === ID); if (!T) return null; const G = window.G = T.G
    window.al = (s, l = 0) => { const q = G.posto(s, l), z = G.posto(s + 4, l); return { x: q.x, z: q.z, rotta: Math.atan2(z.x - q.x, -(z.z - q.z)) } }
    /** Tiene la linea del tunnel come farebbe chi scia guardando dove va: gira poco, la discesa la fa la pendenza. */
    window.tieni = (dt = 1 / 60) => { const d = S.d, q = G.dove(d.x, d.z, {}), s = q?.s ?? 0, m = al(s + 7), v = Math.atan2(m.x - d.x, -(m.z - d.z)), g = Math.atan2(Math.sin(v - d.rotta), Math.cos(v - d.rotta)); d.rotta += Math.max(-1.7 * dt, Math.min(1.7 * dt, g * 5 * dt)); d.v = Math.min(12, Math.max(d.v, 7)); d.immune = 1; return s }
    const a = al(-22); S.giro.vai(a.x, a.z, a.rotta); S.d.v = 8; S.d.caduta = null; sc.salta = true; sc.trAp?.azzera?.(); M.prepara(a.x, a.z); await M.pronto; unPasso(); return { x: a.x, z: a.z, stato: T.stato }
  }, ID)
  ok(!!inizio, `il tunnel c'è nella partita: ${JSON.stringify(inizio)}`)
  for (let i = 0; i < 400 && (await p.evaluate(() => { corri(0.2, () => { const a = al(-22), d = __s.S.d; Object.assign(d, { x: a.x, z: a.z, rotta: a.rotta, v: 0, caduta: null, immune: 1 }) }); return T.stato })) !== 'pronto'; i++) await new Promise((r) => setTimeout(r, 25)); ok(await p.evaluate(() => T.stato === 'pronto'), 'costruito mentre si aspetta fuori')
  const foto = async (n) => { const u = await p.evaluate(() => { const sc = __s.scena; sc.ritrae ? sc.ritrae() : sc.r.render(sc.ap.scena, sc.c); return sc.r.domElement.toDataURL('image/jpeg', 0.9) }); writeFileSync(`${USCITE}/partita-${ID}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); console.log(`  foto  partita-${ID}-${n}.jpg`) }
  await p.evaluate(() => { corri(0.4, () => void tieni()) })
  // giù un fotogramma alla volta, disegnato: quanto dura ciascuno e dove si è
  const scendi = (fino) => p.evaluate(async (fino) => { const gl = __s.scena.r.getContext(), L = [], px = new Uint8Array(4); let s = -99; for (let i = 0; i < 500 && s < fino; i++) { s = tieni(); const t = performance.now.vero(); unPasso(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const d = __s.S.d; L.push([+s.toFixed(1), +(performance.now.vero() - t).toFixed(1), d.caduta ? 1 : 0, +d.v.toFixed(1)]) } return L }, fino)
  const tutto = [], tappe = [[6, '1-la-bocca'], [15, '2-entra'], [22, '3-dentro'], [40, '4-la-sala'], [52, '5-verso-uscita'], [66, '6-esce'], [76, '7-fuori']]
  for (const [s, n] of tappe) { tutto.push(...await scendi(s)); await foto(n) }
  const ms = (a, z) => tutto.filter((q) => q[0] >= a && q[0] < z).map((q) => q[1]).sort((x, y) => x - y), md = (L) => L[L.length >> 1], fuori = ms(-99, 4), entra = ms(12, 22), dentro = ms(24, 60), esce = ms(62, 76)
  console.log(`  tempi di questo computer (ms, mediana e massimo): fuori ${md(fuori)}/${fuori.at(-1)}, entrata ${md(entra)}/${entra.at(-1)}, dentro ${md(dentro)}/${dentro.at(-1)}, uscita ${md(esce)}/${esce.at(-1)}`)
  ok(!tutto.some((q) => q[2]), 'nessuna caduta'); ok(tutto.at(-1)[0] >= 76, `sceso fino a ${tutto.at(-1)[0]} m a ${tutto.at(-1)[3]} m/s`); ok(Math.max(entra.at(-1), esce.at(-1)) < Math.max(3 * md(fuori), md(fuori) + 60), 'nessuno scatto entrando o uscendo')
  // la neve che si vede contro quella che si sente: raggi in giù sulla maglia del tunnel, lungo tutta la via
  const copre = await p.evaluate(() => { const M = __s.scena.ap, g = T.S.g, tri = []; g.updateMatrixWorld(true); g.traverse((o) => { if (!o.isMesh || !o.geometry?.index || o.material?.transparent || o.isInstancedMesh) return; const P = o.geometry.attributes.position, I = o.geometry.index.array; tri.push([o, P, I]) }); let max = 0, dove = 0; for (let s = G.da - 6; s < G.a + 6; s += 1) for (const l of [-0.6, 0, 0.6]) { const q = G.posto(s, l), h = M.altezza(q.x, q.z); for (const [o, P, I] of tri) { const e = o.matrixWorld.elements; if (e[0] !== 1 || e[5] !== 1) continue; for (let t = 0; t < I.length; t += 3) { const ax = P.getX(I[t]) + e[12], az = P.getZ(I[t]) + e[14]; if (Math.abs(ax - q.x) > 2 || Math.abs(az - q.z) > 2) continue; const bx = P.getX(I[t + 1]) + e[12], bz = P.getZ(I[t + 1]) + e[14], cx = P.getX(I[t + 2]) + e[12], cz = P.getZ(I[t + 2]) + e[14], D = (bx - ax) * (cz - az) - (bz - az) * (cx - ax); if (Math.abs(D) < 1e-7) continue; const u = ((q.x - ax) * (cz - az) - (q.z - az) * (cx - ax)) / D, v = ((bx - ax) * (q.z - az) - (bz - az) * (q.x - ax)) / D; if (u < 0 || v < 0 || u + v > 1) continue; const y = P.getY(I[t]) * (1 - u - v) + P.getY(I[t + 1]) * u + P.getY(I[t + 2]) * v + e[13], k = y - h; if (k > max && k < 0.6) { max = k; dove = s } } } } return { cm: +(max * 100).toFixed(1), dove } })
  ok(copre.cm < 4, `neve disegnata sopra gli sci: al massimo ${copre.cm} cm (a ${copre.dove} m)`)
  // con la nevicata, e di notte
  for (const [n, meteo, ora] of [['8-nevica-dentro', 'nevicata', 11.5], ['9-notte', 'sereno', 22]]) { await p.evaluate(async (meteo, ora) => { const M = __s.scena.ap, a = al(30); M.cielo.meteo?.(meteo, 0); M.cielo.ora?.(ora, 0); __s.S.giro.vai(a.x, a.z, a.rotta); __s.scena.salta = true; M.prepara(a.x, a.z); await M.pronto; for (let i = 0; i < 45; i++) { tieni(); __s.S.d.v = 5; unPasso() } }, meteo, ora); await foto(n) }
} catch (e) { ko++; console.log('NO', String(e.stack).slice(0, 900)) } finally { await b.close() }
console.log(ko ? `${ko} NO` : 'tutto bene'); process.exit(ko ? 1 : 0)
