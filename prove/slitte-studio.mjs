// PORTA=5420 CHROME=… node prove/slitte-studio.mjs cartella [kalcher wald wald-zoccolo wasser panorama …]
// Stesso script anche contro il server precedente. I due piani locali su
// neve e asfalto seguono i rilievi di slitte.mjs, indipendenti dall'arredo.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const scene = {
  kalcher: ['Kalcheralm', [8.36,1.51,5.7], [7.4,1.12,3.83], 37],
  'kalcher-fune': ['Kalcheralm', [6.97,1.82,4.55], [7.4,1.52,3.75], 33],
  'kalcher-piede': ['Kalcheralm', [8.12,.8,4.65], [7.4,.74,3.91], 28],
  wald: ['Waldhütte', [21.37,1.42,1.09], [22.2,.73,-.56], 30],
  'wald-zoccolo': ['Waldhütte', [21.65,.91,.37], [22.35,.72,-.25], 25],
  'wald-seduta': ['Waldhütte', [23.1,1.94,-1.34], [22.2,.76,-.56], 32],
  wasser: ['Wasserfaller Alm', [10.26,1.17,7.36], [9.58,.886,5.21], 44],
  panorama: ['Panorama-Hütte', [2.67,1.04,6.91], [2.11,.675,4.79], 40],
  enzian: ['Enzianhütte', [2.52,1.46,3.58], [1.6,1.12,1.90], 42],
  midls: ['Midls Kostn', [-4.56,1.66,9.43], [-5.6,1.34,8.94], 66],
  saxner: ['Saxnerhütte', [5.91,1.5,2.4], [6.6,1.12,.28], 36],
  jaufen: ['Jaufenalm', [1.9,1.52,6.15], [1.49,1.12,4.23], 39],
  fleckner: ['Flecknerhütte', [4.03,1.43,6.12], [3.3,1.12,4.08], 37],
}
const [out='prove/uscite/slitte', ...viste] = process.argv.slice(2)
mkdirSync(out, { recursive:true })
const browser = await puppeteer.launch({
  executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 300000,
  args:['--no-sandbox','--use-angle='+(process.env.ANGOLO||'swiftshader'),'--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage(), errori = []
  await page.setViewport({ width:1080, height:720 })
  page.on('pageerror', e => errori.push(e))
  page.on('console', m => { if (m.type()==='error' || m.text().includes('[fabbrica]')) console.error(m.text().slice(0,320)) })
  await page.goto('http://127.0.0.1:' + (process.env.PORTA || 5420) + '/prove/marche.html?atlante')
  await page.waitForFunction('window.pronto')
  await page.evaluate(async () => {
    const base = document.createElement('base')
    base.href = location.origin + '/'
    document.head.prepend(base)
    document.body.replaceChildren()
    const { creaRifugio } = await import('/src/rifugio.js')
    const { finito } = await import('/src/fabbrica.js')
    const T = window.THREE
    const r = new T.WebGLRenderer({ antialias:true, preserveDrawingBuffer:true })
    r.setSize(innerWidth, innerHeight)
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.enabled = true
    document.body.append(r.domElement)
    const s = new T.Scene(), luce = new T.DirectionalLight(0xffefd9,3.5)
    const camera = new T.PerspectiveCamera(42,innerWidth/innerHeight,.04,145)
    const suolo = new T.Mesh(new T.PlaneGeometry(125,125).rotateX(-Math.PI*.5), new T.MeshStandardMaterial())
    suolo.receiveShadow = true
    luce.castShadow = true
    luce.shadow.mapSize.set(2048,2048)
    Object.assign(luce.shadow.camera, { left:-3,right:3,top:3,bottom:-3,far:65 })
    luce.shadow.camera.updateProjectionMatrix()
    luce.shadow.normalBias = .002
    luce.shadow.bias = -.00002
    s.add(suolo, new T.HemisphereLight(0xebf3ff,0xdbe6ff,1.56), luce, luce.target)
    s.background = new T.Color(0x9ebcdf)
    const rifugi = new Map()
    window.vedi = async ([nome, da, a, f]) => {
      for (const q of rifugi.values()) q.visible = false
      if (!rifugi.has(nome)) {
        const q = creaRifugio(nome)
        rifugi.set(nome,q)
        s.add(q)
        await finito()
        q.userData.quota = () => .095
      }
      const q = rifugi.get(nome)
      q.visible = true
      const livelli = () => q.userData.distanza(Math.hypot(...da),da[0],da[2])
      livelli()
      await finito()
      livelli()
      const asfalto = nome === 'Panorama-Hütte'
      const [x,y,z,g,dx,dz] = asfalto ? [2.215,.1714,4.518,-.33,-.03312,.0108]
        : nome === 'Wasserfaller Alm' ? [9.6,.203,4.9,-.06,-.015,-.008] : [0,.095,0,0,0,0]
      suolo.position.set(x,y,z)
      suolo.rotation.set(-Math.atan(dz),g,Math.atan(dx),'YZX')
      suolo.material.color.setHex(asfalto ? 0x64666a : 0xd9e4f0)
      luce.target.position.set(...a)
      luce.position.set(13,17,18).add(luce.target.position)
      camera.fov = f
      camera.position.set(...da)
      camera.lookAt(...a)
      camera.updateProjectionMatrix()
      r.render(s,camera)
      await finito()
      await document.fonts.ready
      r.render(s,camera)
      return r.domElement.toDataURL('image/jpeg',.965).split(',')[1]
    }
  })
  for (const nome of viste.length ? viste : Object.keys(scene)) {
    if (!scene[nome]) throw new Error('Vista sconosciuta ' + nome)
    const b64 = await page.evaluate(q => window.vedi(q), scene[nome])
    writeFileSync(out + '/' + nome + '.jpg', Buffer.from(b64,'base64'))
    if (errori.length) throw errori[0]
    console.log(nome)
  }
} finally { await browser.close() }
