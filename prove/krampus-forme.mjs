// «Prima la forma, poi il colore» (src/krampus-maglie.js): l'immagine resta la stessa? quante volte si colora ogni punto, prima e dopo?
// node prove/krampus-forme.mjs [viste…]   Linux: ANGOLO=swiftshader ATTESA=900 USCITE=prove/uscite/nuvola. MS=1: anche i millisecondi, acceso e spento a turno (solo sul PC, col turno).
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
const E = process.env, dir = E.USCITE ?? 'prove/uscite/krampus-forme', porta = +(E.PORTA_STUDIO ?? 5491), male = []; mkdirSync(dir, { recursive: true })
const VISTE = { 'villa-piazza': { da: [210.5, 1313, 1.8], a: [218, 1332, 1.4], campo: 70 }, 'paese-alto': { da: [228, 1276, 44], a: [227, 1325, 0], campo: 58 }, 'fuoco': { da: [216.6, 1315, 2.6], a: [214, 1322, 0.8], campo: 55 }, 'arrivo': { da: [244, 1300, 1.8], a: [214, 1322, 1.4], campo: 60 }, 'fuoco@notte': { da: [216.6, 1315, 2.6], a: [214, 1322, 0.8], campo: 55, notte: true } }
const chiesti = process.argv.slice(2), quali = Object.entries(VISTE).filter(([n]) => !chiesti.length || chiesti.includes(n)), server = await createServer({ server: { port: porta, strictPort: true, host: '127.0.0.1', fs: { strict: false }, hmr: false, watch: null }, logLevel: 'error' }); await server.listen()
const CH = E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', b = await puppeteer.launch({ executablePath: CH, headless: true, protocolTimeout: 280000, args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO ?? 'd3d11'), '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })
try {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 }); p.on('pageerror', (e) => male.push(String(e.stack ?? e).slice(0, 500))); p.on('console', (m) => { if (/GL_INVALID|shader error|VALIDATE_STATUS/i.test(m.text())) male.push(m.text().slice(0, 500)) })
  await p.goto(`http://127.0.0.1:${porta}/prove/krampus-studio.html`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction('window.pronto', { timeout: +(E.ATTESA ?? 200) * 1000, polling: 300 })
  for (const [n, v] of quali) {
    const { foto, ...q } = await p.evaluate(async (v, ms) => {
      const { FORME } = await import('/src/krampus-maglie.js'), { T, s, c, r, G, gl, sole } = window.K, W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, fa = {}, foto = {}
      const metti = (su) => { FORME.su = su; G.userData.distanza(c.position.x, c.position.z) }, leggi = () => { const D = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, D); return D }, img = []
      FORME.su = true; await window.vedi(v)
      for (const su of [false, true]) { metti(su); r.info.reset(); r.render(s, c); img.push(leggi()); foto[su ? 'dopo' : 'prima'] = r.domElement.toDataURL('image/jpeg', 0.9); fa[su ? 'dopo' : 'prima'] = { chiamate: r.info.render.calls, triangoli: r.info.render.triangles } }
      let diversi = 0, forte = 0, max = 0; for (let i = 0; i < img[0].length; i += 4) { const d = Math.max(Math.abs(img[0][i] - img[1][i]), Math.abs(img[0][i + 1] - img[1][i + 1]), Math.abs(img[0][i + 2] - img[1][i + 2])); if (d > 2) diversi++; if (d > 24) forte++; if (d > max) max = d } fa.immagine = { 'diversi %': +(diversi / W / H * 100).toFixed(3), 'molto %': +(forte / W / H * 100).toFixed(3), max }
      // quante volte si colora ogni punto: ogni volta aggiunge 4
      const M = []; G.traverse((o) => { if (o.isMesh && !o.userData.sagoma) M.push(o) }); const mat = M.map((o) => o.material), chiaro = M.filter((o) => [o.material].flat()[0].transparent && o.visible), piu = new T.MeshBasicMaterial({ color: new T.Color(4 / 255, 4 / 255, 4 / 255).convertSRGBToLinear(), blending: T.AdditiveBlending, toneMapped: false, fog: false }), altri = s.children.filter((o) => o !== G && o.visible && !o.isCamera), sf = s.background, nb = s.fog
      altri.forEach((o) => { o.visible = false }); chiaro.forEach((o) => { o.visible = false }); s.background = new T.Color(0); s.fog = null; M.forEach((o) => { if (!Array.isArray(o.material)) o.material = piu }); FORME.sempre = true
      for (const su of [false, true]) { metti(su); chiaro.forEach((o) => { o.visible = false }); r.render(s, c); const D = leggi(); let tot = 0, n = 0, piuDi4 = 0; for (let i = 0; i < D.length; i += 4) if (D[i]) { tot += D[i] / 4; n++; if (D[i] > 18) piuDi4++ } Object.assign(fa[su ? 'dopo' : 'prima'], { 'colori per punto': +(tot / Math.max(1, n)).toFixed(2), 'punti %': +(n / W / H * 100).toFixed(1), 'oltre 4 volte %': +(piuDi4 / Math.max(1, n) * 100).toFixed(1) }) }
      FORME.sempre = false; M.forEach((o, i) => { o.material = mat[i] }); altri.forEach((o) => { o.visible = true }); chiaro.forEach((o) => { o.visible = true }); s.background = sf; s.fog = nb; metti(true)
      if (ms) { const X = gl.getExtension('EXT_disjoint_timer_query_webgl2'), pix = new Uint8Array(4), uno = async () => { const q = X && gl.createQuery(), t = performance.now(); if (q) gl.beginQuery(X.TIME_ELAPSED_EXT, q); r.render(s, c); if (q) gl.endQuery(X.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pix); const tutto = performance.now() - t; if (!q) return tutto; for (let k = 0; k < 200 && !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE); k++) await new Promise((f) => setTimeout(f, 1)); const x = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; gl.deleteQuery(q); return x }
        const casi = { 'senza villaggio': () => { G.visible = false }, prima: () => { G.visible = true; metti(false) }, dopo: () => { G.visible = true; metti(true) }, 'dopo, ombra ferma': () => { sole.shadow.autoUpdate = false } }, L = {}
        for (let g = 0; g < 16; g++) for (const [k, f] of Object.entries(casi)) { f(); await uno(); (L[k] ??= []).push(await uno()); sole.shadow.autoUpdate = true } G.visible = true; fa.ms = Object.fromEntries(Object.entries(L).map(([k, l]) => [k, +l.sort((a, b) => a - b)[l.length >> 1].toFixed(2)])); fa.cronometro = X ? 'scheda' : 'pagina' }
      return { ...fa, foto }
    }, v, !!E.MS)
    for (const k in foto) { const B = Buffer.from(foto[k].split(',')[1], 'base64'); if (B.length < 22000) male.push(`${n} ${k}: foto quasi vuota`); writeFileSync(`${dir}/forme-${n.replace('@', '-')}-${k}.jpg`, B) }
    if (q.immagine['molto %'] > 0.1) male.push(`${n}: l'immagine cambia (${q.immagine['molto %']}%)`); if (q.dopo['colori per punto'] > q.prima['colori per punto']) male.push(n + ': si colora di più'); console.log(n, JSON.stringify(q, null, 1))
  }
} catch (e) { male.push(String(e.stack ?? e).slice(0, 700)) } finally { await b.close(); await server.close() }
console.log(male.length ? 'ERRORI\n' + male.join('\n') : 'tutto bene'); process.exit(male.length ? 1 : 0)
