// Tre case nel ceppo. La facciata guarda +z. Le stesse luci del sentiero
// restano nella tela comune, i solidi di una casetta sono un'unica maglia.
import * as THREE from 'three'
import { qualita } from './qualita.js'
import { solido, pannello, zona } from './oggetti.js'

const { PI, sin, cos, sqrt } = Math, TAU = 2 * PI
const NEVE = 0xf6faff, OMBRA = 0xb8cbe6, FERRO = 0x27232a, MIELE = 0xe7a35a, ORO = 0xf3b548
const CASE = [
  { nome: 'Stella', porta: 0xb63c2b, vena: 0xd76236, bordo: 0x76251a, seme: .4, camino: .77, cupola: -.044, piega: -.06, spalla: .04 },
  { nome: 'Luna', porta: 0x246079, vena: 0x4994a1, bordo: 0x183951, seme: 2.9, camino: -.75, cupola: .055, piega: .24, spalla: .09 },
  { nome: 'Abete', porta: 0x35704a, vena: 0x65a24e, bordo: 0x183e35, seme: 5.1, camino: .47, cupola: .295, piega: -.105, spalla: -.22 },
]
const VETRI = [-.91, .91, 2.6], CENTRO = 1.075, BASE = .078, ARCO = .77
const mezzoGiro = (a, r, y) => [r * sin(a), y, r * cos(a)]
const attorno = (a, x, y, z) => [cos(a) * x + sin(a) * z, y, cos(a) * z - sin(a) * x]
const colori = new Map()
function colore(c) {
  if (!colori.has(c)) colori.set(c, new THREE.Color(c))
  return colori.get(c)
}

// Le facce della falegnameria hanno spigoli distinti, gli anelli del tetto
// condividono i vertici così la luce corre lungo il risvolto della neve.
class Bottega {
  constructor(livello) { this.livello = livello }
  p = []; c = []; i = []; angolo = 0
  punto(p, tinta, luce = 1) {
    const c = colore(tinta), i = this.p.length / 3
    this.p.push(...(this.angolo ? attorno(this.angolo, ...p) : p))
    this.c.push(c.r * luce, c.g * luce, c.b * luce)
    return i
  }
  faccia(p, tinta, luce = 1) {
    const n = this.p.length / 3
    for (const q of p) this.punto(q, tinta, luce)
    for (let j = 2; j < p.length; j++) this.i.push(n, n + j - 1, n + j)
  }
  // Anelli chiusi. Partenza sul lato +z, giro verso +x e profilo dal basso in alto.
  tornio(n, profilo, curva) {
    let prima
    for (const [r, h, tinta, luce] of profilo) {
      const anello = []
      for (let k = 0; k < (r ? n : 1); k++) {
        const a = k * TAU / n
        anello.push(this.punto(curva(a, r, h), tinta, luce))
      }
      if (prima) for (let k = 0; k < n; k++) {
        const a = prima[k % prima.length], b = prima[(k + 1) % prima.length]
        const d = anello[k % anello.length], e = anello[(k + 1) % anello.length]
        if (a !== b) this.i.push(a, b, d)
        if (d !== e) this.i.push(b, e, d)
      }
      prima = anello
    }
  }
  sfera(x, y, z, rx, ry, rz, tinta, n = 8) {
    const passi = [3, 4, 5][this.livello]
    n = Math.min(n, [5, 7, 11][this.livello])
    const profilo = [[0, -1, tinta, .56]]
    for (let i = 1; i < passi; i++) profilo.push([sin(i * PI / passi), -cos(i * PI / passi), tinta, .55 + .55 * i / passi])
    profilo.push([0, 1, tinta])
    this.tornio(n, profilo, (a, r, h) => [x + rx * r * sin(a), y + ry * h, z + rz * r * cos(a)])
  }
  // Un listello nel piano della facciata, con il bisello che segue il contorno.
  tavola(p, z, spessore, tinta, smusso = 0) {
    const retro = p.map(([x, y]) => [x, y, z - spessore])
    const bordo = p.map(([x, y]) => [x, y, z - smusso])
    const centro = p.reduce(([a, b], [x, y]) => [a + x / p.length, b + y / p.length], [0, 0])
    const fronte = smusso ? p.map(([x, y]) => [x - Math.sign(x - centro[0]) * smusso, y - Math.sign(y - centro[1]) * smusso, z]) : bordo
    this.faccia(fronte, tinta)
    for (let j = 0; j < p.length; j++) {
      const k = (j + 1) % p.length
      this.faccia([retro[j], retro[k], bordo[k], bordo[j]], tinta, .56)
      if (smusso) this.faccia([bordo[j], bordo[k], fronte[k], fronte[j]], tinta, .91)
    }
    this.faccia(retro.reverse(), tinta, .64)
  }
  asse(x, y, z, w, h, d, tinta, smusso = 0) {
    const a = w / 2, b = h / 2
    this.tavola([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], z, d, tinta, smusso)
  }
  asta(da, a, r, tinta, n = 6, cima = r) {
    const d = new THREE.Vector3(...a).sub(new THREE.Vector3(...da)), L = d.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), v = new THREE.Vector3()
    this.tornio(Math.min(n, [5, 7, 10][this.livello]), [[0, 0, tinta], [r, 0, tinta], [cima, L, tinta], [0, L, tinta]], (t, r, y) => {
      v.set(r * sin(t), y, r * cos(t)).applyQuaternion(q)
      return [v.x + da[0], v.y + da[1], v.z + da[2]]
    })
  }
  finisci() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    g.setIndex(this.i); g.computeVertexNormals(); g.computeBoundingSphere()
    return g
  }
}

