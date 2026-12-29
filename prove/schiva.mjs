// node prove/schiva.mjs → gli vai addosso da dietro, di taglio, di traverso, stai fermo, o lo punti curvando in mezzo: quante volte lo prendi, per carattere, su 20 (server acceso; PORTA, CHROME)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 100000, args: ['--enable-gpu', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 300)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  console.log(process.env.PORTA, JSON.stringify(await p.evaluate(async () => {
    const { A } = window.palestra, out = {}; A.corpi.Q.quanti = 0; A.soste = null; A.fermiPronti = false
    let s0 = 7; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const TUTTI = ['tranquillo', 'curioso', 'testardo', 'prudente', 'imbranato', 'esperto', 'garista', 'velocista', 'giocoliere', 'bimbo'], P = A.percorsi[0], n = A.lista.find((o) => !o.bimbo && o.ruolo === 'scia'); for (const o of A.lista) o.ruolo = 'x'
    const prova = (tipo, come, giro) => {
      for (const o of A.lista) A.spegni(o); n.ruolo = 'scia'; n.indole = tipo
      const s = 40 + giro * 3; A.parte(n, 0, s, A.livello(n)); Object.assign(n, { blend: 0, scarto: 0, vc: n.v }); const [x, z] = A.dove(n, s), [cx, cz] = P.p(s), [ex, ez] = P.p(s + 5), l = Math.hypot(ex - cx, ez - cz), tx = (ex - cx) / l, tz = (ez - cz) / l
      n.x = x; n.z = z; n.yaw = Math.atan2(tx, tz); const d = { a: false, v: 0, rotta: 0 }
      if (come === 'fermo') [d.x, d.z] = A.dove(n, s + Math.max(12, n.v * 3))
      else { // ci si trova nello stesso punto dopo T secondi, se nessuno fa niente
        const T = 2.6, [mx, mz] = A.dove(n, s + n.v * T), a = come === 'dietro' || come === 'mira' ? 0 : (come === 'taglio' ? 0.6 : 1.15) * (giro % 2 ? 1 : -1); d.v = come === 'dietro' || come === 'mira' ? n.v + 7 : n.v + 4
        const ux = tx * Math.cos(a) + tz * Math.sin(a), uz = tz * Math.cos(a) - tx * Math.sin(a); d.x = mx - ux * d.v * T; d.z = mz - uz * d.v * T; d.rotta = Math.atan2(ux, -uz)
      }
      let urto = 0; for (let k = 0; k < 330; k++) { if (come === 'mira') { const g = Math.atan2(n.x - d.x, -(n.z - d.z)) - d.rotta; d.rotta += Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(g), Math.cos(g)) * 4)) / 60 } d.x += Math.sin(d.rotta) * d.v / 60; d.z -= Math.cos(d.rotta) * d.v / 60; d.y = A.altezza(d.x, d.z); if (A.passo(1 / 60, d)) { urto = 1; break } if (!n.vivo || n.giu) break }
      n.ruolo = 'x'; return urto
    }
    for (const come of ['dietro', 'taglio', 'traverso', 'fermo', 'mira']) { out[come] = {}; let tot = 0; for (const t of TUTTI) { let u = 0; for (let g = 0; g < 20; g++) u += prova(t, come, g); out[come][t] = u; tot += u } out[come].tutti = Math.round(tot / TUTTI.length / 20 * 100) + '%' }
    return out
  }), null, 1))
} finally { await b.close() }
