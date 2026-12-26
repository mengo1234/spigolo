// Bicchieri della terrazza e della festa. Profili in millimetri attorno
// alla presa, con le quote delle labbra di gesto-sorso.js. Sul vassoio si
// usano gli stessi profili, con meno campioni e senza le briciole minute.
import * as THREE from 'three'
import { caso, velo, tornio, materia, ricco, cristallo, fondiMaterie } from './scultura.js'

const PI = Math.PI, TAU = 2 * PI
const porgi = (g, m, pieno = 0) => [g, m, pieno, true]
const profilo = (n, punti, storto) => tornio(punti, { lati: n, duro: true, storto }).scale(.001, .001, .001)
const lin = c => new THREE.Color(c)
const mescola = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t)))
const ottone = { metallo: 1, ruvido: .27 }
const chiaro = '#f6edce'
let vetro, finitura
const trasparente = () => vetro ??= cristallo(true)
const superficie = () => finitura ??= ricco()

function colora(g, tinta) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3)
  const fisso = typeof tinta !== 'function' && lin(tinta)
  for (let i = 0; i < p.count; i++) {
    const colore = fisso || tinta(p.getX(i), p.getY(i), p.getZ(i), i)
    colore.toArray(c, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  g.deleteAttribute('uv')
  return g
}

// Vetro e bevanda hanno gli stessi meridiani. Anche sul lato di fronte
// alla luce il liquido resta dentro la parete, senza triangoli alternati.
function bevanda(n, punti, scuro, luce) {
  const da = punti[0][1], a = punti.at(-1)[1], A = lin(scuro), B = lin(luce)
  return colora(profilo(n, punti), (x, y, z) => mescola(A, B, (y * 1000 - da) / (a - da) + .045 * Math.sin(4 * Math.atan2(z, x))))
}

// Il nastro dell'ansa si allarga dove si fonde con il corpo, mentre la
// parte centrale passa alla stessa distanza dalle dita del vecchio anello.
function ansa(birra, piccolo) {
  const [x, y, R, s] = birra ? [38, 5, 34, 6.5] : [29, 0, 22, 5]
  return velo((u, v) => {
    const a = -TAU * u, t = (v - .5) * 1.05 * PI
    const r = s * (1 + .35 * Math.abs(v * 2 - 1) ** 6)
    const q = R + r * Math.cos(a)
    return [(x + q * Math.cos(t)) * .001, (y + q * Math.sin(t)) * .001, .001 * r * Math.sin(a)]
  }, piccolo ? 6 : 12, piccolo ? 9 : 18)
}

function schiuma(n, piccolo) {
  // Colmo asimmetrico, bollicine e orlo denso del boccale alla spina.
  const ombra = lin('#d6a461'), latte = lin('#fff6de')
  const g = profilo(n, [[36.5, 57.8], [36.6, 60], [36.4, 69], [36.7, 77.8], [35, 80], [26, 82], [15, 83.7], [.01, 84]])
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i)
    if (!piccolo && p.getY(i) < .061) {
      const a = Math.atan2(z, x)
      p.setY(i, p.getY(i) - .0015 * (1 + Math.cos(a * 7)) - .004 * Math.max(0, Math.sin(3 * a)) ** 6)
    }
    if (p.getY(i) > .078) p.setY(i, p.getY(i) + .0013 * Math.sin(123 * x + 1) * Math.cos(168 * z) + .0007 * Math.sin(282 * z))
  }
  g.computeVertexNormals()
  const fiocchi = [colora(g, (x, y, z) => mescola(ombra, latte, (y - .057) * 58 + .08 * Math.cos(x * 578 - z * 391)))]
  if (!piccolo) for (let i = 1; i <= 24; i++) {
    const a = i * 2.4, r = .031 * Math.sqrt(caso(i, 2)), x = Math.cos(a) * r, z = Math.sin(a) * r
    const h = .084 - 4.3 * r * r + .001 * Math.sin(123 * x + 1) * Math.cos(168 * z)
    const b = new THREE.SphereGeometry(.0011 + .0018 * caso(i, 4), 5, 3).scale(1, .72, 1)
    fiocchi.push(colora(b.translate(x, h - .0006, z), i % 4 ? '#fff7de' : '#f7e4c3'))
  }
  // Tre scie di bollicine lungo la parete, tutte sotto il colletto.
  if (!piccolo) for (let i = 0; i < 21; i++) {
    const a = .54 + 2.13 * (i % 3) + .36 * caso(i, 2), y = -.035 + .083 * caso(i, 5)
    const r = .03516 + (y + .046) * .007
    const b = new THREE.SphereGeometry(.00047 + .00031 * caso(i, 1), 4, 3)
    fiocchi.push(colora(b.translate(r * Math.cos(a), y, r * Math.sin(a)), '#ffdc72'))
  }
  return fiocchi
}