// Il tronco è aperto in corrispondenza delle quattro imbotti. I solchi
// della corteccia diventano più profondi verso le radici.
function ceppo(B, C, l) {
  const aperture = [{ a: 0, w: .401, b: BASE, h: ARCO + .401 },
    ...VETRI.map(a => ({ a: a < 0 ? a + TAU : a, w: .26, b: CENTRO - .26, h: CENTRO + .26 }))]
  aperture.sort((q, p) => q.a - p.a)
  const legni = [0x754127, 0x93542b, 0x633826, 0x814829, 0x70381d, 0x9e5e33]
  const corteccia = (a, b, basso, alto) => {
    const n = Math.max(2, Math.ceil((b - a) * [3, 5, 8][l]))
    for (let i = 0; i < n; i++) {
      const f = C.seme + 2.3 * i + a, tinta = legni[(i + Math.floor(a + C.seme)) % legni.length]
      const punto = (u, y) => {
        const t = (i + u) / n, d = (b - a) * t + a, k = Math.min(1, t * n, (1 - t) * n)
        const solco = u === 0 || u === 1
        const r = .978 + .13 * Math.max(0, .6 - y) + k * ((solco ? -.031 : .018) + .032 * sin(7 * d + C.seme + y))
        return mezzoGiro(d + k * .021 * sin(4 * y + 3 * d), r, y)
      }
      const U = l ? [0, .16, .86, 1] : [0, 1]
      const Y = [basso, ...[[], [.07, .71], [.04, .48, .85, 1.25]][l].filter(y => y > basso && y < alto), alto]
      for (let j = 1; j < Y.length; j++) for (let k = 1; k < U.length; k++) {
        const y = Y[j - 1], h = Y[j], u = U[k - 1], v = U[k]
        const luce = (l && k !== 2 ? .46 : .97) * (h < .1 || y > 1.22 ? .64 : 1)
        B.faccia([punto(u, y), punto(v, y), punto(v, h), punto(u, h)], tinta, luce)
      }
      if (l > 1 && i > 0 && i < n - 1 && alto - basso > 1) {
        const y = .4 + .25 * sin(f)
        const p = (t, h) => punto(t, h).map((v, j) => j === 1 ? v : v * 1.008)
        B.faccia([p(.44, y), p(.57, y + .24), p(.5, y + .42)], 0x402619)
      }
    }
  }
  for (let i = 0; i < aperture.length; i++) {
    const { a, w, b, h } = aperture[i], d = Math.asin(w / .978), q = aperture[(i + 1) % aperture.length]
    corteccia(a + d, q.a - Math.asin(q.w / .978) + (q.a ? 0 : TAU), -.58, 1.62)
    corteccia(a - d, a + d, -.58, b)
    corteccia(a - d, a + d, h, 1.62)
  }
  for (let i = 0; i < 7; i++) {
    B.angolo = .75 + i * (TAU - 1.5) / 6 + .055 * sin(i + C.seme)
    B.asta([0, .48, .78], [.09, -.29, 1.57], .24, 0x63402b, l ? 9 : 5, .127)
    if (l) B.asta([0, .46, .92], [.09, -.14, 1.56], .12, NEVE, 10, .07)
    neveSpalata(B, .015, -.04, 1.34, .26, .23, .29, C.seme + i * 2.7, l, [6, 10, 14][l])
  }
  B.angolo = 0
}

