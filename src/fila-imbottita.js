// Una sola fila ravvicinata, con gli stessi attributi, le stesse pose di
// arrivo e lo stesso materiale di quella istanziata da figuranti.js.
import { BufferGeometry, InstancedBufferAttribute, InstancedMesh } from 'three'
import { modellaSupplemento, officina } from './folla.js'
import { filaSeduta } from './imbarco-npc.js'
import { qualita } from './qualita.js'

const file = new Map()
const sospendi = () => new Promise(r => setTimeout(r, 0))

async function prepara(posti, ordine, luogo, nastro) {
  const chiave = posti + '/' + nastro
  if (file.has(chiave)) return file.get(chiave)
  const crea = async () => {
    const figure = { coda: [], sospeso: [] }
    const { vestito, vestitoPer, CORPI, vesti } = officina
    for (const i of ordine) {
      const n = i * 7 + posti, c = vestito(n).corpo
      const corpo = CORPI[c].bimbo ? 0 : c
      for (const posa of ['coda', 'sospeso']) {
        await sospendi()
        const g = await modellaSupplemento('fila-imbottita', n, posa)
        if (!g) return null
        const o = vesti(g, vestitoPer(n, corpo))
        o.userData.tavola = !!CORPI[corpo].tavola
        figure[posa][n] = o
      }
    }
    await sospendi()
    return filaSeduta({ persona: (posa, n) => figure[posa][n] }, posti, ordine, luogo, nastro)
  }
  const pronta = crea()
  file.set(chiave, pronta)
  return pronta
}

function monta(fig, stampo) {
  const g = new BufferGeometry()
  g.setIndex(stampo.index)
  for (const [k, a] of Object.entries(stampo.attributes)) g.setAttribute(k, a)
  for (const k of ['m0', 'm1', 'm2', 'm3', 'mossa']) g.setAttribute(k, new InstancedBufferAttribute(new Float32Array(4), 4))
  const base = fig.gente[0], o = new InstancedMesh(g, base.material, 1)
  o.customDepthMaterial = base.customDepthMaterial
  o.castShadow = o.receiveShadow = true
  o.frustumCulled = o.visible = false
  fig.gruppo.add(o)
  return o
}

function sposta(dest, src, i, ultimo) {
  dest.copyAt(0, src, i)
  dest.needsUpdate = true
  if (i !== ultimo) src.copyAt(i, src, ultimo)
}

export class FilaImbottita {
  constructor(luogo) { this.luogo = luogo }
  nascondi() { if (this.o) this.o.visible = false }
  aggiorna(fig, x, z) {
    this.nascondi()
    const limite = qualita.nome === 'ultra' ? 5.6 : qualita.nome === 'alta' ? 3.8 : 0
    const base = fig.gente[0]
    if (!limite || !base.count) return
    const m = base.instanceMatrix.array
    let indice = -1, min = (limite + 3) ** 2
    for (let i = 0; i < base.count; i++) {
      if (fig.mosse.getX(i) > .999 || fig.mosse.getZ(i) % 64 < .001) continue
      const n = i * 16
      for (let k = 0; k < fig.centri.length; k++) {
        const a = fig.scarti[k >> 1].array, h = i * 4 + 2 * (k & 1)
        const u = fig.centri[k] + a[h], v = this.luogo[k][1] + (fig.mosse.getY(i) < -90 ? a[h + 1] : -a[h + 1])
        const dx = x - m[n + 12] - m[n] * u - m[n + 8] * v
        const dz = z - m[n + 14] - m[n + 2] * u - m[n + 10] * v
        const d = dx * dx + dz * dz
        if (d < min) { min = d; indice = i }
      }
    }
    if (indice < 0) return
    this.pronta ??= prepara(fig.imp.posti, fig.posti, this.luogo, fig.imp.nastro?.zN)
      .then(g => { if (g) this.o = monta(fig, g) })
      .catch(e => console.warn('[imbarco] resto sulla fila base', e))
    const o = this.o
    if (!o || min > limite * limite) return
    // Compatta la fila base. Il fotogramma successivo la riempie da zero.
    const ultimo = --base.count
    sposta(o.instanceMatrix, base.instanceMatrix, indice, ultimo)
    const a = o.geometry.attributes
    sposta(a.mossa, fig.mosse, indice, ultimo)
    sposta(a.m0, fig.scarti[0], indice, ultimo)
    sposta(a.m1, fig.scarti[1], indice, ultimo)
    sposta(a.m2, fig.scarti[2], indice, ultimo)
    sposta(a.m3, fig.scarti[3], indice, ultimo)
    base.visible = base.count > 0
    o.visible = true
  }
}