function boccale(piccolo) {
  const n = piccolo ? 20 : 40
  const forma = piccolo
    ? [[.01, -62], [38, -62], [41, -56], [40, 50], [41, 77], [39.5, 78], [38, 77], [36, -50], [.01, -50]]
    : [[.01, -60], [31, -60], [35, -62], [38, -62], [40, -60], [41, -56], [41, -51], [40, -47],
      [40, -38], [40, -5], [40, 36], [40, 53], [40.3, 60], [40.5, 73], [40.8, 76], [41, 78],
      [39.5, 78], [38.4, 77.7], [38, 77], [38, 64], [36, -47], [35, -50], [.01, -50]]
  const parete = profilo(n, forma, (a, v, r) => {
    if (piccolo || v < 8 / 22 || v > 11 / 22) return r
    return r + .72 * Math.cos(10 * a)
  })
  const birra = bevanda(n, [[.01, -49], [34, -49], [35.3, -46], [36, 47], [36.1, 59], [.01, 59]], '#aa4604', '#f4aa16')
  return [[parete, ansa(true, piccolo)], [birra, ...schiuma(n, piccolo)]]
}

// Come il ricciolo di cibi.js. Le coste cominciano sopra il vetro.
// Il cacao è appoggiato sui vertici della panna, anche lungo le pieghe.
function panna(piccolo) {
  const n = piccolo ? 18 : 32, m = piccolo ? 10 : 24
  const crema = velo((u, v) => {
    const a = -u * TAU, t = Math.max(0, (v - .44) / .56)
    const piega = .11 * Math.cos(a * 7 + t * 13) + .22 * Math.sin(a - t * 14) - .12
    const r = Math.min(.0275 - .0068 * t * t, (.0274 + .0004 * v) * Math.max(.00001, 1 - t) ** .55 * (1 + Math.min(1, 5 * t) * piega))
    return [Math.cos(a) * r + .006 * t * t, .017 + .056 * v + .004 * t * Math.sin(a - 12 * t) * (1 - t), Math.sin(a) * r - .003 * t]
  }, n, m)
  const C = lin('#fffaec'), D = lin('#e8c99a')
  const l = [colora(crema, (x, y, z) => mescola(D, C, .64 + .36 * Math.cos(7 * Math.atan2(z, x) + y * 370)))]
  if (!piccolo) for (let i = 1; i <= 26; i++) {
    const j = (14 + Math.floor(10 * caso(i, 7))) * (n + 1) + Math.floor(n * caso(i, 8))
    const p = new THREE.Vector3().fromBufferAttribute(crema.attributes.position, j)
    const g = new THREE.OctahedronGeometry(.00058 + .00053 * caso(i, 9)).translate(p.x, p.y, p.z)
    g.setIndex(Array.from({ length: g.attributes.position.count }, (_, k) => k))
    l.push(colora(g, i % 3 ? '#7f4422' : '#ad6c32'))
  }
  return l
}

function bombardino(piccolo) {
  const n = piccolo ? 18 : 32
  const parete = profilo(n, [[.01, -49], [21, -49], [24, -50], [27, -50], [28, -48], [28.2, -44],
    [30.8, 41], [31, 45], [30, 45], [29.2, 44], [29, 41], [26, -42], [25, -44], [.01, -44]])
  const crema = bevanda(n, [[.01, -43.5], [24.6, -43.5], [25.4, -41], [27, 16], [27.2, 18], [.01, 18]], '#c87314', '#f6ca4d')
  return [[parete, ansa(false, piccolo)], [crema, ...panna(piccolo)]]
}

function cannuccia() {
  // Gli ultimi 7 cm mantengono punto di contatto e inclinazione del sorso.
  // La parte immersa piega verso il centro prima di arrivare alla parete.
  const S = Math.sin(.28), C = Math.cos(.28)
  const estremo = new THREE.Vector3(.012 - .07 * S, .05 + .07 * C, .006)
  const asse = new THREE.CatmullRomCurve3([
    new THREE.Vector3(.015, -.038, .006), new THREE.Vector3(.018, .013, .006),
    new THREE.Vector3(.012, .05, .006), new THREE.Vector3(.012 - .035 * S, .05 + .035 * C, .006), estremo,
  ])
  const bordo = new THREE.TubeGeometry(asse, 18, .0028, 12, false)
  const rosso = lin('#ae1f1b'), bianco = lin('#fff1da')
  const fuori = colora(bordo, (x, y, z, i) => (Math.floor(i / 13) + (i % 13) / 12) % 4 < 1 ? bianco : rosso)
  const orlo = profilo(12, [[2.8, -.3], [2.78, 0], [1.95, 0], [1.95, -7], [.01, -7]])
  orlo.rotateZ(.28).translate(estremo.x, estremo.y, estremo.z)
  return fondiMaterie([fuori, colora(orlo, (x, y) => y < estremo.y - .001 ? lin('#70180e') : bianco)])
}

