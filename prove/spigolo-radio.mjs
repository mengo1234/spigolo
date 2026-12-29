// node prove/spigolo-radio.mjs prima|dopo   (server acceso su PORTA, risultati in USCITE)
// Dieci minuti di radio presi dalla partita vera, dall'uscita del gioco: biglietteria, rifugio da fuori e da dentro, cabina del gatto (le tre stazioni, le notizie,
// chi parla, la quota, la caccia), la terrazza in festa; poi due suoni mai registrati in partita: neve bagnata e campana delle ore.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const versione = process.argv[2]; if (!['prima', 'dopo'].includes(versione)) throw Error('Uso: node prove/spigolo-radio.mjs prima|dopo')
const uscite = process.env.USCITE ?? 'prove/uscite/spigolo', base = `http://127.0.0.1:${process.env.PORTA ?? 5410}`, solo = process.env.TAPPE?.split(','); mkdirSync(uscite, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 480000, args: ['--autoplay-policy=no-user-gesture-required', '--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'metal'}`, '--ignore-gpu-blocklist'] })
const esito = { versione, note: [], tappe: [] }, dorme = ms => new Promise(f => setTimeout(f, ms))

/** Nella pagina: caso ripetibile, presa dell'uscita, misure. */
const attrezzi = () => {
  let s = 20261229; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296 }
  localStorage.setItem('spigolo', JSON.stringify({ qualita: 'media', voce: true, scelto: true, pratico: true, modo: 'joystick', attrezzo: 'sci' }))
  const lega = AudioNode.prototype.connect; AudioNode.prototype.connect = function (n, ...a) { if (n instanceof AudioDestinationNode && this.context instanceof AudioContext) { const c = this.context; window.__presa ??= c.createMediaStreamDestination(); if (window.__presa.context === c) lega.call(this, window.__presa) } return lega.call(this, n, ...a) }
  const dB = x => +(20 * Math.log10(x + 1e-9)).toFixed(1)
  window.__misura = async (L, R, sr) => {
    let l = 0, r = 0, lr = 0, p = 0, saturi = 0; for (let i = 0; i < L.length; i++) { l += L[i] ** 2; r += R[i] ** 2; lr += L[i] * R[i]; const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > p) p = a; if (a >= .999) saturi++ }
    // livello ogni mezzo secondo: quanto si muove, e quanto tempo resta vuoto
    const f = sr / 2, v = []; for (let i = 0; i + f <= L.length; i += f) { let e = 0; for (let j = i; j < i + f; j++) e += L[j] ** 2 + R[j] ** 2; v.push(dB(Math.sqrt(e / 2 / f))) } const o = [...v].sort((a, b) => a - b), q = k => o[Math.floor((o.length - 1) * k)]
    // dove sta l'energia, in otto bande: è l'impronta del luogo
    const B = [40, 100, 250, 500, 1000, 2000, 4000, 8000, 16000], bande = []
    for (let i = 0; i < 8; i++) { const c = new OfflineAudioContext(1, L.length, sr), s = c.createBufferSource(), y = c.createBuffer(1, L.length, sr), d = y.getChannelData(0); for (let j = 0; j < d.length; j++) d[j] = (L[j] + R[j]) / 2; const a = [0, 1].map(() => Object.assign(c.createBiquadFilter(), { type: 'highpass' })), z = [0, 1].map(() => Object.assign(c.createBiquadFilter(), { type: 'lowpass' })); a.forEach(n => n.frequency.value = B[i]); z.forEach(n => n.frequency.value = B[i + 1]); s.buffer = y; s.connect(a[0]).connect(a[1]).connect(z[0]).connect(z[1]).connect(c.destination); s.start(); const w = (await c.startRendering()).getChannelData(0); let e = 0; for (const x of w) e += x * x; bande.push(dB(Math.sqrt(e / w.length))) }
    return { secondi: +(L.length / sr).toFixed(1), rms: dB(Math.sqrt((l + r) / 2 / L.length)), picco: dB(p), saturi, larghezza: +(1 - lr / Math.sqrt(l * r + 1e-12)).toFixed(2), piano: q(.1), meta: q(.5), forte: q(.95), vuoto: +(v.filter(x => x < -50).length / v.length).toFixed(2), bande }
  }
}

