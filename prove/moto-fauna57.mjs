// node prove/moto-fauna57.mjs [copia precedente per sole misure]
// DATI indica un checkout con public/animali nel caso di una copia sparsa.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { officina } from './animali-officina.mjs'
import { fauna57 } from './fauna57-copione.js'

const prima = process.argv[2]
const { Animali } = await import(pathToFileURL(resolve(prima || '.', 'src/animali.js')))
const { carica, TERRA } = await officina(process.env.DATI || prima || '.')
const misti = [.016, .049, .032, .012, .090, .040, .019, .016, .057, .024]
const tempi = (fps, i) => fps === 'misti' ? misti[i % misti.length] : 1 / fps
const angolo = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI
const cifra = a => +a.toFixed(3)
const cambia = t => 5 + 235 * (.5 - .5 * Math.cos(t * Math.PI / 7.5))

async function misura(nome, fps, metri, durata = 30) {
  const { b, C, passo } = fauna57(Animali, await carica(nome), nome, metri)
  const M = new Float32Array(384), precedente = M.slice(), locale = C.P.slice()
  // Posizioni dei giunti in metri rispetto alla radice, tolta anche la rotta.
  function articolazioni() {
    const s = Math.sin(C.rotta), c = Math.cos(C.rotta)
    let picco = 0
    for (let i = 0; i < 31 * 3; i += 3) {
      const dx = C.P[i] - C.x, dz = C.P[i + 2] - C.z
      const x = c * dx - s * dz, y = C.P[i + 1] - C.y, z = s * dx + c * dz
      picco = Math.max(picco, Math.hypot(x - locale[i], y - locale[i + 1], z - locale[i + 2]))
      locale[i] = x; locale[i + 1] = y; locale[i + 2] = z
    }
    return picco
  }
  for (let i = 0; i < 60; i++) passo(1 / 60, metri || cambia(0))
  articolazioni(); C.scrivi(M, 0, 0, 0, 0)
  let n = 0, ferme = 0, radice = 0, sterzo = 0, ossa = 0, ritardo = 0, fermeLocali = 0
  const t0 = C.t
  for (let t = 0; t < durata - 1e-8;) {
    const dt = Math.min(durata - t, tempi(fps, n)), x = C.x, y = C.y, z = C.z, r = C.rotta
    precedente.set(M)
    passo(dt, metri || cambia(t))
    C.scrivi(M, 0, 0, 0, 0)
    if (M.every((v, i) => v === precedente[i])) ferme++
    const movimento = articolazioni()
    if (movimento < 1e-6) fermeLocali++
    ossa = Math.max(ossa, movimento)
    radice = Math.max(radice, Math.hypot(C.x - x, C.y - y, C.z - z))
    sterzo = Math.max(sterzo, angolo(C.rotta - r))
    ritardo = Math.max(ritardo, Math.hypot(C.x - b.x, C.y - b.y, C.z - b.z), angolo(C.rotta - b.rotta))
    t += dt; n++
  }
  const esito = { nome, fps, metri: metri || '5→240→5', n, ferme, fermeLocali, radice: cifra(radice), gradi: cifra(sterzo), ossaCm: cifra(100 * ossa), secondi: cifra(C.t - t0) }
  assert.ok(M.every(Number.isFinite) && Number.isFinite(ossa))
  if (!prima) {
    assert.equal(ferme + fermeLocali, 0, JSON.stringify(esito))
    assert.ok(ritardo < 1e-6 && Math.abs(C.t - t0 - durata) < 1e-7, JSON.stringify(esito))
  }
  return esito
}

const risultati = []
for (const nome of ['cervo', 'aquila']) for (const fps of [60, 12, 'misti']) {
  let riferimento
  for (const d of [5, 20, 60, 150, 0]) {
    const r = await misura(nome, fps, d)
    risultati.push(r)
    riferimento ??= r
    if (!prima) assert.deepEqual({ ...r, metri: 5 }, riferimento)
  }
}
console.table(risultati)
if (!prima) {
  for (const nome of [...TERRA, 'gracchio']) await misura(nome, 'misti', 0, 15)
  console.log('Tutte le specie, passaggi di distanza a intervalli irregolari verificati')
}

// Usa anche il vero test di vista di disegna. Nessun rasterizzatore.
async function rientro() {
  const { A, b, C, passo } = fauna57(Animali, await carica('cervo'), 'cervo', 150)
  let visto, rinviati = 0, orme = 0, ormeFuori = 0
  const niente = () => {}
  Object.assign(A, {
    attivo: true, vivi: [b], uccelli: [], ombre: { comincia: niente, animale: niente, finisci: niente },
    boccone: {}, luceNeve: {}, tracce: { aggiorna: niente, metti: () => { orme++ } },
    disegno: { U: {}, comincia: niente, metti: (X, corpo) => { visto = corpo.z }, finisci: niente }
  })
  const camera = { position: {}, matrixWorld: { elements: new Float32Array(16) } }
  for (let i = 0; i < 660; i++) {
    // Alla ripresa, ogni tanto, arriva subito un quadro lungo.
    const dt = i % 31 === 9 ? .1 : i < 300 ? 1 / 60 : tempi('misti', i)
    const davanti = i % 31 >= 9, d = i < 400 ? 150 : 60, inCorsa = i < 150 || i >= 300
    passo(dt, d, inCorsa ? b.S.corre : 0)
    camera.position = { x: b.x + d, z: b.z, y: b.y }; camera.matrixWorld.elements[8] = davanti ? 1 : -1
    visto = null; A.disegna(camera, A.t)
    rinviati += b.senza > 0
    if (d >= 75) ormeFuori = orme
    assert.ok(Math.abs(A.t - C.t - b.senza) < 1e-7)
    if (!davanti) assert.equal(visto, null)
    else { assert.equal(visto, b.z); assert.equal(C.x, b.x); assert.equal(C.rotta, b.rotta) }
    if (d < 75) assert.equal(b.senza, 0)
  }
  assert.ok(rinviati > 0 && ormeFuori === 0 && orme > 0)
  b.fuoriVista = true
  passo(1 / 60)
  assert.ok(b.senza > 0 && C.z !== b.z)
  A.crolla(b, 0, 0)
  assert.equal(C.z, b.z)
  assert.equal(C.x, b.x)
  assert.equal(b.senza, 0)
  assert.ok(b.crollo)
  console.log('Sosta, ripartenza, orme, rientro e caduta ok. Pose risparmiate fuori campo', rinviati)
}
if (!prima) await rientro()

// Limite massimo di quadrupedi contemporanei del gioco. Tempo CPU di
// uno() su piano, senza disegno né ricerca del percorso. Anche il numero
// di richieste di altezza è significativo: sulla montagna non sono gratis.
const X = await carica('cervo')
const mandria = Array.from({ length: 46 }, (_, i) => fauna57(Animali, X, 'cervo', 150, i))
for (const inCampo of [46, 0, 12, 46]) {
  const ms = []
  let quote = 0
  for (const [i, { A, b }] of mandria.entries()) {
    b.fuoriVista = i >= inCampo
    A.suolo = () => { quote++; return 0 }
  }
  for (let k = 0; k < 360; k++) {
    if (k === 120) quote = 0
    const t = performance.now()
    for (const q of mandria) q.passo(1 / 60)
    if (k >= 120) ms.push(performance.now() - t)
  }
  ms.sort((a, b) => a - b)
  console.log('Cervi visibili', inCampo, 'su 46, ms mediani', cifra(ms[120]), 'quote/quadro', Math.round(quote / 240))
}
