// Le stesse mani di chi scia, svuotate e posate sul tavolo una volta sola.
// Come sui guanti leggeri della terrazza le dita puntano verso +z.
import * as THREE from 'three'
import { APERTA, carica, Mano, stoffa } from './mani.js'

// Colore, filo, apertura, distanza dal centro, scarto lungo il tavolo, angoli sinistro e destro.
const PAIA = {
  guanti0: [0x17191e, 0xee722f, .32, .071, .014, -.06, .016],
  guanti1: [0x821f2a, 0xe7d3b3, .46, .060, -.012, .065, -.109],
  guanti2: [0x203e58, 0x80b6c1, .23, .071, .008, -.018, .068],
}
const morbido = THREE.MathUtils.smoothstep

function tessuto(colore, filo) {
  const m = stoffa(new THREE.MeshStandardMaterial({ color: colore }), { value: 0 }, filo)
  const vesti = m.onBeforeCompile
  m.onBeforeCompile = q => {
    vesti(q)
    // Il materiale della mano disegna cuciture e rinforzi nello spazio di
    // riposo. Anche dopo aver tolto le ossa deve conoscere quelle coordinate.
    q.vertexShader = q.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 taglio, versoTrama;')
      .replace('vPz=position;', 'vPz=taglio*.2;')
      .replace('vNoR=normal;', 'vNoR=versoTrama;')
  }
  m.customProgramCacheKey = () => 'guanti-posati'
  return m
}

function prepara(lato, mat, apertura) {
  const mano = new Mano(lato, 'guanto', mat, 1)
  const posa = APERTA.map((a, i) => i < 12 ? a * (apertura + .055 * lato) : a)
  posa[12] += 2.4 * apertura
  posa[15] -= 3 * apertura
  mano.metti(posa)
  mano.polso.position.copy(mano.base.position)
  mano.polso.updateMatrixWorld(true)
  mano.gruppo.updateMatrixWorld(true)
  return [mano.maglia, mano.manica]
}

// Il modello leggero resta visibile mentre si piega quello vicino. Si cede
// il controllo al browser anche durante il calcolo della posa dei vertici.
const pausa = () => globalThis.scheduler?.yield?.() ?? new Promise(r => setTimeout(r, 0))

async function coppia([colore, filo, apertura, distanza, scarto, giroS, giroD]) {
  const mat = tessuto(colore, filo)
  await pausa()
  const pezzi = prepara(-1, mat, apertura)
  await pausa()
  pezzi.push(...prepara(1, mat, apertura))
  const n = pezzi.reduce((a, p) => a + p.geometry.attributes.position.count, 0)
  const g = new THREE.BufferGeometry(), v = new THREE.Vector3()
  const campo = (nome, Tipo, dim, normalizza = false) => {
    const a = new THREE.BufferAttribute(new Tipo(dim * n), dim, normalizza)
    g.setAttribute(nome, a)
    return a
  }
  const pos = campo('position', Float32Array, 3)
  const taglio = campo('taglio', Int16Array, 3, true)
  const verso = campo('versoTrama', Int8Array, 3, true)
  const ombra = campo('ombra', Uint8Array, 4, true)
  const cuci = campo('cuci', Float32Array, 4)
  const giu = campo('giu', Float32Array, 1)
  const indici = new Uint16Array(pezzi.reduce((a, p) => a + p.geometry.index.count, 0))
  let j = 0, indice = 0
  for (const [k, p] of pezzi.entries()) {
    const lato = k < 2 ? -1 : 1, giro = lato < 0 ? giroS : giroD
    const c = Math.cos(giro), s = Math.sin(giro)
    const { attributes: a, index } = p.geometry
    for (let i = 0; i < index.count; i++) indici[indice++] = index.array[i] + j
    cuci.array.set(a.cuci.array, j * 4)
    giu.array.set(a.giu.array, j)
    ombra.array.set(a.ombra.array, j * 4)
    const manicotto = k % 2 === 1
    let fine = 0
    for (let i = 0; i < a.position.count; i++, j++) {
      if (!(i % 256) && performance.now() >= fine) {
        await pausa()
        fine = performance.now() + 3
      }
      v.fromBufferAttribute(a.position, i)
      taglio.setXYZ(j, 5 * v.x, 5 * v.y, 5 * v.z)
      verso.setXYZ(j, a.normal.getX(i), a.normal.getY(i), a.normal.getZ(i))
      if (manicotto) {
        // Senza avambraccio si vede la fodera. Si richiude nell'ombra
        // subito dietro il cinturino, lasciando intatto il risvolto.
        if (a.cuci.getX(i) === 0) {
          const fondo = morbido(v.z, .068, .094)
          v.x *= .13 + .87 * fondo
          v.y *= .13 + .87 * fondo
          v.z -= .04 * (1 - fondo)
          ombra.setX(j, .1 + .58 * fondo)
        }
        v.add(p.parent.position)
      } else p.applyBoneTransform(i, v)

      // In mm, x va dal palmo al dorso. La ghetta cede più del palmo
      // imbottito. Il pollice si apre verso il bordo sotto il proprio peso.
      const x = v.x * lato * 1000, y = v.y * 1000, z = v.z * 1000
      const pollice = morbido(y, 15, 41) * morbido(z, -13, 6) * (1 - morbido(z, 40, 78))
      const polso = morbido(z, 54, 91), orlo = morbido(z, 120, 171)
      const piega = orlo * Math.sin(.104 * y + .051 * z + lato) * 1.65
      const spessore = .64 - .108 * polso - .164 * orlo
      const h = (x + 13 - 9 * polso + 23 * orlo + pollice * 24) * spessore + piega
      // Il raccordo col piano mantiene separati gli strati di tessuto.
      const appoggio = h > 2 ? h : 4 / (4 - h)
      const u = lato * (y * .83 + pollice * 13), w = (54 - z) * .86
      pos.setXYZ(j, lato * distanza + (u * c + w * s) / 1000, appoggio / 1000, lato * scarto + (w * c - u * s) / 1000)
      ombra.setX(j, ombra.getX(j) * (.58 + .42 * morbido(appoggio, 0, 9)))
    }
  }
  g.setIndex(new THREE.BufferAttribute(indici, 1))
  // Ogni guanto appoggia da sé, anche se le dita sono piegate diversamente.
  for (const inizio of [0, n / 2]) {
    const fine = inizio + n / 2
    let basso = Infinity
    for (let i = inizio; i < fine; i++) basso = Math.min(basso, pos.getY(i))
    for (let i = inizio; i < fine; i++) pos.setY(i, pos.getY(i) - basso)
  }
  await pausa()
  g.computeVertexNormals()
  return [[g, mat, 0, true]]
}

const paia = new Map()
export async function guantiPosati(tipo) {
  if (!Object.hasOwn(PAIA, tipo)) throw Error('Paio di guanti sconosciuto')
  await carica()
  if (!paia.has(tipo)) paia.set(tipo, coppia(PAIA[tipo]))
  return paia.get(tipo)
}
