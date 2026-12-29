// FOTO_PUNTI=1 VISTA=piedi node prove/impostazioni-gioco.mjs
// Il costo è simulato (30 fotogrammi al secondo), le immagini vengono dalla pista e i punti da WebGL.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { Ritmo } from '../src/ritmo.js'
import { LIVELLI, Regolatore, TACCHE, taccaDi } from '../src/qualita.js'
import { misura } from '../src/risoluzione.js'

export function punti(w, h, dpr = 3) {
  const ritmo = new Ritmo(), media = taccaDi('media')
  for (let i = 1; i <= 120; i++) ritmo.tocca(i * 1000 / 60)
  return [ritmo.metro(false, false), ritmo.metro(true, false)].map((bersaglio) => {
    const R = new Regolatore()
    R.fissa(media, media - 1, media)
    R.bersaglio = bersaglio
    for (let i = 0; i < 180; i++) R.passo(1000 / 30)
    const { nome, k } = TACCHE[R.tacca]
    const { disegna } = misura({ Q: LIVELLI[nome], k, w, h, dpr, telefono: true })
    return { bersaglio, disegna, larghezza: Math.floor(w * disegna), altezza: Math.floor(h * disegna) }
  })
}

export async function fotoPunti(p, dove = 'prove/uscite') {
  await mkdir(dove, { recursive: true })
  const misure = punti(...await p.evaluate(() => [innerWidth, innerHeight]))
  const foto = await p.evaluate((campioni) => {
    const s = __s.scena, gl = s.r.getContext(), c = s.r.domElement
    if (s.ingrandita) throw new Error('Per confrontare i punti occorre spegnere l’ingrandimento')
    // Un solo istante, stessa geometria e luci, niente passaggio nella simulazione fra le foto.
    const { scala, salta, conta } = s, { fov } = s.c, { campioni: antialias } = s.finitura
    const cambia = (k) => {
      s.scala = k
      s.dimensiona()
      s.c.fov = fov
      s.c.updateProjectionMatrix()
      s.salta = salta
      s.finitura.campioni = antialias
      s.conta = conta
      s.ritrae()
    }
    try {
      return campioni.map(({ disegna }) => {
        cambia(disegna)
        return { w: gl.drawingBufferWidth, h: gl.drawingBufferHeight, png: c.toDataURL('image/png').split(',')[1] }
      })
    } finally { cambia(scala); s.conta = conta }
  }, misure)
  for (const [i, { w, h, png }] of foto.entries()) {
    const nome = i ? 'dopo' : 'prima'
    assert.equal(w, misure[i].larghezza)
    assert.equal(h, misure[i].altezza)
    assert(png.length > 10000, 'tela vuota')
    console.log('Punti telefono', nome, w, h, 'totale', w * h, 'bersaglio simulato', misure[i].bersaglio)
    await writeFile(dove + '/telefono-' + nome + '.png', Buffer.from(png, 'base64'))
  }
}