const p = await b.newPage(), errori = []; p.on('pageerror', e => errori.push(e.message)); p.setDefaultTimeout(240000); await p.setViewport({ width: 960, height: 540 }); await p.evaluateOnNewDocument(attrezzi)
await p.goto(base + '/'); await p.waitForFunction('document.body.dataset.vivo'); await p.evaluate(() => document.getElementById('aperta').click())
await p.waitForFunction("window.__s?.S?.fase === 'scia' && !!window.__presa"); await p.waitForFunction("__s.S.gente?.pronti && __s.S.R.mondo.mezzi?.A && !document.body.classList.contains('sipario')", { timeout: 180000 })
esito.luoghi = await p.evaluate(async () => {
  const S = __s.S, X = S.R.extra, M = S.R.mondo, A = M.mezzi.A; S.passi = null; X.gare.tregua = X.giochi.percorsi.tregua = 1e9; if (X.vivi) X.vivi.tregua = 1e9; X.giochi.yeti.riposo = 1e9
  window.__vivo = (await import('/src/vivo.js')).vivo; window.__vita = (await import('/src/sopravvivi.js')).dentro; window.__A = A
  // quanto costa al gioco: i due punti in cui il suono lavora a ogni fotogramma
  const T = window.__costo = { scia: [], intorno: [], quadro: [] }, conta = (o, k, dove) => { const f = o[k].bind(o); o[k] = (...a) => { const t = performance.now(), r = f(...a); dove.push(performance.now() - t); return r } }
  conta(A.suono, 'scia', T.scia); conta(A.voce, 'intorno', T.intorno); let prima = performance.now(); const giro = t => { T.quadro.push(t - prima); prima = t; requestAnimationFrame(giro) }; requestAnimationFrame(giro)
  // i luoghi: si guarda ogni pista ogni venti metri
  const punti = [], case_ = M.case, vicinoA = (x, z, r) => case_.some(c => Math.hypot(c.p[0] - x, c.p[1] - z) < r) || M.impianti.some(i => [i.valle, i.monte].some(q => Math.hypot(q[0] - x, q[1] - z) < r))
  M.M.piste.forEach((P, n) => { const q = P.p, su = M.grezza(...q[0]) >= M.grezza(...q.at(-1)), L = su ? q : [...q].reverse(); let m = 0, poi = 0; const tot = L.reduce((s, a, i) => i ? s + Math.hypot(a[0] - L[i - 1][0], a[1] - L[i - 1][1]) : 0, 0)
    for (let i = 1; i < L.length; i++) { m += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (m < poi) continue; poi = m + 20; const [x, z] = L[i], h = M.grezza(x, z); let cop = 0, giu = 0; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; cop += Math.max(0, M.coperto(x + Math.sin(a) * 32, z + Math.cos(a) * 32)) / 12; for (const r of [90, 180]) giu += (h - M.grezza(x + Math.sin(a) * r, z + Math.cos(a) * r)) / 24 } punti.push({ n, i, x, z, cop, giu, resta: tot - m }) } })
  const scegli = (voto, buono) => punti.filter(buono).sort((a, b) => voto(b) - voto(a))[0], calo = q => { const L = window.__linea(q.n), k = Math.min(L.length - 1, q.i + 12); return M.grezza(q.x, q.z) - M.grezza(...L[k]) }
  window.__linea = n => { const q = M.M.piste[n].p; return M.grezza(...q[0]) >= M.grezza(...q.at(-1)) ? q : [...q].reverse() }
  const D = window.__luoghi = { cresta: scegli(q => q.giu - 60 * q.cop, q => q.resta > 500), bosco: scegli(q => q.cop, q => q.resta > 350 && !vicinoA(q.x, q.z, 140)), conca: scegli(q => -q.giu - 60 * q.cop, q => !vicinoA(q.x, q.z, 200)), veloce: scegli(calo, q => q.resta > 700 && q.cop < .35), fresca: scegli(q => -q.cop * 100 + calo(q), q => q.resta > 400 && !vicinoA(q.x, q.z, 160) && q.cop < .06) }
  const st = case_.find(c => c.n === "Ratschingser Stub'n") ?? case_[0]; let paese = null; for (let r = 14; r < 60 && !paese; r += 2) for (let a = 0; a < 6.28; a += .3) { const x = st.p[0] + Math.sin(a) * r, z = st.p[1] + Math.cos(a) * r; if (!M.urto(x, z) && !M.paese?.occupato(x, z) && !M.urto(x + 2, z) && !M.urto(x - 2, z)) { paese = { x, z }; break } } D.paese = paese
  window.__via = (x, z, rotta, v = 0) => { const d = S.d; S.giro.vai(x, z, rotta); d.v = v; d.caduta = null; d.immune = 3; M.prepara?.(x, z) }
  // il pilota: segue la pista a curve larghe con le stesse levette di chi gioca. fermo: resta dov'è e guarda a valle
  const tasto = (code, giu) => window.dispatchEvent(new KeyboardEvent(giu ? 'keydown' : 'keyup', { code, key: code, bubbles: true })); let tieni = null
  const premi = k => { if (k === tieni) return; if (tieni) tasto(tieni, false); tieni = k; if (k) tasto(k, true) }
  window.__pilota = null; window.__tr = []; window.__scaletta = []; let era = ''; setInterval(() => { const R = __A.voce.radio; if (!R) return; const q = R.stato(), o = `${q.dove ?? '-'} ${q.st ?? '-'} ${q.onda.join('+')}`; if (o !== era) { era = o; window.__scaletta.push([+(performance.now() / 1000).toFixed(1), o]) } }, 200)
  setInterval(() => { const d = S.d, Q = window.__pilota; if (!d) return; window.__tr.push(+d.v.toFixed(1)); if (!Q) return premi(null); d.immune = 2; if (!Q.v) { d.v = 0; return premi(null) }
    const L = Q.L; let k = Q.k, t = 1e9; for (let i = Math.max(0, k - 2); i < Math.min(L.length, k + 12); i++) { const r = Math.hypot(L[i][0] - d.x, L[i][1] - d.z); if (r < t) { t = r; k = i } } Q.k = k; let m = 0, j = k; while (j < L.length - 1 && m < 24) { m += Math.hypot(L[j + 1][0] - L[j][0], L[j + 1][1] - L[j][1]); j++ }
    if (j >= L.length - 1 && t < 30) { const q = Q.da; Q.k = q.i; S.giro.vai(q.x, q.z, Q.rotta); d.v = Q.v; return }
    const a = L[Math.max(0, j - 1)], b = L[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, o = (Q.fuori ?? 0) + (Q.onda ?? 7) * Math.sin(performance.now() / 1000 * (Q.passo ?? 1.3)), tx = b[0] + nx * o, tz = b[1] + nz * o
    let e = Math.atan2(tx - d.x, -(tz - d.z)) - (d.rotta ?? 0); e = Math.atan2(Math.sin(e), Math.cos(e)); premi(e > .07 ? 'KeyD' : e < -.07 ? 'KeyA' : null); if (d.v < Q.v && !d.aria) d.v += Math.min(.7, (Q.v - d.v) * .3) }, 80)
  window.__vai = (nome, o = {}) => { const q = D[nome], L = window.__linea(q.n ?? 0), b = q.n === undefined ? [q.x, q.z - 10] : L[Math.min(L.length - 1, q.i + 2)], rotta = Math.atan2(b[0] - q.x, -(b[1] - q.z)); let x = q.x, z = q.z; if (o.fuori) { const l = Math.hypot(b[0] - x, b[1] - z); x += -(b[1] - z) / l * o.fuori; z += (b[0] - q.x) / l * o.fuori } __via(x, z, rotta, o.v ?? 0); window.__pilota = { v: 0, L, k: q.i ?? 0, da: q, rotta, ...o } }
  return Object.fromEntries(Object.entries(D).map(([k, q]) => [k, q && Object.fromEntries(Object.entries(q).map(([a, v]) => [a, +(+v).toFixed(2)]))]))
})
console.log(JSON.stringify(esito.luoghi))
const calma = async () => { await p.evaluate(() => { const S = __s.S, X = S.R.extra; if (X.azione.carabinieri.caccia.stelle) { X.azione.carabinieri.azzera(); __vivo.manda('ricercato', { stelle: 0 }) } if (X.giochi.sfide?.fase) X.giochi.sfide.nuovoGiro() }); await dorme(1500); await p.waitForFunction(() => __s.S.R.mondo.pronta(__s.S.d.x, __s.S.d.z), { timeout: 25000 }).catch(() => {}) }
const tappa = async (nome, secondi, prepara, durante) => {
  if (solo && !solo.includes(nome)) return; let nota = null
  try { await prepara?.(); await calma() } catch (e) { nota = 'preparazione: ' + String(e.message ?? e).slice(0, 300) }
  await p.evaluate(() => { __tr = []; for (const v of Object.values(__costo)) v.length = 0; const z = window.__pezzi = [], m = window.__reg = new MediaRecorder(__presa.stream, { audioBitsPerSecond: 192000 }); m.ondataavailable = e => z.push(e.data); m.start() })
  const da = Date.now(); try { await durante?.() } catch (e) { nota = (nota ? nota + ' | ' : '') + String(e.message ?? e).slice(0, 300) } await dorme(Math.max(0, secondi * 1000 - (Date.now() - da)))
  const r = await p.evaluate(async () => {
    const m = __reg; await new Promise(f => { m.onstop = f; m.stop() }); const B = new Blob(__pezzi), a = await B.arrayBuffer(), y = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(a.slice(0)), L = y.getChannelData(0), R = y.numberOfChannels > 1 ? y.getChannelData(1) : L
    const u = new Uint8Array(a); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); const q = (v, k) => { const s = [...v].sort((a, b) => a - b); return +(s[Math.floor((s.length - 1) * k)] ?? 0).toFixed(3) }, C = {}; for (const [k, v] of Object.entries(__costo)) C[k] = { meta: q(v, .5), p95: q(v, .95), n: v.length }
    const S = __s.S, d = S.d, V = __tr; return { misure: await __misura(L, R, 48000), ms: C, v: +(V.reduce((s, x) => s + x, 0) / Math.max(1, V.length)).toFixed(1), stato: { fresca: +(d.fresca ?? 0).toFixed(2), gelo: +(d.gelo ?? 0).toFixed(2), salita: !!S.giro.salita, luogo: __A.voce.luoghi?.stato?.() ?? null, musica: { ...__A.voce.colonna?.volumi }, radio: __A.voce.radio?.stato?.() ?? null, scaletta: window.__scaletta.splice(0) }, web: btoa(t) }
  })
  writeFileSync(`${uscite}/radio-${nome}-${versione}.webm`, Buffer.from(r.web, 'base64')); delete r.web; esito.tappe.push({ nome, ...r, ...(nota ? { nota } : {}) }); console.log(nome, JSON.stringify(r.misure), 'v', r.v, JSON.stringify(r.ms), JSON.stringify(r.stato), nota ?? ''); writeFileSync(`${uscite}/radio-${versione}.json`, JSON.stringify(esito, null, 1))
}
// la scaletta parte da un punto qualunque: qui si riparte sempre dall'inizio, così la presa è confrontabile e contiene un po' di tutto
const scatto = n => p.screenshot({ path: `${uscite}/radio-${n}-${versione}.png` }).catch(() => {}), vai = (nome, o) => () => p.evaluate((n, o) => __vai(n, o), nome, o)
await p.evaluate(() => { const S = __s.S, M = S.R.mondo, R = __A.voce.radio
  const altri = window.__attorno = (x, z, da, a) => { for (let r = da; r < a; r += 1.5) for (let k = 0; k < 6.28; k += .3) { const X = x + Math.sin(k) * r, Z = z + Math.cos(k) * r; if (!M.urto(X, Z) && !M.paese?.occupato?.(X, Z)) return { x: X, z: Z } } throw Error('nessun posto libero') }
  window.__fermo = (q, rotta = 0) => { __via(q.x, q.z, rotta); __pilota = { v: 0 } }
  window.__riparti = (st, n) => { const X = R?.stazioni[st]; if (!X) return; X.fila = []; X.n = n; X.fine = R.s.c.currentTime + .3 }
  window.__gatto = alto => { const L = M.mezzi.lista.filter(q => q.T.di === 'gatto' && !q.perso).sort((a, b) => alto * (M.grezza(b.x, b.z) - M.grezza(a.x, a.z))); return L[0] }
  window.__sale = async alto => { const G = M.mezzi, d = S.d; if (G.q) { G.molla(); await new Promise(f => setTimeout(f, 600)) } const q = __gatto(alto); if (!q) throw Error('nessun gatto'); const p = altri(q.x, q.z, 3.5, 12); __pilota = null; __via(p.x, p.z, 0); d.v = 0; await new Promise(f => setTimeout(f, 1500)); if (!G.sali(q)) throw Error('non si sale'); for (let i = 0; i < 80 && G.fase !== 'guida'; i++) await new Promise(f => setTimeout(f, 100)); if (G.fase !== 'guida') throw Error('fase ' + G.fase); return { quota: M.grezza(q.x, q.z) } }
})
const pulisci = () => p.evaluate(() => { const C = __s.S.R.extra.azione.carabinieri; C.azzera(); __vivo.manda('ricercato', { stelle: 0 }); C.caccia.voci.length = 0; const R = __A.voce.radio; if (R) { R.fatti.length = 0; R.ultimi = {} } }), tasto = k => p.keyboard.press(k, { delay: 90 }), tieni = async (k, ms) => { await p.keyboard.down(k); await dorme(ms); await p.keyboard.up(k) }
await tappa('biglietteria', 45, () => p.evaluate(() => { const q = __s.S.R.mondo.paese?.quartiere?.lista.flatMap(q => q.case).find(c => c.che === 'biglietteria'); if (!q) throw Error('nessuna biglietteria'); __fermo(__attorno(q.c.x, q.c.z, 12, 40)); __riparti('valle', 0) }), async () => { await dorme(6000); await scatto('biglietteria') })
await tappa('rifugio_fuori', 25, () => p.evaluate(() => { const c = __s.S.R.mondo.case.find((c, k) => k % 3 === 0 && !(__s.S.R.mondo.festa?.posti ?? []).some(f => Math.hypot(f.x - c.p[0], f.z - c.p[1]) < 170)) ?? __s.S.R.mondo.case[0]; __fermo(__attorno(c.p[0], c.p[1], 9, 26)); __riparti('valle', 2) }))
await tappa('rifugio_dentro', 75, () => p.evaluate(() => { const q = __vita()?.posti?.[0]; if (!q) throw Error('nessun rifugio'); window.__rif = q; const s = Math.sin(q.rot), c = Math.cos(q.rot); __fermo({ x: q.x + s * 9, z: q.z + c * 9 }, Math.atan2(-s, c)) }), async () => {
  await dorme(3000); await p.evaluate(() => { __pilota = null; const V = __vita(), q = __rif, S = __s.S; S.d.v = 0; if (!V.locanda.attiva && !V.locanda.entra({ S, A: __A, scena: V.scena, io: V.io, posto: q })) throw Error('non si entra') })
  await dorme(3500); await p.evaluate(() => { for (const n of ['valle', 'garage', 'notte']) __riparti(n, 0) }); await dorme(58000); await p.keyboard.press('KeyE', { delay: 120 }); await p.waitForFunction('!__vita().locanda.attiva', { timeout: 9000 })
})
await tappa('gatto_valle', 125, async () => { esito.gatto = await p.evaluate(() => __sale(-1)); await pulisci(); await p.evaluate(() => { const R = __A.voce.radio; if (R) { R.scelta = 0; R.spenta = false } __riparti('valle', 0) }) }, async () => {
  await dorme(2500); await scatto('cartello'); await tieni('KeyW', 5000); await dorme(20000); await p.evaluate(() => { const d = __s.S.d; __vivo.manda('paura', { perche: 'valanga', x: d.x + 900, z: d.z + 900, r: 50 }) }); await p.waitForFunction(() => __A.voce.radio?.stato().onda.some(o => o === 'fatto-valanga'), { timeout: 40000 }).catch(() => {}); await dorme(1500); await scatto('notizia') })