function grappino() {
  const n = 36
  const g = profilo(n, [[.01, -29], [10, -29], [11.5, -30], [13.3, -30], [14, -29], [14.2, -26],
    [14.8, -20], [15.8, -4], [16.4, 3], [17.6, 20], [18.5, 32], [18, 32], [17.2, 32],
    [16.9, 31.4], [16.7, 29], [12.6, -19], [11.9, -20], [.01, -20]],
  (a, v, r) => v >= 5 / 17 && v <= 8 / 17 ? r + .43 * Math.cos(12 * a) : r)
  const l = bevanda(n, [[.01, -19.8], [11.6, -19.8], [12.1, -18.9], [14.9, 14], [15.1, 16.3], [14.4, 15.7], [.01, 15.6]], '#be9449', '#ffe8ad')
  return [[g], [l]]
}

function vino() {
  const n = 40
  const g = profilo(n, [[.01, -89], [20, -89], [27, -90], [29.5, -90], [30, -89.5], [30, -88.6],
    [29, -88], [22, -87.6], [11, -86.5], [6.8, -85], [4.1, -82], [3.7, -78], [3.35, -44],
    [3.6, -15], [4, -9], [5.4, -4.7], [8, -1.6], [13.4, 1.3], [20, 6], [26, 13],
    [31, 23], [33.5, 34], [34, 42], [33.4, 57], [30, 85], [29.5, 85], [29, 84.6],
    [31.9, 57], [32.5, 42], [32, 36], [30.4, 32], [25.4, 24], [20, 16], [14.7, 10], [9, 6], [6, 4.2], [3, 4], [.01, 4]])
  const l = bevanda(n, [[.01, 5], [7, 6.2], [12.5, 10], [18.5, 16], [23.9, 24],
    [28, 31], [30.5, 36], [30.8, 37.2], [29.5, 36.5], [.01, 36.5]], '#430916', '#951334')
  return [[g], [l]]
}

const servizio = [
  [100, 20, 0], [-80, 90, 1.4], [-30, -100, -1.72], [70, -120, -.19], [-130, -30, 1.42],
]
function vassoio(liquido) {
  // Tornito in noce, con battuta per le dita sotto e bordo contenitivo sopra.
  const legno = [
    materia(profilo(56, [[.01, -8], [178, -8], [193, -7.5], [199, -5.8], [204, -2],
      [207, 3], [209, 11], [210, 14], [208, 16.5], [205, 17], [203, 16.7], [201, 15],
      [200, 11.6], [198, 9.5], [194, 8], [.01, 8]]), '#814728', { tipo: 'legno', lungo: 0, scala: 2.8, ruvido: .47 }),
    materia(profilo(56, [[207.5, 4], [208.4, 6], [209, 9]]), '#c8a05b', ottone),
    materia(profilo(56, [[177, 8.15], [174, 8.15]]), '#452516'),
  ]
  const vetri = [], bibite = []
  servizio.forEach(([x, y, angolo], i) => {
    const birra = i % 2 === 0, [tazza, bevanda] = birra ? boccale(true) : bombardino(true)
    const posa = g => g.rotateY(angolo).rotateX(PI / 2).translate(x * .001, y * .001, birra ? .070 : .058)
    vetri.push(...tazza.map(posa))
    bibite.push(...bevanda.map(posa))
    const r = birra ? 39 : 28
    legno.push(materia(profilo(24, [[r + 3, 8.2], [r - 4, 8.2]]), '#492311').translate(x * .001, 0, -y * .001))
  })
  return [porgi(fondiMaterie(legno).rotateX(PI / 2), superficie()),
    porgi(fondiMaterie(vetri), trasparente()), porgi(fondiMaterie(bibite), liquido)]
}

