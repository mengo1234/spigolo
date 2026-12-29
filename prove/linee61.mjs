// node prove/linee61.mjs · stesse persone, stessa neve, prima e dopo.
// Il banco usa la selezione di passo e tecnica vera e intercetta i pesi
// della posa prima che raggiungano la GPU. Nessuna scena o texture.
import assert from 'node:assert/strict'
import { AltriSciatori } from '../src/gente-pista.js'
import { Cervello, CARATTERI } from '../src/cervello.js'
import { avanza, curvaA, lato, momento, tecnica } from '../src/tecnica.js'
import { latoSolitario, passoSolitario } from '../src/linee-sciatori.js'

const Q = { w: 30, lunga: 1500, mezza: () => 15, qui: s => [0, -s, 0, -1] }
const G = {
  lista: [], perTerra: [], d: { x: 45, z: -130 }, altezza: (x, z) => .18 * z,
  percorsi: [Q], vestiForma() {}, piede() {}, corpi: { Q: { entra: 1 } },
  muovi(n, c, punta, plow, uovo, altro) { n.aperto = plow + altro.plowD + altro.plowS }
}
G.mente = new Cervello(G)
function persona(tipo, i = 17) {
  const n = { i, indole: tipo, ruolo: 'scia', corpo: { scale: {} } }
  let seme = 1403 * i + 99
  const reale = Math.random
  try {
    Math.random = () => (seme = seme * 16807 % 2147483647) / 2147483647
    AltriSciatori.prototype.parte.call(G, n, 0, 100, CARATTERI[tipo].liv)
  } finally { Math.random = reale }
  return Object.assign(n, { vc: n.v, scarto: 0, x: 0, z: -100, blend: 0 })
}
const media = v => v.reduce((a, b) => a + b, 0) / v.length
const tipi = ['imbranato', 'velocista', 'esperto', 'prudente']
function misura(tipo, adesso) {
  const leggi = adesso ? latoSolitario : lato
  const fasce = [], tempi = [], curve = [], pendenze = [], diagonali = [], aperture = []
  for (let i = 0; i < 36; i++) {
    const n = persona(tipo, i), T = tecnica(n), { amp, onda } = n
    const cap = adesso ? passoSolitario(n, G, G.d, 1 / 60, n.v) : n.v
    n.vc = cap
    let min = Infinity, max = -Infinity, prima, stretta = 0, numero = 0, oblique = 0
    for (n.s = 100; n.s < 500; n.s += .5) {
      const s = n.s, y = leggi(n, G, s), m = momento(n, G), c = curvaA(n, G, s)
      min = Math.min(min, y)
      max = Math.max(max, y)
      assert.ok(Math.abs(y) <= 13.701, 'bordo della pista')
      assert.equal(y, lato(n, G, s))
      assert.equal(n.tec, T)
      assert.equal(n.amp, amp)
      assert.equal(n.onda, onda)
      if (c !== prima) {
        if (prima) {
          assert.equal(c.ya, prima.yb)
          assert.equal(c.ka, prima.kb)
          assert.equal(c.wa, prima.wb)
          assert.equal(c.a, prima.b)
        }
        numero++
        if (Math.abs(c.c - 4.93 * (1 - 2.3 * .22)) < 1e-6) oblique++
        prima = c
      }
      const h = .00001, derivata = (leggi(n, G, s + h) - leggi(n, G, s - h)) / (2 * h)
      assert.ok(Math.abs(derivata - m.storta) < 1e-5, 'il corpo segue la tangente')
      stretta += Math.abs(m.storta)
      if (tipo === 'imbranato') {
        AltriSciatori.prototype.mossa.call(G, n, 10, { curva: Math.sin(m.fase + T.anticipo) * Math.min(1, m.forza * n.v * .16) * Math.min(1, n.vc / 3), plow: 1, meta: 0, forza: m.forza, fase: m.fase, discesa: .18, yaw: Math.PI, tx: 0, tz: -1 })
        aperture.push(n.aperto)
      }
    }
    fasce.push(max - min)
    pendenze.push(stretta / 800)
    tempi.push(cap)
    diagonali.push(oblique / numero)
    curve.push(numero / 4)
  }
  return { fascia: media(fasce), pendenza: media(pendenze), curve100: media(curve), diagonali: media(diagonali), passo: media(tempi), plow: aperture.length ? media(aperture) : 0 }
}
for (const tipo of tipi) {
  const a = misura(tipo, false), b = misura(tipo, true)
  if (tipo === 'imbranato') {
    assert.ok(b.passo < a.passo * .75 && b.fascia > a.fascia + 2 && b.curve100 < a.curve100 * .85)
    assert.ok(b.plow > .85 && b.plow >= a.plow)
  }
  if (tipo === 'velocista') assert.ok(b.fascia > a.fascia * 2 && b.pendenza > a.pendenza * 2 && b.passo === a.passo)
  if (tipo === 'esperto') assert.ok(b.curve100 > a.curve100 * 1.25 && b.fascia < a.fascia * .65)
  if (tipo === 'prudente') assert.ok(b.fascia < a.fascia * .6 && b.passo <= a.passo)
  console.log(tipo, ...Object.keys(a).map(k => k + ' ' + a[k].toFixed(3) + ' → ' + b[k].toFixed(3)))
}

