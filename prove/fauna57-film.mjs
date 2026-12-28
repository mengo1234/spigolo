// Come film56. Per registrare il confronto affianca al modulo attuale
// git show 1e204c16:src/animali.js > src/fauna57-prima.js
// PORTA=5410 CHROME=... METRI=150 SPECIE=cervo node prove/fauna57-film.mjs
// Il file di appoggio serve soltanto nel checkout di prova.
import puppeteer from 'puppeteer-core'
import { mkdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const E = process.env, metri = Number(E.METRI || 150), nome = E.SPECIE || 'cervo'
assert.ok(['cervo', 'aquila'].includes(nome) && metri > 0)
const dir = 'prove/uscite/fluido/fauna-' + nome + '-' + metri
mkdirSync(dir, { recursive: true })
const browser = await puppeteer.launch({ executablePath: E.CHROME, headless: true, protocolTimeout: 540000,
  args: ['--enable-gpu', '--use-angle=' + (E.ANGOLO || 'metal'), '--ignore-gpu-blocklist'] })
let atteso
try {
  for (const variante of ['prima', 'dopo']) {
    const p = await browser.newPage()
    try {
      p.setDefaultTimeout(480000)
      p.on('pageerror', e => console.error(e.message.slice(0, 220)))
      await p.setViewport({ width: 640, height: 540 })
      await p.evaluateOnNewDocument(() => { let seme = 713; Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647 })
      await p.goto('http://127.0.0.1:' + (E.PORTA || 5410) + '/prove/animali.html')
      await p.waitForFunction('window.pronto')
      await p.evaluate(async (metri, nome, variante) => {
        const { Animali, SPECIE } = await import(variante === 'prima' ? '/src/fauna57-prima.js' : '/src/animali.js')
        const { fauna57 } = await import('/prove/fauna57-copione.js')
        const { Disegno, scaricaAnimale } = await import('/src/animali-disegno.js')
        const { Ombre } = await import('/src/animali-tracce.js')
        const { centro } = await import('/src/mondo.js')
        const { s, c, r, mondo, casa } = window.S
        const D = new Disegno(s), X = D.aggiungi(await scaricaAnimale(nome), SPECIE[nome])
        const suolo = (x, z) => mondo.altezza(x, z), ombre = new Ombre(s, suolo), volo = nome === 'aquila'
        const studio = { x: centro(casa) - (volo ? 60 : 6), z: -casa, suolo }
        const { A, b, C, passo } = fauna57(Animali, X, nome, metri, 0, studio)
        r.setPixelRatio(1); r.setSize(640, 540, false)
        c.fov = 34; c.aspect = 640 / 540; c.near = .05; c.updateProjectionMatrix()
        for (let i = 0; i < 60; i++) passo(1 / 60)
        window.stati57 = []
        window.fotogramma57 = () => {
          // Ogni passo a 60 Hz, per vedere anche chi saltava un quadro su due.
          // Camera solidale
          // al percorso logico, mai al corpo eventualmente rimasto indietro.
          passo(1 / 60)
          const { x, y, z } = b
          const mira = volo ? y : suolo(x, z) + 1.15
          c.position.set(x + (volo ? 4.1 : 5.2), mira + (volo ? 1.8 : .45), z + 1.2)
          c.lookAt(x, mira, z); c.updateMatrixWorld()
          mondo.aggiorna(c, -z, A.t)
          D.comincia(x, y, z); ombre.comincia()
          if (!D.metti(X, C, metri)) throw Error('Animale assente')
          ombre.animale(C, metri, true, volo)
          D.finisci(); ombre.finisci(); r.render(s, c)
          if (r.getContext().isContextLost()) throw Error('Contesto perduto')
          window.stati57.push([x, mira, z, X.livelli.findIndex(l => l.n > 0), C.x, C.y, C.z, C.rotta, C.t])
          return r.domElement.toDataURL('image/jpeg', .94).split(',')[1]
        }
      }, metri, nome, variante)
      for (let i = 0; i < 120; i++) {
        const jpg = await p.evaluate(() => window.fotogramma57())
        writeFileSync(dir + '/' + variante + '-' + String(i).padStart(3, '0') + '.jpg', Buffer.from(jpg, 'base64'))
      }
      const stati = await p.evaluate(() => window.stati57)
      writeFileSync(dir + '/' + variante + '.json', JSON.stringify(stati))
      const camera = stati.map(q => q.slice(0, 4).map(n => Math.round(n * 1e5)))
      atteso ??= camera
      assert.deepEqual(camera, atteso, 'camera e dettaglio devono coincidere')
      console.log(nome, metri, variante, 'livello', stati[0][3], 'fotogrammi', stati.length)
    } finally { await p.close() }
  }
} finally { await browser.close() }
