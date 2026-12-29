// I salvataggi e i percorsi continuano a usare le chiavi della mappa.
// Controlliamo anche quello che il cantiere consegna davvero al pittore.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { VERI } from '../src/rifugi-veri.js'
import { materiali } from '../src/edile.js'
import { nomeRifugio, nomeFinto } from '../src/insegne.js'

const { rifugi } = JSON.parse(readFileSync(new URL('../public/racines/mappa.json', import.meta.url)))
const vecchi = {
  Fuchsbauhütte:'Flecknerhütte', "Zottel-Stub'n":"Ratschingser Stub'n",
  Wolkenalm:'Jaufenalm', Blaublumhütte:'Enzianhütte', Kieselalm:'Kalcheralm',
  Tröpferlalm:'Wasserfalleralm', Silbersternhütte:'Edelweisshütte',
  'Guckinsland-Hütte':'Panorama-Hütte', Brummelhütte:'Saxnerhütte',
  'Rote Falte':'Summit Mountain Club', 'Omas Kostn':'Midls Kostn',
  'Pizzeria Zipfel':'Pizzeria zum Sepp', Zapfenhütte:'Waldhütte', 'Heuboden Lodges':'Tenne Lodges'
}
assert.deepEqual(new Set(rifugi.map(r => nomeRifugio(r.n))), new Set(Object.values(vecchi)))
for (const [prima, oggi] of Object.entries(vecchi)) {
  assert.equal(nomeRifugio(prima), oggi)
  assert.equal(nomeRifugio(prima.toUpperCase()), oggi.toUpperCase())
  assert.equal(nomeFinto(oggi), oggi)
}
for (const t of ['Rinneralm','Blosegg','Kalcher-Alm','',null,undefined]) assert.equal(nomeRifugio(t), t)
let totale = 0
for (const {n} of rifugi) {
  const lavoro = VERI[n](materiali())
  let passo
  do { passo = lavoro.next() } while (!passo.done)
  const parole = [...passo.value.cartelli, ...passo.value.scolpite].map(([testo,largo,matrice]) => {
    assert.ok(largo > 0 && matrice.every(Number.isFinite))
    return nomeRifugio(testo).toUpperCase()
  })
  totale += parole.length
  const atteso = n === 'Kalcheralm' ? 'Kalcher-Alm' : nomeRifugio(n)
  assert.ok(parole.join(' ').includes(atteso.toUpperCase()), n + ' → ' + parole.join(', '))
  if (n === 'Tenne Lodges' && parole.includes('TENNE')) assert.ok(parole.includes('LODGES & CHALETS'))
  if (n === 'Midls Kostn') assert.ok(parole.includes('BLOSEGG'))
}
console.log(rifugi.length, 'rifugi e locali,', totale, 'scritte nel cantiere, nomi e vecchi salvataggi compatibili')
