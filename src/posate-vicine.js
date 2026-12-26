// Posate in mano. Quote in mm, origine nella presa, x verso la punta e z fuori dal palmo.
// Come in cibi.js il metallo si piega lungo il collo. Per il coltello riprendiamo
// il legno con i perni d'ottone del coltello da speck dell'oste.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Il riflesso si interrompe sui piccoli graffi paralleli alla lucidatura.
// Trame condivise, costruite una volta sola alla prima tavola.
let inox, noce
function materiale(legno) {
  const N = 128, pixel = new Uint8Array(N * N * 4)
  const onda = t => Math.sin(2 * Math.PI * t)
  let seme = 37
  const caso = () => (seme = (seme * 16807) % 2147483647) / 2147483647
  for (let j = 0; j < N; j++) {
    const satinatura = caso()
    for (let i = 0; i < N; i++) {
      const u = i / N, v = j / N
      const vena = v + .019 * onda(2 * u + v) + .008 * onda(3 * v - u)
      const k = legno
        ? .72 + .087 * onda(7 * vena) + .062 * onda(17 * vena + onda(u)) + .07 * caso() - .22 * (.5 + .5 * onda(32 * vena)) ** 6
        : .85 + .11 * satinatura + .04 * caso()
      const a = (j * N + i) * 4
      pixel[a] = pixel[a + 1] = pixel[a + 2] = Math.round(k * 255)
      pixel[a + 3] = 255
    }
  }
  if (!legno) for (let n = 0; n < 36; n++) {
    const x = Math.floor(caso() * N), y = Math.floor(caso() * N), l = 4 + Math.floor(52 * caso())
    for (let i = 0; i < l; i++) {
      const a = ((y + Math.round(onda(i / l * .25) * 1.4)) % N * N + (x + i) % N) * 4
      pixel[a] = pixel[a + 1] = pixel[a + 2] = 192
    }
  }
  const map = new THREE.DataTexture(pixel, N, N)
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.needsUpdate = true
  return new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: legno ? .02 : .89, roughness: legno ? .47 : .235 })
}

// Anelli chiusi, da sinistra a destra, disposti in senso antiorario nel piano yz.
// Ogni riga è [x, mezza larghezza, mezzo spessore, quota, conca, centro y].
const pot = (x, e) => Math.sign(x) * Math.abs(x) ** e
function profilo(lati, e) {
  return Array.from({ length: lati }, (_, i) => {
    const a = i * 2 * Math.PI / lati
    return [pot(Math.cos(a), e), pot(Math.sin(a), e)]
  })
}
function forma(righe, sezione, tinta = 0xe7ebf1) {
  const p = [], c = [], uv = [], indici = [], n = sezione.length, colore = new THREE.Color(tinta)
  function vertice(x, y, z, luce) {
    p.push(x * .001, y * .001, z * .001)
    uv.push(x / 88, (y + .24 * z) / 19)
    c.push(colore.r * luce, colore.g * luce, colore.b * luce)
  }
  for (const [k, [x, w, h, z, conca = 0, y = 0]] of righe.entries()) {
    for (const [i, [u, v, luce = 1]] of sezione.entries()) {
      vertice(x, y + w * u, z + h * v - conca * (1 - u * u), luce)
      if (!k) continue
      const a = (k - 1) * n + i, b = (k - 1) * n + (i + 1) % n
      indici.push(a, b, a + n, a + n, b, b + n)
    }
  }
  for (const k of [0, righe.length - 1]) {
    const [x, , , z, conca, y = 0] = righe[k], o = p.length / 3
    const chiudi = (a, b, d) => indici.push(a, k ? b : d, k ? d : b)
    if (conca) {
      // Dove la lamiera è curva una ventola dal centro taglierebbe l'orlo.
      const q = k * n
      for (let i = 0; i < n / 2; i++) {
        if (i + 1 < n / 2) chiudi(q + i, q + i + 1, q + n - i - 1)
        if (i) chiudi(q + i, q + n - i - 1, q + n - i)
      }
    } else {
      vertice(x, y, z, 1)
      for (let i = 0; i < n; i++) chiudi(o, k * n + i, k * n + (i + 1) % n)
    }
  }
  const g = new THREE.BufferGeometry()
  for (const [nome, dati, l] of [['position', p, 3], ['uv', uv, 2], ['color', c, 3]]) {
    g.setAttribute(nome, new THREE.Float32BufferAttribute(dati, l))
  }
  g.setIndex(indici)
  g.computeVertexNormals()
  return g
}
const metallo = (...parti) => [parti.length > 1 ? mergeGeometries(parti) : parti[0], inox ??= materiale(false), 0, true]

// Fondo arrotondato, leggermente bombato. Il collo si stringe all'uscita dalla mano.
function manico(x) {
  return [[x, .6, .35, 2.4], [x + .4, 2.5, 1, 2.3], [x + 1.8, 4.65, 1.38, 2.13],
    [x + 4, 5.85, 1.52, 1.95], [x + 10, 6.18, 1.5, 1.56, -.45], [x + 22, 5.88, 1.46, 1.12, -.46],
    [-35, 4.84, 1.44, .41, -.36], [-16, 3.84, 1.43, .06, -.22], [0, 3.32, 1.4, 0],
    [12, 3.05, 1.35, .28], [20, 2.91, 1.31, .75]]
}

