// Le quote sono in metri. Le forme sono condivise dalle istanze di Cose.
// Sulla coperta il passaggio fra il gancio e le spalle cambia anche le normali.
import * as T from 'three'

const PI = Math.PI, TAU = 2 * PI, { sin, cos, abs, exp } = Math
const curva = (a, b, t) => T.MathUtils.smoothstep(t, a, b)
const onda = t => exp(-t * t)
const mescola = T.MathUtils.lerp

// Trama a saia, con coste diagonali e piccoli nodi sfalsati nel filo.
let fibra, lana
function armatura() {
  if (fibra) return fibra
  const n = 64, dati = new Uint8Array(n * n)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const ordito = (((i >> 2) - (j >> 2)) & 3) < 2
    const t = ordito ? i : j
    dati[i + j * n] = 123 + 76 * sin((t + .5) * PI / 2) + 32 * sin((i - j) * PI / 8) + 14 * sin(i * 13 + j * 7)
  }
  fibra = new T.DataTexture(dati, n, n, T.RedFormat)
  fibra.wrapS = fibra.wrapT = T.RepeatWrapping
  fibra.magFilter = T.LinearFilter
  fibra.minFilter = T.LinearMipmapLinearFilter
  fibra.generateMipmaps = fibra.needsUpdate = true
  fibra.repeat.set(56, 32)
  return fibra
}

// A passi, come la coperta sotto: tutto insieme sono anche due o tre secondi su una macchina lenta, mentre si arriva alla festa.
function* plaid() {
  if (lana) return lana
  // I tre colori di partenza. I fili sottili continuano attraverso le pieghe
  // e le righe chiare contengono una fila di losanghe a punti contati.
  const w = 512, h = 288, dati = new Uint8Array(w * h * 4)
  const rosso = [165, 40, 44], crema = [233, 223, 200], blu = [36, 64, 107]
  for (let j = 0; j < h; j++) { if (j && j % 24 === 0) yield; for (let i = 0; i < w; i++) {
    const y = j % 96, x = i % 16, punto = abs(x - 7.5) + abs(y - 47.5)
    const risvolto = Math.min(j, h - j - 1, i, w - i - 1)
    let c = rosso
    if (y >= 36 && y < 60) c = punto < 2 || punto >= 5 && punto < 7 ? rosso : crema
    if (y === 31 || y === 64 || y >= 71 && y < 75 || y >= 21 && y < 25) c = blu
    if (y === 33 || y === 62 || y === 19 || y === 76) c = crema
    if (risvolto < 4) c = risvolto === 2 && ((i + j) & 3) < 2 ? crema : blu
    const brina = .95 + .045 * sin(i * 147 + j * 41) + .04 * sin(i * 1.57) + .035 * cos(j * 3.14)
    const k = 4 * (j * w + i)
    for (let q = 0; q < 3; q++) dati[k + q] = c[q] * brina
    dati[k + 3] = 255
  } }
  const map = new T.DataTexture(dati, w, h)
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  map.anisotropy = 4
  lana = new T.MeshPhysicalMaterial({
    side: T.DoubleSide, map, roughness: .97, bumpMap: armatura(), bumpScale: .0013,
    sheen: .55, sheenColor: new T.Color('#d79287'), sheenRoughness: .83, vertexColors: true,
  })
  return lana
}

// Tante superfici sullo stesso materiale. L'UV della trama resta solidale
// alle pieghe e cambia solo la posizione fra i due stati della coperta.
class Pezza {
  p = []; uv = []; c = []; indici = []
  telo(n, m, punto, tinta, trama = (u, v) => [u, v], rovescio = false) {
    const start = this.p.length / 3
    for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
      const u = i / n, v = j / m
      this.p.push(...punto(u, v))
      this.uv.push(...trama(u, v))
      this.c.push(...(typeof tinta === 'function' ? tinta(u, v) : tinta))
      if (i && j) {
        const d = start + j * (n + 1) + i, a = d - n - 2
        if (rovescio) this.indici.push(a, a + 1, d, a, d, d - 1)
        else this.indici.push(a, d, a + 1, a, d - 1, d)
      }
    }
  }
  forma() {
    const g = new T.BufferGeometry()
    for (const [k, valori, n] of [['position', this.p, 3], ['uv', this.uv, 2], ['color', this.c, 3]]) {
      g.setAttribute(k, new T.Float32BufferAttribute(valori, n))
    }
    g.setIndex(this.indici)
    g.computeVertexNormals()
    return g
  }
}

