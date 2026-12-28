// Le cadute del protagonista e i bastoncini di chi scia in pista, nel gioco disegnato: PORTA=5410 USCITE=… node prove/spigolo-cadute.mjs prima|dopo
// Gli stessi istanti, da due lati, sulle due versioni. Non importa niente che manchi in quella di prima. Le misure fini stanno in prove/misura-cadute.mjs.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { arcoPista } from './arco-pista.mjs'

const versione = process.argv[2]
if (versione !== 'prima' && versione !== 'dopo') { console.error('dire prima o dopo'); process.exit(2) }
const cartella = process.env.USCITE ?? 'prove/uscite/spigolo', w = 480, h = 420
mkdirSync(cartella, { recursive: true })
// nome, modo, causa, velocità, pendenza, lato; gli istanti sono quelli dell'orologio della caduta
const CADUTE = [
  ['lungo', 'tronco', 'veloce', 17, .45, 1], ['spigolo', 'fianco', 'interno', 12, .3, 1], ['incrocio', 'faccia', 'avanti', 10, .25, -1],
  ['urto', 'spalla', 'scontro', 13, .3, -1], ['arresto', 'tuffo', 'avanti', 12, .3, 1], ['salto', 'capriola', 'atterraggio', 14, .4, 1], ['scivolata', 'scivola', 'interno', 15, .45, -1],
]
const ISTANTI = [.15, .31, .46, .68, 1.05, 1.52, 1.95, 2.3, 2.7, 3.1]
const ARCO = Array.from({ length: 60 + 360 }, (_, j) => arcoPista(2, Math.max(0, j - 60) / 60))
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO ?? 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
let male = 0
try {
  const p = await b.newPage(), errori = []
  p.on('pageerror', (e) => errori.push(e.message)); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text())) errori.push(m.text()) })
  await p.evaluateOnNewDocument((livello) => { window.__gente = livello; let s = 127; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647 }, process.env.LIVELLO ?? 'ultra')
  await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 240000 })
  await p.evaluate(async (w, h) => {
    const { S, A } = window.palestra, { cadi, aTerra, posaCaduta } = await import('/src/caduta.js'), { posaIdeale } = await import('/src/sciatore.js')
    for (const n of A.lista) A.spegni(n)
    window.foglio = (colonne, righe) => { const f = document.createElement('canvas'); f.width = colonne * w; f.height = righe * h; const g = f.getContext('2d'); g.font = '600 17px sans-serif'; return { f, g } }
    window.scatta = (F, centro, az, alzo, dist, col, riga, testo) => {
      const a = az * Math.PI / 180; S.r.setPixelRatio(1); S.r.setSize(w, h, false); S.c.fov = 36; S.c.near = .05; S.c.aspect = w / h; S.c.updateProjectionMatrix()
      S.c.position.set(Math.sin(a) * dist, alzo * dist, Math.cos(a) * dist).add(centro); S.c.lookAt(centro); S.mondo.aggiorna(S.c, S.casa, S.t); S.r.render(S.s, S.c)
      F.g.drawImage(S.r.domElement, col * w, riga * h); F.g.fillStyle = '#091d2ec0'; F.g.fillRect(col * w + 8, riga * h + 8, F.g.measureText(testo).width + 16, 27); F.g.fillStyle = '#fff'; F.g.fillText(testo, col * w + 16, riga * h + 28)
    }
    window.parte = ([, modo, causa, v, pend, lato]) => {
      let s = 7919; const caso = Math.random; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647
      const d = { cade: true, v, rotta: 0, spigolo: 0, x: 0, z: 0, eventi: [], modo, fresca: .2, gelo: 0, mondo: { altezza: (x, z) => z * pend } }
      try { cadi(d, causa, lato) } finally { Math.random = caso }
      return d
    }
    window.passo = (d, dt) => { aTerra(d, dt); const r = d.caduta?.direzione ?? d.rotta; d.x += Math.sin(r) * d.v * dt; d.z -= Math.cos(r) * d.v * dt }
    window.posa = (d) => posaCaduta(posaIdeale(0), d.caduta)
  }, w, h)
  const salva = (nome, url) => writeFileSync(`${cartella}/cadute-${nome}-${versione}.jpg`, Buffer.from(url.split(',')[1], 'base64')), tabella = []
  for (const caso of CADUTE) {
    const R = await p.evaluate((caso, istanti) => {
      const { S, x0, y0, z0 } = window.palestra, tu = S.tu, F = window.foglio(istanti.length / 2, 4), d = window.parte(caso), durate = {}, metri = {}; tu.gruppo.visible = true
      const centro = S.c.position.clone().set(x0, y0 + .5, z0); let k = 0, t = 0
      for (let j = 0; j < 1500 && d.caduta; j++) {
        window.passo(d, 1 / 60); t += 1 / 60; const q = window.posa(d); q.tempo = t; tu.applica(q); tu.colloca(x0, z0, S.mondo, d.rotta)
        while (d.caduta && k < istanti.length && d.caduta.t >= istanti[k]) { const c = k % (istanti.length / 2), r = 2 * Math.floor(k / (istanti.length / 2)), T = `${caso[0]} · ${t.toFixed(2)} s · ${(d.v * 3.6).toFixed(0)} km/h`; window.scatta(F, centro, 35, .35, 3.6, c, r, T); window.scatta(F, centro, -110, .28, 3.6, c, r + 1, T); k++ }
      }
      for (const hz of [30, 60, 120]) { const e = window.parte(caso); let n = 0; while (e.caduta && n < 25 * hz) { window.passo(e, 1 / hz); n++ } durate[hz] = n / hz; metri[hz] = Math.hypot(e.x, e.z) }
      return { jpg: F.f.toDataURL('image/jpeg', .93), durate, metri, scatti: k }
    }, caso, ISTANTI)
    salva(caso[0], R.jpg); const D = Object.values(R.durate), M = Object.values(R.metri), sd = Math.max(...D) - Math.min(...D), sm = Math.max(...M) - Math.min(...M)
    tabella.push({ caduta: caso[0], modo: caso[1], secondi: R.durate[60].toFixed(2), 'fra 30 e 120 Hz s': sd.toFixed(3), metri: R.metri[60].toFixed(1), 'fra 30 e 120 Hz m': sm.toFixed(2) })
    if (R.scatti < ISTANTI.length || (versione === 'dopo' && (sd > .15 || sm > Math.max(.6, .05 * M[1])))) { male++; console.error('NO', caso[0], R.scatti, sd, sm) }
  }
  const N = await p.evaluate(async (arco) => {
    const { S, A, F, x0, z0 } = window.palestra, C = A.corpi, { tecnica } = await import('/src/tecnica.js'); S.tu.gruppo.visible = false
    const adulti = A.lista.filter((n) => !n.bimbo && !n.tavola && n.ruolo !== 'maestro'); for (const n of adulti) { n.indole = 'esperto'; n.tipo = 'esperto'; n.liv = 2 }
    const n = adulti.sort((a, b) => tecnica(b).pianta - tecnica(a).pianta)[0]; C.Q.quanti = 1; C.Q.fine = 10
    A.parte(n, 0, 10, 2); Object.assign(n, { x: x0, z: z0, curva: 0, frenata: 0, plow: 0, spinta: 0, molla: 0, alto: 0, tipo: 'esperto' }, arco[0].n); n.g.visible = true; A.posa(n, x0, z0, 0); A.muovi(n, 0, 0, 0, 0)
    for (let i = 0; i < 100 && !n.corpoVero; i++) { C.veste(n, n.stoffa ?? F.corporatura(n.i, n.taglia), 3, 1 / 60); C.fine(); await (C.lavoro ?? new Promise((r) => setTimeout(r, 10))) }
    const o = n.corpoVero; if (!o) throw Error('corpo assente'); o.stile = o.peso = o.passo = null
    const pianta = tecnica(n).pianta, da = arco.findIndex((a, j) => j >= 60 && Math.abs(a.mosse[1]) * pianta > .2); if (da < 0) throw Error('nessuna piantata nell’arco')
    const scatti = [0, 8, 14, 18, 22, 27, 34, 46], foglio = window.foglio(4, 4), centro = S.c.position.clone(); C.giro = 0; let k = 0
    for (let j = 0; j <= da + 46; j++) {
      const a = arco[j]; A.posa(n, x0, z0, n.gira || 0); Object.assign(n, a.n); n.g.translateZ((j - da - 18) / 60 * n.vc); n.g.updateMatrixWorld(true)
      A.muovi(n, ...a.mosse); C.veste(n, n.stoffa, 3, 1 / 60); C.fine()
      if (j === da + scatti[k]) { n.g.localToWorld(centro.set(0, .85, .1)); const c = k % 4, r = 2 * (k >> 2), T = `bastoncino · ${(scatti[k] / 60).toFixed(2)} s`; window.scatta(foglio, centro, a.mosse[1] > 0 ? -65 : 65, .12, 3.4, c, r, T); window.scatta(foglio, centro, 10, .15, 3.4, c, r + 1, T); k++ }
    }
    A.spegni(n); return foglio.f.toDataURL('image/jpeg', .93)
  }, ARCO)
  salva('bastoncini', N); console.table(tabella)
  if (errori.length) { male++; console.error(errori.join('\n')) }
} finally { await b.close() }
console.log(male ? 'da rivedere' : `fatto: ${CADUTE.length + 1} fogli in ${cartella}`); process.exit(male ? 1 : 0)