function forchetta() {
  const base = forma([...manico(-88), [30, 2.8, 1.24, 1.46], [40, 3.02, 1.2, 1.98],
    [47, 3.9, 1.07, 1.6, .22], [51, 5.62, 1.02, 1, .52], [55, 8.29, .98, -.08, .74],
    [58, 9.84, .93, -1.18, .86], [61, 10.44, .91, -2.13, .92], [65, 10.56, .88, -3.32, .91],
    [68.5, 10.53, .84, -4.25, .79], [69, 10.46, .71, -4.36, .76], [69.3, 10.32, .32, -4.44, .74]], profilo(20, .64))
  const rebbi = [-1.5, -.5, .5, 1.5].map(k => {
    const esterno = Math.abs(k) > 1
    const profili = [[66.4, 2.11, .7, -4.53], [69, 2.27, .78, -5.13], [70.2, 1.93, .76, -5.39],
      [72, 1.78, .74, -5.71], [77, 1.67, .72, -6.03], [83, 1.54, .69, -5.92],
      [92, 1.42, .62, -4.22], [101, 1.22, .58, -1.5], [107, .91, .49, .69],
      [110, .55, .38, 1.94], [111, .24, .24, 2.4]]
    return forma(profili.map(([x, w, h, z]) => {
      const fine = (x - 66.4) / 44.6
      return [x - (esterno ? 1.3 * fine : 0), w, h, z + (esterno ? .47 : 0), 0, k * (5.36 - .45 * fine ** 2)]
    }), profilo(10, .72))
  })
  return [metallo(base, ...rebbi)]
}

function cucchiaio() {
  // La conca è scavata su entrambe le facce. Lo spessore cresce dove si risale al bordo.
  const coppa = [[27, 3.06, 1.18, 1.26], [31, 3.86, 1, 1.61, .24], [34, 5.95, .82, 1.76, .9],
    [37, 9.36, .67, 1.84, 2.95], [40, 12.35, .58, 1.91, 5.01], [44, 14.54, .56, 2.1, 6.82],
    [49, 15.85, .55, 2.22, 8.04], [54, 16.25, .53, 2.57, 8.7], [59, 15.85, .52, 2.91, 8.52],
    [64, 14.82, .5, 3.36, 7.61], [69, 12.94, .5, 3.95, 6.06], [73, 10.68, .51, 4.45, 4.28],
    [76, 8.02, .53, 4.94, 2.48], [78, 5.18, .54, 5.3, 1.1], [79, 2.74, .49, 5.44, .29], [79.44, .41, .18, 5.48]]
  return [metallo(forma([...manico(-80), ...coppa], profilo(32, .72)))]
}

function coltello() {
  // Dal dorso al filo alterniamo piatti e smussi. La punta sta un po' sotto il dorso.
  const sezione = [[1, 0], [.99, .75], [.945, 1], [.89, 1], [.28, .99], [.21, .94],
    [-.86, .32], [-.91, .27, 1.2], [-1, .07, 1.2], [-1, -.07, 1.2], [-.91, -.27, 1.2],
    [-.86, -.32], [.21, -.94], [.28, -.99], [.89, -1], [.945, -1], [.99, -.75]]
  const lama = forma([[22, -4.13, 5.92, 1.04], [27, -4.02, 6.04, 1], [29, -4.25, 6.17, .99],
    [30, -5.66, 6.21, .97], [31.3, -6, 6.3, .96], [52, -5.9, 7.93, .87], [77, -5.38, 8.95, .77],
    [97, -4.61, 9.19, .68], [108, -3.42, 9.03, .61], [116, -1.75, 8.67, .52], [122, .38, 8.14, .45],
    [125, 2.01, 7.65, .42], [126.8, 3.19, 7.05, .37], [127.8, 4.38, 6.41, .31], [128.1, 5.26, 5.88, .18]]
    .map(([x, basso, alto, h]) => [x, (alto - basso) / 2, h, 0, 0, (alto + basso) / 2]), sezione)
  const presa = [[-70, 1.6, 1, 0], [-69.4, 4.17, 3.29, 0], [-68.1, 5.76, 4.03, 0],
    [-65, 6.53, 4.36, 0], [-57, 6.68, 4.43, 0], [-45, 6.4, 4.39, 0], [-26, 6.1, 4.34, 0],
    [-6, 5.62, 4.19, 0], [8, 5.34, 4.13, 0], [15, 5.66, 4.19, 0], [18, 5.89, 4.23, 0], [19, 5.82, 4, 0]]
  const legno = forma(presa, profilo(20, .59), 0x94532d)
  const ghiera = forma([[18.6, 5.58, 3.95, 0], [19, 5.97, 4.19, 0], [19.42, 6.06, 4.24, 0],
    [23, 6.3, 4.34, 0], [24.5, 6.26, 4.16, 0], [25.87, 5.97, 3.12, 0], [26.95, 5.57, 1.52, 0, 0, .9]], profilo(16, .6))
  const perni = [[-56, 4.43], [-24, 4.34], [9, 4.13]].map(([x, h]) => {
    const estremi = [[h - .3, 1.63], [h, 1.62], [h + .16, 1.43], [h + .21, .72]]
    return forma([...estremi.map(([x, r]) => [-x, r]).reverse(), ...estremi].map(([x, r]) => [x, r, r, 0]),
      profilo(12, 1), 0xf3c37e).rotateY(-Math.PI / 2).translate(x * .001, 0, 0)
  })
  return [metallo(lama, ghiera, ...perni), [legno, noce ??= materiale(true), 0, true]]
}

export const POSATE = { forchetta, coltello, cucchiaio }
