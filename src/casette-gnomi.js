// Tre case nel ceppo. La facciata guarda +z. Le stesse luci del sentiero
// restano nella tela comune, i solidi di una casetta sono un'unica maglia.
import * as THREE from 'three'
import { qualita } from './qualita.js'
import { GLSL_NEVE_SOPRA, conNeveSopra, luccica } from './neve-sopra.js'

const { PI, sin, cos, sqrt } = Math, TAU = 2 * PI
const NEVE = 0xf6faff, OMBRA = 0xb8cbe6, FERRO = 0x27232a, MIELE = 0xe7a35a, ORO = 0xf3b548
const BIANCHI = new Set([NEVE, OMBRA, 0xe6eefa]), LANTERNA = [.62, 1.12, 1.3]
const liscio = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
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
  p = []; c = []; i = []; fatta = []; angolo = 0; genere = 0 // genere: 0 legno e ferro, 1 neve, 2 cappello, 3 lamelle (la pelle è in legnoNeve)
  punto(p, tinta, luce = 1) {
    const c = colore(tinta), i = this.p.length / 3
    this.p.push(...(this.angolo ? attorno(this.angolo, ...p) : p))
    this.c.push(c.r * luce, c.g * luce, c.b * luce); this.fatta.push(BIANCHI.has(tinta) ? 1 : this.genere)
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
  sfera(x, y, z, rx, ry, rz, tinta, n = 8, fine = 0) {
    const passi = [3, 4, 5][this.livello] + fine
    n = Math.min(n, [5, 7, 11][this.livello] + fine * 3)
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
    g.setAttribute('fatta', new THREE.Float32BufferAttribute(this.fatta, 1))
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
      const f = C.seme + 2.3 * i + a, tinta = legni[(i + legni.length + Math.floor(a + C.seme)) % legni.length] // senza il giro in più, con a negativo l'asse usciva bianca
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
    if (l) cresta(B, C.seme + i * 2.7, l)
  }
  B.angolo = 0
}

// La neve rimasta sulla schiena di una radice: una striscia che nasce e muore a zero, più larga dove la radice è piana.
// La striscia copre la schiena della radice e ne segue la forma. Quanto è neve lo decide la pelle: «fatta» va da -1 in mezzo a -2 sull'orlo, dove si sfrangia sul legno.
function cresta(B, seme, l) {
  const n = l > 1 ? 12 : 8, m = l > 1 ? 8 : 6, file = []
  for (let j = 0; j <= n; j++) {
    const q = j / n, t = .06 + .87 * q, r = .24 - .113 * t, x = .09 * t, y = .48 - .77 * t, z = .78 + .79 * t, nasce = liscio(0, .38, q), manto = liscio(.55, .92, q)
    file.push(Array.from({ length: m + 1 }, (_, k) => {
      const e = k / m * 2 - 1, a = e * 1.38 + .10 * sin(q * 5 + seme), colma = Math.max(0, 1 - (e * 1.25) ** 2), g = r + .004 + (.016 + .024 * nasce + .010 * sin(q * 11 + seme + e * 3) * nasce + .022 * manto) * colma
      const v = B.punto([x + g * sin(a), y + g * cos(a) * .72, z + g * cos(a) * .69], NEVE)
      B.fatta[v] = -1 - Math.min(1, Math.max(Math.abs(e + .12 * sin(q * 7 + seme)) * (1 - manto), 1 - nasce)); return v
    }))
  }
  for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) { const a = file[j][k], b = file[j][k + 1], c = file[j + 1][k], d = file[j + 1][k + 1]; B.i.push(a, c, b, b, c, d) }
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

