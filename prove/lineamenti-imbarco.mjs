// node prove/lineamenti-imbarco.mjs — usa le stesse giacche di POSTI_CABINA.
// Verifica gli otto fotogrammi senza caricare la tela dell'atlante.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { modella, sarto, officina } from '../src/folla.js'

const { viso, capelli, casco, maschera, berretto, sciarpa } = sarto.PARTE
const testa = new Set([viso, capelli, casco, maschera, berretto, sciarpa])
const P = new Vector3(), Q = new Vector3()
function leggi(g, i, t, p) {
  p.fromBufferAttribute(g.attributes.position, i)
  if (t) p.add(Q.fromBufferAttribute(g.morphAttributes.position[t - 1], i))
  return p
}
let memoria = 0
for (const n of [1, 3, 4, 6]) {
  const base = modella('imbarco', n, 1)
  const g = modella('imbarco', n, 'vicino'), p = sarto.vestito(n), C = officina.CORPI[p.corpo]
  const vestita = officina.vesti(g, p), Z = g.userData.zone
  const zona = i => Z[i] >> 6, indici = Array.from(g.index.array)
  const inVista = indici.filter(i => testa.has(zona(i)))
  // Le facce senza tessuto saltano la lettura del bianco sull'atlante.
  // Il segnale nello shader è piatto, quindi deve valere su tutta la faccia.
  for (const modello of [base, vestita]) {
    const { uv } = modello.attributes, f = modello.index.array
    const bianco = i => uv.getX(i) === sarto.BIANCO[0] && uv.getY(i) === sarto.BIANCO[1]
    let piene = 0
    for (let i = 0; i < f.length; i += 3) {
      const uniforme = bianco(f[i])
      assert.ok(bianco(f[i+1]) === uniforme && bianco(f[i+2]) === uniforme, 'pezza mista')
      if (uniforme) piene++
    }
    assert.ok(piene && piene < f.length / 3)
  }
  const limite = base.attributes.position.count
  assert.ok(inVista.length && inVista.every(i => i >= limite && i < Z.length))
  const nuovi = [...new Set(inVista)]
  assert.ok(inVista.length / 3 <= 5600)
  assert.ok(nuovi.some(i => zona(i) === (C.berretto ? berretto : casco)))
  assert.equal(g.morphAttributes.position.length, 7)
  assert.equal(g.morphAttributes.normal.length, 7)
  for (const [nome, attr] of Object.entries(base.attributes)) {
    const a = g.attributes[nome]
    assert.deepEqual(a.array.subarray(0, attr.array.length), attr.array, 'riferimenti della presa, ' + nome)
  }
  for (const a of [...Object.values(vestita.attributes), ...g.morphAttributes.normal, ...g.morphAttributes.position])
    assert.ok(a.count === Z.length && a.array.every(Number.isFinite))

  // La fascia del collo segue anche il petto. Solo il viso, le ciocche e
  // i copricapi devono rimanere rigidi rispetto ai riferimenti originali.
  const pelle = nuovi.filter(i => zona(i) === viso)
  const faccia = new Set(pelle.slice(0, -33))
  const solidali = nuovi.filter(i => zona(i) !== viso || faccia.has(i))
  const originale = base.userData.zone.map((z, i) => (z >> 6) === viso ? i : -1).filter(i => i >= 0)
  assert.equal(originale.length, 84)
  let errore = 0
  for (const k of [0, 7, 27, 38, 55]) {
    const a = originale[k], centro = leggi(g, a, 0, new Vector3())
    const raggi = solidali.map(i => centro.distanceTo(leggi(g, i, 0, P)))
    for (let t = 1; t <= 7; t++) {
      leggi(g, a, t, centro)
      for (let j = 0; j < solidali.length; j++)
        errore = Math.max(errore, Math.abs(raggi[j] - centro.distanceTo(leggi(g, solidali[j], t, P))))
    }
  }
  assert.ok(errore < 2e-6, 'la testa scivola rispetto all’ancora, ' + errore + ' m')

  // Iride e forma devono coincidere in tutti e quattro i ritagli.
  const uv = vestita.attributes.uv, occhi = []
  for (const sx of [441, 583]) {
    let minimo = Infinity, punto
    for (const i of faccia) {
      const dx = (uv.getX(i) - .25 * p.viso) * 4 * 656 + 184 - sx
      const dy = (1 - uv.getY(i)) * 6 * 600 + 70 - 291
      const d = Math.hypot(dx, dy)
      if (d < minimo) { minimo = d; punto = i }
    }
    assert.ok(minimo < .1)
    occhi.push(leggi(g, punto, 0, new Vector3()))
  }
  const distanza = occhi[0].distanceTo(occhi[1])
  assert.ok(distanza > .060 && distanza < .074)
  const chioma = nuovi.filter(i => zona(i) === capelli)
  assert.ok(chioma.length > 150)
  if (C.capelli) assert.ok(new Set(chioma.map(i => Z[i])).size >= 5)
  const perVertice = [...Object.values(vestita.attributes), ...g.morphAttributes.normal, ...g.morphAttributes.position]
    .reduce((n, a) => n + a.itemSize * a.array.BYTES_PER_ELEMENT, 0)
  const byte = nuovi.length * perVertice + inVista.length * g.index.array.BYTES_PER_ELEMENT
  memoria += byte
  console.log(n, nuovi.length, 'vertici,', inVista.length / 3, 'triangoli,', Math.round(byte / 1024),
    'KiB, errore massimo', (errore * 1000).toFixed(5), 'mm')
}
assert.ok(memoria < 3 * 1024 * 1024)
console.log('Quattro teste vicine,', Math.round(memoria / 1024), 'KiB con le sette deformazioni.')
