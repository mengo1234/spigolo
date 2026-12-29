// node prove/spigolo-audio.mjs prima|dopo   (server acceso su PORTA, risultati in USCITE)
// 1. La stessa discesa di 42 secondi suonata dal vero src/suono.js dentro Chrome, campione per campione: non dipende da quanto è veloce la macchina.
// 2. Motori, spari, yeti, aereo ed eventi, sempre dal codice vero dentro Chrome.
// 3. Una partita guidata: slitta, gatto, spari, yeti, aereo ed eventi mentre si gioca.
// 4. Venti secondi di partita vera, registrati dall'uscita del gioco. Se una parte manca nella versione vecchia lo annota e va avanti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const versione = process.argv[2]; if (!['prima', 'dopo'].includes(versione)) throw Error('Uso: node prove/spigolo-audio.mjs prima|dopo')
const uscite = process.env.USCITE ?? 'prove/uscite/spigolo', base = `http://127.0.0.1:${process.env.PORTA ?? 5410}`; mkdirSync(uscite, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 480000, args: ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'metal'}`, '--ignore-gpu-blocklist'] })
const esito = { versione, note: [] }; let male = 0
const caso = () => { let s = 20261228; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 } }
/** Nella pagina: misure e WAV da due canali. */
const attrezzi = () => {
  const dB = x => +(20 * Math.log10(x + 1e-9)).toFixed(1)
  window.misura = (L, R, sr) => { let e = 0, p = 0, saturi = 0, scatti = 0, lr = 0, l = 0, r = 0; const f = Math.round(sr * .02); for (let i = 0; i < L.length; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > p) p = a; if (a >= .999) saturi++; l += L[i] ** 2; r += R[i] ** 2; lr += L[i] * R[i] } e = (l + r) / 2 / L.length
    for (let i = 2; i + f < L.length; i += f) { let m = 0, s = 0; for (let j = i; j < i + f; j++) { const d = Math.abs(L[j] - 2 * L[j - 1] + L[j - 2]); s += d; if (d > m) m = d } if (m > .02 && m > 14 * s / f) scatti++ } return { secondi: +(L.length / sr).toFixed(1), rms: dB(Math.sqrt(e)), picco: dB(p), saturi, scatti, larghezza: +(1 - lr / Math.sqrt(l * r + 1e-12)).toFixed(2) } }
  window.wav = (L, R, sr) => { const n = L.length, d = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt())); s(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 4, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 4, true); const q = x => Math.max(-32768, Math.min(32767, Math.round(x * 32767))); for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, q(L[i]), true); d.setInt16(46 + i * 4, q(R[i]), true) } const u = new Uint8Array(d.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t) }
}
const parte = async (nome, f) => { try { esito[nome] = await f() } catch (e) { esito.note.push(nome + ': ' + String(e.message ?? e).slice(0, 400)); return false } return true }

if (!await parte('discesa', async () => {
  const p = await b.newPage(); await p.setRequestInterception(true)
  p.on('request', r => r.url() === base + '/vuota-audio' ? r.respond({ contentType: 'text/html', body: '<!doctype html><title>audio</title>' }) : r.continue())
  await p.evaluateOnNewDocument(caso); await p.evaluateOnNewDocument(attrezzi); await p.goto(base + '/vuota-audio')
  const r = await p.evaluate(async () => {
    const SR = 48000, DURA = 42, Vero = window.OfflineAudioContext, c = new Vero(2, SR * DURA, SR); window.AudioContext = function () { return c }
    const { Suono } = await import('/src/suono.js'), s = new Suono(), t0 = performance.now(); s.avvia(); const avvio = performance.now() - t0; await s.effetti?.pronti
    // la stessa discesa di prove/audio-discesa.mjs
    const passo = (a, b, t) => { const x = Math.max(0, Math.min(1, (t - a) / (b - a))); return x * x * (3 - 2 * x) }
    const discesa = t => { const d = { sbando: 0, affondo: 0, spazza: 0, attrezzo: 'sci' }; d.v = 4 + 12 * passo(0, 7, t) + 9 * passo(27, 33, t) - 24.5 * passo(36.5, 40, t); const k = passo(4, 7, t) * (1 - passo(26.5, 28, t)); d.spigolo = k * 52 * Math.sin((t - 4) * 2 * Math.PI / 4.6); d.giro = Math.sin(Math.abs(d.spigolo) * Math.PI / 180) * Math.min(1, d.v / 9) * Math.sign(d.spigolo); d.sbando = .55 * passo(12, 12.4, t) * (1 - passo(14.5, 15, t)); d.gelo = .8 * passo(16, 16.3, t) * (1 - passo(18.5, 19, t)); d.aria = t > 20 && t < 21.1 ? t - 20 : 0; d.fresca = passo(22.5, 23.3, t) * (1 - passo(26, 26.8, t)); d.affondo = .3 * d.fresca; d.derapata = 1.25 * passo(36.5, 36.9, t) * (1 - passo(40, 40.4, t)); return d }
    let volava = false, usati = 0, volte = 0
    const quadro = () => { const d = discesa(c.currentTime), a = performance.now(); if (d.aria && !volava) s.stacco(d); if (!d.aria && volava) s.atterra(1.1, { vn: 5, soffice: 0, fondo: 0, secco: .6, giu: .1, fermo: .1 }, false); volava = !!d.aria; s.scia(d.v, d.aria ? 0 : d.spigolo, d.aria ? 0 : d.sbando, d); usati += performance.now() - a; volte++ }
    quadro(); for (let i = 1; i < DURA * 30; i++) c.suspend(i / 30).then(() => { quadro(); c.resume() })
    const t1 = performance.now(), y = await c.startRendering(), L = y.getChannelData(0), R = y.getChannelData(1)
    return { misure: { ...misura(L, R, SR), avvio_ms: +avvio.toFixed(1), scia_us: +(usati / volte * 1000).toFixed(1), resa_ms: Math.round(performance.now() - t1) }, wav: wav(L, R, SR) }
  })
  writeFileSync(`${uscite}/audio-discesa-${versione}.wav`, Buffer.from(r.wav, 'base64')); await p.close(); return r.misure
})) male = 1

// Motori, spari con la valle, yeti, aereo ed eventi dal codice vero, uno ogni pochi secondi. La versione vecchia suona quello che ha.
await parte('mondo', async () => {
  const p = await b.newPage(); await p.setRequestInterception(true)
  p.on('request', r => r.url() === base + '/vuota-audio' ? r.respond({ contentType: 'text/html', body: '<!doctype html><title>audio</title>' }) : r.continue())
  await p.evaluateOnNewDocument(caso); await p.evaluateOnNewDocument(attrezzi); await p.goto(base + '/vuota-audio')
  const r = await p.evaluate(async () => {
    const SR = 48000, DURA = 56, c = new OfflineAudioContext(2, SR * DURA, SR), manca = [], usa = async (f) => { try { const r = await fetch('/src/' + f); if (!r.ok || !(r.headers.get('content-type') ?? '').includes('javascript')) throw 0; return await import('/src/' + f) } catch { manca.push(f); return null } }
    window.AudioContext = function () { return c }; const { Suono } = await import('/src/suono.js'), s = new Suono(); s.avvia(); await s.effetti?.pronti
    // fuori linea il contesto risulta fermo finché non parte la resa: i suoni nuovi chiedono che stia suonando
    const { Motore } = await import('/src/guida-suoni.js'), { SuoniAzione } = await import('/src/armi-suoni.js'), { SuoniGioco } = await import('/src/suoni-gioco.js'), nuovi = await usa('montagna-suoni.js'), A = new SuoniAzione(s), G = new SuoniGioco(s), S = nuovi && new nuovi.SuoniMontagna(s, () => ({ x: 0, y: 1.6, z: 0, destra: [1, 0] })); if (S) Object.defineProperty(S, 'pronto', { value: true })
    let M = null, f = { v: 0 }, poi = 0, scatto = 0; const p = { x: 8, y: 2, z: -10 }, fatti = [[13, () => A.sparo('caccia', 1)], [16, () => A.sparo('caccia', 1)], [19, () => A.sparo('caccia', 220)], [22, () => G.ruggito()], [47, () => S?.paracadute({ ...p, y: 60, stato: 'aperto' })], [49, () => S?.pacco({ ...p, stato: 'posato', forza: .7 })], [50.5, () => S?.pacco({ ...p, stato: 'aperto' })], [52, () => S?.marmotta({ ...p, stato: 'presa' })]]
    const quadro = (t) => {
      const a = performance.now(); for (const [da, di] of [[.1, 'slitta'], [6.5, 'gatto']]) if (t >= da && t < da + 5.6) { M ??= (f = { v: 0 }, new Motore(s, di, 'pista')); const gas = t - da > 1.5 && t - da < 4 ? 1 : 0; f.v += (gas * (di === 'gatto' ? 6 : 24) - f.v) / 45; M.passo(1 / 30, f, { gas }, { vita: 1 }); if (t > da + 5) { M.spegni(); if (t > da + 5.5) M = null } }
      while (fatti[0]?.[0] <= t) fatti.shift()[1]()
      if (t >= 26 && t < 46 && t >= poi) { poi = t + .5; const x = (t - 35) * 45, d = { x, y: 90, z: -60, vx: 45, vy: 0, vz: 0, sale: 0 }; d.dist = Math.hypot(x, 90, 60); d.forza = Math.max(0, 1 - d.dist / 1300) ** 1.6; if (S) S.motore(d); else { const h = 74 * (1 - .0021 * (45 * x / Math.max(20, d.dist))); G.scivola(h, h * 1.02, .58, .1 * d.forza, 'sawtooth'); G.scivola(h * 2.01, h * 2, .58, .035 * d.forza, 'square') } }
      scatto = Math.max(scatto, performance.now() - a)
    }
    for (let i = 1; i < DURA * 30; i++) c.suspend(i / 30).then(() => { quadro(i / 30); c.resume() })
    const y = await c.startRendering(), L = y.getChannelData(0), R = y.getChannelData(1), pezzi = {}; for (const [k, a, z] of [['slitta', 0, 6.5], ['gatto', 6.5, 13], ['sparo', 13, 19], ['sparo_lontano', 19, 22], ['yeti', 22, 26], ['aereo', 26, 47], ['eventi', 47, 56]]) pezzi[k] = misura(L.slice(a * SR, z * SR), R.slice(a * SR, z * SR), SR)
    return { misure: { ...misura(L, R, SR), scatto_ms: +scatto.toFixed(1), manca, pezzi }, wav: wav(L, R, SR) }
  })
  writeFileSync(`${uscite}/audio-mondo-${versione}.wav`, Buffer.from(r.wav, 'base64')); await p.close(); return r.misure
})

/** vera: con le levette, come chi gioca. Altrimenti il giro dimostrativo, che scia da solo ma non lascia guidare né sparare. */
const apri = async (vera = false) => {
  const p = await b.newPage(), errori = []; p.on('pageerror', e => errori.push(e.message)); p.setDefaultTimeout(240000); await p.setViewport({ width: 960, height: 540 }); await p.evaluateOnNewDocument(caso); await p.evaluateOnNewDocument(attrezzi)
  await p.evaluateOnNewDocument((vera) => {
    localStorage.setItem('spigolo', JSON.stringify({ qualita: 'media', voce: true, ...(vera ? { scelto: true, pratico: true, modo: 'joystick', attrezzo: 'sci' } : {}) }))
    const lega = AudioNode.prototype.connect; AudioNode.prototype.connect = function (n, ...a) { if (n instanceof AudioDestinationNode && this.context instanceof AudioContext) { const c = this.context; window.__presa ??= c.createMediaStreamDestination(); if (window.__presa.context === c) lega.call(this, window.__presa) } return lega.call(this, n, ...a) }
  }, vera)
  await p.goto(base + '/'); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate((vera) => document.getElementById(vera ? 'aperta' : 'giretto').click(), vera); await p.waitForFunction("window.__s?.S?.fase === 'scia'"); await p.waitForFunction('!!window.__presa')
  return { p, errori }
}

await parte('partita', async () => {
  const { p, errori } = await apri()
  const r = await p.evaluate(async () => {
    const pezzi = [], m = new MediaRecorder(window.__presa.stream), v = []; m.ondataavailable = e => pezzi.push(e.data); m.start(); const spia = setInterval(() => v.push(+(window.__s?.S?.d?.v ?? 0).toFixed(1)), 1000); await new Promise(f => setTimeout(f, 20000)); clearInterval(spia)
    await new Promise(f => { m.onstop = f; m.stop() }); const y = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await new Blob(pezzi).arrayBuffer()), L = y.getChannelData(0), R = y.numberOfChannels > 1 ? y.getChannelData(1) : L; return { misure: { ...misura(L, R, 48000), velocita: v }, wav: wav(L, R, 48000) }
  })
  writeFileSync(`${uscite}/audio-partita-${versione}.wav`, Buffer.from(r.wav, 'base64')); if (errori.length) esito.note.push('errori in pagina: ' + errori.slice(0, 5).join(' | ')); await p.close(); return r.misure
})

// Una partita guidata: si sale sui mezzi coi tasti, si spara, si sveglia lo yeti, passa l'aereo mentre si scia. Tutto registrato dall'uscita del gioco.
await parte('guidata', async () => {
  const { p, errori } = await apri(true), tappe = [], dorme = ms => new Promise(f => setTimeout(f, ms))
  await p.waitForFunction("__s.S.gente?.pronti && __s.S.R.mondo.mezzi?.A && !document.body.classList.contains('sipario')", { timeout: 180000 })
  await p.evaluate(() => {
    const S = __s.S, X = S.R.extra; if (S.demo || !S.leva) throw Error('non è una partita guidata'); S.passi = null; X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; X.giochi.yeti.riposo = 1e9
    const A = S.R.mondo.mezzi.A, s = A.suono, scia = s.scia.bind(s), T = window.__costo = []; s.scia = (...a) => { const t = performance.now(); scia(...a); T.push(performance.now() - t) }
    const F = window.__quadri = []; let prima = performance.now(); const giro = t => { F.push(t - prima); prima = t; requestAnimationFrame(giro) }; requestAnimationFrame(giro)
    const pezzi = window.__pezzi = [], m = window.__reg = new MediaRecorder(window.__presa.stream); m.ondataavailable = e => pezzi.push(e.data); m.start(); window.__da = performance.now(); window.__musica = {}; setInterval(() => { for (const [k, v] of Object.entries(A.voce?.colonna?.volumi ?? {})) if (v > (__musica[k] ?? 0.01)) __musica[k] = +v.toFixed(2) }, 250)
    window.__via = (x, z, rotta, v = 0) => { const d = S.d; S.giro.vai(x, z, rotta); d.v = v; d.caduta = null; d.immune = 2 }
  })
  const tappa = async (nome, f) => { const da = await p.evaluate(() => (performance.now() - window.__da) / 1000); let note = null, stato = null; try { stato = await f() } catch (e) { note = String(e.message ?? e).slice(0, 500) } tappe.push({ nome, da: +da.toFixed(2), a: +(await p.evaluate(() => (performance.now() - window.__da) / 1000)).toFixed(2), musica: await p.evaluate(() => { const m = __musica; __musica = {}; return m }), ...(stato ? { stato } : {}), ...(note ? { note } : {}) }) }
  const guida = di => async () => {
    await p.evaluate(di => { const S = __s.S, M = S.R.mondo.mezzi, d = S.d, q = M.lista.filter(q => q.T.di === di && !q.perso && !q.chi && !q.f?.giu).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0]; if (!q) throw Error('nessun mezzo: ' + di); const g = Math.PI - q.giro, l = di === 'gatto' ? 3 : 1.4; __via(q.x + Math.cos(g) * l, q.z + Math.sin(g) * l, g); window.__q = q }, di)
    await p.waitForFunction(() => { __s.S.d.v = 0; return __s.S.R.mondo.mezzi.puo === window.__q }, { timeout: 25000 }).catch(async () => { throw Error('non si può salire: ' + await p.evaluate(() => { const S = __s.S, G = S.giro, M = S.R.mondo.mezzi; return JSON.stringify({ salita: !!G.salita, stacco: !!G.stacco, caduta: !!S.d.caduta, aria: !!S.d.aria, scena: !!S.d.scena, azione: !!S.R.extra.azione?.occupato, trattieni: !!G.d?.trattieni, altro: M.puo?.nome, lontano: Math.hypot(S.d.x - __q.x, S.d.z - __q.z).toFixed(1), fase: M.fase }) })) }); await p.keyboard.press('KeyE', { delay: 120 }); await p.waitForFunction("__s.S.R.mondo.mezzi.fase === 'guida'", { timeout: 40000 }).catch(async () => { throw Error('salita non finita: ' + await p.evaluate(() => { const M = __s.S.R.mondo.mezzi; return M.fase + ' ' + M.t + ' stacco ' + !!__s.S.giro.stacco })) })
    await dorme(1200); await p.keyboard.down('KeyW'); let v = 0; for (let i = 0; i < 12; i++) { await dorme(500); v = Math.max(v, await p.evaluate(() => Math.abs(__s.S.R.mondo.mezzi.q?.f.v ?? 0))) } await p.keyboard.up('KeyW'); await dorme(1500)
    await p.evaluate(() => { const M = __s.S.R.mondo.mezzi; if (M.q) { M.q.f.v = 0; M.scendi() } }); await dorme(2200); return { velocita: +v.toFixed(1) }
  }
  const scia = async (s) => { let v = 0; await p.keyboard.down('KeyW'); for (let i = 0; i < s * 2; i++) { await dorme(500); v = Math.max(v, await p.evaluate(() => __s.S.d.v)) } await p.keyboard.up('KeyW'); return +v.toFixed(1) }
  await tappa('sciata', async () => { await p.evaluate(() => { const S = __s.S; S.giro.parti(S.R.mondo.impianti[0]) }); return { velocita: await scia(18) } })
  await tappa('slitta', guida('slitta')); await tappa('gatto', guida('gatto'))
  await tappa('spari', async () => {
    await p.evaluate(async () => { const S = __s.S, X = S.R.extra, imp = S.R.mondo.impianti[0]; S.giro.parti(imp); window.__vivo = (await import('/src/vivo.js')).vivo; window.__n = 0; __vivo.su('sparo', () => window.__n++); X.azione.raccogli('caccia', S, S.R.mondo.mezzi.A) }); await dorme(2500)
    for (let i = 0; i < 2; i++) { await p.evaluate(() => { __vivo.manda('comando', { che: 'mira', giu: true, dx: 0, dy: .6 }) }); await dorme(900); await p.evaluate(() => { __vivo.manda('comando', { che: 'spara', giu: true }) }); await dorme(300); await p.evaluate(() => { __vivo.manda('comando', { che: 'spara', giu: false }); __vivo.manda('comando', { che: 'mira', giu: false }) }); await dorme(3200) }
    return p.evaluate(() => { __s.S.R.extra.azione.armi.via(); if (!window.__n) throw Error('nessuno sparo'); return { spari: window.__n } })
  })
  await tappa('caccia', async () => {
    await p.evaluate(() => { const S = __s.S, d = S.d; S.R.extra.azione.carabinieri.caccia.scalda({ x: d.x, z: d.z, peso: 3.2 }) }); const v = await scia(12)
    return p.evaluate((velocita) => { const C = __s.S.R.extra.azione.carabinieri, stelle = C.stelle; C.azzera(); __vivo.manda('ricercato', { stelle: 0 }); /* azzera() da solo non lo dice agli incontri, che tengono addormentato lo yeti */ C.caccia.voci.length = 0; return { velocita, stelle } }, v)
  })
  // lo yeti dorme finché c'è altro in corso (carabinieri, sfide, dialoghi): prima si aspetta di essere liberi, poi ci si va incontro, tre volte al massimo
  await tappa('yeti', async () => {
    const perche = () => p.evaluate(() => { const S = __s.S, X = S.R.extra, Y = X.giochi.yeti, F = X.giochi.sfide, H = F?.H; return JSON.stringify({ stato: Y.stato, D: Y.D.toFixed(1), riposo: Y.riposo, v: S.d.v.toFixed(1), caduta: !!S.d.caduta, scena: !!S.d.scena, puo: !!F?.puo(S), base: !!H?.puo?.(S), fermati: !!S.fermati, sfida: F?.fase ?? null, storia: !!H?.storia?.ora, dialogo: !!H?.dialogo, stelle: H?.stelle, ricercato: X.azione?.carabinieri?.caccia?.stelle, manette: !!X.azione?.carabinieri?.occupato, percorso: !!X.giochi.percorsi?.attiva, sorpresa: !!X.sorprese?.occupa, gara: !!(X.gare.attiva || X.gare.griglia) }) })
    await p.waitForFunction(() => { const S = __s.S, X = S.R.extra, F = X.giochi.sfide; if (F?.fase) F.nuovoGiro(); if (X.azione.carabinieri.caccia.stelle) { X.azione.carabinieri.azzera(); __vivo.manda('ricercato', { stelle: 0 }) } return !!F?.puo(S) && !F.fase }, { timeout: 25000 }).catch(async () => { throw Error('mai libero: ' + await perche()) })
    for (let i = 0; ; i++) {
      await p.evaluate(() => { const S = __s.S, Y = S.R.extra.giochi.yeti; if (!Y.C) Y.crea(); const q = Y.tane[0]; Y.tana = q; Y.riposo = 0; Y.liv = 0; Y.acasa(); __via(q.x + q.tx * 13, q.z + q.tz * 13, Math.atan2(-q.tx, q.tz), 5) })
      if (await p.waitForFunction('__s.S.R.extra.giochi.yeti.caccia', { timeout: 8000 }).then(() => true, () => false)) break
      if (i === 2) throw Error('non si sveglia: ' + await perche())
    }
    await dorme(9000); const stato = await p.evaluate(() => { const Y = __s.S.R.extra.giochi.yeti, s = Y.stato; Y.riposo = 1e9; Y.acasa(); return s }); return { yeti: stato }
  })
  // l'aereo vive ancora sul suo ramo: qui i fatti sono quelli scritti in MONDO_VIVO.md, mandati sul bus vero mentre si scia
  await tappa('aereo', async () => p.evaluate(async () => {
    const S = __s.S, d = S.d; S.giro.parti(S.R.mondo.impianti[0]); const y0 = (d.y ?? 0) + 95, x0 = d.x - 620, z0 = d.z - 70, da = performance.now(); let presi = 0, n = 0
    while (performance.now() - da < 27000) { const t = (performance.now() - da) / 1000, q = { x: x0 + 45 * t, y: y0, z: z0, vx: 45, vy: 0, vz: 0, sale: 0 }; q.dist = Math.hypot(q.x - d.x, q.y - (d.y ?? 0), q.z - d.z); q.forza = Math.max(0, 1 - q.dist / 1300) ** 1.6; __vivo.manda('motore', q); n++; if (q.suonato) presi++; await new Promise(f => setTimeout(f, 500)) } return { fatti: n, suonati: presi }
  }))
  await tappa('eventi', async () => p.evaluate(async () => {
    const d = __s.S.d, qui = (x, y = 0) => ({ x: d.x + x, y: (d.y ?? 0) + y, z: d.z - 8 }), no = []
    for (const [k, q, ms] of [['paracadute', { stato: 'aperto', ...qui(10, 50) }, 2200], ['pacco', { stato: 'posato', forza: .7, ...qui(8) }, 1600], ['pacco', { stato: 'aperto', ...qui(5) }, 1800], ['marmotta', { stato: 'presa', ...qui(4) }, 3800], ['vassoio', { stato: 'cade', restano: 5 }, 1500]]) { __vivo.manda(k, q); if (!q.suonato) no.push(k); await new Promise(f => setTimeout(f, ms)) }
    for (let i = 0; i < 20; i++) { const v = i / 20; __vivo.manda('ronzio', { ...qui(40 * (1 - v)), forza: 1, vicino: v }); await new Promise(f => setTimeout(f, 400)) } return { nonSuonati: no }
  }))
  const r = await p.evaluate(async (tappe) => {
    const m = window.__reg; await new Promise(f => { m.onstop = f; m.stop() }); const y = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await new Blob(window.__pezzi).arrayBuffer()), L = y.getChannelData(0), R = y.numberOfChannels > 1 ? y.getChannelData(1) : L, SR = 48000
    for (const t of tappe) t.misure = misura(L.slice(t.da * SR, t.a * SR), R.slice(t.da * SR, t.a * SR), SR)
    const q = (v, k) => { const s = [...v].sort((a, b) => a - b); return +(s[Math.floor(s.length * k)] ?? 0).toFixed(3) }
    return { misure: { ...misura(L, R, SR), scia_ms: { mediana: q(__costo, .5), p95: q(__costo, .95), n: __costo.length }, quadro_ms: { mediana: q(__quadri, .5), p95: q(__quadri, .95) }, tappe }, wav: wav(L, R, SR) }
  }, tappe)
  writeFileSync(`${uscite}/audio-guidata-${versione}.wav`, Buffer.from(r.wav, 'base64')); if (errori.length) esito.note.push('errori nella guidata: ' + [...new Set(errori)].slice(0, 5).join(' | ')); await p.close(); return r.misure
})
if (versione === 'dopo' && (!esito.guidata || esito.guidata.saturi || esito.guidata.tappe.some(t => t.note))) { console.error('Partita guidata incompleta o satura'); male = 1 }
await b.close(); writeFileSync(`${uscite}/audio-${versione}.json`, JSON.stringify(esito, null, 1)); console.log(JSON.stringify(esito, null, 1))
if (versione === 'dopo' && (!esito.mondo || esito.mondo.saturi)) { console.error('Suoni del mondo assenti o saturi'); male = 1 }
const d = esito.discesa; if (versione === 'dopo' && d && (d.saturi || d.scatti || d.picco > -1)) { console.error('Limiti superati nella discesa'); male = 1 }
process.exitCode = male