// Cornice ad anelli concentrici, aperta sulla parte inferiore nel caso dell'arco.
// Il vetro e le tavole stanno in fondo alla strombatura, dietro le modanature.
function cornice(B, y, n, profilo, arco = false) {
  const p = (j, r, z) => {
    const t = j / n * (arco ? PI : TAU)
    return [r * sin(t), y + r * cos(t), z]
  }
  for (let j = 0; j < n; j++) {
    const k = (j + (arco ? n / 2 : 0)) % n
    for (let i = 1; i < profilo.length; i++) {
      const [r, z] = profilo[i - 1], [R, Z, tinta] = profilo[i]
      const a = arco ? j - n / 2 : j, b = a + 1
      B.faccia([p(a, r, z), p(b, r, z), p(b, R, Z), p(a, R, Z)], tinta, k % 3 === 1 ? .89 : 1)
    }
  }
}
function vano(B, y, w, r, n, arco) {
  // Dalla sezione quadrata del telaio all'anello. L'imbotte penetra nel tronco.
  const spigolo = j => {
    const a = (j / n - (arco ? .5 : 0)) * (arco ? PI : TAU)
    const s = sin(a), c = cos(a), d = w / Math.max(Math.abs(s), Math.abs(c))
    return [[r * s, y + r * c, .965], [s * d, y + c * d, .965], [s * d, y + c * d, .78]]
  }
  for (let i = 0; i < n; i++) {
    const [a, b, c] = spigolo(i), [d, e, f] = spigolo(i + 1)
    B.faccia([a, d, e, b], 0x5c311e)
    B.faccia([b, e, f, c], 0x512917)
  }
}
function finestra(B, C, l) {
  const y = CENTRO, n = [8, 16, 24][l]
  vano(B, y, .266, .235, n, false)
  cornice(B, y, n, [[.171, .812], [.18, .99, 0x623319], [.196, 1.014, MIELE], [.228, 1.014, 0xb9793f], [.243, .992, 0x704126], [.247, .954, 0x49271c]])
  B.asse(0, y, .875, .374, .026, .035, 0x653419)
  B.asse(0, y, .878, .026, .374, .033, 0x77411e)
  B.asse(0, y - .249, 1.109, .606, .067, .263, 0x935230, l ? .009 : 0)
  if (l) {
    B.sfera(0, y - .212, 1.055, .301, .026, .058, NEVE)
    for (const s of [-1, 1]) {
      B.asse(s * .304, y, .972, .093, .403, .068, C.porta, .008)
      for (const h of [-.133, .133]) B.asse(s * .308, y + h, .986, .103, .023, .02, FERRO)
      if (l > 1) for (const h of [-.07, 0, .07]) B.asse(s * .305, y + h, .982, .075, .027, .018, C.vena, .004)
    }
  }
}

