// I canederli sul piatto della terrazza e il pezzo che si separa con il
// coltello. Stessa pasta di pane, prezzemolo e speck del servizio di cibi.js,
// qui in una sola maglia colorata ai vertici per tutte le persone.
import { Color, Float32BufferAttribute, IcosahedronGeometry, Matrix4, Vector3 } from 'three'
import { liscio } from './movimenti.js'

export function impasto(tipo) {
  const pezzo = tipo === 'boccone', intero = tipo === 'intero'
  const g = new IcosahedronGeometry(1, pezzo ? 2 : 5), p = g.attributes.position, n = g.attributes.normal
  const pane = new Color(intero ? '#b8782f' : '#c98a3e'), mollica = new Color('#f3d9a4'), tinta = new Color()
  const speck = new Color('#9c3a2c'), prezzemolo = new Color('#4f8028')
  const passo = pezzo ? 13 : 17
  const vertici = p.count + 3 * Math.ceil(p.count / (3 * passo))
  const dati = () => new Float32BufferAttribute(new Float32Array(vertici * 3), 3)
  const pos = dati(), norm = dati(), colori = dati()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const a = Math.sin(17*x + 23*y + 33*z + (intero ? 2 : 0)), b = Math.cos(37*x - 13*y + 19*z + (intero ? 3 : 0))
    // Incavo rivolto verso la mano destra. Sul boccone la faccia di
    // taglio è all'estremità che guarda verso la punta dei rebbi.
    const taglio = intero ? 0 : pezzo ? liscio(.42, .88, x) : liscio(.74, .988, -.48*x + .806*y - .342*z)
    const r = 1 + .048*a + .037*b
    if (pezzo) pos.setXYZ(i, .017 * r * Math.min(.61, x), .0152 * r * y, .014 * r * z)
    else {
      const q = .034 * r * (1 - .41 * taglio)
      pos.setXYZ(i, (intero ? .026 : -.038) + x*q, .030 + y*q*.82, (intero ? .038 : .012) + z*q)
    }
    tinta.copy(pane).lerp(mollica, .24 + .2*b + .49*taglio)
    colori.setXYZ(i, tinta.r, tinta.g, tinta.b)
  }
  // Ammorbidisci la crosta. Le piccole foglie e i pezzetti di speck
  // poggiano sui triangoli deformati, anche sul piano del taglio.
  const a = new Vector3(), b = new Vector3(), c = new Vector3(), centro = new Vector3(), normale = new Vector3()
  let j = p.count
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(pos, i)
    b.fromBufferAttribute(pos, i+1)
    c.fromBufferAttribute(pos, i+2)
    centro.copy(a).add(b).add(c).multiplyScalar(1/3)
    normale.subVectors(b,a).cross(c.sub(a)).normalize()
    for (let k = i; k < i+3; k++) {
      a.fromBufferAttribute(n,k)
      a.lerp(normale, a.dot(normale) < .75 ? .69 : pezzo ? .26 : .16).normalize()
      norm.setXYZ(k, a.x, a.y, a.z)
    }
    if (i % (3 * passo)) continue
    const colore = (j + (intero ? 2 : 0)) % 4 < 2 ? prezzemolo : speck
    for (let k = i; k < i+3; k++) {
      a.fromBufferAttribute(pos,k).lerp(centro, k === i ? pezzo ? .49 : -.25 : pezzo ? .76 : .12).addScaledVector(normale, .00022)
      pos.setXYZ(j, a.x, a.y, a.z)
      norm.setXYZ(j, normale.x, normale.y, normale.z)
      colori.setXYZ(j++, colore.r, colore.g, colore.b)
    }
  }
  g.setAttribute('position', pos)
  g.setAttribute('normal', norm)
  g.setAttribute('color', colori)
  g.deleteAttribute('uv')
  return g
}

// Nessun orologio indipendente. Anche dopo aver saltato una posa il boccone
// usa la fase del taglio e la matrice della forchetta già risolta dalla mano.
const posa = new Matrix4(), bocca = new Vector3()
export function serviBoccone(cose, p, posata) {
  const u = p.m.fasePasto
  if (!(u > .14 && u < .535) || p.dist > 9 || p.m.fa !== 'mangia' || p.rif.stato !== 'festa') {
    if (p.boccone) cose.nascondi(p.boccone)
    return
  }
  if (!p.boccone) {
    const h = cose.prendi('boccone')
    if (!h) return
    // Come gli altri accessori X, segue l'uscita di scena e viene
    // restituito alla vasca allo spegnimento del gruppo.
    p.cose.push({ lato: 'X', tipo: 'boccone', h })
    p.boccone = h
  }
  // Il pezzo emerge dalla cavità durante il taglio. La lama fa ancora
  // presa quando il boccone si assesta sulla curva interna dei rebbi.
  const stacco = liscio(.14, .256, u), labbra = liscio(.455, .484, u)
  const morso = liscio(.49, .535, u)
  const x = .111 - .019 * stacco + .013 * labbra, z = .0024 - .0084 * stacco + .006 * labbra
  posa.copy(posata)
  const e = posa.elements
  for (let i = 0; i < 3; i++) e[12+i] += e[i] * x + e[8+i] * z
  if (morso) {
    p.corpo.posa.punto(bocca, 'Labbro')
    // Le labbra trattengono il boccone quando il polso si rilassa.
    e[12] += (bocca.x - e[12]) * morso
    e[13] += (bocca.y - e[13]) * morso
    e[14] += (bocca.z - e[14]) * morso
  }
  // La matrice del palmo destro è riflessa. Raddrizzarla prima di
  // inviarla all'InstancedMesh evita di mostrare le facce interne.
  const r = (.52 + .48 * stacco) * (1 - morso)
  for (let i = 0; i < 3; i++) {
    e[i] *= r
    e[4+i] *= -r
    e[8+i] *= r * (1 - .25 * labbra)
  }
  posa.premultiply(p.gruppo.G.matrixWorld)
  cose.metti(p.boccone, posa)
}
