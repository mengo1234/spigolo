// node prove/pattini.mjs — sci in divisa e in azione, senza server o renderer.
import assert from 'node:assert/strict'
import { Group, Matrix4, Ray, Triangle, Vector3 } from 'three'
import './figurante-pista.mjs' // carica i dati locali e verifica lo zero delle suole
import { COLORI_DIVISA, CorpiVeri, divisa, puntiDi } from '../src/corpo-vero.js'
import { mosseServizio, P } from '../src/figure-azione.js'
import { cuci, INDICE } from '../src/persone-corpo.js'
import { Posa } from '../src/persone-ossa.js'
import { officina as O } from '../src/folla.js'
import { formaSci } from '../src/attrezzi-grafiche.js'
import { geometriaGente, sceltaGente } from '../src/attrezzi-gente.js'
import { PIEDE } from '../src/scarpe-gente.js'

const V = () => new Vector3(), G = () => new Group(), v = V(), asse = V(), punta = V()
const piedi = [INDICE.L_Foot, INDICE.R_Foot], inversa = new Matrix4()
const mm = x => Number((1000 * x).toFixed(3))
const nomi = Object.fromEntries(Object.entries(P).map(([nome, indice]) => [indice, nome]))
const quote = new Map(), residui = new Map()
const sciPersi = [new Set([P.prono, P.pronoB]), new Set([P.supino, P.supinoB, P.fianco, P.fiancoB, P.seduto])]
let campioni = 0, errore = 0, laterale = 0, controlli = 0, sella = 0, sganci = 0

// I due appoggi sono misurati sui triangoli dello sci vicino realmente usato da CorpiVeri.
// Il raggio parte sotto le ganasce ma sopra la superficie del pattino.
function piano({ sci, tinte }) {
  if (!quote.has(sci)) {
    const { attributes, index } = geometriaGente(sci, 'vicino', tinte, true)
    const t = new Triangle(), r = new Ray(V(), new Vector3(0, -1, 0))
    const misura = z => {
      r.origin.set(0, .063, z)
      let y = -Infinity
      for (let j = 0; j < index.count; j += 3) {
        t.setFromAttributeAndIndices(attributes.position, index.getX(j), index.getX(j + 1), index.getX(j + 2))
        if (r.intersectTriangle(t.a, t.b, t.c, false, v)) y = Math.max(y, v.y)
      }
      return y
    }
    // Il modello da salita ha un solo tampone sotto la punta e il tallone a perni.
    const salita = formaSci(sci).attacco === 'alpinismo'
    const davanti = misura(salita ? .128 : .145), dietro = salita ? null : misura(-.12)
    assert(davanti > .052 && (salita || Math.abs(davanti - dietro) < .00065), sci + ' pattini')
    quote.set(sci, { davanti, dietro })
  }
  return quote.get(sci)
}

function suole(spec, livello, posa) {
  const capi = spec.capi.filter(c => c.n === 'scarponi')
  assert.equal(capi.length, 1)
  const g = cuci([{ ...spec, capi, riga: 0 }], livello)
  const { position, ossa4, pesi4 } = g.attributes
  const punti = piedi.map(osso => {
    const origine = V().fromArray(posa.r, osso * 3), out = []
    for (let i = 0; i < position.count; i++) {
      if (ossa4.getX(i) !== osso || position.getY(i) > .0001) continue
      assert.equal(pesi4.array[4 * i], 255)
      out.push(V().fromBufferAttribute(position, i).sub(origine))
    }
    assert(out.length > 35)
    return out
  })
  g.dispose()
  return punti
}

// Usa la stessa selezione di abiti e mosse di CorpiVeri.sciatore.
function figurante(i, donna, berretto) {
  const c = new CorpiVeri({})
  let abito
  c.veste = (_, chi) => { abito = chi }
  c.sciatore({ i }, O.vestito(i * 5 + 2), { donna, berretto }, [], 3, 1 / 60)
  return abito
}