// Sagome ritagliate sul vetro dell'oblò. Una stella, una luna, un piccolo abete.
function intaglio(B, i) {
  const segno = (p) => B.faccia(p.map(([x, y]) => [x * .08, .805 + y * .08, .935]), 0x502416)
  if (i === 0) {
    const stella = j => {
      const t = TAU * j / 12, r = j % 2 ? .4 : 1
      return [r * cos(t), r * sin(t)]
    }
    for (let j = 0; j < 12; j++) segno([[0, 0], stella(j), stella(j + 1)])
  } else if (i === 1) {
    const p = j => [.21 - .92 * cos(PI * (j / 12 - .5)), .88 * sin(PI * (j / 12 - .5))]
    const dietro = q => [q[0] + .58 * cos(q[1] / .88 * PI / 2), q[1]]
    for (let j = 0; j < 12; j++) {
      const a = p(j), b = p(j + 1)
      segno(j === 0 ? [a, dietro(b), b] : j === 11 ? [a, dietro(a), b] : [a, dietro(a), dietro(b), b])
    }
  } else {
    for (let j = 0; j < 3; j++) {
      const y = .37 - j * .44, r = .37 + .15 * j
      segno([[-r, y], [r, y], [0, y + .62]])
    }
    segno([[-.1, -.87], [.1, -.87], [.1, -.5], [-.1, -.5]])
  }
}

// Sopracciglio in legno sopra la porta. La fascia aggetta rispetto agli
// stipiti, con un intradosso scuro e un labbro chiaro continuo in controluce.
function riparo(B, C, l) {
  const n = [6, 10, 14][l]
  const sezione = j => {
    const a = 1.16 * (2 * j / n - 1), centro = cos(a) ** 4
    const p = (r, z) => [r * sin(a), ARCO + r * cos(a), z]
    const r = .471 + .029 * centro
    return [p(.402, .84), p(.402, 1.095 + .055 * centro),
      p(.426, 1.112 + .055 * centro), p(r, 1.10 + .055 * centro), p(r, .84)]
  }
  let prima = sezione(0)
  B.faccia([...prima].reverse(), C.bordo)
  for (let j = 1; j <= n; j++) {
    const ora = sezione(j)
    const tinte = [0x563222, MIELE, C.bordo, 0x85502e]
    for (let i = 0; i < 4; i++) B.faccia([prima[i], ora[i], ora[i+1], prima[i+1]], tinte[i], j % 3 === 0 ? .87 : 1)
    prima = ora
  }
  B.faccia(prima, C.bordo)
  B.tavola([[-.041, 1.174], [.041, 1.174], [.064, 1.292], [-.064, 1.292]], 1.18, .22, C.vena, .007)
}

// Un gradino di tavole di larice consumate: il piano prende il cielo, quindi è la parte chiara. Fra una tavola e l'altra c'è la fessura.
function gradino(B, z, y, w, h, d, seme, l) {
  const n = l ? 3 : 1, su = y + h / 2, legni = [0xc9a077, 0xb88d63, 0xd2ab82]
  B.asse(0, y - .006, z, w - .02, h - .012, d - .012, 0x7d5233)
  for (let j = 0; j < n; j++) {
    const a = z - d + d * j / n + (j ? .007 : 0), b = z - d + d * (j + 1) / n, g = l > 1 ? .007 : 0, x = w / 2 - .012 * Math.abs(sin(seme + j * 2)), t = legni[(j + Math.floor(seme)) % 3]
    B.faccia([[-x, su, b - g], [x, su, b - g], [x, su, a + g], [-x, su, a + g]], t, 1.12)
    if (g) { B.faccia([[-x, su - g, b], [x, su - g, b], [x, su, b - g], [-x, su, b - g]], t, .9); B.faccia([[-x, su, a + g], [x, su, a + g], [x, su - g, a], [-x, su - g, a]], t, .6) }
    B.faccia([[-x, su - .034, b], [x, su - .034, b], [x, su - g, b], [-x, su - g, b]], t, .72)
    for (const s of [-1, 1]) B.faccia(s > 0 ? [[x, su - .034, b], [x, su - .034, a], [x, su, a + g], [x, su, b - g]] : [[-x, su - .034, a], [-x, su - .034, b], [-x, su, b - g], [-x, su, a + g]], t, .6)
    if (l > 1) for (let k = 0; k < 3; k++) { // la vena
      const u = -x + .1 + (2 * x - .4) * ((sin(seme * 3 + j * 5 + k * 2.4) + 1) / 2), v = a + (b - a) * (.25 + .22 * k), L = .14 + .12 * ((cos(seme + k * 7 + j) + 1) / 2)
      B.faccia([[u, su + .0012, v + .003], [u + L, su + .0012, v + .002], [u + L, su + .0012, v - .002], [u, su + .0012, v - .003]], 0x8a6243)
    }
  }
}

