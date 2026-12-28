// node prove/spigolo-audio.mjs prima|dopo   (server acceso su PORTA, risultati in USCITE)
// 1. La stessa discesa di 42 secondi suonata dal vero src/suono.js dentro Chrome, campione per campione: non dipende da quanto è veloce la macchina.
// 2. Venti secondi di partita vera, registrati dall'uscita del gioco. Se una parte manca nella versione vecchia lo annota e va avanti.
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

await parte('partita', async () => {
  const p = await b.newPage(), errori = []; p.on('pageerror', e => errori.push(e.message)); p.setDefaultTimeout(240000); await p.setViewport({ width: 960, height: 540 }); await p.evaluateOnNewDocument(caso); await p.evaluateOnNewDocument(attrezzi)
  await p.evaluateOnNewDocument(() => {
    localStorage.setItem('spigolo', JSON.stringify({ qualita: 'media', voce: true }))
    const lega = AudioNode.prototype.connect; AudioNode.prototype.connect = function (n, ...a) { if (n instanceof AudioDestinationNode && this.context instanceof AudioContext) { const c = this.context; window.__presa ??= c.createMediaStreamDestination(); if (window.__presa.context === c) lega.call(this, window.__presa) } return lega.call(this, n, ...a) }
  })
  await p.goto(base + '/'); await p.waitForFunction('document.body.dataset.vivo'); await p.click('#giretto').catch(() => p.evaluate(() => document.getElementById('giretto').click())); await p.waitForFunction("window.__s?.S?.fase === 'scia'"); await p.waitForFunction('!!window.__presa')
  const r = await p.evaluate(async () => {
    const pezzi = [], m = new MediaRecorder(window.__presa.stream), v = []; m.ondataavailable = e => pezzi.push(e.data); m.start(); const spia = setInterval(() => v.push(+(window.__s?.S?.d?.v ?? 0).toFixed(1)), 1000); await new Promise(f => setTimeout(f, 20000)); clearInterval(spia)
    await new Promise(f => { m.onstop = f; m.stop() }); const y = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await new Blob(pezzi).arrayBuffer()), L = y.getChannelData(0), R = y.numberOfChannels > 1 ? y.getChannelData(1) : L; return { misure: { ...misura(L, R, 48000), velocita: v }, wav: wav(L, R, 48000) }
  })
  writeFileSync(`${uscite}/audio-partita-${versione}.wav`, Buffer.from(r.wav, 'base64')); if (errori.length) esito.note.push('errori in pagina: ' + errori.slice(0, 5).join(' | ')); return r.misure
})
await b.close(); writeFileSync(`${uscite}/audio-${versione}.json`, JSON.stringify(esito, null, 1)); console.log(JSON.stringify(esito, null, 1))
const d = esito.discesa; if (versione === 'dopo' && d && (d.saturi || d.scatti || d.picco > -1)) { console.error('Limiti superati nella discesa'); male = 1 }
process.exitCode = male