// Stampa in rilievo su carta avorio, piegata sul vetro. Il nome del gioco è
// disegnato a tratti, nello stesso gruppo di disegno di vetro e lamina.
const lettere = {
  S: [[7, 11], [1, 11], [0, 10], [0, 6.5], [1, 5.5], [6, 5.5], [7, 4.5], [7, 1], [6, 0], [0, 0]],
  P: [[0, 0], [0, 11], [6, 11], [7, 10], [7, 6.5], [6, 5.5], [0, 5.5]],
  I: [[3.5, 0], [3.5, 11]],
  G: [[7, 11], [1, 11], [0, 10], [0, 1], [1, 0], [7, 0], [7, 5], [4, 5]],
  O: [[1, 0], [0, 1], [0, 10], [1, 11], [6, 11], [7, 10], [7, 1], [6, 0], [1, 0]],
  L: [[0, 11], [0, 0], [7, 0]],
}
function etichetta() {
  const pos = [], ind = []
  const punto = (x, y) => {
    const a = x / 50 + .18
    pos.push(.04997 * Math.sin(a), y * .001, .04997 * Math.cos(a))
  }
  function tratto(p, sp) {
    for (let i = 1; i < p.length; i++) {
      const [x0, y0] = p[i - 1], [x1, y1] = p[i], dx = x1 - x0, dy = y1 - y0
      const k = sp / (2 * Math.hypot(dx, dy)), n = Math.ceil(Math.abs(dx) / 4) || 1
      for (let j = 0; j <= n; j++) {
        const a = pos.length / 3, x = x0 + dx * j / n, y = y0 + dy * j / n
        punto(x - dy * k, y + dx * k)
        punto(x + dy * k, y - dx * k)
        if (j < n) ind.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
      }
    }
  }
  Array.from('SPIGOLO').forEach((lettera, i) => tratto(lettere[lettera].map(([x, y]) => [x - 3.5 + (i - 3) * 11, y - 86]), 1.7))
  tratto([[-42, -63], [-21, -47], [-12, -54], [4, -31], [18, -50], [24, -45], [42, -63]], 2.5)
  tratto([[-11, -54], [-20, -64]], 1.7)
  tratto([[4, -31], [1, -48], [5, -46], [-1, -61]], 2)
  tratto([[-24, -96], [-5, -96], [0, -99], [5, -96], [24, -96]], 1.2)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(ind)
  g.computeVertexNormals()
  return materia(g, '#194639')
}

function magnum() {
  const corpo = materia(profilo(48, [[.01, -139], [12, -141], [27, -153], [34, -159], [39, -160], [44, -160],
    [47, -158], [48.5, -154], [49, -148], [49, 18], [48.7, 27], [47, 39], [44, 49], [38, 60],
    [28, 73], [22, 83], [18, 94], [16.4, 110], [15, 133], [14, 190], [17.5, 196], [.01, 201]]),
  (x, y) => y < -.148 ? '#0d2319' : y > .080 ? '#245436' : '#173e27', { tipo: 'vetro', ruvido: .15 })
  const carta = materia(profilo(48, [[48.8, -120], [49.45, -119.5], [49.45, -10.5], [48.8, -10]]), '#efe1bd', { ruvido: .76 })
  const collo = materia(profilo(48, [[15, 129], [17.1, 129], [17.5, 130.4], [17.4, 135], [16.3, 152],
    [15.9, 180], [16, 189], [18.7, 192], [19, 195], [19, 202], [18.4, 206], [16, 208], [.01, 208]],
  (a, v, r) => v > 0 && v < .90 ? r + .35 * Math.cos(a * 24 + v * 3) : r), '#dbab47', ottone)
  const filetti = [-115, -111.8, -18.2, -15].map(y => materia(profilo(48, [[49.65, y - .74], [49.65, y + .74]]), '#bd9044', ottone))
  const fascetta = materia(profilo(48, [[17.7, 134], [17.3, 141]]), '#9d2025', { ruvido: .28 })
  return [porgi(fondiMaterie([corpo, carta, collo, ...filetti, fascetta, etichetta()]), superficie())]
}

export function caliciVicini(liquido, opaco) {
  const versa = ([g, l]) => [porgi(fondiMaterie(g), trasparente()), porgi(fondiMaterie(l), liquido, 1)]
  return {
    boccale: () => versa(boccale(false)),
    bombardino: () => [...versa(bombardino(false)), porgi(cannuccia(), opaco)],
    vino: () => versa(vino()),
    grappino: () => versa(grappino()),
    vassoio: () => vassoio(liquido),
    magnum,
  }
}

/** Il pelo si abbassa lungo l'asse locale, anche col bicchiere inclinato.
 * Il calice è arrotondato, il bicchierino troncoconico e il boccale quasi
 * cilindrico. Si stringe anche il liquido, per restare dentro il vetro. */
export function abbassa(M, tipo, pieno, lontano) {
  const e = M.elements, k = Math.max(.04, pieno)
  const fondo = tipo === 'vino' ? .004 : tipo === 'grappino' ? -.020 : tipo === 'bombardino' ? -.044 : -.050
  const d = fondo * (1 - k)
  const r = tipo === 'vino' ? (lontano ? k : Math.sqrt(k))
    : tipo === 'grappino' ? .76 + .24 * k : tipo === 'bombardino' ? .915 + .085 * k : .95 + .05 * k
  for (let i = 0; i < 3; i++) {
    e[12 + i] += e[4 + i] * d
    e[4 + i] *= k
    e[i] *= r
    e[8 + i] *= r
  }
  return M
}