// Un incarico, una compagnia o una tecnica diversa non devono ereditare
// la linea del solitario. Confronto esatto sulla stessa sequenza di curve.
function identica(tipo, extra, ambiente, stessoPasso = true) {
  const H = { ...G, ...ambiente }
  const a = Object.assign(persona(tipo), extra), b = Object.assign(persona(tipo), extra)
  for (let s = 100; s < 240; s += .8) {
    a.s = b.s = s
    assert.equal(latoSolitario(b, H, s), lato(a, H, s))
    if (stessoPasso) assert.equal(passoSolitario(b, H, H.d, .05, b.v), b.v)
  }
}
for (const tipo of tipi) {
  for (const extra of [{ gruppo: {} }, { classe: {} }, { ruolo: 'gruppo' }, { ruolo: 'maestro' },
    { attore: {} }, { recita: {} }, { serve: 'soccorso' }, { soccorso: {} }, { aiuta: 3 },
    { conTe: 4 }, { bimbo: true }, { tavola: true }, { giu: .4 }, { stato: 'arriva' }, { blend: .6 }]) {
    identica(tipo, extra)
  }
}
identica('tranquillo', {})
for (const tipo of ['imbranato', 'velocista']) {
  const n = persona(tipo)
  for (const extra of [{ scolari: {} }, { aLargo: {} }, { davanti: { vivo: true } }, { tieni: 1 }]) {
    identica(tipo, extra, {}, false)
  }
  for (const o of [{ classe: {}, x: 20 }, { giu: 1 }, { stato: 'scia' }, { stato: 'fermo' }]) {
    const lista = Array.from({ length: 10 }, (_, j) => ({ vivo: true, x: -7, z: -111 - 19 * j, ...o }))
    identica(tipo, {}, { lista }, false)
    identica(tipo, {}, { perTerra: lista }, false)
  }
  const d = { x: 1, z: -114 }
  assert.equal(latoSolitario(n, { ...G, d }, 100), lato(persona(tipo), G, 100))
  assert.ok(passoSolitario(n, G, d, 1 / 12, 12) <= 9)
  assert.equal(passoSolitario(n, G, d, 1 / 12, .35), .35)
  identica(tipo, { q: { ...Q, mezza: s => s % 24 < 12 ? 15 : 5 } }, {}, false)
  // Una nuova precedenza non deforma una curva già presa.
  const previsto = latoSolitario(n, G, 110)
  n.scolari = {}
  assert.equal(latoSolitario(n, G, 110), previsto)
  assert.ok(passoSolitario(n, G, G.d, 1 / 60, 12) <= 6)
}

// Partono insieme e con identica fase iniziale. Si contano i cambi di
// direzione reali sul tempo, non i vari semi casuali assegnati alla partenza.
function cambia(tipo, i, passi) {
  const n = persona(tipo, i), cambi = []
  n.fase = 0
  let t = 0, k = 0, segno
  while (t < 45) {
    const dt = passi[k++ % passi.length]
    n.vc = passoSolitario(n, G, G.d, dt, n.v)
    n.x = latoSolitario(n, G, n.s)
    n.z = -n.s
    const m = momento(n, G), lato = Math.sign(m.storta)
    if (segno && lato !== segno) cambi.push(t)
    segno = lato
    n.s += n.vc * avanza(n, dt, m.storta) * dt
    t += dt
  }
  return cambi
}
for (const tipo of tipi) {
  const primi = []
  let errore = 0
  for (let i = 0; i < 16; i++) {
    const a = cambia(tipo, i, [1 / 60])
    primi.push(a[0])
    for (const passi of [[1 / 12], [.015, .068, .012, .027, .09, .04]]) {
      const b = cambia(tipo, i, passi)
      assert.ok(Math.abs(a.length - b.length) <= 1)
      for (let j = 0; j < Math.min(a.length, b.length); j++) errore = Math.max(errore, Math.abs(a[j] - b[j]))
    }
  }
  const gruppi = new Set(primi.map(t => Math.round(t * 15))).size
  console.log(tipo, gruppi, 'tempi diversi al primo cambio su 16, scarto massimo fra frequenze', errore.toFixed(3), 's')
  assert.ok(gruppi >= 7)
  assert.ok(errore < .14)
}