// La neve ai lati dei gradini. Il labbro segue la testa delle tavole, pedata per pedata: ci si appoggia sopra di un dito, non le attraversa.
function sponda(B, s, seme, l) {
  const V = l > 1 ? [.96, 1.02, 1.08, 1.14, 1.20, 1.246, 1.254, 1.30, 1.36, 1.42, 1.474, 1.482, 1.53, 1.58, 1.62, 1.66, 1.69] : l ? [.96, 1.08, 1.2, 1.246, 1.254, 1.36, 1.474, 1.482, 1.58, 1.66, 1.69] : [.96, 1.246, 1.254, 1.474, 1.482, 1.66, 1.69]
  const file = V.map((v) => {
    const alto = v < 1.25 ? .087 : v < 1.48 ? .0435 : -.10, orlo = v < 1.25 ? .4985 : .5215, vivo = 1 - liscio(1.40, 1.68, v), m = .5 + .5 * sin(v * 9 + seme), piede = .087 - .06 * liscio(1.12, 1.46, v) - .12 * liscio(1.42, 1.68, v)
    const x = orlo - .010 - .022 * (.5 + .5 * sin(v * 23 + seme)), su = (.045 + .040 * m) * vivo + .006, largo = (.20 + .06 * m) * (.30 + .70 * Math.sqrt(vivo)), giu = v > 1.67 // davanti e di fianco scende fin sotto il pendio: a valle non resta un lembo per aria
    // il labbro sta sulla tavola; il dosso dietro ha una linea sua, morbida, che non sente il salto fra una pedata e l'altra
    return [[x - .004, -.55], [x, alto + .001], ...[.12, .28, .46, .64, .82, 1].filter((_, k) => l > 1 || k % 2).map((q) => { const f = sin(PI * Math.min(1, .16 + q * .84)), h = piede + su * f - (.13 + piede * .5) * q ** 2.2; return [x + .012 + (largo + .10) * q, q < .2 ? Math.max(alto + .010, h) : h] }), [x + .012 + (largo + .10) * 1.12, -.55]].map(([u, h]) => B.punto([s * u, giu ? -.55 : h, v], NEVE))
  })
  for (let j = 1; j < file.length; j++) for (let k = 1; k < file[j].length; k++) { const a = file[j - 1][k - 1], b = file[j - 1][k], c = file[j][k - 1], d = file[j][k]; if (s > 0) B.i.push(a, c, b, b, c, d); else B.i.push(a, b, c, b, d, c) }
}

