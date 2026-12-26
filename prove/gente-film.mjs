// La gente in pista vista da vicino, nel gioco vero col tempo della prova: una classe, un gruppo, una pista affollata (server acceso; PORTA, CHROME, ANGOLO).
// node prove/gente-film.mjs cartella [classe gruppo folla] → prove/uscite/<cartella>/<scena>-NNN.jpg e .mp4 (se c'è ffmpeg). SECONDI=8, FPS=10, W, H, LIVELLO
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const E = process.env, [cartella = 'gente', ...voglio] = process.argv.slice(2), dir = `prove/uscite/${cartella}`, FPS = +(E.FPS ?? 10), SEC = +(E.SECONDI ?? 8); mkdirSync(dir, { recursive: true })
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 900000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: +(E.W ?? 960), height: +(E.H ?? 540) }); p.setDefaultTimeout(400000); p.setDefaultNavigationTimeout(400000)
  let n = 0; p.on('pageerror', (e) => { if (n++ < 6) console.log('ERR', e.stack?.split('\n').slice(0, 5).join(' | ')) })
  await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/`); await p.waitForFunction("document.body.dataset.vivo && document.body.dataset.schermo==='casa'")
  await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia' && __s.S.gente?.pronti && __s.S.gente?.fermiPronti")
  await p.evaluate(async ([livello, pista, da]) => {
    let s0 = 11; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => (f.name === 'ciclo' ? 0 : raf(f)); await new Promise((r) => setTimeout(r, 1500))
    const S = __s.S, sc = __s.scena, G = S.gente, d = S.d, posa = (await import('/src/sciatore.js')).posaIdeale(0), disegna = sc.disegna.bind(sc); S.fase = 'prova'; S.demo = false; sc.bloccaQualita = true; if (livello) sc.scegli(livello); sc.disegna = () => {}
    document.querySelectorAll('body > *:not(canvas)').forEach((e) => { if (!e.querySelector('canvas')) e.style.visibility = 'hidden' }) // solo il mondo
    const Q = G.percorsi, quale = (re) => Q.filter((q) => q.lunga > 700 && (!re || re.test(q.nome ?? ''))).sort((a, b) => b.w - a.w)[0] ?? Q.reduce((a, q) => (q.lunga > a.lunga ? q : a)), dt = 1 / 60
    let via, s, v = 0, tela = 0
    const metti = () => { const [x, z] = via.p(s), [X, Z] = via.p(s + 4), r = Math.atan2(X - x, z - Z); Object.assign(d, { x, z, rotta: r, v, y: sc.ap.altezza(x, z), caduta: null, aria: 0 }) }
    const passo = () => { s = Math.min(via.lunga - 12, s + v * dt); metti(); G.passo(dt, d); if (++tela % 6 === 0) { sc.passo(0.1, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false } }
    const occhio = (da, a, fov) => { const c = sc.c, h = (q) => sc.ap.altezza(q[0], q[1]) + q[2]; c.position.set(da[0], h(da), da[1]); c.up.set(0, 1, 0); c.lookAt(a[0], h(a), a[1]); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    let C = null // la camera segue morbida
    const segue = (n, dietro, lato, su, fov) => { const Y = [Math.sin(d.rotta), -Math.cos(d.rotta)], w = [n.x - Y[0] * dietro + Y[1] * lato, n.z - Y[1] * dietro - Y[0] * lato, su, n.x, n.z]; C = C ? C.map((q, i) => q + (w[i] - q) * 0.25) : w; occhio(C.slice(0, 3), [C[3], C[4], 0.9], fov) }
    const vivi = () => G.lista.filter((n) => n.vivo), classe = () => { const m = vivi().filter((n) => n.ruolo === 'maestro' && n.stato === 'scia').map((m) => [m, vivi().filter((n) => n.ruolo === 'allievo' && Math.hypot(n.x - m.x, n.z - m.z) < 45)]).sort((a, b) => b[1].length - a[1].length)[0]; return m?.[1].length > 1 ? [m[0], ...m[1]] : null }
    const gruppo = () => G.gruppi?.filter?.((g) => g.membri?.length > 1 && g.membri.some((n) => n.stato === 'scia')).map((g) => g.membri)[0] ?? (() => { const L = vivi().filter((n) => n.ruolo === 'gruppo'); return L.length > 1 ? L : null })()
    window.__via = async (che) => {
      C = null; via = quale(); s = 160
      if (che === 'folla') { // dove di solito c'è più gente; PISTA e DA per rifare lo stesso posto con un'altra versione
        if (pista) { via = quale(new RegExp('^' + pista + '$')); s = da } else if (G.quanta) { const P = G.quanta.punti, voto = (p) => P.reduce((a, q) => a + (Math.hypot(q.x - p.x, q.z - p.z) < 110 ? q.peso : 0), 0), b = P.filter((p) => p.s > 60 && p.s < Q[p.q].lunga - 420).map((p) => [voto(p), p]).sort((a, b) => b[0] - a[0])[0][1]; via = Q[b.q]; s = Math.max(20, b.s - 60) }
      } const S0 = s; v = che === 'folla' ? 0 : 5; let L = null
      for (let k = 0; k < 60 * 150; k++) { passo(); if (k > 60 * 8 && k % 30 === 0) { L = che === 'classe' ? classe() : che === 'gruppo' ? gruppo() : vivi(); if (L && (che !== 'folla' || k > 60 * 25)) break; L = null } if (s > via.lunga - 120) s = S0 }
      if (L && che !== 'folla') { // ci si mette alle loro spalle, sulla loro pista
        const m = L.reduce((a, q) => (q.s > a.s ? a : q)); via = m.q; s = Math.max(5, m.s - 16); for (let k = 0; k < 90; k++) { v = Math.min(...L.map((q) => q.vc || 0)); passo() } }
      if (che === 'folla') v = 6; window.__L = L; window.__che = che; await new Promise((r) => setTimeout(r, 3000)); return L ? `${via.nome ?? ''} · ${L.length} · in giro ${vivi().length} · da ${s | 0}` : null
    }
    window.__foto = (n) => {
      const L = window.__L.filter((q) => q.vivo); if (window.__che !== 'folla' && L.length) { const m = L.reduce((a, q) => a + q.v, 0) / L.length; v = L.some((q) => q.stato === 'scia') ? Math.min(6, Math.max(0, m)) : 0 }
      for (let i = 0; i < n; i++) passo()
      sc.passo(0.001, { ...posa, piega: 45, base: 1 }); sc.tu.gruppo.visible = false
      if (window.__che === 'folla') { const Y = [Math.sin(d.rotta), -Math.cos(d.rotta)], w = [d.x - Y[0] * 5, d.z - Y[1] * 5, 5.5, d.x + Y[0] * 30, d.z + Y[1] * 30]; C = C ? C.map((q, i) => q + (w[i] - q) * 0.3) : w; occhio(C.slice(0, 3), [C[3], C[4], 0], 50) }
      else if (L.length) { const c = { x: L.reduce((a, q) => a + q.x, 0) / L.length, z: L.reduce((a, q) => a + q.z, 0) / L.length }; segue(c, window.__che === 'classe' ? 15 : 9, 5, window.__che === 'classe' ? 5.5 : 3.2, 46) }
      disegna(1 / 60); if (n === 7) window.__dice = L.slice(0, 5).map((q) => [q.stato, q.x - sc.c.position.x, q.y - sc.c.position.y, q.z - sc.c.position.z, q.g.position.y - q.y, q.g.visible, !!q.g.parent, q.corpoVero?.g.visible, q.corpoVero?.mix, q.maglie.map((m) => m.visible)].map((v) => typeof v === 'number' ? +v.toFixed(1) : v)); return sc.r.domElement.toDataURL('image/jpeg', 0.9)
    }
  }, [E.LIVELLO, E.PISTA, +(E.DA ?? 160)])
  for (const che of voglio.length ? voglio : ['classe', 'gruppo', 'folla']) {
    const t = Date.now(), r = await p.evaluate((c) => window.__via(c), che); console.log(che, r ?? 'nessuno'); if (!r) continue
    for (let k = 0; k < SEC * FPS; k++) writeFileSync(`${dir}/${che}-${String(k).padStart(3, '0')}.jpg`, Buffer.from((await p.evaluate((n) => window.__foto(n), E.DICE && !k ? 7 : Math.round(60 / FPS))).split(',')[1], 'base64'))
    if (E.DICE) console.log(JSON.stringify(await p.evaluate(() => window.__dice)))
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', FPS, '-i', `${dir}/${che}-%03d.jpg`, '-pix_fmt', 'yuv420p', '-crf', '27', `${dir}/${che}.mp4`]); console.log(`  ${((Date.now() - t) / 1000).toFixed(0)} s`)
  }
} finally { await b.close() }
