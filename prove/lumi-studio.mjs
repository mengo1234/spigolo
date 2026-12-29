// I lumi della notte in uno studio: un rifugio al buio con la luce vera di src/luce.js, coi lumi spenti e accesi (src/lumi.js).
// PORTA=5420 CHROME=… ANGOLO=swiftshader node prove/lumi-studio.mjs cartella [fuoco kalcher saxner portale …]
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
const SCENE = {
  fuoco: ['Bergrestaurant Rinneralm', [-14.2, 2.4, 16.4], [-9.4, 2.2, 9.8], 58],
  kalcher: ['Kalcheralm', [4, 2.2, 21], [2.5, 2.6, 0], 50],
  saxner: ['Saxnerhütte', [-4, 1.9, 6.4], [-2.3, 2.7, -0.5], 54],
  enzian: ['Enzianhütte', [-20, 2.6, 5.5], [-7.5, 2.9, -1.5], 48],
}
const [cartella = 'prove/uscite/lumi', ...v] = process.argv.slice(2); mkdirSync(cartella, { recursive: true })
const b = await puppeteer.launch({ executablePath: process.env.CHROME, headless: true, protocolTimeout: 120000, args: ['--no-sandbox', '--use-angle=' + (process.env.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage(), guai = []; await p.setViewport({ width: 840, height: 520 }); p.on('pageerror', (e) => guai.push(e)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.error(m.text().slice(0, 400)) })
  await p.goto(`http://127.0.0.1:${process.env.PORTA || 5420}/prove/marche.html?atlante`); await p.waitForFunction('window.pronto')
  await p.evaluate(async () => {
    const base = document.createElement('base'); base.href = location.origin + '/'; document.head.prepend(base); document.body.replaceChildren()
    const T = window.THREE, { creaRifugio } = await import('/src/rifugio.js'), { finito } = await import('/src/fabbrica.js'), { LUCE } = await import('/src/luce.js'), { passoLumi, quanti } = await import('/src/lumi.js')
    const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); r.shadowMap.enabled = true; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 3.264; document.body.append(r.domElement)
    const s = new T.Scene(), l = new T.DirectionalLight(0x9db8ff, 0.32), k = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 200); s.fog = new T.Fog(0x0a1020, 80, 400); s.background = new T.Color(0x0a1122)
    LUCE.uInsieme.value = 1; LUCE.uPresa.value.set(1, 0.3, 0, 1); LUCE.uGiorno.value.set(0.05, 1, 0.12, 1); LUCE.uSchermo.value.set(innerWidth, innerHeight); LUCE.uCubo.value.forEach((c, i) => c.set(0.030, 0.045, 0.085).multiplyScalar(i === 2 ? 1.5 : 1)); LUCE.uRimbalzo.value.set(0.02, 0.026, 0.04)
    l.position.set(-13, 17, 18); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 65 })
    const suolo = new T.Mesh(new T.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0xe4ebf5, roughness: 0.9 })); suolo.receiveShadow = true; suolo.position.y = 0.095; s.add(suolo, l)
    const case_ = new Map()
    window.vedi = async ([nome, da, a, f], accesi) => {
      for (const q of case_.values()) q.visible = false
      if (!case_.has(nome)) { const q = creaRifugio(nome); case_.set(nome, q); s.add(q); await finito() }
      const q = case_.get(nome); q.visible = true; q.userData.quota = () => 0.095; q.userData.distanza(Math.hypot(...da), da[0], da[2]); await finito(); q.userData.distanza(Math.hypot(...da), da[0], da[2])
      k.fov = f; k.position.set(...da); k.lookAt(...a); k.updateProjectionMatrix(); k.updateMatrixWorld(); s.updateMatrixWorld(true)
      LUCE.uLumi.value.forEach((x) => { x.w = 0 }); if (accesi) for (let i = 0; i < 40; i++) passoLumi(0.05, k)
      await document.fonts.ready; r.render(s, k); r.render(s, k); const gl = r.getContext(), px = new Uint8Array(4), tempi = []; for (let i = 0; i < 4; i++) { const t = performance.now(); r.render(s, k); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); tempi.push(performance.now() - t) }
      return [r.domElement.toDataURL('image/jpeg', 0.93).split(',')[1], LUCE.uLumi.value.findIndex((x) => !x.w), quanti(), Math.min(...tempi)]
    }
  })
  for (const n of v.length ? v : Object.keys(SCENE)) for (const su of [false, true]) {
    const [foto, n1, max, ms] = await p.evaluate((q, su) => window.vedi(q, su), SCENE[n], su); writeFileSync(`${cartella}/${n}-${su ? 'dopo' : 'prima'}.jpg`, Buffer.from(foto, 'base64')); if (guai.length) throw guai[0]
    console.log(n, su ? 'accesi' : 'spenti', '· lumi', n1, 'di', max, '·', ms.toFixed(0), 'ms')
  }
} finally { await b.close() }
