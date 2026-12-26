// La palla di chi gioca e quella che gli amici stringono fra le mani
// nascono dalla stessa superficie. Da vicino si vedono anche i grumi.
import { BufferAttribute, BufferGeometry, Color, Matrix4, MeshStandardMaterial, Vector3 } from 'three'
import { pallaPigiata } from './palle-neve.js'

const neve = new MeshStandardMaterial({ roughness: .88, vertexColors: true })
export function pallaVicina() {
  const g = pallaPigiata(.85), { position: p } = g.attributes
  const punti = [], colori = [], indici = [], mappa = new Map(), id = []
  const chiaro = new Color(0xf6fbff), ombra = new Color(0xb5cfea), c = new Color()
  const v = new Vector3(), n = new Vector3(), u = new Vector3(), w = new Vector3()
  const caso = i => { const x = Math.sin(i * 123.27 + 8.67) * 43758.55; return x - Math.floor(x) }

  // Salda la cucitura e i due poli. Le conche dove hanno stretto le
  // dita restano più fredde anche in luce diffusa.
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const chiave = [v.x, v.y, v.z].map(a => Math.round(a * 1e5)).join(',')
    if (!mappa.has(chiave)) {
      const k = punti.length / 3
      mappa.set(chiave, k)
      const r = v.length()
      v.setLength(.045 * (r + (caso(k) - .5) * .018))
      v.toArray(punti, 3 * k)
      c.copy(chiaro).lerp(ombra, Math.min(.95, Math.max(0, 1.02 - r) * 5 + .12 * caso(k + 31)))
      c.toArray(colori, 3 * k)
    }
    id.push(mappa.get(chiave))
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const a = id[g.index.getX(i)], b = id[g.index.getX(i + 1)], d = id[g.index.getX(i + 2)]
    if (a !== b && b !== d && d !== a) indici.push(a, b, d)
  }

  // Rotture della crosta in rilievo, meno di due millimetri. Ogni
  // cristallo poggia su un vertice della superficie, con base interrata.
  const superficie = punti.length / 3
  for (let i = 0; i < superficie; i++) {
    if (caso(i + 711) > .115) continue
    v.fromArray(punti, i * 3)
    n.copy(v).normalize()
    u.set(0, 1, 0)
    if (Math.abs(n.y) > .9) u.set(1, 0, 0)
    u.cross(n).normalize()
    w.crossVectors(n, u)
    const k = punti.length / 3, r = .00055 + .0013 * caso(i + 17)
    for (let j = 0; j < 5; j++) {
      const a = 1.256637 * j + i
      const t = r * (.67 + .5 * caso(k + j))
      const q = v.clone().addScaledVector(n, -.42 * r).addScaledVector(u, t * Math.cos(a)).addScaledVector(w, t * Math.sin(a))
      q.toArray(punti, (k + j) * 3)
      c.copy(chiaro).lerp(ombra, .38).toArray(colori, (k + j) * 3)
      indici.push(k + j, k + (j + 1) % 5, k + 5)
    }
    v.addScaledVector(n, .74 * r).toArray(punti, (k + 5) * 3)
    chiaro.toArray(colori, (k + 5) * 3)
  }
  const forma = new BufferGeometry()
  forma.setAttribute('position', new BufferAttribute(new Float32Array(punti), 3))
  forma.setAttribute('color', new BufferAttribute(new Float32Array(colori), 3))
  forma.setIndex(indici)
  forma.computeVertexNormals()
  return [[forma, neve, 0, true]]
}

// Il gioco fra amici fuori dal rifugio è solo scenico. Non fa danni e
// non sceglie un bersaglio. Fino a terra usa le stesse istanze delle mani.
const giro = new Matrix4(), posa = new Matrix4()
export class LanciNeve {
  constructor() { this.voli = [] }
  lascia({ cose }, mano, angolo, piano) {
    if (!mano.visto) return false
    const h = cose.prendi('palla')
    if (!h) return false
    const partenza = new Matrix4()
    const { o } = mano.v.maglie.find(m => m.banda === mano.banda)
    o.getMatrixAt(mano.i, partenza)
    const direzione = Math.sin(angolo), avanti = Math.cos(angolo)
    this.voli.push({ h, partenza, piano, t: 0, dx: 6 * direzione, dz: 6 * avanti,
      asse: new Vector3(avanti, 0, -direzione), lontano: mano.banda === 1 })
    cose.metti(h, partenza, 1, mano.banda === 1)
    return true
  }
  passo({ mondo, cose, schizzi }, dt) {
    for (let i = this.voli.length - 1; i >= 0; i--) {
      const q = this.voli[i], t = q.t += dt, e = q.partenza.elements
      const x = e[12] + q.dx * t, z = e[14] + q.dz * t
      const y = e[13] + (2.6 - 4.9 * t) * t
      const terra = mondo.altezza?.(x, z) ?? q.piano
      if (y > terra + .045 && t < 2) {
        giro.makeRotationAxis(q.asse, t * 9)
        posa.multiplyMatrices(giro, q.partenza).setPosition(x, y, z)
        cose.metti(q.h, posa, 1, q.lontano)
        continue
      }
      cose.lascia(q.h)
      this.voli.splice(i, 1)
      if (t >= 2) continue
      for (let k = 0; k < 8; k++) {
        const a = i + k * 2.4, r = .55 + k * .12
        schizzi.butta(x, terra + .015, z, .14 * q.dx + r * Math.cos(a), .45 + (k % 3) * .28,
          .14 * q.dz + r * Math.sin(a), '#f6f9fd', .006 + .002 * (k % 4), terra, .4 + k * .035)
      }
    }
  }
}