// Neve buttata con la pala: bassa, larga, mai tonda. L'orlo finisce sotto il manto.
function neveSpalata(B, x, y, z, rx, ry, rz, seme, l, n = [8, 14, 22][l]) {
  const gobbe = (a) => 1 + .16 * sin(2 * a + seme) + .11 * sin(3 * a - seme * 1.7) + .06 * cos(5 * a + seme * 2.3)
  B.tornio(n, [[1.06, -.35, OMBRA, .95], [1, .06, 0xe6eefa], [.86, .36, NEVE], [.64, .66, NEVE], [.36, .90, NEVE], [0, .98, NEVE]].filter((_, j) => l || j % 2 || !j), (a, r, h) => {
    const k = r * gobbe(a), alto = h * (1 + .18 * r * sin(3 * a + seme * 3) + .12 * r * cos(4 * a - seme))
    return [x + rx * k * sin(a), y + ry * alto, z + rz * k * cos(a)]
  })
}

function porticina(B, i, C, l) {
  riparo(B, C, l)
  const n = [8, 12, 20][l]
  vano(B, ARCO, .406, .379, n, true)
  cornice(B, ARCO, n, [[.321, .85], [.325, .99, 0x633116], [.342, 1.012, MIELE],
    [.394, 1.012, 0xb46a32], [.411, .992, 0x89502d], [.411, .95, 0x562b18]], true)
  for (const s of [-1, 1]) {
    const y = (BASE + ARCO) / 2
    B.asse(s * .379, y, .99, .117, ARCO - BASE + .022, .212, 0x774627, .009)
    B.asse(s * .367, y, 1.012, .086, ARCO - BASE + .01, .06, 0xb47338, .009)
    B.asse(s * .333, y, 1.014, .016, ARCO - BASE, .056, MIELE)
    B.asse(s * .378, BASE + .056, 1.044, .14, .143, .223, 0x794729, .012)
  }
  // Il fondo scuro resta visibile nelle fughe.
  B.asse(0, .43, .84, .672, .71, .05, C.bordo)
  for (let j = 0; j < n; j++) {
    const p = k => [-.336 * cos(PI * k / n), ARCO + .336 * sin(PI * k / n), .84]
    B.faccia([[0, ARCO, .84], p(j + 1), p(j)], C.bordo)
  }
  const tavole = l ? 8 : 6
  for (let j = 0; j < tavole; j++) {
    const x = .684 * (j / tavole - .5) + .002, X = x + .684 / tavole - .004
    const cima = u => ARCO + sqrt(.345 ** 2 - u ** 2)
    B.tavola([[x, .087], [X, .087], [X, cima(X)], [x, cima(x)]], .88, .055, j % 3 === 1 ? C.vena : C.porta, l ? .005 : 0)
    if (l > 1) {
      const u = x + .026, h = .46 + .08 * sin(j)
      B.faccia([[u, .12, .881], [u + .006, h, .881], [u + .002, h + .14, .881]], C.bordo, .94)
      B.faccia([[u + .024, .17, .881], [u + .028, .23, .881], [u + .022, h, .881]], C.vena, 1.3)
    }
  }
  // Un oblò incassato. La luce è sulla stessa tela delle lanterne.
  cornice(B, .805, n * 2, [[.092, .887], [.094, .932, 0x52311c], [.11, .937, MIELE],
    [.13, .928, 0xa2622d], [.137, .874, C.bordo]])
  intaglio(B, i)
  for (const y of [.237, .649]) {
    B.tavola([[-.32, y - .031], [-.125, y - .014], [-.083, y], [-.125, y + .014], [-.32, y + .031]], .902, .024, FERRO)
    if (l) {
      B.asta([-.304, y - .048, .91], [-.304, y + .048, .91], .017, FERRO)
      for (const x of [-.252, -.153]) B.asta([x, y, .9], [x, y, .911], .01, ORO)
    }
  }
  B.asse(.224, .473, .9, .075, .129, .023, FERRO, .008)
  B.asta([.224, .492, .896], [.224, .492, .95], .022, ORO)
  B.sfera(.224, .492, .958, .043, .043, .034, ORO, l ? 10 : 6)
  // Una soglia e un secondo gradino, con le estremità che entrano nella neve.
  gradino(B, 1.243, .017, .997, .14, .49, C.seme, l)
  gradino(B, 1.471, -.024, 1.043, .135, .245, C.seme + 3, l)
  // la neve spalata da una parte e dall'altra, che si mangia le teste dei gradini, e quella portata dalle scarpe
  for (const s of [-1, 1]) {
    neveSpalata(B, .56 * s, -.05, 1.27, .17, .17, .30, C.seme + s, l)
    neveSpalata(B, .59 * s, -.07, 1.46, .18, .13, .19, C.seme + s * 4.1, l)
  }
  if (l) {
    neveSpalata(B, -.27, .074, 1.17, .17, .024, .055, C.seme + 8, l)
    neveSpalata(B, .33, .030, 1.54, .16, .026, .07, C.seme + 11, l)
    neveSpalata(B, -.36, .030, 1.55, .13, .022, .06, C.seme + 15, l)
  }
}