// Un velo di neve portato dalle scarpe, posato sulla tavola.
function velo(B, x, y, z, rx, ry, rz, seme, l) {
  B.tornio([6, 10, 16][l], [[1, .02, NEVE], [.7, .8, NEVE], [0, 1, NEVE]], (a, r, h) => {
    const k = r * (1 + .20 * sin(2 * a + seme) + .15 * sin(3 * a - seme * 1.7) + .09 * cos(5 * a + seme))
    return [x + rx * k * sin(a), y + ry * h, z + rz * k * cos(a)]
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
  for (const e of [-1, 1]) sponda(B, e, C.seme + e, l)
  if (l) {
    velo(B, -.27, .0875, 1.15, .15, .009, .050, C.seme + 8, l)
    velo(B, .31, .044, 1.40, .13, .008, .045, C.seme + 11, l)
    velo(B, -.33, .044, 1.42, .11, .007, .035, C.seme + 15, l)
  }
}

function fungo(B, C, l) {
  const n = [20, 44, 72][l], fase = C.seme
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
  // La cappella: una curva sola dall'orlo alla cima, la stessa che poi porta la neve.
  const CAPPA = [[1.62, 1.65], [1.612, 1.75], [1.594, 1.86], [1.53, 2.094], [1.36, 2.33], [1.12, 2.51], [.80, 2.665], [.42, 2.77], [0, 2.8]], passi = CAPPA.length - 1
  const curva = (u) => { // Catmull-Rom; torna punto e verso fuori
    const q = Math.min(.9999, Math.max(0, u)) * passi, i = Math.floor(q), t = q - i, P = (j) => j < 0 ? [2 * CAPPA[0][0] - CAPPA[1][0], 2 * CAPPA[0][1] - CAPPA[1][1]] : j > passi ? [-CAPPA[passi - 1][0], CAPPA[passi - 1][1]] : CAPPA[j]
    const f = (k) => .5 * (2 * P(i)[k] + (P(i + 1)[k] - P(i - 1)[k]) * t + (2 * P(i - 1)[k] - 5 * P(i)[k] + 4 * P(i + 1)[k] - P(i + 2)[k]) * t * t + (3 * P(i)[k] - P(i - 1)[k] - 3 * P(i + 1)[k] + P(i + 2)[k]) * t ** 3)
    const d = (k) => .5 * (P(i + 1)[k] - P(i - 1)[k] + 2 * (2 * P(i - 1)[k] - 5 * P(i)[k] + 4 * P(i + 1)[k] - P(i + 2)[k]) * t + 3 * (3 * P(i)[k] - P(i - 1)[k] - 3 * P(i + 1)[k] + P(i + 2)[k]) * t * t)
    const L = Math.hypot(d(0), d(1)) || 1; return [f(0), f(1), d(1) / L, -d(0) / L]
  }
  // Rosso sotto il risvolto. Le lamelle partono dalla corteccia.
  B.genere = 3
  B.tornio(n, [[0, 1.60, 0x63351d], [.97, 1.54, 0x845431], [1.32, 1.585, 0xd9b27c], [1.51, 1.575, 0xe9c99c]], forma)
  B.genere = 2
  B.tornio(n, [[1.51, 1.575, 0xe0b088], [1.575, 1.578, 0x7c2219], [1.606, 1.606, 0x8e2018], ...[0, .04, .10, .18, .27, .38, .5].filter((_, k) => l || k % 3 === 0).map((u) => { const [r, h] = curva(u); return [r, h, [0xa8261c, 0xb92c20, 0xc83826, 0xcf3d28, 0xc93a27, 0xb93926, 0xb93926][Math.round(u * 12)]] }), [0, 2.76, 0x922523]], forma)
  B.genere = 3
  if (l) for (let j = 0; j < n; j++) { // lamelle vere: lame sottili, due facce l'una. Le lunghe entrano nella corteccia, tutte nascono e muoiono a zero
    const a = TAU * j / n, da = [.93, 1.20, 1.05, 1.28][j % 4], passi = [0, .22, .62, 1]
    const chiaro = (r) => new THREE.Color(0x845431).lerp(new THREE.Color(0xe9c99c), liscio(.94, 1.42, r)).getHex()
    for (const verso of [1, -1]) {
      const P = passi.map((t) => { const r = da + (1.53 - da) * t, h = r < 1.32 ? 1.54 + (r - .97) * .1286 : 1.585 - (r - 1.32) * .0526, c = chiaro(r); return [B.punto(forma(a, r, h + .012), c), B.punto(forma(a, r, h + .010 - .066 * sin(PI * t ** .8)), c)] })
      for (let k = 1; k < P.length; k++) { const [a0, b0] = P[k - 1], [a1, b1] = P[k]; if (verso > 0) B.i.push(a0, a1, b1, a0, b1, b0); else B.i.push(a0, b1, a1, a0, b0, b1) }
    }
  }
  B.genere = 0
  // La neve sul cappello: segue la cappella, spessa dove il vento l'ha lasciata; verso il basso si assottiglia e cola a lingue.
  const orlo = (a) => .235 - .080 * (.5 + .5 * sin(a * 3 + fase)) ** 2 - .085 * (.5 + .5 * sin(a * 7 - fase * 1.7)) ** 4 - .020 * sin(a * 11 + fase * 2.1)
  const spessa = (a, u) => (.185 - Math.max(0, C.spalla - .04) * .6) * (1 + .20 * sin(a * 2 + fase * 1.3) * (1 - u) + .13 * sin(a * 3 - fase + u * 5) * (1 - u) + .07 * sin(a * 6 + fase + u * 9) * (1 - u))
  const neve = (a, t, fuori) => { // t: 0 all'orlo, 1 in cima; fuori: quanto dello spessore
    const u = orlo(a) + (1 - orlo(a)) * t, [r, h, nr, nh] = curva(u), g = fuori * spessa(a, u)
    return forma(a, Math.max(0, r + nr * g), h + nh * g)
  }
  const T = [[0, -.10], [0, .05], [.012, .12], [.04, .22], [.08, .34], [.14, .49], [.21, .64], [.30, .79], [.40, .90], [.52, .98], [.66, 1.02], [.80, 1.07], [.91, 1.12], [1, 1.16]].filter((_, k) => l || k % 2 || k > 12)
  B.tornio(n, T.map(([t, f], j) => [t === 1 ? 0 : j + 1, 0, j < 2 ? OMBRA : NEVE]), (a, j) => neve(j ? a : 0, ...(j ? T[j - 1] : T.at(-1))))
  if (l) {
    for (let j = 0; j < 13; j++) {
      const a = (j + .55) * TAU / 13, r = .042 + .024 * cos(3 * j)
      const p = forma(a, 1.604, 1.734 + .044 * sin(4 * j + fase))
      B.angolo = a
      B.sfera(p[0] * cos(a) - p[2] * sin(a), p[1], p[2] * cos(a) + p[0] * sin(a), r, r * .88, r * .30, 0xf0dcbc, l > 1 ? 10 : 7)
    }
    B.angolo = 0
    for (let j = 0; j < 6; j++) {
      const a = (j * 2 + .47) * TAU / 12, p = neve(a, .04, .15)
      B.asta(p, [p[0] * 1.05, p[1] - .25 - .06 * sin(j + fase), p[2] * 1.05], .022, 0xa8cde0, 6, .003)
    }
  }
  const x = C.camino, z = -.42
  B.asse(x, 2.873, z + .147, .316, .81, .301, 0x773c2b, .014)
  if (l) for (let i = 0; i < 4; i++) {
    B.asse(x, 2.837 + i * .103, z + .158, .337, .099, .324, i % 2 ? 0x9c4931 : 0xb66444, .005)
  }
  B.asse(x, 3.236, z + .193, .418, .097, .395, 0x4c3b39, .012)
  B.sfera(x + .018, 3.292, z, .268, .105, .256, NEVE, l ? 18 : 6, l)
}

function mestiere(B, i, l) {
  // Tre sagome riconoscibili dal sentiero, nello spazio a sinistra della soglia.
  if (i === 0) {
    for (const [x, z, r] of [[-.835, 1.014, .175], [-.662, 1.26, .105], [-1.019, 1.02, .087]]) {
      const y = r * 2.05
      B.asta([x, -.08, z], [x, y, z], r * .52, 0xe6c995, 7, r * .32)
      B.genere = 2; B.sfera(x, y, z, r, r * .64, r, 0xc23425, l ? 16 : 6, l); B.genere = 0
      B.sfera(x + r * .05, y + r * .36, z - r * .03, r * .90, r * .46, r * .93, NEVE, l ? 16 : 6, l)
    }
  } else if (i === 1) {
    for (let j = 0; j < 3; j++) for (let u = 0; u < 3 - j; u++) {
      const x = -.86 + .15 * (u + j / 2 - 1), y = .085 + .132 * j
      B.asta([x, y, .735], [x, y, 1.29], .077, j % 2 ? 0x64371c : 0x774020, 8)
      B.asta([x, y, 1.281], [x, y, 1.299], .061, 0xe1ab67, 8)
    }
    B.sfera(-.86, .42, 1.01, .205, .079, .327, NEVE, l ? 14 : 6, l)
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

function basamento(B, C, l, fondo) {
  // Una pelle sola dal pendio al tronco. L'orlo esterno entra nel terreno anche a valle; verso il ceppo la neve
  // sale, si accumula contro le radici e scende fra l'una e l'altra. Davanti ai gradini resta sotto la pedata.
  const n = [20, 36, 60][l], R = [[1.82, 1.60, 1.30, 1.06, .93], [1.82, 1.70, 1.56, 1.38, 1.20, 1.05, .93], [1.82, 1.74, 1.65, 1.55, 1.45, 1.34, 1.23, 1.13, 1.04, .97, .90]][l]
  const radici = Array.from({ length: 7 }, (_, i) => .75 + i * (TAU - 1.5) / 6 + .055 * sin(i + C.seme)), fase = C.seme
  const gira = (d) => Math.abs(Math.atan2(sin(d), cos(d)))
  B.tornio(n, R.map((r, j) => [r, 0, j ? NEVE : OMBRA, j ? 1 : .8]), (a, r) => {
    const q = a * LATI / TAU, i = Math.floor(q), t = q - i, b = fondo[i % LATI] * (1 - t) + fondo[(i + 1) % LATI] * t
    const lato = liscio(.44, .80, gira(a)), vicino = liscio(1.72, 1.0, r), dentro = liscio(1.82, 1.50, r)
    let h = b * (1 - dentro) - .035 * dentro
    let alta = .13 * (1 + .45 * sin(2 * a + fase) + .3 * sin(5 * a - fase)) * vicino ** 1.6
    for (const w of radici) { const d = gira(a - w) * r; alta += (.085 + .03 * sin(w * 5 + fase)) * Math.exp(-((d / .27) ** 2)) * liscio(1.78, 1.35, r) }
    h += lato * (alta + .014 * sin(7 * a + r * 9 + fase) * dentro)
    return mezzoGiro(a, r * (1 - .02 * dentro * sin(4 * a + fase)), h)
  })
}

/** La pelle delle casette: la neve è quella del manto (neve-sopra.js), il cappello ha grana, chiazze, orlo scuro e brina, le lamelle le loro righe.
 *  I vetri fanno luce da sé; quella calda su porta e neve arriva dai lumi comuni (lumi.js). Un materiale solo, una chiamata a casa come prima. */
let PELLE
export function legnoNeve() {
  if (PELLE) return PELLE
  const m = PELLE = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: .05 })
  m.onBeforeCompile = (s) => {
    conNeveSopra(s)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fatta; varying float vFatta; varying vec3 vCasa, vMondoC;')
      .replace('#include <project_vertex>', `#include <project_vertex>\nvFatta=fatta; vCasa=position; vMondoC=(modelMatrix*vec4(transformed,1.)).xyz;`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vFatta; varying vec3 vCasa, vMondoC;
      float ch(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float cn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
      ${GLSL_NEVE_SOPRA}
      float cBrina=0., cNeve=0., cRuga=0.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float cDst=length(vViewPosition), cFine=1.-smoothstep(5.,16.,cDst); cNeve=smoothstep(.5,.9,vFatta)*(1.-smoothstep(1.1,1.5,vFatta));
      if(vFatta<-.5){ float q=-vFatta-1., nq=cn(vCasa*13.)*.55+cn(vCasa*34.)*.30+mix(.5,cn(vCasa*95.),cFine)*.15; cNeve=smoothstep(-.03,.03,.30+nq*.85-q); diffuseColor.rgb=mix(vec3(.125,.052,.024)*(.75+.5*cn(vec3(vCasa.x*40.,vCasa.y*6.,vCasa.z*6.))),diffuseColor.rgb,cNeve); }
      if(vFatta>1.5&&vFatta<2.5){ // la cappella: fibre dal centro all'orlo, chiazze, orlo vecchio e scuro, brina
        float g=atan(vCasa.x,vCasa.z), larga=cn(vCasa*2.3+4.), media=cn(vCasa*7.), fibra=cn(vec3(g*34.,vCasa.y*3.,length(vCasa.xz)*2.)), grana=mix(.5,cn(vCasa*62.),cFine), poro=mix(.5,cn(vCasa*170.),1.-smoothstep(2.,6.,cDst));
        float bordo=1.-smoothstep(1.60,1.92,vCasa.y+(media-.5)*.16);
        diffuseColor.rgb*=(.66+.34*larga+.26*media)*(.86+.28*mix(.5,fibra,cFine))*(.88+.24*grana); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.46,.40,.42),bordo*.62*step(1.2,vCasa.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.17,.09),smoothstep(.62,.80,media*.6+larga*.4)*.40);
        cBrina=smoothstep(.50,.78,media*.42+grana*.26+poro*.14+larga*.18+.16*smoothstep(1.75,2.05,vCasa.y))*.72; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.75,.82),cBrina); cRuga=(fibra-.5)*.6+(grana-.5)*.5; }
      else if(vFatta>3.5){ vec3 v=vCasa-vec3(${LANTERNA.map((x) => x.toFixed(2)).join(',')}); if(abs(v.y)<.14&&max(abs(v.x),abs(v.z))<.12){ float u=abs(v.x)>.103?v.z:v.x; diffuseColor.rgb=mix(vec3(1.,.40,.08),vec3(1.,.74,.30),exp(-dot(vec2(u,v.y),vec2(u,v.y))*90.)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.95,.74),smoothstep(1.,.35,length(vec2(u/.026,(v.y-.012)/.058)))); if(abs(u)<.022&&v.y<-.045) diffuseColor.rgb=vec3(.92,.62,.30); } }
      else if(vFatta>2.5){ float g=atan(vCasa.x,vCasa.z), q=length(vCasa.xz); diffuseColor.rgb*=(.74+.40*cn(vec3(g*60.,q*2.,1.)))*(.55+.45*smoothstep(.95,1.5,q)); }
      vec3 cTinta=vec3(1.), cN=vec3(0.,1.,0.);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(vFatta>1.5?mix(.60-cRuga*.25,.92,cBrina):roughnessFactor,.93,cNeve);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-min(1.,abs(vFatta));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(cNeve>.01){ cN=neveSopra(vMondoC,inverseTransformDirection(normal,viewMatrix),cDst,cTinta); normal=normalize(mix(normal,(viewMatrix*vec4(cN,0.)).xyz,cNeve*.62)); diffuseColor.rgb=mix(diffuseColor.rgb,cTinta*mix(vec3(1.),diffuseColor.rgb,.35),cNeve); }
      else if(vFatta>1.5&&cFine>.01){ vec3 sg=vec3(cn(vCasa*31.),cn(vCasa*31.+9.),cn(vCasa*31.+17.))-.5+(vec3(cn(vCasa*90.),cn(vCasa*90.+9.),cn(vCasa*90.+17.))-.5)*.6; normal=normalize(normal+(viewMatrix*vec4(sg,0.)).xyz*.26*cFine); }`)
      .replace('#include <opaque_fragment>', luccica('cNeve', 'vMondoC', 'cDst') + `
      #ifdef USE_FOG
      if(vFatta>3.5) outgoingLight=diffuseColor.rgb*mix(.85,.52,smoothstep(0.,.12,uGiorno.w));
      #endif
      #include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'ceppo'; return m
}

