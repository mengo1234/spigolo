// node prove/giacche-di-riserva.mjs
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Mesh } from 'three'
import { carica, cuci, copri, datiOssa, RIGA, POSTO } from '../src/persone-corpo.js'
import { CASELLA } from '../src/cappuccio-su.js'
import { vesti } from '../src/persone-guardaroba.js'
import { preparaGiubbotto } from '../src/al-riparo.js'
import { fasceDi, ombraCorta } from '../src/ordine-triangoli.js'
import { giaccaDiRiserva, RISERVA } from '../src/giacche-di-riserva.js'

globalThis.fetch = async f => new Response(await readFile('public' + f))
await carica()
const casi = [['montanaro', 17], ['dj', 3], ['dirndl', 7]]
for (const [tipo, seme] of casi) {
  const spec = preparaGiubbotto(vesti(tipo, seme), seme), riga = 77 + seme
  assert.ok(spec.portato)
  const cella = riga * RIGA + CASELLA * 4
  for (const l of [1, 0]) {
    const g = cuci([{ ...spec, riga }], l), o = giaccaDiRiserva(ombraCorta(new Mesh(g)), riga)
    const I = g.index.array, copia = I.slice(), C = g.attributes.chi.array
    const fasce = fasceDi(g) ?? [[0, I.length]], corta = fasce.at(-1), salti = []
    for (const [da, n] of fasce) {
      // Si restaura anche la fascia media senza limiti espliciti in Three.
      const conta = l ? Infinity : n
      g.setDrawRange(da, conta)
      for (const [su, chiuso, neve, portato, tutta, salta] of [
        [0, 0, 0, 1, false, true], [0, .00001, 0, 1, false, false],
        [0, .51, 0, 1, false, false], [.25, .6, .3, 1, false, false],
        [1, 1, 0, 1, false, false], [0, 0, .7, 1, false, false],
        [0, 0, 0, 0, false, false], [0, 0, 0, 1, true, false],
        [0, 0, 0, 1.22, false, true]
      ]) {
        copri(riga, su, chiuso, portato)
        datiOssa[cella + 2] = neve; RISERVA.tutta = tutta
        for (const ombra of [true, false]) {
          const [inizio, totale] = ombra ? corta : [da, n]
          if (ombra) o.onBeforeShadow()
          else o.onBeforeRender()
          assert.equal(g.drawRange.start, inizio)
          const invia = Math.min(totale, g.drawRange.count)
          assert.equal(invia % 3, 0)
          if (salta) {
            assert.ok(invia > 0 && totale - invia > 1500)
            for (let i = inizio; i < inizio + totale; i++) {
              const x = C[4 * I[i]]
              // Prova indipendente con le soglie del programma NASCOSTO.
              const nascosto = x > 63.5 ? chiuso < .005 : x > 44.5 && x < 49.5 && portato > .5 && chiuso < .52
              assert.equal(nascosto, i >= inizio + invia)
            }
            if (!ombra && portato === 1) salti.push((totale - invia) / 3)
          } else assert.equal(invia, totale)
          if (ombra) o.onAfterShadow()
          else o.onAfterRender()
          assert.equal(g.drawRange.start, da)
          assert.equal(g.drawRange.count, conta)
        }
      }
    }
    assert.deepEqual(I, copia)
    console.log(tipo, l, 'triangoli di riserva per fascia', salti.join(', '))
    g.dispose()
  }
}
assert.equal(POSTO.giaccone, 64)
console.log('TUTTO BENE')