function fungo(B, C, l) {
  const n = [18, 30, 48][l], fase = C.seme
  const forma = (a, r, h) => {
    const k = r / 1.62, d = (h - 1.59) / 1.5
    const p = mezzoGiro(a, r * (1 + .023 * sin(3 * a + fase) + .014 * cos(5 * a)), h)
    // Grembiule rosso e neve seguono la stessa curva a tutti i livelli.
    // Stella è bassa, Luna gonfia da un lato, Abete ha la punta stretta.
    const u = Math.max(0, (h - 1.84) / 1.165)
    const spalla = 1 + C.spalla * 4 * u * (1 - u)
    p[0] = p[0] * spalla + C.piega * u * u
    p[2] *= spalla
    p[1] += C.cupola * u * u
    p[0] += .11 * d * sin(fase - 1)
    p[2] += .076 * d * cos(fase)
    p[1] += k * (.117 * sin(a + fase) + .052 * sin(3 * a - fase) + .026 * cos(7 * a))
    return p
  }
  // Rosso sotto il risvolto. Le lamelle partono dalla corteccia.
  B.tornio(n, [[0, 1.60, 0x63351d], [.97, 1.54, 0x845431], [1.32, 1.59, 0xedcc92],
    [1.51, 1.571, 0xf6dabc], [1.586, 1.581, 0x8e2018], [1.62, 1.65, 0xb92721],
    [1.594, 1.84, 0xd84028], [1.53, 2.094, 0xc13e28], [1.12, 2.51, 0xb93926], [0, 2.8, 0x922523]], forma)
  if (l) for (let j = 0; j < n; j++) {
    const a = TAU * j / n, p = forma(a, 1.55, 1.575)
    const b = forma(a, .88, 1.524), q = forma(a, 1.32, 1.508)
    for (const s of [-1, 1]) {
      const t = forma(a + s * .044, 1.28, 1.61)
      B.faccia(s < 0 ? [b, q, t] : [b, t, q], 0xc88f58)
      B.faccia(s < 0 ? [q, p, t] : [q, t, p], 0xeecf9e)
    }
  }
  // Il bordo basso della neve scende a festoni su una zona del fungo,
  // mantenendo un margine di rosso visibile anche dal basso.
  const neve = (a, r, h) => {
    const p = forma(a, r, h)
    const peso = Math.max(0, 1 - (h - 1.91) / .42)
    p[1] -= peso * (.125 * (.5 + .5 * sin(a * 6 + fase)) ** 3 + .039 * cos(a * 9))
    return p
  }
  B.tornio(n, [[1.429, 1.977, 0x9cacc6], [1.60, 1.939, OMBRA], [1.661, 1.968, 0xe3edff],
    [1.68, 2.04, NEVE], [1.59, 2.28, NEVE], [1.4, 2.53, NEVE],
    [1.11, 2.73, NEVE], [.76, 2.89, NEVE], [.38, 2.978, NEVE], [0, 3.005, NEVE]], neve)
  if (l) {
    for (let j = 0; j < 13; j++) {
      const a = (j + .55) * TAU / 13, r = .042 + .024 * cos(3 * j)
      const p = forma(a, 1.604, 1.734 + .044 * sin(4 * j + fase))
      B.angolo = a
      B.sfera(p[0] * cos(a) - p[2] * sin(a), p[1], p[2] * cos(a) + p[0] * sin(a), r, r * .88, r * .44, 0xffe6bc, 6)
    }
    B.angolo = 0
    for (let j = 0; j < 6; j++) {
      const a = (j * 2 + .47) * TAU / 12, p = neve(a, 1.646, 1.991)
      B.asta(p, [p[0], p[1] - .15 - .072 * sin(j + fase), p[2]], .024, 0xa8cde0, 6, .003)
    }
  }
  const x = C.camino, z = -.42
  B.asse(x, 2.873, z + .147, .316, .81, .301, 0x773c2b, .014)
  if (l) for (let i = 0; i < 4; i++) {
    B.asse(x, 2.837 + i * .103, z + .158, .337, .099, .324, i % 2 ? 0x9c4931 : 0xb66444, .005)
  }
  B.asse(x, 3.236, z + .193, .418, .097, .395, 0x4c3b39, .012)
  B.sfera(x + .018, 3.292, z, .268, .105, .256, NEVE, l ? 11 : 6)
}

