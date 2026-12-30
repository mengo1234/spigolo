// Il fermo dentro il gioco vero: node strumenti/turno-pc.mjs fermo --minuti 12 -- node prove/spigolo-fermo.mjs [scena …]
// Apre da solo il server, aggancia Fermo solo qui dentro, fa partire la scena con le due unità vicine e risponde come farebbe chi gioca.
// Per ogni scena: un foglio con la camera di gioco, uno con una camera fissa di lato, le foto piene dei gesti. Le foto nere si scartano.
import puppeteer from 'puppeteer-core'
import { createServer } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
const E = process.env, SCENE = {
  erba: { reati: [{ tipo: 'erbaPoca', visto: 2 }], addosso: { erba: 2 }, scegli: ['si', 'si', 'si'] },
  auto: { reati: [{ tipo: 'auto', visto: 2 }], addosso: {}, scegli: ['si', 'si', 'si'] },
  fuga: { reati: [{ tipo: 'auto', visto: 2 }], addosso: {}, scegli: ['parla'] },
}
const voluti = process.argv.slice(2).filter((q) => !['prima', 'dopo'].includes(q)), nomi = voluti.length ? voluti : Object.keys(SCENE) // sui Mac arriva «dopo»
const cartella = `${E.USCITE ?? 'prove/uscite'}/fermo`, porta = +(E.PORTA ?? 5467), t0 = Date.now(), errori = [], esiti = {}; mkdirSync(cartella, { recursive: true })
const aperto = await fetch(`http://127.0.0.1:${porta}/`).then((r) => r.ok, () => false), server = aperto ? null : await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server?.listen()
const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 420000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--mute-audio'] })
const salva = (n, j) => writeFileSync(`${cartella}/${n}.jpg`, Buffer.from(j.split(',')[1], 'base64'))
try {
  const p = await b.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000); await p.setViewport({ width: 1280, height: 720 })
  p.on('pageerror', (e) => errori.push(String(e.stack ?? e.message).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS|\[(corpo|persone)\]|^CICLO/i.test(m.text())) errori.push(m.text().slice(0, 600)) })
  await p.evaluateOnNewDocument(() => { const raf = requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => { if (f.name === 'ciclo') { window.__ciclo = f; if (window.__fermo) return 0 } return raf(f) } })
  await p.goto(`http://127.0.0.1:${porta}/`); await p.waitForFunction('document.body.dataset.vivo && window.__s')
  await p.evaluate((l) => { __s.io.attrezzo = 'sci'; __s.scena.scegli(l); __s.scena.bloccaQualita = true; document.querySelector('#aperta').click() }, E.LIVELLO ?? 'media')
  await p.waitForFunction("document.body.dataset.schermo === 'scelta'"); await p.evaluate(() => { [...document.querySelectorAll('.pezzo')][1].click(); setTimeout(() => document.querySelector('.via-s').click(), 300) })
  await p.waitForFunction("__s.S?.fase === 'scia' && __s.S.gente?.pronti && !document.body.classList.contains('sipario')"); console.log(`avvio ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  console.log(JSON.stringify(await p.evaluate(async () => {
    const S = __s.S, sc = __s.scena, M = sc.ap, d = S.d, X = S.R.extra; S.passi = null; window.__fermo = true; await new Promise((r) => setTimeout(r, 200)); X.gare.tregua = X.giochi.percorsi.tregua = 1e9; M.cielo.ora(11, 0); M.cielo.meteo('sereno', 0)
    const { Fermo } = await import('/src/fermo-scena.js'), { vivo } = await import('/src/vivo.js'), V3 = sc.c.position.constructor, C = X.azione.carabinieri, F = C.fermo?.ferma ? C.fermo : new Fermo(C); let ora = performance.now() + 100; const T = (window.T = { S, sc, M, d, X, C, F, vivo, fogli: {} })
    T.passo = () => { ora += 1000 / 30; try { __ciclo(ora) } catch (e) { if (!T.rotto) { T.rotto = 1; console.error('CICLO ' + e.stack) } } }; T.riposa = (ms = 0) => new Promise((r) => setTimeout(r, ms))
    T.muto = async (n, basta, ms = 0) => { const q = sc.disegna; sc.disegna = () => {}; try { for (let i = 0; i < n; i++) { T.passo(); if (ms || i % 3 === 0) await T.riposa(ms); if (basta?.(i)) return i } } finally { sc.disegna = q } return n }
    T.scatta = (da, a, fov) => { const c = sc.c, P = c.position.clone(), Q = c.quaternion.clone(), f = c.fov; c.position.set(...da); c.up.set(0, 1, 0); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(...a); c.updateMatrixWorld(); sc.disegna(0); c.position.copy(P); c.quaternion.copy(Q); c.fov = f; c.updateProjectionMatrix(); c.updateMatrixWorld() }
    T.nera = () => { const k = document.createElement('canvas'); k.width = 32; k.height = 18; const x = k.getContext('2d'); x.drawImage(sc.r.domElement, 0, 0, 32, 18); const v = x.getImageData(0, 0, 32, 18).data; let l = 0; for (let i = 0; i < v.length; i += 4) l = Math.max(l, v[i], v[i + 1], v[i + 2]); return l < 24 }
    T.jpg = () => sc.r.domElement.toDataURL('image/jpeg', 0.9)
    T.foglio = (nome, testo) => { let f = T.fogli[nome]; if (!f || f.n === 12) { const k = document.createElement('canvas'); k.width = 1920; k.height = 1440; f = T.fogli[nome] = { k, c: k.getContext('2d'), n: 0, tutti: [...(f?.tutti ?? [])] }; f.tutti.push(k) } const x = f.n % 3 * 640, y = Math.floor(f.n / 3) * 360; f.c.drawImage(sc.r.domElement, x, y, 640, 360); f.c.fillStyle = '#000a'; f.c.fillRect(x, y + 334, 640, 26); f.c.fillStyle = '#fff'; f.c.font = '600 16px sans-serif'; f.c.fillText(testo.slice(0, 84), x + 6, y + 353); f.n++ }
    C.prepara(); await T.muto(600, () => C.pronti, 25); void V3; return { pronti: C.pronti, livello: sc.livello }
  })))
  await p.evaluate(() => {
    T.comincia = async (K) => {
      const { S, sc, M, d, X, C, F } = T; if (F.q) F.lascia(); C.azzera(); X.vivi.H.interrompi?.(); F.contatti = []; F.M.occhio = F.M.skipass = 0; T.fogli = {}; d.caduta = null
      const o = S.gente.percorsi.filter((q) => q.lunga > 500)[0], [x, z] = o.p(260), [u, w] = o.p(268), rotta = Math.atan2(u - x, z - w); S.giro.vai(x, z, rotta); sc.salta = true; M.prepara(x, z); await T.muto(90, null, 5); d.v = 6; T.passo()
      const fx = Math.sin(d.rotta), fz = -Math.cos(d.rotta); for (let i = 0; i < 2; i++) C.caccia.unita.push({ tipo: 'sci', taglia: false, x: d.x - fx * (12 + 5 * i) - fz * (1.5 - 3 * i), z: d.z - fz * (12 + 5 * i) + fx * (1.5 - 3 * i), v: 7, yaw: Math.atan2(fx, fz), t: 0, fase: i, indole: 1, fiato: 40, attesa: 2, n: (C.caccia.contati = (C.caccia.contati ?? 0) + 1), vede: true, curva: 0 })
      Object.assign(T, { K, i: 0, riga: null, scelta: 0, dopo: 0, dette: [], fasi: [], monete0: __s.io.monete ?? 0, dove0: [d.x, d.z], visti: new Set() }); return F.ferma({ reati: K.reati, addosso: K.addosso })
    }
    /** Sei fotogrammi di gioco; dice che cosa fotografare. */
    T.avanza = async () => {
      const { C, F, d, sc, M } = T, foto = []; for (let k = 0; k < 6; k++) {
        T.passo(); T.i++; if (k % 2 === 0) await T.riposa(T.i < 150 ? 18 : 0); const Q = F.q, D = Q?.D, t = (T.i / 30).toFixed(1), f = Q ? Q.fase : C.arresto ? 'manette' : 'dopo'; if (T.fasi.at(-1)?.[0] !== f) T.fasi.push([f, +t])
        if (D?.riga && D.riga !== T.riga) { T.riga = D.riga; if (D.riga.testo) T.dette.push(`${t} ${D.riga.nome}: ${D.riga.testo}`); else T.dette.push(`${t} [${Q.gesto?.nome}]`) }
        const g = Q?.gesto; if (g && g.t > (g.nome === 'zaino' ? 1.7 : g.nome === 'documento' || g.nome === 'rende' ? 0.72 : g.dura * 0.6) && !T.visti.has(g)) { T.visti.add(g); foto.push(g.nome) }
        if (D?.scelta) { if (D.scelta.t > 0.9 && !T.visti.has(D.scelta)) { T.visti.add(D.scelta); foto.push('scelta') } if (D.scelta.t > 1.6) { const c = T.K.scegli[Math.min(T.scelta, T.K.scegli.length - 1)], q = D.scelta.opzioni.find((v) => v.che === c); T.dette.push(`${t} TU: ${q?.parole}`); for (const giu of [true, false]) T.vivo.manda('comando', { che: c, giu, dx: 0, dy: 0 }); T.scelta++ } }
        if (foto.length) break
      }
      const Q = F.q, t = (T.i / 30).toFixed(1), g = Q?.gesto?.nome ?? T.riga?.testo ?? '', f = T.fasi.at(-1)[0]; if (!T.nera()) { if (T.i % 18 < 6) T.foglio('gioco', `${t} s ${f} · ${g}`); if (T.i % 24 < 6 || foto.length) { const r = Q?.rotta ?? d.rotta, l = Q?.lato ?? 1, fx = Math.sin(r), fz = -Math.cos(r), x = d.x + fx * 2.6 + -fz * l * 3.4, z = d.z + fz * 2.6 + fx * l * 3.4, y = M.altezza(d.x, d.z); T.scatta([x, Math.max(y + 1.6, M.altezza(x, z) + 1), z], [d.x + fx * 0.2, y + 0.85, d.z + fz * 0.2], 48); T.foglio('lato', `${t} s ${f} · ${g}`); if (foto.length) T.lato = T.jpg(); sc.disegna(0) } } else T.nere = (T.nere ?? 0) + 1
      if (f === 'dopo') T.dopo += 6; return { foto, fine: T.dopo > 170 || T.i > 30 * 100, lato: foto.length ? T.lato : null }
    }
    T.esito = () => { const { C, F, d } = T; return { fasi: T.fasi, dette: T.dette, esito: F.ultimo, contatti: F.contatti, stelle: C.caccia.stelle, stato: C.caccia.stato, monete: (__s.io.monete ?? 0) - T.monete0, metri: Math.round(Math.hypot(d.x - T.dove0[0], d.z - T.dove0[1])), libero: !C.arresto && !T.S.fermati && T.vivo.padrone !== 'arresto', v: +d.v.toFixed(1), nere: T.nere ?? 0, ossa: C.figure.map((n) => !!n.ossuto), memoria: { ...F.M, dette: F.M.dette.length } } }
  })
  const scrivi = () => writeFileSync(`${cartella}/misure.json`, JSON.stringify({ esiti, errori }, null, 1)), fogli = async (n) => { for (const [q, j] of await p.evaluate(() => Object.entries(T.fogli).map(([k, f]) => [`${k}-${f.tutti.length}`, f.k.toDataURL('image/jpeg', 0.85)]))) salva(`${n}-foglio-${q}`, j) }
  for (const n of nomi) { // tutto si scrive man mano: se il tempo scade resta quello che c'è
    const come = await p.evaluate((K) => T.comincia(K), SCENE[n]); let k = 0, giri = 0; if (!come) errori.push(n + ': il fermo non parte')
    for (;;) { const r = await p.evaluate(() => T.avanza()); for (const f of r.foto) { const q = `${n}-${String(++k).padStart(2, '0')}-${f}`; writeFileSync(`${cartella}/${q}.jpg`, await p.screenshot({ type: 'jpeg', quality: 88 })); if (r.lato) salva(q + '-lato', r.lato) } if (++giri % 12 === 0 || r.fine) { await fogli(n); esiti[n] = { come, finita: r.fine, ...(await p.evaluate(() => T.esito())) }; scrivi() } if (r.fine) break }
    if (!esiti[n].libero) errori.push(n + ': chi gioca non torna libero'); scrivi(); console.log(n, JSON.stringify(esiti[n]), `${((Date.now() - t0) / 1000).toFixed(0)} s`)
  }
} catch (e) { errori.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server?.close() }
writeFileSync(`${cartella}/misure.json`, JSON.stringify({ esiti, errori }, null, 1)); if (errori.length) console.error([...new Set(errori)].slice(0, 10).join('\n')); process.exit(errori.length ? 1 : 0)