/** 0 distante, 1 vicino su leggera e media, 2 vicino su alta e ultra. */
export function formaCeppo(i, l, fondo) {
  const B = new Bottega(l), C = CASE[i]
  if (fondo) basamento(B, C, l, fondo)
  ceppo(B, C, l)
  porticina(B, i, C, l)
  vetriCeppo(B, l)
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
function vetriCeppo(B, l) {
  const n = [8, 14, 24][l]; B.genere = 4
  const tondo = (y, z, r) => { const c = B.punto([0, y + r * .1, z], 0xfff0b0), o = [.55, 1].map((q) => Array.from({ length: n + 1 }, (_, k) => B.punto([r * q * sin(TAU * k / n), y + r * q * cos(TAU * k / n), z], q < 1 ? 0xffd070 : 0xff9d2e))); for (let k = 0; k < n; k++) B.i.push(c, o[0][k + 1], o[0][k], o[0][k], o[0][k + 1], o[1][k + 1], o[0][k], o[1][k + 1], o[1][k]) }
  for (const a of VETRI) { B.angolo = a; tondo(CENTRO, .827, .195) }
  B.angolo = 0; tondo(.805, .902, .1025)
  const [x, y, z] = LANTERNA // i quattro vetri della lanterna; la fiamma dentro la disegna la pelle
  for (let q = 0; q < 4; q++) { const g = q * PI / 2, S = sin(g), K = cos(g); B.faccia([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, h]) => [x + S * .104 + K * u * .099, y + h * .128, z + K * .104 - S * u * .099]), 0xffb347) }
  B.genere = 0
}

const VICINO = [8, 12, 17, 24]
export function casaGnomo(i, x, y, z, giro, k, fondo) {
  const casa = new THREE.LOD()
  casa.name = 'Ceppo ' + CASE[i].nome
  casa.position.set(x, y, z); casa.rotation.y = giro; casa.scale.setScalar(k)
  const livello = qualita.ora.dettaglio
  for (const l of [livello < 2 ? 1 : 2, 0]) {
    const m = new THREE.Mesh(formaCeppo(i, l, fondo), legnoNeve())
    m.castShadow = m.receiveShadow = true
    casa.addLevel(m, l ? 0 : VICINO[livello], .09)
  }
  casa.update = function (camera) {
    this.levels[1].distance = VICINO[qualita.ora.dettaglio]
    THREE.LOD.prototype.update.call(this, camera)
  }
  return casa
}
