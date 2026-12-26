// PORTA=5420 CHROME=… node prove/podio-studio.mjs cartella [intero tre telo ...]
// GARA=0 usa il vero primo traguardo della partita. Senza GARA basta la pagina di studio.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'

const E = process.env, [cartella = 'prove/uscite/podio', ...scelti] = process.argv.slice(2)
const viste = {
  intero: [12, 4.2, 1.13, .52, 40, 0, .35],
  tre: [12, 3.42, .39, .76, 39, .05, -.13],
  primo: [-26, .88, .61, .32, 38, -.12, -.37],
  telo: [-27, .88, 2.26, -.12, 38, -1.60, .81],
  retro: [151, 3.8, 1.16, .69, 43, 0, .84],
  pista: [-18, 8, 1.05, .6, 32],
  lontano: [0, 40, 1.16, 1.5, 23],
  due: [24, 2, .38, .52, 39, 0, -.12],
  tirante: [133, 1.34, .29, .45, 37, 1.75, 1.6],
  spigolo: [55, .82, .44, .31, 31, 1.29, -.34],
  oro: [9, 1.1, .34, .12, 37, 0, -.33],
  medio: [12, 4.2, 1.13, .52, 40, 0, .35, 1],
  sagoma: [12, 4.2, 1.13, .52, 40, 0, .35, 0],
}
if (cartella === '--elenca') { console.log(Object.keys(viste).join(' ')); process.exit(0) }
const nomi = scelti.length ? scelti : Object.keys(viste).slice(0,7)
for (const n of nomi) if (!viste[n]) throw Error('Vista sconosciuta ' + n)
mkdirSync(cartella, { recursive: true })
const browser = await puppeteer.launch({
  executablePath: E.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true, protocolTimeout: 600000,
  args: ['--no-sandbox', '--use-angle=' + (E.ANGOLO || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
try {
  const page = await browser.newPage(), errori = []
  const base = 'http://127.0.0.1:' + (E.PORTA || 5420)
  await page.setViewport({ width: +(E.L || 960), height: +(E.A || 640) })
  page.on('pageerror', e => errori.push(e.stack || e.message))
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errori.push(m.text()) })
  if (E.GARA === undefined) {
    await page.goto(base + '/prove/marche.html?atlante')
    await page.waitForFunction('window.pronto', { timeout: 180000 })
    await page.evaluate(async () => {
      const T = window.THREE
      await import('/src/scena.js')
      const { luceStudio, SOLE } = await import('/prove/luce-studio.js')
      const { Banco } = await import('/src/banco.js')
      const { trame, tipografia } = await import('/src/sostanze.js')
      const { podio } = await import('/src/archi.js')
      const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      r.setSize(innerWidth, innerHeight)
      r.shadowMap.enabled = true
      r.shadowMap.type = T.PCFShadowMap
      r.toneMapping = T.CustomToneMapping
      r.toneMappingExposure = .76
      document.body.replaceChildren(r.domElement)
      const s = new T.Scene(), c = new T.PerspectiveCamera(40, innerWidth / innerHeight, .016, 500)
      const A = luceStudio({ r, scena: s })
      Object.assign(A.sole.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 })
      A.sole.shadow.camera.updateProjectionMatrix()
      A.sole.shadow.normalBias = .004
      A.sole.position.copy(SOLE).multiplyScalar(80); A.sole.position.z *= -1
      await trame().userData.pronto
      const terra = new Banco(2)
      terra.con('#e4eaf4', 'neve').griglia(30, 30, (u, v) => [120*u-60, 0, 120*v-60], { metri: [120,120], rovescia: true })
      s.add(terra.maglia(false))
      const livelli = [0, 1, 2].map(grado => {
        const B = new Banco(grado)
        for (const _ of podio(B, 0, 0, 0)) void _
        const m = B.maglia(); s.add(m); return m
      })
      tipografia().mappa.needsUpdate = true
      window.foto = ([az, d, y, dy, campo, x = 0, z = 0, grado = 2]) => {
        livelli.forEach((m, i) => { m.visible = i === grado })
        const a = az * Math.PI / 180
        c.fov = campo; c.updateProjectionMatrix()
        c.position.set(x + Math.sin(a)*d, y + dy, z - Math.cos(a)*d)
        c.lookAt(x, y, z)
        A.volta.position.copy(c.position)
        r.render(s, c)
        return r.domElement.toDataURL('image/jpeg', .96).split(',')[1]
      }
    })
  } else {
    const nome = E.GRAFICA || 'alta'
    await page.goto(base + '/?foto=' + nome + '&edifici=' + nome)
    await page.waitForFunction("window.__s?.scena && document.body.dataset.schermo === 'casa'", { timeout: 300000 })
    await page.evaluate(() => document.getElementById('giretto').click())
    await page.waitForFunction("document.body.dataset.schermo === 'sci'", { timeout: 600000 })
    const rilievi = await page.evaluate(async ([gara, nome]) => {
      const { S, scena: sc } = window.__s, M = sc.ap, gare = S.R.extra.gare, c = sc.c
      S.fase = 'foto'; sc.passo = sc.disegna = sc.scorri = () => {}; sc.tu.gruppo.visible = false
      sc.bloccaQualita = true; sc.scegli(nome)
      if (nome === 'alta' || nome === 'ultra') await sc.finitura.prepara()
      const posizioni = gare.lista.map(g => {
        const b = gare.base(g, g.lunga), x = b.mezzo + 4.4, z = 9.5
        const [X,Z] = b.mondo(x,z), Y = M.altezza(X,Z)
        const giro = b.o.rotation.y - 1.15, co = Math.cos(giro), si = Math.sin(giro)
        return (u, y, v) => [X + co*u + si*v, Y+y, Z - si*u + co*v]
      })
      const g = gare.lista[gara], pos = posizioni[gara]
      const o = gare.S.unici.find(u => u.o === g.fine)
      g.fine.visible = true
      for (const i of [1,2]) if (!o.livelli[i]) gare.S.costruisci(o, i)
      const [x,,z] = pos(0,0,0)
      M.prepara(x,z); await M.pronto; M.prepara(x,z)
      await window.__fabbrica?.finito()
      window.foto = ([az, d, y, dy, campo, x = 0, z = 0, grado = 2]) => {
        const a = az * Math.PI / 180, p = pos(x + Math.sin(a)*d, y + dy, z - Math.cos(a)*d)
        p[1] = Math.max(p[1], M.altezza(p[0],p[2]) + .29)
        c.fov = campo; c.near = .04; c.far = 60000; c.updateProjectionMatrix()
        c.position.set(...p); c.up.set(0,1,0); c.lookAt(...pos(x,y,z))
        for (let i=0; i<4; i++) M.aggiorna(c, { x: p[0], y: p[1], z: p[2] }, 3)
        gare.S.mostra(o, grado)
        sc.r.shadowMap.needsUpdate = true
        sc.ritrae()
        return sc.r.domElement.toDataURL('image/jpeg', .96).split(',')[1]
      }
      return posizioni.map((q,i) => {
        const altezza = (u,v) => { const [x,y,z] = q(u,0,v); return +(M.altezza(x,z)-y).toFixed(3) }
        return [i, gare.lista[i].nome, q(0,0,0).map(k=>+k.toFixed(2)), ...[-.92,0,.92].map(u => altezza(u,-.41))]
      })
    }, [+E.GARA, nome])
    console.log('Traguardi e quote della neve davanti ai numeri 3, 1, 2 in metri', rilievi)
  }
  for (const n of nomi) {
    const dati = await page.evaluate(camera => window.foto(camera), viste[n])
    if (errori.length) throw Error(errori.join('\n'))
    writeFileSync(cartella + '/' + n + '.jpg', Buffer.from(dati, 'base64'))
    console.log(n)
  }
} finally { await browser.close() }