function mestiere(B, i, l) {
  // Tre sagome riconoscibili dal sentiero, nello spazio a sinistra della soglia.
  if (i === 0) {
    for (const [x, z, r] of [[-.835, 1.014, .175], [-.662, 1.26, .105], [-1.019, 1.02, .087]]) {
      const y = r * 2.05
      B.asta([x, -.08, z], [x, y, z], r * .52, 0xe6c995, 7, r * .32)
      B.sfera(x, y, z, r, r * .64, r, 0xca3627)
      B.sfera(x, y + r * .42, z, r * .92, r * .44, r * .95, NEVE)
    }
  } else if (i === 1) {
    for (let j = 0; j < 3; j++) for (let u = 0; u < 3 - j; u++) {
      const x = -.86 + .15 * (u + j / 2 - 1), y = .085 + .132 * j
      B.asta([x, y, .735], [x, y, 1.29], .077, j % 2 ? 0x64371c : 0x774020, 8)
      B.asta([x, y, 1.281], [x, y, 1.299], .061, 0xe1ab67, 8)
    }
    B.sfera(-.86, .42, 1.01, .205, .079, .327, NEVE)
  } else {
    for (const s of [-1, 1]) {
      const x = -.715 + .069 * s
      const punto = (w, y) => [x + w - .154 * y, y, 1.26 - .345 * y + .067 * Math.max(0, (y - .86) * 5) ** 2]
      const profilo = [[-.07, .047], [.55, .037], [.87, .044], [.99, .049], [1.06, .048], [1.096, .025]]
      for (let j = 1; j < profilo.length; j++) {
        const [h, a] = profilo[j - 1], [H, b] = profilo[j]
        const p = [punto(-a, h), punto(a, h), punto(b, H), punto(-b, H)]
        const q = p.map(([x, y, z]) => [x, y, z - .016])
        B.faccia(p, j === 4 ? MIELE : CILIEGIO)
        B.faccia([...q].reverse(), 0x553320)
        for (const k of [1, 3]) B.faccia([p[k], q[k], q[(k + 1) % 4], p[(k + 1) % 4]], MIELE)
      }
      for (const h of [.3, .508]) B.asse(x - .154 * h, h, punto(0, h)[2] + .029, .081, .045, .038, FERRO)
    }
  }
  neveSpalata(B, -.84, -.02, 1.08, .36, .15, .30, i * 2.1 + 5, l)
}
const CILIEGIO = 0xb74520

