// PORTA=5420 node prove/cose-3d.mjs prove/uscite/prima forchetta coltello cucchiaio
// Ripetere dopo la modifica in una seconda cartella con PRIMA=prove/uscite/prima.
// Il confronto rilegge gli stessi parametri di ripresa e salva anche i singoli scatti.
import puppeteer from 'puppeteer-core'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'

export async function foto(browser, dir, nomi = [], prima = process.env.PRIMA) {
  mkdirSync(dir, { recursive: true })
  if (prima) assert.notEqual(resolve(dir), resolve(prima))
  const p = await browser.newPage()
  const errori = []
  p.on('pageerror', e => errori.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errori.push(m.text()) })
  try {
    await p.setViewport({ width: 720, height: 480 })
    await p.goto('http://127.0.0.1:' + (process.env.PORTA ?? 5410) + '/prove/persone-studio.html', { timeout: 180000 })
    await p.waitForFunction('window.pronto', { timeout: 180000 })
    const tutti = await p.evaluate(async () => {
      const { THREE, r, s } = ST
      const { luceStudio } = await import('/prove/luce-studio.js')
      const { Cose, FORME, ADDOSSO } = await import('/src/persone-cose.js')
      const A = luceStudio({ r, scena: new THREE.Scene() })
      s.environment = A.scena.environment
      s.environmentIntensity = A.scena.environmentIntensity
      const cose = new Cose(s, 1)
      window.riprendi = async (nome, camere) => {
        const h = cose.prendi(nome)
        if (h.v.inAttesa) { await cose.preparaVicino(h.v); if (h.v.inAttesa) throw Error(nome + " in versione leggera") }
        const m = new THREE.Matrix4().makeTranslation(0, 1.3, 0)
        cose.metti(h, m)
        const scatola = new THREE.Box3()
        for (const {o} of h.v.maglie) {
          if (!o.visible) continue
          o.geometry.computeBoundingBox()
          scatola.union(o.geometry.boundingBox)
        }
        const dim = scatola.getSize(new THREE.Vector3())
        const lato = Math.max(...dim.toArray())
        if (!Number.isFinite(lato) || lato <= 0) throw Error(nome + ' senza volume')
        const centro = scatola.getCenter(new THREE.Vector3()).applyMatrix4(m).toArray()
        const piatto = dim.y < lato * .35 && dim.z > dim.y
        const orienta = piatto ? [27, .88] : [16, .23]
        const d = Math.max(.18, lato * 2.45)
        camere ??= [d, Math.max(d * 1.7, 2), Math.max(d * 4, 8)].map(dist => [centro, orienta[0], dist, orienta[1], 30])
        const immagini = camere.map((camera, i) => {
          cose.metti(h, m, 1, i === 2)
          ST.scatta(...camera)
          return r.domElement.toDataURL('image/jpeg', .94).split(',')[1]
        })
        const triangoli = h.v.maglie.reduce((tot, {o, banda}) => tot + (banda === 1 ? 0 : (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3), 0)
        cose.lascia(h)
        return { camere, immagini, triangoli, dimensioni: dim.toArray() }
      }
      return Object.keys({...FORME, ...ADDOSSO})
    })
    if (!nomi.length) nomi = tutti
    // DETTAGLIO=1 mira alla leva, al cricchetto o all'impugnatura, allo stesso punto
    // del modello originale, senza cambiare la ripresa di gioco né quella distante.
    const dettaglio = nome => {
      if (!process.env.DETTAGLIO) return
      const [x,y,z,az,d,alzo] = /^sci[0-7o]$/.test(nome) ? [0,1.34,-.03,76,.78,.72]
        : /^(tavola|snow)/.test(nome) ? [0,1.41,.25,28,.56,.58]
        : nome.startsWith('bastoncini') ? [0,2.4,0,33,.52,.33]
        : nome === 'sci' ? [1.08,1.33,0,21,.78,.39] : []
      return d ? [[[x,y,z],az,d,alzo,34],[[0,1.38,0],16,4,.5,32],[[0,1.38,0],16,15,.5,32]] : undefined
    }
    for (const nome of nomi) {
      assert(tutti.includes(nome), nome)
      const vecchio = prima && JSON.parse(readFileSync(prima + '/' + nome + '.json', 'utf8'))
      const { immagini, ...dati } = await p.evaluate((n, c) => riprendi(n,c), nome, vecchio?.camere ?? dettaglio(nome))
      if (prima) assert.deepEqual(dati.camere, vecchio.camere)
      writeFileSync(dir + '/' + nome + '.json', JSON.stringify(dati) + '\n')
      immagini.forEach((foto, i) => writeFileSync(dir + '/' + nome + '-' + i + '.jpg', Buffer.from(foto, 'base64')))
      console.log(nome, dati.triangoli, 'triangoli', dati.dimensioni.map(q => Math.round(q * 1000)).join(' × '), 'mm')
    }
    assert.deepEqual(errori, [])
    await p.goto('about:blank')
    // Un foglio di controllo con le tre distanze. Due coppie grandi per i confronti.
    const n = prima ? 2 : 4
    for (let i = 0; i < nomi.length; i += n) {
      const gruppo = nomi.slice(i, i + n)
      const righe = gruppo.map(nome => {
        const camere = JSON.parse(readFileSync(dir + '/' + nome + '.json', 'utf8')).camere
        const viste = prima ? [[prima, 0, 'Prima'],[dir, 0, 'Dopo']] : camere.map((_, k) => [dir, k, ''])
        return viste.map(([cartella, k, etichetta]) => ({
          testo: [nome, etichetta, camere[k][2].toFixed(2).replace('.', ',') + ' m'].filter(Boolean).join('   ·   '),
          url: 'data:image/jpeg;base64,' + readFileSync(cartella + '/' + nome + '-' + k + '.jpg', 'base64')
        }))
      })
      const foglio = await p.evaluate(async righe => {
        const c = document.createElement('canvas'), ctx = c.getContext('2d')
        c.width = 724 * righe[0].length
        c.height = 528 * righe.length
        ctx.fillStyle = '#0c1825'
        ctx.fillRect(0, 0, c.width, c.height)
        ctx.fillStyle = '#f0f7ff'
        ctx.font = '600 23px sans-serif'
        for (const [j, riga] of righe.entries()) for (const [k, foto] of riga.entries()) {
          const img = new Image()
          img.src = foto.url
          await img.decode()
          ctx.fillText(foto.testo, k * 724 + 14, j * 528 + 31)
          ctx.drawImage(img, k * 724 + 2, j * 528 + 46)
        }
        return c.toDataURL('image/jpeg', .94).split(',')[1]
      }, righe)
      writeFileSync(dir + '/foglio-' + gruppo.join('-') + '.jpg', Buffer.from(foglio, 'base64'))
    }
  } finally { await p.close() }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const b = await puppeteer.launch({
    executablePath: process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true, protocolTimeout: 600000,
    args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=' + (process.env.ANGOLO ?? 'd3d11')]
  })
  try { await foto(b, process.argv[2] ?? 'prove/uscite/cose', process.argv.slice(3)) }
  finally { await b.close() }
}
