// Il riferimento passa dalla caviglia al centro del sedile in accosta().
// La mano e ciò che stringe proseguono nello stesso spazio del tavolo.
import { accosta } from './prendi-posto.js'
import { AZIONI, B, liscio, tieni } from './movimenti.js'
import { gestoTavola } from './gesto-tavola.js'
import { gestoSorso, presaBicchiere } from './gesto-sorso.js'

function preparazione(p) {
  const { m } = p
  let mani = 0, vetro
  for (const q of p.cose ?? []) {
    if (q.persa || q.via || q.sfusa || q.lato !== 'L' && q.lato !== 'R') continue
    const i = q.lato === 'R' ? 1 : 0
    if (m.fa === 'mangia' && q.tipo === (i ? 'forchetta' : 'coltello')) mani |= 1 << i
    else if (i === m.bicchiere && (m.fa === 'parla' || m.fa === 'beve' || m.fa === 'canta')) {
      vetro = presaBicchiere(q.tipo)
      if (vetro) mani |= 1 << i
    }
  }
  if (!mani) return
  m.fasePasto = 0
  return { mani, vetro, attesa: 0, seduto: false, passo: 0, t: 0 }
}

const presa = new Float32Array(14)
function reggi(c, i, q, canta, k) {
  const s = i ? -1 : 1, o = i ? B.R : B.L, T = c.T
  const y = Math.max(1.11, .96 / c.k)
  // Il gomito prima si chiude, poi avanza. Sul tavolo stretto il
  // coltello lungo raggiungerebbe il bordo prima del polso.
  const z = .014 + .156 * liscio(.16, .40, q.attesa) + q.passo / c.k
  if (k) for (let j = 0; j < 14; j++) presa[j] = T[o+j]
  if (!q.vetro) {
    // Impugnatura già serrata, rebbi e punta leggermente verso l'alto.
    c.mano(i, s * .245, y, z, 1)
    c.palmo(i, -s * .52, .04, .85, i ? .17 : -1, i ? -1 : -.14, -.24)
    c.dita(i, .72, .73)
    c.gomito(i, s, -.7, -.3)
  } else {
    if (canta) tieni(c, i, s * .22, y, z, 0, 1)
    else {
      c.mano(i, s * .23, y, z, 1)
      c.palmo(i, -s * .37, 0, .929, -s * .929, 0, -.37)
      c.gomito(i, s * .72, -1, -.36)
    }
    c.dita(i, q.vetro.dita, q.vetro.pollice)
  }
  if (k) for (let j = 0; j < 14; j++) T[o+j] += k * (presa[j] - T[o+j])
}

export function rientroTavola(p, dt) {
  const { corpo: c, m, t } = p
  let q = p.arrivoTavola
  if (!q || p.rientra > 0 && (q.seduto || t - q.ultimo > .48)) q = p.arrivoTavola = preparazione(p)
  if (!q) {
    if (!accosta(p, dt)) return false
    AZIONI.cammina(c, t, m)
    return true
  }
  q.ultimo = t
  if (!q.seduto) {
    // Prima porta gli oggetti sopra il bordo. Resta in presa anche durante
    // il passo e la rotazione della panca, quando di solito le mani oscillano.
    q.attesa += dt
    if (q.attesa < .37) {
      c.vx = c.vz = 0
      AZIONI.sta(c, t, m)
    } else {
      const x = c.x, z = c.z
      if (accosta(p, dt)) AZIONI.cammina(c, t, m)
      else {
        q.seduto = true
        m.daTavola = t
        q.passo = (x-c.x)*Math.sin(c.giro) + (z-c.z)*Math.cos(c.giro)
        for (let i = 0; i < 2; i++) if (q.mani & 1 << i) {
          const o = (i ? B.R : B.L) + 2
          c.X[o] += q.passo / c.k
          c.A1[o] += q.passo / c.k
          c.A2[o] += q.passo / c.k
        }
      }
    }
  }
  let k = 0
  if (q.seduto) {
    c.vx = c.vz = 0
    if (m.fa === 'mangia') gestoTavola(c, t, m)
    else if (m.fa === 'canta') AZIONI.siede(c, t, m)
    else gestoSorso(c, t, m, p)
    k = liscio(.1, .88, q.t)
    q.t += dt
    if (k >= 1) { p.arrivoTavola = null; return true }
  }
  for (let i = 0; i < 2; i++) if (q.mani & 1 << i) reggi(c, i, q, m.fa === 'canta', k)
  return true
}