function verifica(chi, indice) {
  const c = new CorpiVeri({}), spec = chi.spec(), f = chi.mosse
  const o = { spec, mosse: f, X: new Float32Array(f[0].length), P: new Posa(spec.forma, spec.scala), riga: 0,
    g: G(), mix: 1, L: 1, maglie: [{}, {}], sci: [G(), G()], aste: [G(), G()] }
  const n = { ossuto: o, maglie: [{ parent: {} }] }, w = new Float32Array(f.length)
  const sagome = [0, 1].map(l => suole(spec, l, o.P))
  let modello = chi.colori
  if (chi.tingi) {
    // Un corpo riusato cambia gli sci in base al personaggio che li porta in pista.
    figurante((indice + 1) % 9, false, false).tingi(o)
    chi.tingi(o)
    modello = sceltaGente(indice * 5 + 2)
    for (const s of o.sci) assert.equal(s.geometry, geometriaGente(modello.sci, 'vicino', {}, true))
  }
  const { davanti, dietro } = piano(modello)

  function misura(mossa, distanza, da = mossa, u = 1) {
    w.fill(0); w[da] = 1 - u; w[mossa] += u
    c.veste(n, chi, w, distanza, 1 / 60)
    assert.equal(o.L, distanza < 5 ? 0 : 1)
    assert(o.P.P.every(Number.isFinite) && o.P.R.every(Number.isFinite))
    if (u === 1 && (mossa === P.supino || mossa === P.seduto)) {
      o.P.punto(v, INDICE.Pelvis)
      assert(Math.abs(v.y - o.X[1]) < .003, chi.nome + ' bacino sollevato durante la caduta ' + mm(v.y - o.X[1]))
    }
    const moto = mossa === P.guida || mossa === P.passeggero
    for (const [j, osso] of piedi.entries()) {
      const ski = o.sci[j], nome = chi.nome + ' ' + modello.sci + ' ' + nomi[mossa] + ' ' + j
      ski.updateMatrix()
      inversa.copy(ski.matrix).invert()
      // La motoslitta porta gli sci di lato. Le suole devono restare alla quota originaria.
      if (moto) {
        o.P.punto(v, osso, 0, -o.P.L.caviglia, 0)
        assert(Math.abs(v.y - .38) < .0005, nome + ' predellino a ' + mm(v.y))
        assert(v.applyMatrix4(inversa).length() > .5, nome + ' sci nella rastrelliera')
        sella++
        continue
      }

      // Anche a metà curva e nelle cadute il piede resta agganciato,
      // tranne negli sganci previsti dalla mossa.
      if (u < 1 || (mossa >= P.indietro && mossa <= P.seduto)) {
        o.P.punto(v, osso, 0, -o.P.L.caviglia, 0)
        v.applyMatrix4(inversa)
        if (u < 1 && (sciPersi[j].has(da) || sciPersi[j].has(mossa))) continue // sta sganciando
        if (sciPersi[j].has(mossa)) {
          assert(v.length() > .3, nome + ' sci sganciato')
          sganci++
        } else {
          assert(Math.hypot(v.x, v.y - davanti, v.z + .03) < .0005, nome + ' sgancio involontario')
          const key = u < 1 ? 'curva interpolata' : nomi[mossa]
          residui.set(key, Math.max(residui.get(key) ?? 0, Math.abs(v.y - davanti)))
        }
        continue
      }

      // L'asse della suola segue la direzione dello sci. La sagoma dei due bordi è asimmetrica.
      o.P.punto(v, osso, 0, 0, 0)
      const angolo = j ? -PIEDE.gira : PIEDE.gira
      o.P.punto(punta, osso, .188 * Math.sin(angolo), 0, .188 * Math.cos(angolo))
      asse.copy(punta).applyMatrix4(inversa).sub(v.applyMatrix4(inversa))
      laterale = Math.max(laterale, Math.abs(asse.x))
      assert(asse.z > .17 && Math.abs(asse.x) < .0001, nome + ' disassato di ' + mm(asse.x) + ' mm')
      let z0 = Infinity, z1 = -Infinity
      for (const p of sagome[o.L][j]) {
        o.P.punto(v, osso, p.x, p.y, p.z)
        v.applyMatrix4(inversa)
        z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z)
        errore = Math.max(errore, Math.abs(v.y - davanti))
        assert(Math.abs(v.y - davanti) < .0005 && (dietro === null || Math.abs(v.y - dietro) < .0007), nome + ' suola')
        campioni++
      }
      assert(z0 < -.12 && z1 > .145, nome + ' punta o tacco fuori piastra')
      controlli++
    }
  }

  for (const d of [3, 10]) {
    for (let j = 0; j < f.length; j++) misura(j, d)
    for (let i = 1; i < 10; i++) {
      misura(P.destra, d, P.sci, i / 10)
      misura(P.sinistra, d, P.destra, i / 10)
      misura(P.voloI, d, P.indietro, i / 10)
      misura(P.supino, d, P.voloI, i / 10)
      misura(P.prono, d, P.voloA, i / 10)
      misura(P.seduto, d, P.fiancoB, i / 10)
    }
  }

  // Nel passaggio dal corpo leggero al corpo vicino resta invisibile l'attrezzatura persa:
  // tutti e due gli sci (urti.js li lancia entrambi) e il bastoncino destro.
  n.azione = { perso: { sci: true, asta: true } }
  c.veste(n, chi, w, 3, 1 / 60)
  assert(!o.sci[0].visible && !o.sci[1].visible && o.aste[0].visible && !o.aste[1].visible)
}

const mosse = puntiDi(mosseServizio())
for (const seme of [5, 12, 23]) verifica({ nome: 'divisa' + seme, colori: COLORI_DIVISA, spec: divisa(seme), mosse })
for (let i = 0; i < 9; i++) verifica(figurante(i, Boolean(i % 2), Boolean(i & 2)), i)
assert.equal(quote.size, 9)
console.log(controlli, 'appoggi,', campioni, 'vertici,', sganci, 'sganci,', sella, 'verifiche in sella. Massimi in mm, verticale', mm(errore), 'laterale sulla punta', mm(laterale))
console.log('Scarti residui delle pose in mm', Object.fromEntries([...residui].map(([k, d]) => [k, mm(d)])))
