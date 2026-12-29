// Esporta per Blender la maglia composta dal gioco, con le matrici attuali delle ossa.
import { writeFileSync, mkdirSync } from 'node:fs'
import { Vector3, Color } from 'three'
import { cuci, datiOssa as D } from '../src/persone-corpo.js'
import { Cantiere, materiali, tavolo } from '../src/edile.js'

const V = () => new Vector3(), a = V(), b = V(), v = V(), p = V(), h = V()
const dot = (k, u) => D[k] * u.x + D[k + 1] * u.y + D[k + 2] * u.z
const arrotonda = x => Math.round(x * 1e6) / 1e6
const coord = v => [v.x, -v.z, v.y].map(arrotonda)
const scena = { birra: [], pesante: [] }
export function scatto(nome, spec, x, z) {
  const oggetti = nome.startsWith('Rat') && x < 0 ? scena.birra : nome === 'Kalcheralm' && x > 0 && z < 0 ? scena.pesante : null
  if (!oggetti) return
  const tavola = new Map(spec.tinte.map(([k, c]) => [k, c]))
  const capi = spec.capi.filter(c => ['calzoni', 'scarponi', 'pedule', 'giacca', 'piumino', 'maglione'].includes(c.n))
  const mod = cuci([{ ...spec, capi, riga: 0 }], 0)
  const { position: A, normal: N, chi: U, pesi4: F, ossa4: O } = mod.attributes
  const punti = [], normali = [], indici = [], colori = [], facce = []
  for (let i = 0; i < A.count; i++) {
    p.fromBufferAttribute(A, i)
    h.fromBufferAttribute(N, i)
    a.setScalar(0); b.setScalar(0)
    for (let j = 0; j < 4; j++) {
      const k = O.getComponent(i, j) * 12, f = F.getComponent(i, j)
      if (!f) continue
      a.addScaledVector(v.set(dot(k,p)+D[k+3],dot(k+4,p)+D[k+7],dot(k+8,p)+D[k+11]),f)
      b.addScaledVector(v.set(dot(k,h),dot(k+4,h),dot(k+8,h)),f)
    }
    a.x -= x; a.z -= z
    colori.push(new Color(tavola.get(U.getX(i)) ?? 0x101112).toArray().map(arrotonda))
    punti.push(coord(a)); normali.push(coord(b.normalize()))
  }
  for (let j = 0; j < mod.index.count; j += 3) {
    const ia = mod.index.getX(j), t = U.getX(ia)
    facce.push([ia, mod.index.getX(j+1), mod.index.getX(j+2)])
    indici.push(t < 30 ? 3 : t === 34 ? 2 : t === 33 ? 1 : 0)
  }
  oggetti.push({ punti, normali, facce, colori, indici })
}

export function salva(prima) {
  mkdirSync('prove/uscite', { recursive: true })
  for (const [tipo, oggetti] of Object.entries(scena)) {
    const c = new Cantiere(), m = materiali(), birra = tipo === 'birra'
    c.fini = 2
    tavolo(c, m, { x: 0, y: 0, z: 0, tipo, gente: 0 })
    for (let i = -18; i <= 18; i++) c.asta([i * .145, -.022, -3], [i * .145, -.022, 3], .141, .044, m.mieleP)
    for (const { v } of c.chiudi().maglie) {
      const punti = [], normali = [], indici = [], colori = [], facce = []
      for (let k = 0; k < v.length; k += 13) {
        const j = punti.length
        if (!(j % 3)) {
          facce.push([j, j + 1, j + 2])
          indici.push(3)
        }
        punti.push(coord(a.fromArray(v, k)))
        normali.push(coord(b.fromArray(v, k + 3)))
        colori.push(Array.from(v.slice(k + 8, k + 11), arrotonda))
      }
      oggetti.push({ punti, normali, facce, colori, indici })
    }
    const centro = coord(birra ? V().set(.61,.185,.06) : V().set(.64,.205,.28))
    const camera = coord(birra ? V().set(1.34,.235,-.05) : V().set(1.32,.225,-.10))
    writeFileSync('prove/uscite/panca-' + (prima ? 'prima-' : 'dopo-') + tipo + '.json', JSON.stringify({ oggetti, centro, camera }))
  }
}
