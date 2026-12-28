// Per il confronto, nel solo checkout di prova
// git show 3a1b920a:src/persone.js > src/folla58-prima.js
// PORTA=5410 CHROME=... AZIONE=passo METRI=150 node prove/folla58-film.mjs
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const E = process.env, azione = E.AZIONE || 'passo', livello = E.LIVELLO || 'media'
const metri = Number(E.METRI || (azione === 'brinda' ? 12 : 150))
assert.ok(['passo', 'brinda', 'balla'].includes(azione) && metri > 0)
const dir = 'prove/uscite/fluido/folla-' + azione + '-' + metri
mkdirSync(dir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: E.CHROME, headless: true, protocolTimeout: 540000,
  args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO || 'metal'), '--ignore-gpu-blocklist'] })
let atteso
try {
  for (const nome of ['prima', 'dopo']) {
    const pagina = await browser.newPage()
    try {
      pagina.setDefaultTimeout(480000)
      pagina.on('pageerror', e => console.error(e.message.slice(0, 250)))
      await pagina.setViewport({ width: 640, height: 540 })
      await pagina.evaluateOnNewDocument(() => { let n = 713; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647 })
      await pagina.goto('http://127.0.0.1:' + (E.PORTA || 5410) + '/prove/persone-studio.html')
      await pagina.waitForFunction('window.pronto')
      await pagina.evaluate(async (nome, azione, metri, livello) => {
        const motore = await import(nome === 'prima' ? '/src/folla58-prima.js' : '/src/persone.js')
        const { Cose } = await import('/src/persone-cose.js')
        const { folla58 } = await import('/prove/folla58-copione.js')
        const { K, THREE, r, s, c, tinteggia } = window.ST
        const cose = new Cose(s)
        const { passo, p, P } = folla58(motore, K, THREE, azione, metri, livello, 0, cose)
        for (let i = 0; i < 60; i++) passo(1 / 60)
        const mat = K.materiale()
        const geo = K.cuci([{ ...p.spec, riga: 0 }], p.liv)
        const o = new THREE.Mesh(geo, mat.m)
        o.customDepthMaterial = mat.d
        o.frustumCulled = false; o.castShadow = o.receiveShadow = true
        tinteggia(p.spec, 0); s.add(o)
        c.fov = 30; c.updateProjectionMatrix()
        window.stati58 = []
        window.fotogramma58 = () => {
          passo(1 / 60)
          const cammino = azione === 'passo', boccale = azione === 'brinda'
          // Camera fissa. Il ritardo accumulato dalla vecchia versione fa
          // parte della misura, quindi non inseguiamo il corpo a scatti.
          const z = cammino ? 2 : 0, y = boccale ? 1.33 : .98
          c.position.set(cammino ? 4.9 : boccale ? -1.32 : -2.65, y + .24, z + (cammino ? .45 : boccale ? 2.45 : 3.65))
          c.lookAt(0, y, z); c.updateMatrixWorld()
          r.render(s, c)
          if (r.getContext().isContextLost() || !geo.attributes.position.count || boccale && !p.cose[0].h.visto) throw Error('Soggetto assente')
          window.stati58.push([P.t, ...c.position.toArray(), p.liv, p.corpo.x, p.corpo.z, ...(p.cose[0]?.mondo?.elements ?? [])])
          return r.domElement.toDataURL('image/jpeg', .94).split(',')[1]
        }
      }, nome, azione, metri, livello)
      for (let i = 0; i < 120; i++) {
        const jpg = await pagina.evaluate(() => window.fotogramma58())
        writeFileSync(dir + '/' + nome + '-' + String(i).padStart(3, '0') + '.jpg', Buffer.from(jpg, 'base64'))
      }
      const stati = await pagina.evaluate(() => window.stati58)
      writeFileSync(dir + '/' + nome + '.json', JSON.stringify(stati))
      const camera = stati.map(q => q.slice(0, 5))
      atteso ??= camera
      assert.deepEqual(camera, atteso, 'tempi, camera e dettaglio devono coincidere')
      console.log(azione, metri, nome, 'livello', stati[0][4], 'fotogrammi', stati.length)
    } finally { await pagina.close() }
  }
} finally { await browser.close() }
