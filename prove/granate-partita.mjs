// Le granate nel gioco vero: si lanciano davanti a chi scia, a passo fisso, e si guarda l'effetto. Alla fine quanto costa la nube.
//   node …/turno-pc.mjs granate --minuti 6 -- node prove/granate-partita.mjs [fumogena accecante incendiaria appiccicosa]
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, dir = `${E.USCITE ?? 'prove/uscite'}/granate-partita`, chiesti = process.argv.slice(2), errori = [], t0 = Date.now(), ora = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'; mkdirSync(dir, { recursive: true })
// quanti secondi dopo il lancio si guarda ('scoppio' il quadro dello scoppio, '+0.1' un decimo dopo la foto prima), e da dove: metri indietro, di lato, in alto
const VISTE = {
  accecante: [['scoppio', 6, 2, 1.7], ['+0.1', 6, 2, 1.7], ['+0.5', 6, 2, 1.7]],
  incendiaria: [[0.8, 6, 2, 1.8], [2.5, 5, 2, 1.8], [5, 5, 2, 1.8]],
  appiccicosa: [[1.2, 0.5, 0.2, 0.35], [2, 9, 3, 2.2], ['scoppio', 9, 3, 2.2], ['dopo', 9, 3, 2.2]],
  fumogena: [[1, 0.6, 0.2, 0.4], [3.5, 9, 3, 1.8], [8, 9, 3, 1.8], [8.1, 2.5, 0.6, 1.7]],
}
const porta = +(E.PORTA_GIOCO ?? 5486), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 330000, args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
try {
  const p = await b.newPage(); p.setDefaultTimeout(240000); p.setDefaultNavigationTimeout(240000); await p.setViewport({ width: 1600, height: 900 })
  p.on('pageerror', (e) => errori.push(String(e.stack).slice(0, 400))); p.on('console', (m) => { if (/VALIDATE_STATUS|GL_INVALID|ERROR:|CICLO/.test(m.text())) errori.push(m.text().slice(0, 500)) })
  await p.evaluateOnNewDocument(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${porta}/?edifici=${E.LIVELLO ?? 'ultra'}`); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => { try { __s.io.attrezzo = 'sci' } catch {} document.querySelector('#aperta').click() })
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')")
  await p.evaluate(async (livello) => {
    const S = __s.S, sc = __s.scena; S.passi = null; sc.bloccaQualita = true; window.__fermo = true; await new Promise((r) => setTimeout(r, 200)); sc.scegli(livello); await sc.finitura.prepara()
    const X = S.R.extra, d = S.d, M = sc.ap, G = X.azione.granate; X.gare.tregua = 1e9; X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; let t = performance.now() + 100
    let tieni = null; const passo = () => { t += 1000 / 30; d.v = 0; d.caduta = null; tieni?.(); if (M.festa) M.festa.prima = performance.now() - 1000 / 30; try { __ciclo(t) } catch (e) { console.error('CICLO ' + e.stack) } }, vai = async (s, stop) => { const q = sc.disegna; sc.disegna = () => {}; for (let i = 0; i < Math.round(s * 30) && !stop?.(); i++) { passo(); if (i % 4 === 0) await new Promise((r) => setTimeout(r, 2)) } sc.disegna = q }
    X.azione.crea(); G.crea(M.scena, M.scena); let fissa = null; const guarda = sc.c.lookAt.bind(sc.c); sc.c.lookAt = (...a) => { if (!fissa) return guarda(...a); sc.c.position.set(...fissa.da); guarda(...fissa.a) }
    const q = S.gente.percorsi.filter((o) => o.lunga > 500)[0], [x, z] = q.p(250), [u, v] = q.p(254), l = Math.hypot(u - x, v - z), a = [(u - x) / l, (v - z) / l]; S.giro.vai(x, z, Math.atan2(u - x, z - v)); sc.salta = true; sc.trAp?.azzera(); M.prepara(x, z); await M.pronto; await vai(2)
    window.G = { async lancia(id) { fissa = null; G.cortina?.spegni(); this.t = 0; const w = { incendiaria: -5, appiccicosa: 5 }[id] ?? 0, X0 = x + a[0] * 6 - a[1] * w, Z0 = z + a[1] * 6 + a[0] * w; this.P = [X0 + a[0] * 3, Z0 + a[1] * 3]
        this.id = id; G.trova(id); let giri = 0; for (; giri < 240 && (giri < 12 || !sc.guardia.libera || !M.mezzi?.danni?.inc_?.caldo); giri++) { passo(); await new Promise((r) => setTimeout(r, 4)) } this.pronti = giri }, // in mano, come chi gioca: è lì che fuoco e fumo si preparano
      /** In mano, da vicino e con la camera di gioco; poi il lancio vero, col braccio, fermato appena la granata è in aria. */
      async gesto(quale) {
        const V = sc.c.position.constructor, f = [Math.sin(d.rotta), -Math.cos(d.rotta)], g = [Math.cos(d.rotta), Math.sin(d.rotta)], da = (P, avanti, lato, su) => { fissa = { da: [P.x + f[0] * avanti + g[0] * lato, P.y + su, P.z + f[1] * avanti + g[1] * lato], a: [P.x, P.y, P.z] } }; let P = null
        if (quale === 'gioco') { fissa = null; await vai(0.5) } else if (quale === 'mano') { if (!G.inMano) return { manca: 'niente in mano' }; P = G.inMano.getWorldPosition(new V()); da(P, 0.62, 0.42, 0.16) }
        else { fissa = null; const n = G.volo.length; G.comando({ che: 'mira', giu: true, dx: 0, dy: 0 }, true); await vai(0.3); G.comando({ che: 'spara', giu: true }, true); G.comando({ che: 'mira', giu: false }, true); await vai(2, () => G.volo.length > n); if (G.volo.length <= n) return { manca: 'non è partita' }; passo(); passo(); this.finta = G.volo.at(-1); P = this.finta.g.getWorldPosition(new V()); da(P, 0.9, 0.55, 0.1) }
        passo(); const foto = sc.r.domElement.toDataURL('image/jpeg', 0.92), inMano = !!G.inMano?.visible; if (this.finta) { const i = G.volo.indexOf(this.finta); if (i >= 0) G.volo.splice(i, 1); this.finta.g.removeFromParent(); this.finta = null } return { foto, inMano }
      },
      /** Uno sciatore adulto a tre metri dal lampo, che lo guarda; poi la sua faccia. */
      davanti() { const n = S.gente.lista.filter((o) => o.vivo && !o.bimbo && !o.classe && o.ruolo !== 'allievo' && o.ruolo !== 'maestro' && !o.azione).sort((p, q) => Math.hypot(p.x - d.x, p.z - d.z) - Math.hypot(q.x - d.x, q.z - d.z))[0]; if (!n) return; this.n = n; const [px, pz] = this.P, X = px + a[0] * 3 - a[1] * 0.8, Z = pz + a[1] * 3 + a[0] * 0.8; tieni = () => { const [ox, oz] = this.P; n.x = X; n.z = Z; n.v = 0; n.yaw = Math.atan2(ox - X, oz - Z) } },
      async faccia() { await vai(0.4); const n = this.n; if (!n) return { manca: 'nessuno sciatore vicino' }; const [px, pz] = this.P, l = Math.hypot(px - n.x, pz - n.z) || 1, h = M.altezza(n.x, n.z); fissa = { da: [n.x + (px - n.x) / l * 2.6 + 0.7, h + 1.7, n.z + (pz - n.z) / l * 2.6], a: [n.x, h + 1.25, n.z] }; passo(); const foto = sc.r.domElement.toDataURL('image/jpeg', 0.92); tieni = null; return { foto, gesto: n.gesto?.nome ?? null } },
      parte() { const id = this.id, w = { incendiaria: -5, appiccicosa: 5 }[id] ?? 0, X0 = x + a[0] * 6 - a[1] * w, Z0 = z + a[1] * 6 + a[0] * w; G.butta(id, { x: X0, y: M.altezza(X0, Z0) + 1.3, z: Z0, vx: a[0] * 4, vy: 2.2, vz: a[1] * 4 }); this.o = G.volo.at(-1) },
      async guarda(quando, [dietro, lato, su]) {
        if (quando === 'scoppio') { await vai(9, () => !G.volo.includes(this.o)); } else if (quando === 'dopo') await vai(1); else if (quando[0] === '+') await vai(+quando - 1 / 30); else { await vai(quando - this.t); this.t = quando }
        if (G.volo.includes(this.o)) this.P = [this.o.x, this.o.z]; const [px, pz] = this.P, h = M.altezza(px, pz), X1 = px - a[0] * dietro - a[1] * lato, Z1 = pz - a[1] * dietro + a[0] * lato
        fissa = { da: [X1, Math.max(M.altezza(X1, Z1) + (dietro < 1 ? 0.2 : 1), h + su), Z1], a: [px, h + (dietro < 1 ? 0.05 : 0.8), pz] }; passo(); const F = M.mezzi?.danni?.inc_?.fuoco; const foto = sc.r.domElement.toDataURL('image/jpeg', 0.92); return { foto, volo: G.volo.length, pozze: G.pozze.length, volute: G.cortina.quante ?? 0, strati: +(G.cortina.strati ?? 0).toFixed(1), foglio: G.cortina.foglio?.acceso, fiamme: F?.visible ? F.geometry.instanceCount : 0, lampo: !!(G.lampo?.visible || G.bianco?.m.visible), abbaglio: +(G.occhi?.resta ?? 0).toFixed(2), pronti: this.pronti }
      },
      costo(n) { const gl = sc.r.getContext(), px = new Uint8Array(4), me = (a) => a.sort((x, y) => x - y)[a.length >> 1], giro = (si) => { G.cortina.m.visible = si; const t = performance.now(); sc.ritrae(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t }, C = [], Z = []; giro(true); giro(false); for (let i = 0; i < n; i++) { C.push(giro(true)); Z.push(giro(false)) } G.cortina.m.visible = true; return { fotogramma: +me(C).toFixed(1), fumo: +(me(C) - me(Z)).toFixed(2) } } }
  }, E.LIVELLO ?? 'ultra'); await p.addStyleTag({ content: 'body > *:not(canvas):not(:has(canvas)) { visibility: hidden !important }' }); console.log('gioco pronto', ora())
  for (const [id, viste] of Object.entries(VISTE)) {
    if (chiesti.length && !chiesti.includes(id)) continue; await p.evaluate((id) => window.G.lancia(id), id)
    for (const q of ['gioco', 'mano', 'volo']) { const { foto, ...r } = await p.evaluate((q) => window.G.gesto(q), q); if (foto) writeFileSync(`${dir}/${id}-${q}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log(id, q, JSON.stringify(r), ora()); if (r.manca || q !== 'volo' && !r.inMano) errori.push(`${id} ${q}: ${r.manca ?? 'la granata in mano non si vede'}`) }
    await p.evaluate((id) => { window.G.parte(); if (id === 'accecante') window.G.davanti() }, id)
    for (const [i, [quando, ...da]] of viste.entries()) { const { foto, ...r } = await p.evaluate((q, d) => window.G.guarda(q, d), quando, da); writeFileSync(`${dir}/${id}-${i}.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log(id, quando, JSON.stringify(r), id === 'fumogena' && i > 1 ? JSON.stringify(await p.evaluate((n) => window.G.costo(n), +(E.GIRI ?? 24))) : '', ora()) }
    if (id === 'accecante') { const { foto, ...r } = await p.evaluate(() => window.G.faccia()); if (foto) writeFileSync(`${dir}/${id}-faccia.jpg`, Buffer.from(foto.split(',')[1], 'base64')); console.log(id, 'faccia', JSON.stringify(r), ora()) }
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 600)) } finally { await b.close(); await server.close() }
console.log(`errori: ${errori.length ? '\n' + [...new Set(errori)].slice(0, 8).join('\n') : 0}, ${ora()}`); process.exit(errori.length ? 1 : 0)
