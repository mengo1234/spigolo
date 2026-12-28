// node prove/fauna-inverno.mjs [copia precedente]
// Verifica i .dat nel caricatore del gioco. Le misure sono in millimetri.
import assert from 'node:assert/strict'
import { officina } from './animali-officina.mjs'

const oggi = await officina()
const prima = process.argv[2] && await officina(process.argv[2])
for (const nome of ['stambecco', 'camoscio', 'capriolo', 'cervo', 'volpe', 'lepre']) {
  const { F, posa } = await oggi.carica(nome), A = F.attributi
  const P = prima && (await prima.carica(nome)).F
  const baffi = nome === 'lepre' || nome === 'volpe', barba = nome === 'stambecco'
  const vicini = F.indici[0].array, attivi = new Set(vicini)
  const lontani = new Set(F.indici.slice(1).flatMap(indici => Array.from(indici.array)))
  const orecchie = [0, 0], posizioni = new Map()
  let rose = 0, mento = 0, scarto = 0
  for (let i = 0; i < F.n; i++) {
    const b = i * 4, osso = A.osso.array[b], m = A.pelo.array[b + 1] / 20
    if (m === 11 && (osso === 7 || osso === 8)) orecchie[osso - 7]++
    else if (barba && m === 11 && osso === 5) mento++
    else if ((m === 2 || m === 7) && osso === 30) rose++
    else {
      if (P && m === (baffi ? 10 : 3)) {
        const j = i * 3, old = P.attributi.position.array.subarray(j, j + 3)
        const p = A.position.array.subarray(j, j + 3)
        const d = Math.hypot(...Array.from(p, (x, k) => x - old[k])) * F.scala / 65.535
        scarto = Math.max(scarto, d)
        const chiave = old.join(',')
        if (posizioni.has(chiave)) assert.deepEqual(p, posizioni.get(chiave), nome + ' fessura sul bordo UV')
        else posizioni.set(chiave, p)
      }
      continue
    }
    assert.ok(attivi.has(i) && !lontani.has(i), nome + ' dettaglio fuori livello')
    assert.equal(A.peso.array[b], 255)
    assert.ok(A.pelo.array[b + 3] > 0)
  }
  assert.equal(orecchie[0], orecchie[1])
  assert.ok(orecchie[0] >= (baffi ? 240 : 45), nome)
  assert.equal(rose, baffi || barba ? 0 : 210)
  assert.equal(mento, barba ? 345 : 0)
  for (const corna of [0, .6, 1]) {
    const { ossa } = posa({ corna, v: 4, andatura: 'trotto', fase: .36 })
    assert.ok(ossa.every(Number.isFinite))
    if (!baffi) for (let r = 360; r < 372; r += 4) {
      assert.ok(Math.abs(Math.hypot(...ossa.subarray(r, r + 3)) - corna) < 1e-5, nome + ' palco')
    }
  }
  if (P) {
    for (let j = 1; j < F.indici.length; j++) assert.deepEqual(F.indici[j].array, P.indici[j].array)
    assert.ok(F.lod[0] > P.lod[0] && F.lod[0] - P.lod[0] <= 530)
    assert.ok(scarto > 1 && scarto < (baffi ? 11 : 36), nome + ' deformazione ' + scarto)
  }
  console.log(nome, F.lod.join(' / '), P ? '+' + (F.lod[0] - P.lod[0]) + ' vicino, scarto massimo ' + scarto.toFixed(2) + ' mm' : 'OK')
}
