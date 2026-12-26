// PORTA=5454 node prove/barriere.mjs (server acceso): contro reti, guardrail, paramassi, staccionate e basamenti ci si ferma, e le uscite dagli impianti restano libere
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 400000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); p.setDefaultTimeout(200000); p.setDefaultNavigationTimeout(200000); await p.setViewport({ width: 480, height: 320 }); p.on('pageerror', (e) => console.log('ERR', e.message))
await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.vivo"); await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("window.__s && __s.S?.giro && __s.S.R?.mondo.barriere")
const r = await p.evaluate(async () => {
  const { uscita } = await import('/src/salita.js'), S = __s.S, d = S.giro.d, M = S.R.mondo, B = M.barriere, out = { tipi: {}, uscite: [], colpi: {}, passati: [] }; S.fase = 'foto'; __s.scena.passo = () => {}
  for (const s of B.lista) out.tipi[s.tipo] = (out.tipi[s.tipo] ?? 0) + 1
  for (const imp of M.impianti) { const V = uscita(imp), da = imp.tipo === 'cabinovia' ? 8 : 6; let n = 0, dove = null; for (let q = da; q + 0.25 < V.L; q += 0.25) { const a = V.a(q), c = V.a(q + 0.25); const t = B.tocca(a.x, a.z, c.x, c.z); if (t) { n++; dove ??= [q, t.s.tipo] } } out.uscite.push([imp.nome, n, dove]) }
  const caso = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(7)
  for (const tipo of Object.keys(out.tipi)) for (const v of [4, 10, 20]) { let prove = 0, sfondate = 0, passati = 0, sopra = 0, cadute = 0, fermi = 0; const L = B.lista.filter((s) => s.tipo === tipo && Math.hypot(s.bx - s.ax, s.bz - s.az) > 1.5); for (let k = 0; k < 40 && L.length; k++) {
    const s = L[Math.floor(caso() * L.length)], t = 0.3 + 0.4 * caso(), l = caso() < 0.5 ? 1 : -1, dx = s.bx - s.ax, dz = s.bz - s.az, D = Math.hypot(dx, dz), nx = dz / D * l, nz = -dx / D * l, px = s.ax + dx * t, pz = s.az + dz * t, x = px + nx * 3, z = pz + nz * 3, ang = (caso() - 0.5) * 1.4
    if (B.tocca(px + nx * 0.6, pz + nz * 0.6, x, z) || M.urto(x, z) || M.urto(px + nx, pz + nz)) continue
    d.caduta = null; d.immune = 0; d.metti(x, z, Math.atan2(-nx, nz) + ang); d.v = v; d.cade = true; d.eventi.length = 0; B.lascia = B.fermo = 0; prove++; let giu = false
    for (let i = 0; i < 60; i++) { const a = [d.x, d.z]; d.passo(null, 1 / 60); if (d.caduta) giu = true; if (B.presa) continue // la rete ti sta tenendo: oltre la linea ci si va, poi ti riporta di qua
      const prima = (a[0] - s.ax) * dz - (a[1] - s.az) * dx, ora = (d.x - s.ax) * dz - (d.z - s.az) * dx, u = ((d.x - s.ax) * dx + (d.z - s.az) * dz) / D / D; if (prima * ora < 0 && u > 0.02 && u < 0.98 && d.aria && d.y > M.altezza(d.x, d.z) + s.alto - 0.6) { sopra++; break } // saltata di netto
      if (prima * ora < 0 && u > 0.02 && u < 0.98) { if (s.varchi?.length) { sfondate++; break } // una staccionata presa forte si rompe e si passa: src/urti.js
        passati++; if (out.passati.length < 6) out.passati.push([tipo, v, i, d.aria, Math.round(d.x), Math.round(d.z), (d.y - M.altezza(d.x, d.z)).toFixed(1)]); break } }
    if (giu) cadute++; if (d.v < 2) fermi++ }
    out.colpi[`${tipo} ${v} m/s`] = { prove, sfondate, passati, sopra, cadute, fermi } }
  return out
})
console.log(JSON.stringify(r, null, 1).replace(/\n\s{3,}/g, ' ')); const male = r.uscite.filter((u) => u[1]).length + Object.values(r.colpi).reduce((t, c) => t + c.passati, 0)
console.log(male ? `MALE ${male}` : 'TUTTO BENE'); await b.close(); process.exit(male ? 1 : 0)