const bianco = [1, 1, 1]
const sezioni = [
  // semilarghezza, quota, dietro, davanti, ribasso sullo sterno, apertura
  [.100, .092, .105, .093, .189, .78],
  [.115, .052, .114, .123, .162, .46],
  [.220, .014, .142, .175, .146, .25],
  [.269, -.043, .163, .195, .116, .195],
  [.318, -.135, .175, .206, .066, .142],
  [.362, -.242, .191, .238, .028, .17],
  [.401, -.338, .202, .282, .008, .22],
  [.366, -.427, .206, .253, 0, .28],
  [.332, -.592, .219, .216, 0, .35],
  [.334, -.728, .227, .204, 0, .42],
]
function sezione(v, q) {
  const x = v * (sezioni.length - 1), i = Math.min(x | 0, sezioni.length - 2), t = x - i
  const a = sezioni[i][q], b = sezioni[i + 1][q]
  const da = (b - sezioni[Math.max(0, i - 1)][q]) * .5, db = (sezioni[Math.min(sezioni.length - 1, i + 2)][q] - a) * .5
  return a + t * (da + t * (3 * (b - a) - 2 * da - db + t * (2 * (a - b) + da + db)))
}

function spalle(u, v, e = 0) {
  const a = PI + (2 * u - 1) * (PI - sezione(v, 5)), x = sin(a), z = cos(a)
  const davanti = Math.max(0, z), falda = curva(.2, .95, v), presa = onda((v - .417) / .097) * davanti ** 6
  const bordo = onda((v - .053) / .04)
  const piega = .021 * sin(a * 11 + 1.05 * sin(v * 5 + a)) + .009 * sin(a * 21 - v * 3 + .28)
  const grinza = .008 * sin(v * 50 + x * 7) * presa + .007 * sin(v * 29 - a * 2.5) * curva(0, .5, v) * (1 - falda)
  const r = e + piega * (.18 + .82 * falda) + grinza + .015 * bordo
  const y = sezione(v, 1) - sezione(v, 4) * davanti ** .78
    + falda * (.024 * sin(3 * a + .2) + .009 * sin(11 * a - v * 2) - .017 * davanti)
  return [x * (sezione(v, 0) + r), y, z * (sezione(v, z > 0 ? 3 : 2) + r) + .009 * falda]
}

function appesa(u, v, e = 0) {
  // La lana si ripiega su un solo braccio della traversa lunga 34 cm.
  // Al centro il risvolto posa sul legno, i bordi scendono ai due lati.
  const a = u * 2 - 1, fuori = abs(a), t = curva(.013, .12, v)
  const laterale = -Math.sign(a) * curva(0, .35, fuori)
  const falda = .012 * sin(11 * PI * a - 2 * v) + .008 * sin(19 * PI * a + 3 * v)
  return [
    laterale * (.032 + e + t * (.026 + falda)),
    .162 - .888 * v + .011 * cos(a * 2) * v - .021 * fuori,
    Math.min(-.18 + .133 * curva(.132, .64, fuori),
      -.108 - .061 * cos(a * PI) + .006 * sin(v * PI * 4 + a) + falda * .34 - t * .013),
  ]
}