// Il piano è orizzontale. Campioniamo il bordo dei due gradini e
// raccordiamo la neve sotto le radici al pendio, una volta alla creazione.
const LATI = 20
export function appoggioCeppo(x, quota, z, giro, k, altezza) {
  const terreno = (u, v) => {
    const [dx, , dz] = attorno(giro, u * k, 0, v * k)
    return altezza(x + dx, z + dz)
  }
  let y = quota
  for (const u of [-.52, 0, .52]) for (const v of [.88, 1.24, 1.48]) {
    y = Math.max(y, terreno(u, v) - k * (v < 1.24 ? .055 : .018))
  }
  const fondo = Array.from({ length: LATI }, (_, j) => {
    const a = j * TAU / LATI
    return Math.min(-.16, (terreno(1.82 * sin(a), 1.82 * cos(a)) - y) / k - .14)
  })
  return { y, fondo }
}

function basamento(B, fondo) {
  // L'orlo esterno entra nel pendio anche sul lato a valle. La neve
  // si ferma sotto la pedata, senza nascondere la seconda alzata.
  B.tornio(LATI, [[1.82, 0, OMBRA, .68], [1.69, 1, OMBRA, .9],
    [1.56, 2, NEVE], [.83, 3, NEVE]], (a, r, h) => {
    const b = fondo[Math.round(a * LATI / TAU)]
    const y = h === 0 ? b : h === 1 ? .34 * b - .038 : h === 2 ? -.043 + .014 * sin(5*a) : -.017
    return mezzoGiro(a, r, y)
  })
}

/** 0 distante, 1 vicino su leggera e media, 2 vicino su alta e ultra. */
export function formaCeppo(i, l, fondo) {
  const B = new Bottega(l), C = CASE[i]
  if (fondo) basamento(B, fondo)
  ceppo(B, C, l)
  porticina(B, i, C, l)
  for (const a of VETRI) { B.angolo = a; finestra(B, C, l) }
  B.angolo = 0
  fungo(B, C, l)
  mestiere(B, i, l)
  // Braccio di ferro e gancio della lanterna esistente.
  B.asta([.62, 1.72, 1.016], [.62, 1.44, 1.30], .021, FERRO)
  B.asta([.62, 1.45, 1.30], [.62, 1.292, 1.30], .012, FERRO)
  return B.finisci()
}

/** I vetri luminosi mantengono il gradiente disegnato per le casette del sentiero.
 * Il piombo a croce, i battenti e i fregi sono modellati davanti alla luce. */
export function vetriCeppo(teli) {
  const vetro = zona('gnfin', 64, 64, c => {
    const g = c.createRadialGradient(32, 36, 2, 32, 32, 34)
    g.addColorStop(0, '#fff6c4'); g.addColorStop(1, '#ff9d2e')
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 31, 0, TAU); c.fill()
  })
  for (const a of VETRI) teli.push(pannello(vetro, .39, .39, mezzoGiro(a, .827, CENTRO), a))
  teli.push(pannello(vetro, .205, .205, [0, .805, .902]))
}

const VICINO = [8, 12, 17, 24]
export function casaGnomo(i, x, y, z, giro, k, fondo) {
  const casa = new THREE.LOD()
  casa.name = 'Ceppo ' + CASE[i].nome
  casa.position.set(x, y, z); casa.rotation.y = giro; casa.scale.setScalar(k)
  const livello = qualita.ora.dettaglio
  for (const l of [livello < 2 ? 1 : 2, 0]) {
    const m = new THREE.Mesh(formaCeppo(i, l, fondo), solido())
    m.castShadow = m.receiveShadow = true
    casa.addLevel(m, l ? 0 : VICINO[livello], .09)
  }
  casa.update = function (camera) {
    this.levels[1].distance = VICINO[qualita.ora.dettaglio]
    THREE.LOD.prototype.update.call(this, camera)
  }
  return casa
}
