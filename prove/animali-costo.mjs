// node prove/animali-costo.mjs (server acceso): quanto costano gli animali alla scheda grafica, con e senza, nello stesso fotogramma.
import puppeteer from 'puppeteer-core'
const b = await puppeteer.launch({ executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 200000, args: ['--enable-gpu', `--use-angle=${process.env.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
const p = await b.newPage(); await p.setViewport({ width: 480, height: 270 }); p.setDefaultTimeout(180000); await p.goto(`http://127.0.0.1:${process.env.PORTA ?? 5410}/`); await p.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 120000 })
await p.evaluate(() => document.getElementById('giretto').click()); await p.waitForFunction("document.body.dataset.schermo === 'sci' && __s.S?.R?.mondo.animali", { timeout: 200000 })
console.log(JSON.stringify(await p.evaluate(async () => {
  const S = __s.S, M = S.R.mondo, A = M.animali, r = __s.scena.r, c = __s.scena.c.clone(), out = {}; window.requestAnimationFrame = () => 0; await new Promise((q) => setTimeout(q, 300)); S.fase = 'prova'; await A.pronto; A.disegno.finisci(); A.quieto = true; A.tregua = 1e9; const muovi = A.muovi.bind(A), gl = r.getContext(), px = new Uint8Array(4)
  for (const s of ['cervo', 'camoscio']) {
    const g = A.gruppi.filter((g) => g.s === s).sort((a, b) => b.n - a.n)[0]; for (const q of A.gruppi) if (q.acceso) A.spegni(q); A.me.x = g.x + 12; A.me.z = g.z; A.me.v = 0; A.accendi(g); for (let k = 0; k < 90; k++) muovi(1 / 30)
    const b = g.lista[0]; c.position.set(b.x + 3, M.altezza(b.x + 3, b.z) + 1.4, b.z); c.lookAt(b.x, b.y + 0.7, b.z); c.updateMatrixWorld(true); M.prepara(c.position.x, c.position.z); M.aggiorna(c, b, 5); const giro = (con) => { A.mosso = true; if (con) { A.disegna(c, 5); A.mosso = true; A.disegna(c, 5) } const t = []; for (let k = 0; k < 8; k++) { const a = performance.now(); r.info.reset(); r.render(M.scena, c); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } t.sort((a, b) => a - b); return { chiamate: r.info.render.calls, triangoli: r.info.render.triangles, ms: Math.round(t[3]) } }
    const nostri = [A.disegno.radice, A.ombre.m, A.tracce.m]; const con = giro(true); for (const o of nostri) o.visible = false; const senza = giro(false); for (const o of nostri) o.visible = true; const X = A.disegno.specie.get(s); out[s] = { vivi: A.vivi.length, con, senza, livelli: X.livelli.map((L) => [L.n, L.g.index.count / 3]), gusci: X.gusci.map((L) => [L.n, L.g.index.count / 3]), dist: [...A.disegno.accanto].slice(0, 5).map((q) => +q.toFixed(1)) }
  }
  return out
}))); await b.close(); process.exit(0)