// Il dorso della coperta deve scavalcare la testa. Prima si allarga
// davanti alle spalle, poi il colpo dei polsi lo manda dietro la nuca.
function alzata(u, v, e, dietro) {
  const a = 1 - 2 * u, t = abs(a), lato = curva(.21, .94, t)
  const onda = .015 * sin(11 * a * PI + 2.7 * v) + .009 * sin(17 * a * PI - v * 3)
  const x = sin(2.694 * a), r = .416 + .1 * v + .45 * onda + (e || 0)
  return [x * r, mescola(.17 + (dietro ? -.03 : .056) * v, .022 - .445 * v, lato) + onda,
    mescola(dietro ? -.19 - .47 * v : -.075 - .007 * v, .044 + .016 * v, lato) + .38 * onda + (e || 0)]
}
const sezioniVolo = [appesa, (u, v, e) => alzata(u, v, e, false), (u, v, e) => alzata(u, v, e, true), spalle]
const prese = sezioniVolo.map(punto => [0, 1].map(u => new T.Vector3(...punto(u, 16 / 38))))
const tempi = [0, .315, .637, 1]
function tratto(k) { return k < tempi[1] ? 0 : k < tempi[2] ? 1 : 2 }
function miscela(k, i) { return (k - tempi[i]) / (tempi[i + 1] - tempi[i]) }
export function lemboCoperta(o, l, k) {
  const i = tratto(k)
  return o.copy(prese[i][l]).lerp(prese[i + 1][l], miscela(k, i))
}

function* drappeggio(punto) {
  const P = new Pezza(), n = 96, m = 38
  P.telo(n, m, punto, (u, v) => {
    const a = .98 - .21 * onda((v - .116) / .033) - .12 * onda((v - .64) / .11)
    return [a, a, a]
  }); yield
  // Sbieco rivoltato sul bordo in vista e sul collo, a sezione arrotondata.
  for (const l of [0, 1]) {
    const bordo = r => l ? 1 - r : r
    const tondo = v => .0045 * sin(PI * v)
    P.telo(m, 5, (v, t) => punto(bordo(.0028 * (1 - cos(TAU * t))), v, tondo(t * 2)), bianco, (v, t) => [l, v], !l)
    P.telo(n, 5, (u, t) => punto(u, bordo(.0045 * (1 - cos(TAU * t))), tondo(t * 2)), bianco, (u, t) => [u, l], !!l); yield
  }
  // Frange a mazzetti legate in fondo alla trama.
  for (let i = 0; i < 64; i++) {
    if (i % 16 === 8) yield
    const u = (i + .5) / 64, a = punto(u, 1), h = .018 + .014 * (.5 + .5 * sin(i * 301))
    for (const s of [-1, 1]) P.telo(3, 3, (v, t) => {
      const r = .0032 * (1 - .46 * t), g = TAU * v + 3 * t
      return [a[0] + r * cos(g) + .004 * s * t + .005 * t * sin(i * 13), a[1] - h * t + .002, a[2] + r * sin(g) + .004 * t * cos(i * 7 + s)]
    }, bianco, () => [.43, .165])
  }
  return P.forma()
}
/** `copertaVicina()` in un colpo, `copertaVicina.piano()` a passi. */
export const copertaVicina = () => { const g = copertaVicina.piano(); let q = g.next(); while (!q.done) q = g.next(); return q.value }
copertaVicina.piano = function* () {
  const g = yield* drappeggio(spalle), forme = []; for (const s of sezioniVolo.slice(0, 3)) { yield; forme.push(yield* drappeggio(s)) }
  yield; const stoffa = yield* plaid()
  for (const nome of ['position', 'normal']) g.morphAttributes[nome] = forme.map(f => f.attributes[nome])
  return [[g, stoffa, 0, true]]
}

const peso = { morphTargetInfluences: [0, 0, 0] }
export function preparaCoperta(o) {
  o.count = o.instanceMatrix.count
  peso.morphTargetInfluences.fill(0)
  for (let i = 0; i < o.count; i++) o.setMorphAt(i, peso)
  o.morphTexture.needsUpdate = true
  o.count = 0
}
export function piegaCoperta(h, piega) {
  if (h.piega === piega) return
  const o = h.v.maglie[0].o
  h.piega = piega
  const k = 1 - piega, i = tratto(k), t = miscela(k, i)
  const v = peso.morphTargetInfluences.fill(0)
  v[i] = 1 - t
  if (i !== 2) v[i + 1] = t
  o.setMorphAt(h.i, peso)
  o.morphTexture.needsUpdate = true
}

