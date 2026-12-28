// node prove/avventura.mjs (server acceso): cadute, scontri, gare, trampolini e sorprese, forzati e fotografati.
// PASSO_FISSO=1 per provare le stesse manovre anche se il disegno di
// un fotogramma dura più della finestra di contatto con l'altro sciatore.
import { OROLOGIO } from './orologio.js'
import puppeteer from 'puppeteer-core'
const fisso = process.env.PASSO_FISSO === '1'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('prove/uscite', { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 600000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] })
const p = await b.newPage(); await p.setViewport({ width: 412, height: 915, deviceScaleFactor: 1.5 })
if (fisso) await p.evaluateOnNewDocument(OROLOGIO)
let primo = true; p.on('pageerror', (e) => { if (primo) console.log('ERR', e.stack.split('\n').slice(0, 5).join(' | ')); primo = false }); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('·', m.text().slice(0, 300)))
const dormi = (ms) => new Promise((r) => setTimeout(r, ms)), foto = async (n) => writeFileSync(`prove/uscite/${n}.jpg`, await p.screenshot({ type: 'jpeg', quality: 84 }))
const stato = (f) => p.evaluate(f)
p.setDefaultNavigationTimeout(150000); p.setDefaultTimeout(150000); await p.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410) + '/'); await p.waitForFunction("document.body.dataset.vivo", { timeout: 120000 }); await dormi(1000)
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.fase === 'scia'", { timeout: 90000 }); await p.waitForFunction('__s.S.gente?.pronti && __s.S.gente.lista.some((n) => n.vivo && !n.giu)', { timeout: 180000 }); await dormi(5000) // senza scheda grafica la gente arriva dopo
// si guida dritti, senza il pilota
await stato(() => { const S = __s.S; S.durata = 1e9; window.dritto = () => ({ t: performance.now(), piegaS: 45, piegaD: 45, gambe: 0, busto: 0, angolazione: 0, bustoAvanti: 28, caricoD: 0.5, giroSpalle: 0, base: 0.85, visto: 1, polsiSu: false, spostato: 0, braccia: S.m.braccia, manoS: { alta: 0.4, v: 1 }, manoD: { alta: 0.4, v: 1 }, asseGinocchia: 1, spalle: 0 }); S.pilota = dritto })
await p.waitForFunction('window.__s && __s.S.gente?.pronti', { timeout: 60000 }) // si caricano a parte: contarli prima dà zero
console.log('sciatori', await stato(() => [__s.S.gente.pronti, __s.S.gente.lista.filter((n) => n.vivo).length]), '| gare', await stato(() => __s.S.R.extra.gare.lista.map((g) => `${g.nome} ${Math.round(g.lunga)}m`)), '| trampolini stelle pupazzi', await stato(() => { const s = __s.S.R.extra.sorprese; return [s.rampe.length, s.stelle.length, s.pupazzi.length, !!s.yeti] }))
await foto('a_gente')
const vai = (x, z, rotta, v = 3) => p.evaluate((x, z, rotta, v) => { const S = __s.S; S.giro.vai(x, z, rotta); S.d.v = v; S.d.immune = 0; __s.scena.salta = true; __s.scena.trAp.azzera(); __s.scena.ap.prepara(x, z) }, x, z, rotta, v)
// A caricamento finito le attese di gioco si misurano in tempo simulato.
// Le attese di rete, le foto e i controlli restano nel browser.
const passa = ms => fisso ? p.evaluate(s => window.corri(s), ms / 1000) : dormi(ms)
// caduta
await stato(() => { const d = __s.S.d; d.cade = true; d.immune = 0; d.v = 11; d.caduta = { t: 0, causa: 'urto', lato: 1 }; d.eventi.push({ tipo: 'caduta', causa: 'urto' }) })
await passa(800); await foto('a_caduta'); await passa(5200); console.log('dopo la caduta', await stato(() => [!!__s.S.d.caduta, +__s.S.d.v.toFixed(1)]))
// scontro con uno sciatore (sui computer lenti la gente arriva più tardi: si aspetta che ci sia)
await p.waitForFunction('window.__s && __s.S.gente.pronti && __s.S.gente.lista.some((n) => n.vivo && !n.giu)')
// quello che va piano: preso piano resta in piedi, preso forte va a terra (panico.js) e cadi anche tu
let maleScontro = 0
for (const [nome, v, giu] of [['piano', 1.6, false], ['forte', 11, true]]) {
  // Si giudica il primo colpo in pieno (meno di 45 cm di lato, alla velocità voluta), qualunque sia l'esito.
  let r = null; for (let volta = 0; volta < 8 && !r?.pieno; volta++) r = await p.evaluate(async (v, volta, fisso) => {
    const { protetto } = await import('/src/armi.js'), S = __s.S, d = S.d, G = S.gente, U = __s.scena.ap.urti.scontri
    const scia = q => q.vivo && !protetto(q) && q.stato === 'scia' && !q.azione && !q.giu && !q.salto && !q.alto && q.ruolo === 'scia'
    const adulti = G.lista.filter(scia).sort((a, b) => a.vc - b.vc)
    const soli = adulti.filter(q => !G.lista.some(o => o !== q && o.vivo && Math.hypot(o.x - q.x, o.z - q.z) < 4))
    const lista = soli.length ? soli : adulti, n = lista[volta % lista.length]; if (!n) return null
    window.n = n; Object.assign(d, { caduta: null, aria: 0, x: n.x - Math.sin(n.yaw) * 1.8, z: n.z - Math.cos(n.yaw) * 1.8, y: null, immune: 0 })
    n.tregua = 0; __s.scena.salta = true; __s.scena.ap.prepara(d.x, d.z)
    let u = null, terra = false, tu = null, lontano = 1.8, dopo = 0, passi = 0, attesa = 0
    const vero = U.addosso, passo = G.passo, t0 = performance.now()
    const proprio = Object.hasOwn(G, 'passo'), diretto = Object.hasOwn(U, 'addosso')
    U.addosso = function (m, x, ...r) { if (m === n) u ??= x; return vero.call(this, m, x, ...r) }
    // In incontri() le orme sono aggiornate subito prima del passo della gente.
    // Da RAF si leggeva la corsa precedente, poi una curva o una frenata cambiava
    // il sorpasso di 1,6 m/s in una botta a oltre 11. Si guida sul campione attuale.
    G.passo = function (dt, giocatore) {
      if (u || !scia(n) || d.caduta) return passo.call(this, dt, giocatore)
      const extra = passi++ < 12 ? 0 : v
      attesa += dt; lontano = Math.max(0.3, lontano - extra * dt)
      const guida = () => {
        const w = (n.vc > 0 && U.corre(n)) || [Math.sin(n.yaw) * n.vc, Math.cos(n.yaw) * n.vc]
        const a = Math.atan2(w[0], -w[1])
        if (d.attrezzo === 'tavola') d.moto = a
        return { v: Math.hypot(...w) + extra, rotta: a, x: n.x - Math.sin(a) * lontano, z: n.z + Math.cos(a) * lontano }
      }
      const inScia = guida(); Object.assign(giocatore, inScia); Object.assign(d, inScia, { immune: 0 })
      const vicino = passo.call(this, dt, giocatore)
      // Il vicino può essersi fermato durante il suo passo. Riaggancia la scia
      // prima del calcolo di contatto, senza forzare la scelta del vicino né l'esito.
      if (vicino === n && scia(n)) Object.assign(d, guida())
      return vicino
    }
    const fine = () => {
      if (n.azione?.terra || n.giu > 0) terra = true
      tu ??= d.caduta?.causa ?? null
      return u ? ++dopo >= 12 : !scia(n) || !!d.caduta || attesa > 3
    }
    try {
      if (fisso) window.corri(4, fine)
      else while (!fine() && performance.now() - t0 < 45000) await new Promise(requestAnimationFrame)
    } finally {
      if (diretto) U.addosso = vero; else delete U.addosso
      if (proprio) G.passo = passo; else delete G.passo
    }
    return { tocco: !!u, pieno: !!u && Math.abs(u.b) < 0.45 && u.vn > v * 0.6 && u.vn < v * 1.4, terra, tu, colpo: u?.grado, lato: +(u?.b ?? 0).toFixed(2), vn: +(u?.vn ?? 0).toFixed(1), passi }
  }, v, volta, fisso)
  const bene = !!r?.pieno && r.terra === giu; if (!bene) maleScontro++; console.log(bene ? 'ok ' : 'NO ', `scontro ${nome}`, JSON.stringify(r)); await foto(`a_scontro_${nome}`)
}
// sbilanciamento: peso tutto sullo sci interno in curva
await passa(4000)
if (fisso) await stato(() => window.corri(15, d => !d.caduta && !d.aria))
await p.waitForFunction('!__s.S.d.caduta && !__s.S.d.aria', { timeout: 15000 }).catch(() => {}); await stato(() => { const S = __s.S; S.d.immune = 0; S.d.v = 13; S.pilota = () => ({ ...dritto(), gambe: 16, angolazione: 14, caricoD: 0.95 }) })
if (fisso) await stato(() => window.corri(6, d => !!d.caduta))
await p.waitForFunction('window.__s && __s.S.d.caduta', { timeout: 6000, polling: 'raf' }).catch(() => {}); console.log('interno', await stato(() => [__s.S.d.caduta?.causa ?? '-', +__s.S.d.v.toFixed(1), +__s.S.d.spigolo.toFixed(0), document.getElementById('avviso').textContent])); await stato(() => { __s.S.pilota = dritto }); await passa(3500)
// gara
const g = await stato(() => { const G = __s.S.R.extra.gare, g = G.lista[0], P = G.posto(g, -9); G.tregua = 0; return [P.x, P.z, Math.atan2(P.tx, -P.tz)] })
await vai(...g, 8); await passa(900); await foto('a_partenza'); await passa(2500); await foto('a_gara'); console.log('gara', await stato(() => [__s.S.R.extra.gare.attiva?.g.nome, document.getElementById('garaBox').textContent]))
await stato(() => { const A = __s.S.R.extra.gare.attiva; if (!A) return; const P = __s.S.R.extra.gare.posto(A.g, A.g.lunga - 6); A.s = A.g.lunga - 8; A.i = A.porte.lista.length; __s.S.giro.vai(P.x, P.z, Math.atan2(P.tx, -P.tz)); __s.S.d.v = 9; __s.scena.salta = true; __s.scena.ap.prepara(P.x, P.z) })
if (fisso) await stato(() => window.corri(20, () => !__s.S.R.extra.gare.attiva))
await p.waitForFunction('!__s.S.R.extra.gare.attiva', { timeout: 20000 }).catch(() => {}); await passa(300); await foto('a_arrivo'); console.log('arrivo', await stato(() => [!__s.S.R.extra.gare.attiva, document.getElementById('avviso').textContent]))
// trampolino
for (let k = 0; k < 5; k++) {
  const r = await p.evaluate((k) => { const r = __s.S.R.extra.sorprese.rampe[k]; return [r.x - r.tx * 9, r.z - r.tz * 9, Math.atan2(r.tx, -r.tz)] }, k)
  await vai(...r, 10); await stato(() => { __s.S.d.immune = 9 })
  const volo = await p.evaluate(async (k) => {
    let alto = 0, aria = 0; const r = __s.S.R.extra.sorprese.rampe[k]
    const misura = (d) => { // finché la rampa non è passata: a contare i secondi veri, un computer lento si fermava prima del ciglio e sembrava che non facesse saltare
      if (!d.aria && (d.x - r.x) * r.tx + (d.z - r.z) * r.tz > 6) return true
      if (d.aria) { aria = Math.max(aria, d.aria); alto = Math.max(alto, d.y - d.mondo.altezza(d.x, d.z)) }
    }
    if (window.corri) window.corri(9, misura)
    else {
      const t = performance.now()
      while (performance.now() - t < 120000 && !misura(__s.S.d)) await new Promise(requestAnimationFrame)
    }
    return [+aria.toFixed(2), +alto.toFixed(2)]
  }, k)
  console.log('trampolino', k, '[secondi in aria, metri]', volo); if (volo[0] < 0.45) { console.log('NO  trampolino', k, 'non fa volare'); process.exitCode = 1 }
  if (k === 0) { await vai(...r, 10); await passa(1050); await foto('a_salto') }
}
// sorprese
const posto = async (nome, f, dist) => { const r = await p.evaluate(f, dist); await vai(...r, 0); await passa(1200); await foto(nome) }
await posto('a_stella', (d) => { const s = __s.S.R.extra.sorprese.stelle.find((s) => s.o.visible); return [s.x - s.tx * d, s.z - s.tz * d, Math.atan2(s.tx, -s.tz)] }, 6)
await posto('a_pupazzo', (d) => { const s = __s.S.R.extra.sorprese.pupazzi[0]; return [s.x - s.tx * d, s.z - s.tz * d, Math.atan2(s.tx, -s.tz)] }, 5)
await posto('a_yeti', (d) => { const s = __s.S.R.extra.sorprese.yeti; return [s.x - s.tx * d, s.z - s.tz * d, Math.atan2(s.tx, -s.tz)] }, 9)
console.log('yeti', await stato(() => [__s.S.R.extra.giochi.yeti.tane.length, __s.S.R.extra.giochi.yeti.stato]))
console.log('quadro ms', await stato(() => __s.scena.media.toFixed(1)), '| triangoli', await stato(() => __s.scena.r.info.render.triangles))
await b.close(); if (maleScontro) process.exit(1)