await tappa('gatto_notte', 85, null, async () => { await tasto('KeyT'); await p.evaluate(() => __riparti('notte', 0)); await dorme(1200); await scatto('cambio'); await dorme(20000); await tieni('KeyW', 4000) })
await tappa('gatto_garage', 85, null, async () => { await tasto('KeyT'); await p.evaluate(() => __riparti('garage', 0)); await dorme(45000); await p.evaluate(() => { const d = __s.S.d; __vivo.manda('reato', { tipo: 'furto', cosa: 'auto', x: d.x, z: d.z, gravita: 0 }) }) })
await tappa('gatto_parlano', 40, pulisci, async () => { await dorme(6000); await p.evaluate(async () => { for (const t of ['Piega di più le gambe', 'Il petto guarda a valle', 'Mani su e avanti']) { __A.voce.di(t, { forza: true }); await new Promise(f => setTimeout(f, 7000)) } }) })
await tappa('gatto_caccia', 35, null, async () => { await dorme(5000); await p.evaluate(() => { const S = __s.S, d = S.d; S.R.extra.azione.carabinieri.caccia.scalda({ x: d.x, z: d.z, peso: 3.2 }) }); await dorme(20000) })
await tappa('scendi', 30, pulisci, async () => { await dorme(5000); await tasto('KeyE'); await p.waitForFunction('!__s.S.giro.mezzo', { timeout: 9000 }); await dorme(6000); await tieni('KeyW', 9000) })
await tappa('quota', 60, async () => { esito.alto = await p.evaluate(() => __sale(1)); await pulisci(); await p.evaluate(() => { const R = __A.voce.radio; if (R) { R.scelta = 0; R.spenta = false } __riparti('valle', 2) }) })
await tappa('terrazza', 20, () => p.evaluate(() => { __s.S.R.mondo.mezzi.molla(); const F = __s.S.R.mondo.festa.posti.find(q => q.grande) ?? __s.S.R.mondo.festa.posti[0]; __fermo(__attorno(F.x, F.z, 6, 25)) }))
await tappa('neve_bagnata', 40, async () => { await p.evaluate(() => { const N = __s.S.R.mondo.nevicata; Object.defineProperty(N, 'umida', { configurable: true, get: () => 1, set() {} }); __vai('fresca', { v: 13, fuori: 14, onda: 9, passo: 1.1 }) }) }, async () => { await dorme(8000); esito.bagnata = await p.evaluate(() => ({ pesante: __s.S.d.pesante, fresca: +(__s.S.d.fresca ?? 0).toFixed(2), strati: __A.suono.strati?.stato?.() ?? null })) })
await tappa('campana', 45, async () => { await p.evaluate(() => { Object.defineProperty(__s.S.R.mondo.nevicata, 'umida', { configurable: true, writable: true, enumerable: true, value: 0 }); const q = __attorno(516, -1424, 25, 120); __fermo(q); __s.S.R.mondo.cielo.ora(10.98, .01) }) }, async () => { await dorme(4000); await p.evaluate(() => { __s.S.R.mondo.cielo.ora(11.03, 2); window.__rint = null; const L = __A.voce.luoghi, f = L.segno.bind(L); window.__colpi = 0; L.segno = (n, ...a) => { if (n === 'campana') window.__colpi++; return f(n, ...a) } }); await dorme(5000); esito.rintocchi = await p.evaluate('__colpi') })
esito.secondi = +esito.tappe.reduce((s, t) => s + t.misure.secondi, 0).toFixed(1); if (errori.length) esito.note.push('errori in pagina: ' + [...new Set(errori)].slice(0, 8).join(' | '))
await b.close(); writeFileSync(`${uscite}/radio-${versione}.json`, JSON.stringify(esito, null, 1)); console.log('secondi registrati', esito.secondi, esito.note.join('\n'))
const guasti = esito.tappe.filter(t => t.misure.saturi || t.nota); if (guasti.length || errori.length) console.error('Da guardare:', guasti.map(t => t.nome + ': ' + (t.nota ?? 'satura')).join(' · '), errori[0] ?? ''); if (versione === 'dopo' && (guasti.length || esito.secondi < (solo ? 1 : 600))) process.exitCode = 1