// Giacche lasciate sulla panca. Il bordo della tavola determina l'inizio
// delle falde. La giacca blu compare anche sul pancone col poggiaschiena.
const giacche = {
  giacca0: [0x5a1f24, 0x1a1b1f, 0, .12, 1],
  giacca1: [0x26384c, 0x15181d, 2.1, .15, -1],
  giacca1L: [0x26384c, 0x15181d, 2.1, .18, 1],
  giacca2: [0x6a6152, 0x2c2a26, 4.2, .15, 1],
}
const colore = (hex, luce = 1) => new T.Color(hex).multiplyScalar(luce).toArray()
let piumino
export async function giaccaPosata(tipo) {
  const [base, bordo, seme, fine, lato] = giacche[tipo], grande = tipo === 'giacca1L'
  const A = colore(base), B = colore(bordo), filo = colore(0x929190), scuro = colore(0x101217)
  const P = new Pezza(), piano = (grande ? .4725 : .466) - .474
  // Il giro di .12 rad in terrazza.js rimane nella posa. Le grinze seguono
  // l'abito disposto di traverso, la caduta segue gli spigoli del legno.
  const locale = (x, y, z) => [x * cos(.12) - z * sin(.12), y, x * sin(.12) + z * cos(.12)]
  const cresta = a => 1 - 2 * abs(sin(a)) ** .7
  const corpo = (u, v, strato = 1, e = 0) => {
    const x = (u - .5) * 2, t = v * 2 - 1
    const a = x * (.281 + .021 * sin(3.1 * t + seme)) + .019 * sin(4 * t + seme)
    const b = t * (grande && t > 0 ? .145 : .32 + .039 * sin(x * 2.7 + seme)) - .014 * x
    const dx = Math.max(0, a * lato - fine - .012), dz = Math.max(0, abs(b) - (grande ? .192 : .137))
    const fx = curva(0, .085, dx), fz = curva(0, .082, dz), z = Math.sign(b)
    const bordo = 1 - (1 - fx) * (1 - fz)
    const ruga = .011 * cresta(x * 5.2 + t * 2.2 + seme) + .008 * cresta(x * 3.1 - t * 6.4 + seme * 2) + .004 * cresta(t * 13 + x * 5)
    const cucitura = .008 * onda((x - .04 * sin(t * 4)) / .043)
    const imbottita = strato * (.039 + .012 * (1 - x * x) + ruga - cucitura) + e
    const orlo = .007 * onda((Math.max(a * lato - fine, abs(b) - (grande ? .18 : .125)) - .008) / .015)
    const y = piano + .0009 + orlo + imbottita * (1 - .78 * bordo) - Math.hypot(dx, dz) * .85
    return locale(
      a + lato * (-.8 * dx + fx * (.009 + .009 * sin(11 * t) + .65 * imbottita)),
      y,
      b + z * (-.77 * dz + fz * (.018 + .011 * sin(11 * x + seme + t) + .008 * sin(23 * x + t * 3) + .69 * imbottita))
    )
  }
  const stoffa = (u, v) => v < .032 || v > .967 || u < .022 || u > .98 ? B : A
  P.telo(40, 32, corpo, stoffa)
  P.telo(40, 32, (u, v) => corpo(u, v, 0), colore(bordo, .58), undefined, true)
  for (const l of [0, 1]) {
    P.telo(40, 3, (u, v) => corpo(u, l, v), B, undefined, !!l)
    P.telo(32, 3, (u, v) => corpo(l, u, v), B, undefined, !l)
  }
  // Zip ondulata e patta, sul verso lungo del busto.
  const zip = (t, x, e) => corpo(.5 + .02 * sin((2 * t - 1) * 4) + x, t, 1, e)
  P.telo(6, 48, (u, v) => zip(v, (u - .5) * .058, .0045 + .004 * sin(u * PI)),
    (u, v) => u === .5 ? filo : B)
  for (const l of [-1, 1]) P.telo(48, 1, (u, v) => zip(u, l * .029, .0045 - .010 * v), B)
  for (let i = 1; i < 38; i++) P.telo(2, 1, (u, v) => zip((i + v * .55) / 39, (u - .5) * .014, .0095 + .0013 * sin(u * PI)), filo)
  const inizio = .65 + .069 * sin(seme)
  P.telo(5, 6, (u, v) => zip(inizio + v * .052, (u - .5) * .029, .008 + .009 * sin(u * PI) * sin(v * PI)), colore(0x696b6d))
  // La manica libera si appoggia sopra, fa il giro del bordo e si
  // schiaccia sul polsino. Anelli successivi per fodera e rimbocco.
  const percorso = grande ? .18 : .125, lib = -.139 * lato
  const manica = (u, t, delta = 0) => {
    const g = TAU * u, su = curva(.08, .42, t), polso = curva(.72, .93, t)
    const q = .052 - .013 * polso + .0045 * sin(27 * t + seme + .8 * cos(g)) + .003 * cos(4 * g + 9 * t) + delta
    const larg = q * (1 + .21 * polso), alto = q * (.66 - .29 * polso)
    const x = lib + cos(g) * larg + lato * (.033 * sin(t * PI + seme) - t * .026)
    const y = piano + .082 - .402 * Math.max(0, t - .157) ** 1.18
    const z = .041 - (avanzamento(t) + su * (.063 + .012 * sin(t * 6 + seme)))
    return locale(x, y + sin(g) * alto * cos(su * PI / 2), z - sin(g) * alto * sin(su * PI / 2))
  }
  const avanzamento = t => Math.min(1, t / .29) * (percorso + .041)
  P.telo(20, 32, manica, (u, t) => t > .86 ? B : A)
  const chiudi = (punto, largo) => {
    const centro = [0, 1, 2].map(i => (punto(0, 0)[i] + punto(.5, 0)[i]) / 2)
    P.telo(largo, 5, (u, v) => punto(u, 0).map((a, i) => mescola(a, centro[i], .94 * v * v)
      - (i === 1 ? .018 * v : 0) + (i === 2 ? .03 * v : 0)), A)
  }
  chiudi(manica, 20)
  P.telo(20, 4, (u, v) => manica(u, 1 - v * .15, -.012), scuro, undefined, true)
  P.telo(20, 4, (u, v) => manica(u, 1 + .008 * sin(v * PI), -.012 * v), B)
  P.telo(20, 4, (u, v) => manica(u, .872 + .038 * v, .0028 * sin(PI * v)), colore(bordo, 1.8))
  // Seconda manica ripiegata di traverso. Alla spalla scende sotto
  // il tessuto del busto senza chiudersi con un taglio diritto.
  const manicaCorta = (u, v, delta = 0) => {
    const g = u * TAU, r = .048 + delta - v * .013 + .005 * sin(v * 16 + 2 * cos(g))
    const x = lato * (fine - .036 - .225 * v)
    return locale(x, piano + .041 + .024 * sin(v * PI) + r * .63 * cos(g), .065 + .016 * sin(v * 6 + seme) + r * sin(g))
  }
  chiudi(manicaCorta, 16)
  P.telo(16, 20, manicaCorta, (u, v) => v > .83 ? B : A)
  P.telo(16, 4, (u, v) => manicaCorta(u, 1 - v * .16, -.01), scuro, undefined, true)
  P.telo(16, 4, (u, v) => manicaCorta(u, 1 + .014 * sin(v * PI), -.01 * v), B)
  piumino ??= new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .69, bumpMap: armatura(), bumpScale: .00085 })
  return [[P.forma(), piumino, 0, true]]
}
