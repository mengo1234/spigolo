// Il giocatore a piedi che cammina, si gira, si ferma e riparte: gli stessi comandi, misurati e fotografati.
// node prove/camminata.mjs                     le misure (senza browser)
// node prove/camminata.mjs foglio.jpg [gira90,dietro…]   le strisce di fotogrammi (server acceso; PORTA, CHROME, ANGOLO) · QUANTI=12 L=230 H=330
// Una levetta è [secondi, x, y, corri]: x a destra, y in avanti rispetto alla camera, che qui resta ferma verso −z.
const PROVE = {
  parte: [[0.4, 0, 0], [1.6, 0, 0.7]],
  gira90: [[1.2, 0, 0.7], [1.6, 0.7, 0]],
  dietro: [[1.2, 0, 0.7], [1.8, 0, -0.7]],
  daFermo: [[0.4, 0, 0], [1.8, 0, -0.7]],
  ferma: [[1.4, 0, 0.7], [1.2, 0, 0]],
  corre90: [[1.4, 0, 1, 1], [1.4, 1, 0, 1]],
  correDietro: [[1.4, 0, 1, 1], [1.8, 0, -1, 1]],
  zigzag: [[0.8, 0, 1], [0.6, 1, 0.3], [0.6, -1, 0.3], [0.6, 1, 0.3], [0.6, -1, 0.3]],
  cerchio: [[3.4, 'giro']]
}
/** Fa girare una prova; a ogni fotogramma chiama vedi(p, t). */
function gira(Pedone, tu, prova, vedi, { attrezzo = 'sci' } = {}) {
  const no = () => {}, d = { attrezzo, x: 0, z: 0, rotta: 0 }, scena = { tu, t: 0, fxAp: { zolle: { aggiorna: no }, sp: { lancia: no } }, allarga: no, inquadra: no, molleggia: no, scuoti: no }
  const p = new Pedone({ altezza: () => 0, urto: () => null, piste: { vicina: () => ({ margine: 12 }) }, gelo: () => 0 }, { d }); p.scendi(); const dt = 1 / 60; let t = 0
  for (const [quanto, x, y, corri] of prova) for (let k = Math.round(quanto / dt); k > 0; k--) { t += dt; scena.t = t; const a = t * 1.7, c = x === 'giro' ? { x: Math.sin(a) * 0.7, y: Math.cos(a) * 0.7 } : { x, y, corri: !!corri }; p.passo({ passo: c }, dt); p.disegna(scena, dt); vedi(p, t, c) }
  return p
}
const [foglio, quali] = process.argv.slice(2), E = process.env
if (!foglio) {
  const { tu } = await import('./giocatore-nodo.mjs'), { Pedone } = await import('../src/a-piedi.js'), { default: assert } = await import('node:assert/strict'), an = (a) => Math.atan2(Math.sin(a), Math.cos(a)) * 57.3, T = {}
  for (const [nome, prova] of Object.entries(PROVE)) {
    const m = { giro: 0, scatto: 0, storto: 0, incrocia: 9, scivola: 0, gamba: 0, passi: 0, bacino: 0, piede: 0 }; let y0 = null, w0 = 0, r0 = null, era = [{}, {}]
    const p = gira(Pedone, tu, prova, (p) => {
      const d = p.d, dt = 1 / 60, w = r0 === null ? 0 : an(d.rotta - r0) / dt; m.giro = Math.max(m.giro, Math.abs(w)); m.scatto = Math.max(m.scatto, Math.abs(w - w0) / dt / 1000); w0 = w; r0 = d.rotta
      const c = Math.cos(d.rotta), s = Math.sin(d.rotta), lato = p.passi.p.map((f) => (f.x - d.x) * c + (f.z - d.z) * s)
      const y = p.F.a[1]; if (y0 !== null) { const vy = (y - y0) / dt; m.bacino = Math.max(m.bacino, Math.abs(vy)) } y0 = y
      if (p.passi.p.every((f) => f.giu)) m.incrocia = Math.min(m.incrocia, lato[1] - lato[0])
      p.passi.p.forEach((f, i) => { const e = era[i]; if (f.giu && e.giu) { const q = f.striscia ?? 0; m.scivola += Math.max(0, Math.hypot(f.x - e.x, f.z - e.z) - q) } if (f.giu) m.storto = Math.max(m.storto, Math.abs(an(f.r - d.rotta))); m.gamba = Math.max(m.gamba, Math.hypot(f.x - d.x, f.z - d.z)); if (e.x !== undefined) m.piede = Math.max(m.piede, Math.hypot(f.x - e.x, f.z - e.z) / dt); Object.assign(e, { x: f.x, z: f.z, giu: f.giu }) })
    }); m.passi = p.toccati; T[nome] = Object.fromEntries(Object.entries(m).map(([k, v]) => [k, +v.toFixed(2)]))
  }
  console.log('giro °/s · scatto 1000°/s² · storto: gradi fra piede a terra e bacino · incrocia: larghezza minima fra i piedi (m) · gamba: piede più lontano dal corpo (m) · bacino: su e giù (m/s) · piede: il più svelto (m/s)'); console.table(T)
  if (!E.SOLO) for (const [n, m] of Object.entries(T)) { assert(m.storto < 58, n + ': piede storto ' + m.storto); assert(m.incrocia > -0.16, n + ': gambe incrociate ' + m.incrocia); assert(m.scatto < 6, n + ': il corpo scatta ' + m.scatto); assert(m.scivola < 0.05, n + ': il piede a terra scivola ' + m.scivola) }
} else {
  const puppeteer = (await import('puppeteer-core')).default, { writeFileSync } = await import('node:fs')
  const b = await puppeteer.launch({ executablePath: E.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, protocolTimeout: 300000, args: ['--enable-gpu', `--use-angle=${E.ANGOLO ?? 'd3d11'}`, '--ignore-gpu-blocklist'] })
  try {
    const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.stack?.split('\n').slice(0, 4).join(' | ')))
    await p.setRequestInterception(true); p.on('request', (r) => (new URL(r.url()).pathname === '/vuota' ? r.respond({ contentType: 'text/html', body: '<!doctype html><body>' }) : r.continue())); await p.goto(`http://127.0.0.1:${E.PORTA ?? 5410}/vuota`)
    const u = await p.evaluate(async ({ gira, prove, n, W, H, attrezzo, da }) => {
      gira = eval('(' + gira + ')'); const X = await import('/@id/three'), { Pedone } = await import('/src/a-piedi.js'), { Sciatore } = await import('/src/sciatore.js'), R = new X.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }), s = new X.Scene()
      s.background = new X.Color(0xa9c4e0); s.environment = new X.PMREMGenerator(R).fromScene(Object.assign(new X.Scene(), { background: new X.Color(0xb9cfe8) })).texture; s.environmentIntensity = 0.6; R.shadowMap.enabled = true; R.toneMapping = X.ACESFilmicToneMapping; R.setSize(W * n, H * prove.length); R.setScissorTest(true)
      const l = new X.DirectionalLight(0xfff0dc, 3); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, far: 20 }); l.shadow.normalBias = 0.01; s.add(l, l.target)
      const g = document.createElement('canvas'); g.width = g.height = 128; const c = g.getContext('2d'); c.fillStyle = '#e8eff8'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#9fb4cc'; c.strokeRect(0, 0, 128, 128); const t = new X.CanvasTexture(g); t.wrapS = t.wrapT = X.RepeatWrapping; t.repeat.set(120, 120); t.colorSpace = X.SRGBColorSpace
      const neve = new X.Mesh(new X.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new X.MeshStandardMaterial({ map: t, roughness: 0.95 })); neve.receiveShadow = true; s.add(neve); const tu = new Sciatore('tu'); await tu.pronto; tu.dettaglio?.(0); s.add(tu.gruppo); const cam = new X.PerspectiveCamera(26, W / H, 0.1, 90)
      prove.forEach((prova, riga) => { const tutto = prova.reduce((a, q) => a + q[0], 0), t0 = da ?? Math.min(prova.length > 1 ? prova[0][0] - 0.12 : 0.5, tutto - 1), passo = (Math.min(tutto, t0 + 1.55) - t0) / (n - 1); let k = 0
        gira(Pedone, tu, prova, (p, t) => { if (k >= n || t < t0 + k * passo - 1e-6) return; const d = p.d; cam.position.set(d.x + 2.2, 2.0, d.z + 4.2); cam.lookAt(d.x, 0.86, d.z); l.target.position.set(d.x, 0, d.z); l.position.set(d.x - 4, 8, d.z + 3); l.target.updateMatrixWorld(); const Y = H * (prove.length - 1 - riga); R.setViewport(k * W, Y, W, H); R.setScissor(k * W, Y, W, H); R.render(s, cam); k++ }, { attrezzo }) })
      return R.domElement.toDataURL('image/jpeg', 0.92)
    }, { gira: gira.toString(), prove: (quali ? quali.split(',') : Object.keys(PROVE)).map((k) => PROVE[k]), n: +(E.QUANTI ?? 12), W: +(E.L ?? 170), H: +(E.H ?? 270), attrezzo: E.ATTREZZO ?? 'sci', da: E.DA ? +E.DA : null })
    writeFileSync(foglio, Buffer.from(u.split(',')[1], 'base64'))
  } finally { await b.close() }
}
