// node prove/schiva.mjs → gli vai addosso da dietro, di taglio, o stai fermo in mezzo: quante volte lo prendi, per carattere (server acceso; PORTA, CHROME)
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 100000, args: ['--enable-gpu', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text().slice(0, 300)))
  await p.goto(`http://127.0.0.1:${process.env.PORTA}/prove/gente.html`); await p.waitForFunction('window.pronto', { timeout: 60000 })
  console.log(process.env.PORTA, JSON.stringify(await p.evaluate(async () => {
    const { A } = window.palestra, out = {}; A.corpi.Q.quanti = 0; A.soste = null; A.fermiPronti = false
    let s0 = 7; Math.random = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647 }
    const L = A.lista.filter((n) => n.ruolo === 'scia'), ruoli = new Map(A.lista.map((n) => [n, n.ruolo])), P = A.percorsi[0]
    const prova = (n, come) => {
      for (const o of A.lista) { A.spegni(o); o.ruolo = 'x' } n.ruolo = 'scia'
      const s = 40; A.parte(n, 0, s, A.livello(n)); Object.assign(n, { blend: 0, scarto: 0, vc: n.v }); const [x, z] = A.dove(n, s), [cx, cz] = P.p(s), [ex, ez] = P.p(s + 5), l = Math.hypot(ex - cx, ez - cz), tx = (ex - cx) / l, tz = (ez - cz) / l
      n.x = x; n.z = z; const d = { a: false, v: 0, rotta: 0 }
      if (come === 'dietro') { const v = n.v + 7, [mx, mz] = A.dove(n, s + n.v * 2.6); d.v = v; const D = v * 2.6; d.x = mx - tx * D; d.z = mz - tz * D; d.rotta = Math.atan2(tx, -tz) }
      else if (come === 'taglio') { const T = 2.6, [mx, mz] = A.dove(n, s + n.v * T), a = 0.6; d.v = n.v + 4; const ux = tx * Math.cos(a) + tz * Math.sin(a), uz = tz * Math.cos(a) - tx * Math.sin(a); d.x = mx - ux * d.v * T; d.z = mz - uz * d.v * T; d.rotta = Math.atan2(ux, -uz) }
      else { const [mx, mz] = A.dove(n, s + Math.max(12, n.v * 3)); d.x = mx; d.z = mz }
      let min = 1e9, urto = 0; for (let k = 0; k < 330; k++) { d.x += Math.sin(d.rotta) * d.v / 60; d.z -= Math.cos(d.rotta) * d.v / 60; d.y = A.altezza(d.x, d.z); const c = A.passo(1 / 60, d); min = Math.min(min, Math.hypot(d.x - n.x, d.z - n.z)); if (c) { urto = 1; break } if (!n.vivo) break; if (!Number.isFinite(n.x + n.yaw)) return [9, 0] }
      n.ruolo = 'x'; return [urto, min]
    }
    for (const come of ['dietro', 'taglio', 'fermo']) { const R = {}; for (let g = 0; g < 6; g++) for (const n of L) { const [u] = prova(n, come), k = n.tipo ?? ['base', 'medio', 'bravo'][n.liv]; (R[k] ??= [0, 0])[0] += u; R[k][1]++ } out[come] = Object.fromEntries(Object.entries(R).map(([k, [a, c]]) => [k, `${a}/${c}`])); const t = Object.values(R).reduce((a, r) => [a[0] + r[0], a[1] + r[1]], [0, 0]); out[come].tutti = Math.round(t[0] / t[1] * 100) + '%' }
    return out
  }), null, 1))
} finally { await b.close() }
