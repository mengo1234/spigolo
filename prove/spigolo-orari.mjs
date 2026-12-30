// Lo stesso posto a quattro ore del giorno, prima e dopo gli orari (src/orari.js), nella partita vera: la piazza, la strada della fermata, la pista dove finisce un impianto.
//   PORTA=5467 USCITE=cartella LIVELLO=ultra node prove/spigolo-orari.mjs
// «Prima» si ottiene nella stessa partita spegnendo gli orari: tutti in giro a ogni ora, com'era. Conta anche quanta gente c'è e che cosa fa.
import puppeteer from 'puppeteer-core'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
const E = process.env, ver = process.argv[2] === 'prima' ? 'prima' : 'dopo', dir = E.USCITE ?? 'prove/uscite/spigolo', LIV = E.LIVELLO ?? 'ultra', SOLO = E.SOLO ? new RegExp(E.SOLO) : null; mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--no-sandbox', '--autoplay-policy=no-user-gesture-required'] })
let male = 0, n = 0; const dico = (si, che, d = '') => { if (!si) male++; console.log(`${si ? 'ok ' : 'NO '} ${che}${d ? ' · ' + d : ''}`) }, nota = (...a) => console.log('   ', ...a), dormi = (ms) => new Promise((r) => setTimeout(r, ms)), tutto = {}; let persa = false
const p = await b.newPage(); await p.evaluateOnNewDocument((l) => { window.__gente = l; localStorage.setItem('spigolo', JSON.stringify({ pratico: true, scelto: true, modo: 'joystick', attrezzo: 'sci', qualita: l })) }, LIV); await p.setViewport({ width: 960, height: 600 })
p.on('console', (m) => { if (/Metal command buffer|context lost|CONTEXT_LOST/i.test(m.text())) { if (!persa) console.log('SCHEDA GRAFICA CADUTA: le foto di questa scena si rifanno · ' + m.text().slice(0, 160)); persa = true } }); p.on('pageerror', (e) => { male++; console.log('ERR', (e.stack ?? e.message).split('\n').slice(0, 4).join(' | ')) })
const nomi = [], foto = async (nome) => { if (persa) return; const u = await p.evaluate(() => __d.foto()); if (persa) return; nomi[n] = `orari-${ver}-${String(n).padStart(3, '0')}-${nome}.jpg`; writeFileSync(`${dir}/${nomi[n++]}`, Buffer.from(u.split(',')[1], 'base64')) }
/** Una striscia: k foto ogni `ogni` secondi di gioco. */
const striscia = async (nome, k, ogni) => { for (let i = 0; i < k; i++) { const t = await p.evaluate(() => __d.P.t); await foto(nome); await p.evaluate((t) => __d.fino(t), t + ogni) } }
const scena = async (nome, f) => { if (SOLO && !SOLO.test(nome)) return; for (let volta = 0; volta < 2; volta++) { const da = n; for (let k = 0; persa && k < 3; k++) { persa = false; try { await apri() } catch { persa = true } } await una(nome, f); if (!persa) return; for (let k = da; k < n; k++) rmSync(`${dir}/${nomi[k]}`, { force: true }) } dico(false, nome + ': la scheda grafica è caduta due volte, niente foto') }
const una = async (nome, f) => { nota(`— ${nome}`); try { await p.evaluate(() => __d.azzera()); await f(); const m = await p.evaluate(() => __d.misure()); tutto[nome] = m; nota(JSON.stringify(m)) } catch (e) { dico(false, nome, e.stack?.split('\n').slice(0, 2).join(' | ')) } }
async function apri() {
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction('window.__s?.scena && document.body.dataset.vivo', { timeout: 180000 })
  await p.evaluate(() => { __s.scena.bloccaQualita = true; __s.avvia(__s.LIBERO) }); await p.waitForFunction("document.body.dataset.schermo === 'sci' && !document.body.classList.contains('sipario')", { timeout: 240000 }); await p.waitForFunction('__s.S?.giro && !__s.S.demo && !__s.S.passi', { timeout: 60000 })
  await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important } .schermo, .schermo * { visibility: hidden !important }' })
  const i = await p.evaluate(async (liv) => {
    const S = __s.S, sc = __s.scena, M = sc.ap, P = M.persone, dormi = (ms) => new Promise((r) => setTimeout(r, ms)), G = S.R.extra.inGiro, su = (n) => import(`/src/${n}.js`)
    const [{ B }, { qualita }] = await Promise.all(['movimenti', 'qualita'].map(su)); sc.scegli(liv); sc.bloccaQualita = true; S.durata = 1e9; M.cielo.auto = false; M.cielo.meteo?.('sereno', 0); M.cielo.ora(11.5, 0)
    const C = [256, -1346]; S.giro.salita = null; S.giro.riposo = 1e9; S.giro.vai(...C, 0); M.prepara(...C); await M.pronto; let g = null; for (let k = 0; k < 1200 && !(g = P.gruppi.find((q) => q.nome === 'paese' && q.pronto)); k++) await dormi(50); if (!g) return { errore: 'la gente del paese non arriva' }
    const V = M.paese.gente, D = (window.__d = { S, M, P, G, V, B, g, cam: null, chi: null, camera: null, tieni: null }); for (let k = 0; k < 80 && !G.P.attivo; k++) { S.d.v = 0; S.d.aria = 0; G.scendi(); await dormi(150) } if (!G.P.attivo) return { errore: 'non scende a piedi' }
    await dormi(12000) // entrano uno alla volta
    const mondo = (q) => [q.corpo.x + V.ox, q.corpo.y + V.oy, q.corpo.z + V.oz], gira = (a) => Math.atan2(Math.sin(a), Math.cos(a)), qui = () => (V.gruppo ?? g).gente.filter((q) => q.rif.stato === 'festa' && !q.dentro); Object.assign(D, { mondo, gira, qui })
    D.eta = (q) => !!q.rif.bambino; D.fino = async (t) => { for (let k = 0; k < 400 && P.t < t; k++) await dormi(15) }
    D.metti = (x, z, r) => { Object.assign(S.d, { x, z, y: M.altezza(x, z), rotta: r, v: 0, vy: 0, aria: 0 }); G.P.porta = null; G.P.vx = G.P.vz = 0; G.P.yaw = r }
    /** Si cammina davvero verso un punto, col passo del gioco: meta() lo ridà a ogni fotogramma. */
    D.va = (meta) => (D.tieni = () => { const q = meta(); if (!q) return (G.P.porta = null); const d = S.d; if (Math.hypot(q[0] - d.x, q[1] - d.z) < 0.2) return (G.P.porta = null); G.P.porta = { x: q[0], z: q[1], rotta: Math.atan2(q[0] - d.x, d.z - q[1]), t: 0, fine() {} } })
    const lontanoDalBus = (x, z) => { const b = V.pulmino(); return !b || Math.hypot(b.x - x, b.z - z) > 4.5 }, sgombra = (x, z) => lontanoDalBus(x, z) && ![0].includes(V.P.tipo(x, z)) && !M.paese.macchine?.urto?.(x, z)
    /** Una camera che vede tutti e due i punti, senza case né gente davanti. verso: angolo preferito. */
    D.inquadra = (a, z, l, h = 1.6, verso = 0, fov = 42) => { let m = null, v = 1e9; for (let k = 0; k < 24; k++) { const r = k * Math.PI / 12, x = a[0] + Math.sin(r) * l, y = a[2] + Math.cos(r) * l; let n = 1.2 * (1 - Math.cos(r - verso)); for (let i = 1; i <= 8; i++) if (!sgombra(a[0] + Math.sin(r) * l * i / 8, a[2] + Math.cos(r) * l * i / 8)) n += 3; for (const q of qui()) { const w = mondo(q), f = Math.max(0, Math.min(1, ((w[0] - x) * (a[0] - x) + (w[2] - y) * (a[2] - y)) / (l * l))); if (f < 0.75 && Math.hypot(x + (a[0] - x) * f - w[0], y + (a[2] - y) * f - w[2]) < 0.45) n += 1.5 } if (n < v) { v = n; m = [x, y] } } D.cam = { da: [m[0], Math.max(M.altezza(...m) + 0.6, a[1] + h), m[1]], a: z, fov } }
    const mira = (c) => { c.up.set(0, 1, 0); c.fov = D.cam.fov; c.position.set(...D.cam.da); c.lookAt(...D.cam.a); c.updateProjectionMatrix(); c.updateMatrixWorld() }, dis = sc.disegna.bind(sc); { let ultimo = 0; sc.disegna = (dt) => { const t = performance.now(); if (t - ultimo > 220) { ultimo = t; dis(dt) } } } /* sui Mac la scheda non regge ogni quadro: quattro o cinque al secondo. A zero no: è disegnando che il gioco prepara gli oggetti nuovi, e finché non sono pronti li tiene nascosti (sci e macchine mancavano dalle foto) */
    D.foto = async () => { const raf = () => new Promise((r) => requestAnimationFrame(r)); await raf(); await raf(); D.camera?.(); if (D.cam) mira(sc.c); dis(1e-4); if (sc.r.getContext().isContextLost()) console.warn('context lost'); return sc.r.domElement.toDataURL('image/jpeg', 0.9) }
    let m = null; D.azzera = () => { D.cam = D.camera = D.tieni = null; G.P.porta = null; m = { t0: P.t, sfiora: 9, fra: 9, visti: new Map(), salti: 0, scivola: 0, forme: 0, compare: 0, era: new Map() } }; D.azzera()
    const pp = P.passo.bind(P); P.passo = (dt, c, e) => { D.tieni?.(); if (D.cam) { D.camera?.(); mira(c) } pp(dt, c, e); if (!(dt > 0)) return; const d = S.d, L = qui(), vicini = new Set()
      for (const q of L) { const w = mondo(q), l = Math.hypot(w[0] - d.x, w[2] - d.z); if (l > 9) continue; const id = (V.gruppo ?? g).gente.indexOf(q); vicini.add(id); const o = m.era.get(id), a = gira(Math.atan2(d.x - w[0], d.z - w[2]) - q.corpo.giro), testa = (q.corpo.X?.[B.ty] ?? 0) * Math.PI / 180
        if (o) { const salto = Math.hypot(w[0] - o.w[0], w[2] - o.w[2]); if (salto > 0.25 + 4 * dt) m.salti++; if (l < 6 && o.liv !== q.liv) m.forme++ } else if (l < 6 && P.t - m.t0 > 1 && !m.prima?.has(id)) m.compare++
        m.era.set(id, { w, liv: q.liv }); m.sfiora = Math.min(m.sfiora, l); const s = m.visti.get(id) ?? { guarda: 0, t: 0, l: 9, lato: 0 }; s.t += dt; s.l = Math.min(s.l, l); if (l < 5 && Math.abs(gira(a - testa)) < 0.35) s.guarda += dt; m.visti.set(id, s)
        for (const r of L) if (r !== q && Math.abs(r.corpo.x - q.corpo.x) < 1) m.fra = Math.min(m.fra, Math.hypot(r.corpo.x - q.corpo.x, r.corpo.z - q.corpo.z)) } m.prima = vicini; for (const id of m.era.keys()) if (!vicini.has(id)) m.era.delete(id) }
    D.misure = () => ({ secondi: +(P.t - m.t0).toFixed(1), sfiora: +m.sfiora.toFixed(2), fraLoro: +m.fra.toFixed(2), salti: m.salti, forme: m.forme, compare: m.compare, visti: m.visti.size, guardano: [...m.visti.values()].filter((s) => s.guarda > 0.4).length, chi: [...m.visti].filter(([, s]) => s.l < 3).map(([k, s]) => `${(V.gruppo ?? g).gente[k]?.d.tipo}:${(V.gruppo ?? g).gente[k]?.d.ruolo} ${s.l.toFixed(1)}m sguardo ${s.guarda.toFixed(1)}s`) })
    return { livello: qualita.livello, gente: g.gente.length, fuori: qui().length, ruoli: qui().map((q) => `${q.d.tipo}:${q.d.ruolo}:${q.m.piano?.[q.m.n]?.k ?? q.m.storia ?? ''}`).join(' ') }
  }, LIV); if (i.errore) throw new Error(i.errore); nota(JSON.stringify(i)); dico(i.livello === LIV && i.fuori > 5, 'in partita, a piedi in paese', `${i.fuori} per strada`)
}
try {
  for (let k = 0; ; k++) { persa = false; try { await apri(); if (!persa) break } catch (e) { if (k > 2) throw e; nota('si riapre:', e.message) } if (k > 2) break } // all'apertura la scheda dei Mac cade spesso
  const posti = await p.evaluate(() => {
    const D = __d, M = D.M, G = window.__gentePista = D.S.gente ?? D.S.R.extra.gente ?? D.S.R.gente, Q = G?.quanta, y = (x, z) => M.altezza(x, z); D.lista = G
    D.orari = (si) => { const g = D.V.giornata; delete g.tocca; if (!si) g.tocca = () => true; if (Q) { delete Q.adesso; delete Q.ora; if (!si) { Object.defineProperty(Q, 'adesso', { configurable: true, get: () => 1 }); Object.defineProperty(Q, 'ora', { configurable: true, get: () => 11 }) } } }
    D.rinasce = () => { D.V.nasce(D.P); if (G) { for (const n of G.lista) if (n.vivo && !n.gruppo && !n.classe) G.spegni(n); G.qx = 1e9 } }
    const p = Q?.punti.filter((p) => p.linea && Q.vie[p.q].c !== 'nera').sort((a, b) => Math.hypot(a.x - 262, a.z + 1354) - Math.hypot(b.x - 262, b.z + 1354))[0]
    return { chiavi: G ? 'gente ok' : Object.keys(D.S).join(' ') + ' | ' + Object.keys(D.S.R).join(' ') + ' | ' + Object.keys(D.S.R.extra ?? {}).join(' '), pista: p && [p.x, p.z, p.q, p.s], piazza: y(248, -1343) }
  }); nota(JSON.stringify(posti)); dico(!!posti.pista, 'trovata la gente delle piste')
  const CAM = { strada: [[312, 7, -1352], [262, 0.5, -1356]] }
  for (const quando of (E.QUANDO ?? 'prima dopo').split(' ')) for (const h of (E.ORE ?? '8.7 12.7 16.4 19.5').split(' ').map(Number)) {
    const nome = `${String(h).replace('.', '')}-${quando}`; await scena('paese-' + nome, async () => {
      await p.evaluate(([si, h]) => { const D = __d; D.orari(si); D.M.cielo.ora(h, 0); D.metti(250, -1346, 0); D.rinasce() }, [quando === 'dopo', h]); await dormi(30000)
      await p.evaluate(() => { const D = __d, [x, z] = D.V.mete.fermata, y = D.M.altezza(x, z); if (!D.fissa) { D.inquadra([x, y, z], [x, y + 0.9, z], 11, 3.4, 0, 62); D.fissa = D.cam } D.cam = D.fissa }); await dormi(2500); await foto('piazza-' + nome) /* sempre la stessa, davanti alla fermata: quella di prima finiva dietro un mucchio di neve */
      for (const [n, [da, a]] of Object.entries(CAM)) { await p.evaluate(([da, a]) => { const D = __d, y = (q) => [q[0], D.M.altezza(q[0], q[2]) + q[1], q[2]]; D.cam = { da: y(da), a: y(a), fov: 62 } }, [da, a]); await dormi(2500); await foto(n + '-' + nome) }
      nota(await p.evaluate(() => { const L = __d.qui(), c = {}; for (const q of L) { const k = q.d.ruolo + ':' + (q.m.piano?.[q.m.n]?.k ?? ''); c[k] = (c[k] ?? 0) + 1 } return `in paese ${L.length} · ${Object.entries(c).map(([k, n]) => k + ' ' + n).join(', ')}` })) })
    if (posti.pista) await scena('pista-' + nome, async () => {
      await p.evaluate(([[x, z, q, s], si, h]) => { const D = __d, V = D.lista.quanta.vie[q], [a, b] = V.p(Math.min(V.lunga - 5, s + 25)), [u, w] = V.p(Math.max(0, s - 45)); D.orari(si); D.M.cielo.ora(h, 0); D.metti(a, b, Math.atan2(u - a, b - w)); D.rinasce(); D.cam = { da: [a, D.M.altezza(a, b) + 6, b], a: [u, D.M.altezza(u, w) + 1, w], fov: 62 } }, [posti.pista, quando === 'dopo', h]); await dormi(12000)
      for (let k = 0; k < 2; k++) { await foto('pista-' + nome); await dormi(5000) }
      nota(await p.evaluate(() => { const L = __d.lista.lista.filter((n) => n.vivo), c = {}; for (const n of L) c[n.ruolo] = (c[n.ruolo] ?? 0) + 1; return `in pista ${L.length} · ${JSON.stringify(c)}` })) })
  }
} catch (e) { dico(false, 'la prova si è fermata', e.stack?.split('\n').slice(0, 3).join(' | ')) }
await b.close(); console.log(male ? `${male} da guardare` : 'tutto a posto'); process.exit(0)
