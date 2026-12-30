// Prova del passo su 64 persone già vestite, senza disegno e senza tempi della GPU.
// Stessa camera, 30 Hz e movimenti a tempo di musica. Il riferimento facoltativo viene dal proprio ramo.
// git show c0fb512a:src/persone-ossa.js > prove/uscite/prima-ossa.js
// node prove/cpu-festa.mjs prove/uscite/prima-ossa.js
import { registerHooks } from 'node:module'
import { readFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { Group, PerspectiveCamera, Vector3 } from 'three'
import { strict as assert } from 'node:assert'
registerHooks({ load(url, o, next) {
  const r = next(url, o)
  if (url.endsWith('/src/persone-ossa.js?prima')) return { ...r, source: readFileSync(process.argv[2], 'utf8') }
  if (url.endsWith('/src/persone.js') && !r.source.toString().includes('export class Persona ')) return { ...r, source: r.source.toString() + '\nexport { Persona }\n' }
  return r
} })
const { Persone, Persona, Gruppo, QUALITA } = await import('../src/persone.js')
const attuale = await import('../src/persone-ossa.js')
// FESTA63=1 node prove/cpu-festa.mjs confronta le visite complete e quelle per catena.
const festa63 = process.env.FESTA63 === '1' && (await import('../src/movimenti.js')).MOTO_FESTA
const prima = festa63 ? attuale : process.argv[2] ? await import('../src/persone-ossa.js?prima') : null
if (prima) prima.RITOCCHI.fa = attuale.RITOCCHI.fa
const { caricaCorpi, datiOssa, RIGA } = await import('../src/persone-corpo.js')
const rete = globalThis.fetch
try {
  globalThis.fetch = async f => new Response(await readFile('public' + f))
  await caricaCorpi()
} finally { globalThis.fetch = rete }
const no = () => {}, Q = QUALITA.ultra, caso = Math.random
function folla(modulo) {
  let n = 0
  Math.random = () => (n = (n * 1664525 + 1013904223) >>> 0) / 4294967296
  const P = Object.assign(Object.create(Persone.prototype), {
    Q, mondo: {}, t: 0, lanciNeve: { passo: no }, riparo: { passo: no, gesto: no, pensa: no },
    cose: { guarda: no }, orme: { passo: no, piedi: no }, sfuse: { M: {}, passo: no },
    schizzi: { passo: no }, fumo: { passo: no, sbuffa: no }, ordine: [], conti: [0,0,0,0],
    coda: [], righe: [], costruisci: no
  })
  const G = new Group(), g = new Gruppo(P, { G, nome: 'festa', musica: true })
  g.pronto = true
  g.maglia[2] = {}; g.maglia[3] = {}
  P.gruppi = [g]
  const camera = new PerspectiveCamera(65, 16/9, .1, 200)
  camera.position.set(0, 1.65, 4)
  camera.updateMatrixWorld()
  const eroe = new Vector3(0, 0, 4)
  for (let i = 0; i < 64; i++) {
    const d = { tipo: ['sciatore','montanaro','sciatrice','piumino'][i % 4], fa: ['parla','balla','sta','balla','balla'][i % 5], x: (i % 8) - 3.5, z: -(i >> 3) }
    const p = new Persona(g, d, 17*i + 3)
    Object.setPrototypeOf(p.corpo.posa, modulo.Posa.prototype)
    p.riga = i
    p.resto = 0
    p.maglie = [{ geometry: {}, userData: {} }, { userData: {} }]
    g.gente.push(p)
  }
  return { P, camera, eroe, blocco: datiOssa.slice(), tempi: [], seme: n }
}
const ora = performance.now.bind(performance), cpu = process.threadCpuUsage ?? process.cpuUsage, D = datiOssa.subarray(0, RIGA * 64)
const A = prima && folla(prima), B = folla(attuale)
let tSim = 0
performance.now = () => tSim
function giro(v, j) {
  if (festa63) festa63.prima63 = v === A
  const { P, camera, eroe } = v
  tSim = j * 50 * 1000 / 30
  Math.random = () => (v.seme = (v.seme * 1664525 + 1013904223) >>> 0) / 4294967296
  datiOssa.set(v.blocco)
  const t = cpu()
  for (let i = 0; i < 50; i++) { tSim += 1000 / 30; P.passo(1/30, camera, eroe) }
  const tempo = cpu(t)
  v.tempi.push((tempo.user + tempo.system) / 50000)
  v.blocco.set(datiOssa)
  assert(D.every(Number.isFinite))
}
for (let j = 0; j < (festa63 ? 48 : 12); j++) {
  if (A && !(j % 2)) giro(A, j)
  giro(B, j)
  if (A) {
    if (j % 2) giro(A, j)
    assert.equal(Buffer.compare(Buffer.from(A.blocco.buffer), Buffer.from(B.blocco.buffer)), 0, 'matrici diverse al giro ' + j)
  }
}
if (festa63) festa63.prima63 = true
performance.now = ora
Math.random = caso
for (const v of [A, B]) if (v) {
  const med = v.tempi.slice(festa63 ? 24 : 4).sort((a,b) => a - b), m = med.length / 2
  console.log(v === A ? 'Prima' : 'Attuale', '· 64 presenti, ms CPU per fotogramma', v.tempi.map(x=>+x.toFixed(2)), '· mediana a caldo', ((med[m-1] + med[m])/2).toFixed(2), '· media a caldo', (med.reduce((s,n) => s+n)/med.length).toFixed(2), '· livelli', v.P.conti)
}
if (A) console.log('Le matrici di tutti i presenti coincidono esattamente dopo ogni gruppo di 50 fotogrammi')
// Un gruppo uscito dal campo rientra per intero senza registrare due volte le stesse persone.
const g = B.P.gruppi[0], orma = g.ormaNelMondo
B.P.dopoSpegni(g)
assert.equal(B.P.ordine.length, 0)
for (let i=0; i<2; i++) {
  B.P.passo(1/30, B.camera, B.eroe)
  assert.equal(B.P.ordine.length, 64)
  assert.equal(new Set(B.P.ordine).size, 64)
  assert.equal(g.ormaNelMondo, orma)
}
