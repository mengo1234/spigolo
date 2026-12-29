import { peluria } from './animali-inverno.js'
import { liscio } from './animali-corpo.js'

// Il padiglione originale è una conca in dodici sezioni. Recupera i punti
// dopo la quantizzazione e la divisione delle UV, così anche il bordo mobile
// delle orecchie segue il profilo e il verso reali di ogni specie.
function padiglione(F, M) {
  const A = F.attributi, p = A.position.array, n = A.normal.array, v = A.verso.array, k = F.scala / 65.535
  const base = F.giunti.orecchioS, punti = [], visti = new Set()
  let tx, ty, tz, nx = 0, ny = 0, nz = 0, lung = 0
  for (let i = 0; i < F.n; i++) {
    if (M[i] !== 5 || A.osso.array[4 * i] !== 7) continue
    const j = 3 * i, xyz = (p[j] * 65536 + p[j + 1]) * 65536 + p[j + 2]
    if (visti.has(xyz)) continue
    visti.add(xyz)
    const b = i * 4
    if (!punti.length) {
      const t = Math.hypot(v[b], v[b + 1], v[b + 2])
      tx = v[b] / t; ty = v[b + 1] / t; tz = v[b + 2] / t
    }
    const x = p[j] * k + F.da[0] * 1000, y = p[j + 1] * k + F.da[1] * 1000, z = p[j + 2] * k + F.da[2] * 1000
    const q = (x - base[0] * 1000) * tx + (y - base[1] * 1000) * ty + (z - base[2] * 1000) * tz
    lung = Math.max(lung, q)
    nx += n[b]; ny += n[b + 1]; nz += n[b + 2]
    punti.push({ x, y, z, q })
  }
  if (punti.length !== 108) return
  // L'attacco si stringe e rientra sotto la pelle. L'orecchio ruota
  // ancora sul giunto del modello, anche quando si appiattisce all'indietro.
  const indietro = F.nome === 'cane'
  const penetra = (q, asse) => (1 - liscio(.05, .37, q / lung)) * lung *
    (asse === 0 ? -.103 : asse === 1 ? (indietro ? .03 : -.104) : -.033)
  for (let i = 0; i < F.n; i++) {
    const b = i * 4, osso = A.osso.array[b]
    if (osso !== 7 && osso !== 8) continue
    const j = 3 * i, lato = osso === 7 ? 1 : -1
    const x = (p[j] * k + F.da[0] * 1000) * lato - base[0] * 1000
    const y = p[j + 1] * k + (F.da[1] - base[1]) * 1000
    const z = p[j + 2] * k + (F.da[2] - base[2]) * 1000
    const q = x * tx + y * ty + z * tz
    p[j] += lato * Math.round(penetra(q, 0) / k)
    p[j + 1] += Math.round(penetra(q, 1) / k)
    p[j + 2] += Math.round(penetra(q, 2) / k)
    if (M[i] === 5) {
      // La cavità si scurisce verso la base, senza coprire la peluria
      // e il colore locale già dipinti nell'atlante di ogni specie.
      const zona = Math.hypot(x - q * tx, y - q * ty, z - q * tz) / lung
      const centro = Math.exp(-14 * zona * zona - 8 * (q / lung - .28) ** 2)
      A.pelo.array[b + 2] = Math.round(228 * centro)
    }
  }
  for (const p of punti) {
    p.x += penetra(p.q, 0); p.y += penetra(p.q, 1); p.z += penetra(p.q, 2)
  }
  const d = nx * tx + ny * ty + nz * tz
  nx -= d * tx; ny -= d * ty; nz -= d * tz
  const r = Math.hypot(nx, ny, nz)
  nx /= r; ny /= r; nz /= r
  const lx = ty * nz - tz * ny, ly = tz * nx - tx * nz, lz = tx * ny - ty * nx
  const righe = Array.from({ length: 12 }, () => [])
  for (const p of punti) righe[Math.round(11 * p.q / lung)].push(p)
  for (const fila of righe) {
    if (fila.length !== 9) return
    fila.sort((a, b) => lx * (a.x - b.x) + ly * (a.y - b.y) + lz * (a.z - b.z))
  }
  const bordo = righe[4], a = bordo[0], b = bordo[8]
  const largo = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
  return function profilo(u, t, lato, alto, luce) {
    const j = Math.min(7, Math.floor(u * 8)), i = Math.min(10, Math.floor(t * 11))
    const z = t * 11 - i, x = u * 8 - j
    const valore = d => (1 - z) * ((1 - x) * righe[i][j][d] + x * righe[i][j + 1][d])
      + z * ((1 - x) * righe[i + 1][j][d] + x * righe[i + 1][j + 1][d])
    const h = alto * largo
    return [lato * (valore('x') + h * nx), valore('y') + h * ny, valore('z') + h * nz, lato > 0 ? 7 : 8, 5, luce]
  }
}

export function padiglioni(F, M, griglia) {
  const profilo = padiglione(F, M)
  if (!profilo) return
  for (const lato of [-1, 1]) {
    // Il canale si scurisce verso la base. L'antelice si biforca
    // risalendo verso il bordo e si perde sotto la peluria chiara.
    for (const ramo of [-1, 1]) griglia(4, 9, (q, v) => {
      const t = .16 + .59 * v, x = (q * 2 - 1) * lato
      const u = .5 + ramo * (.085 + .21 * v ** .64) + x * .063 - .07 * Math.sin(v * 5 + .4)
      const h = Math.sin(v * Math.PI) * .054 - .049 * x * x - .013
      return profilo(u, t, lato, h, .55 + .26 * v + .12 * (1 - x * x))
    })
    for (const segno of [-1, 1]) griglia(4, 12, (q, v) => {
      const x = 2 * q - 1, t = .09 + .84 * v
      const h = (.075 - .05 * v) * (1 - x * x) - .023 * x * x
      const u = .5 + .409 * segno + lato * x * .088
      return profilo(u, t, lato, h, .67 + .24 * (1 - x * x) - .06 * x * segno * lato)
    })
  }
  peluria(F, M, griglia, profilo)
}

// La massa della gorgiera si apre all'altezza degli zigomi e torna
// stretta prima del petto. Conserva la capigliatura, i pesi originali,
// la pelle attorno alle orbite e la linea di chiusura del labbro.
export function gorgiera(F, M, griglia) {
  const volpe = F.nome === 'volpe', cane = F.nome === 'cane'
  const canide = F.nome === 'lupo' || cane || volpe
  const collo = F.nome === 'stambecco' || F.nome === 'cervo'
  if (!(canide || collo)) return
  const A = F.attributi, p = A.position.array, n = A.normal.array, v = A.verso.array, h = A.pelo.array
  const { testa, muso } = F.giunti, lung = muso[2] - testa[2], k = F.scala / 65535
  const fy = testa[1], fz = testa[2], muovi = (i, d) => { p[i] = Math.max(0, Math.min(65535, p[i] + Math.round(lung * d / k))) }
  const colore = Array.from({ length: 23 }, () => [0, 0, Infinity])
  for (let i = 0; i < F.n; i++) {
    const b = i * 4, j = 3 * i
    if (M[i] !== 0 || A.osso.array[b] > 5) continue
    const z = (p[j + 2] * k + F.da[2] - fz) / lung, y = (p[j + 1] * k + F.da[1] - fy) / lung
    if (z < -1.5 || z > .54 || y > .32 || y < -1.65) continue
    const x = (p[j] * k + F.da[0]) / lung, lato = Math.sign(x), a = Math.abs(x)
    const dietro = liscio(.49, .24, z), manto = liscio(-1.5, -.8, z) * liscio(-1.65, -.81, y) * dietro
    const spalla = manto * liscio(.09, .27, a) * liscio(.15, -.17, y)
    const gola = manto * liscio(.23, .07, a) * liscio(-.34, -.63, y) * liscio(.2, .8, n[b + 2] / 127)
    const guancia = canide ? liscio(.14, .29, a) * dietro * liscio(-.31, .12, z) * liscio(.12, -.10, y) * liscio(-.44, -.25, y) : 0
    const r = cane ? .036 : .066
    muovi(j, lato * (r * guancia + .027 * spalla))
    muovi(j + 1, -.052 * guancia - .056 * gola)
    muovi(j + 2, -.031 * guancia + (canide ? .045 : .080) * gola)
    if (h[b]) {
      h[b] = Math.min(255, Math.round(h[b] * (1 + .27 * spalla + .56 * gola + .33 * guancia)))
      let vx = v[b], vy = v[b + 1] - Math.round(gola * 57), vz = v[b + 2]
      // Dalla nuca verso il petto il pelo cambia pendenza a ciocche.
      // Campo continuo in coordinate di riposo, anche sulle cuciture UV.
      // La lunghezza governa anche la semina dei nastri su tutto il corpo.
      if (F.nome === 'lupo' && z < 0) {
        const collo = spalla * liscio(0, -.26, z)
        const fascia = Math.sin(24 * z - 14 * y + 3 * x + 1.2 * Math.sin(9 * y))
        vx += lato * collo * (32 + 19 * fascia)
        vy -= collo * (76 + 28 * fascia)
        vz += collo * (14 + 23 * fascia)
      }
      const s = 127 / (Math.hypot(vx, vy, vz) || 1)
      v[b] = Math.round(vx * s); v[b + 1] = Math.round(vy * s); v[b + 2] = Math.round(vz * s)
    }
    if (!canide || z < .1 || a < .24 || n[b] < 55) continue
    for (let q = 0; q < colore.length; q++) {
      const d = (y - .035 + q * .012) ** 2 + (z - .225 - .031 * Math.cos(q * 7.3)) ** 2
      if (d < colore[q][2]) { colore[q][0] = A.uv.array[i * 2]; colore[q][1] = A.uv.array[i * 2 + 1]; colore[q][2] = d }
    }
  }
  if (!canide) return
  for (const lato of [-1, 1]) for (let q = 0; q < colore.length; q++) {
    if (!Number.isFinite(colore[q][2])) continue
    const onda = Math.sin(q * 4.8 + .67 * lato), j = q / 22, filo = Math.cos(7.21 * q)
    griglia(2, 4, (u, t) => {
      const w = (.5 - u) * 2 * lato, uscita = (1 - .93 * t ** 3)
      const l = (.086 + .048 * onda + .014 * filo) * t
      let x = (volpe ? .282 : cane ? .41 : .322) + (.124 + .034 * j + .015 * onda) * Math.sin(t * 1.48)
        - .016 * w * w * uscita - .071 * Math.abs(j - .55) - .009 * t * t
      let y = .015 - .239 * j + .024 * w * uscita - l * (.36 + .78 * j)
      let z = .266 - .016 * j + .047 * filo - (.187 + .052 * onda) * t - w * .009 * uscita
      if (F.nome === 'lupo') {
        // Stesse radici e quattro segmenti. Il bordo si assottiglia
        // prima della punta, che si ripiega verso il collo sotto l'orecchio.
        const falda = .5 + .5 * Math.sin(15 * j + .45 * lato)
        x += t * (.053 + .018 * falda - .068 * t)
        y -= t * t * (.035 + .105 * j + .028 * falda) + .018 * w * t * uscita
        z -= t * (.083 + .078 * falda + .024 * j) - .006 * w * t * uscita
      }
      const luce = .39 + .30 * t - .14 * w * w * uscita + .06 * filo
      return [x * lato * lung * 1000, (fy + y * lung) * 1000, (fz + z * lung) * 1000, 5, 11, luce, colore[q]]
    })
  }
}

// Misure di strumenti/animali_forme.py, dalla corona al bordo di carico.
// L'unghione originale conserva la suola e lo sperone. Il rivestimento
// in corno si incurva in punta e lascia libera la fessura centrale.
const ZOCCOLO = { cervo: 34, capriolo: 19.55, camoscio: 24.48, stambecco: 34.68 }
export function unghioni(F, M, griglia) {
  if (!ZOCCOLO[F.nome]) return
  const A = F.attributi, p = A.position.array, k = F.scala / 65.535
  for (const [osso, sigla] of [[16, 'AS'], [21, 'AD'], [25, 'PS'], [29, 'PD']]) {
    const no = F.giunti['piede' + sigla], pu = F.giunti['punta' + sigla]
    const x0 = pu[0] * 1000, z0 = no[2] * 1000, L = (pu[2] - no[2]) * 1000
    const dietro = osso > 21, w = ZOCCOLO[F.nome] * (dietro ? .94 : 1)
    const h = F.giunti.piedeAS[1] * 527 * (dietro ? .95 : 1)
    for (let i = 0; i < F.n; i++) {
      if (A.osso.array[4 * i] !== osso || M[i] !== 2) continue
      const o = 3 * i, x = p[o] * k + F.da[0] * 1000 - x0, y = p[o + 1] * k + F.da[1] * 1000
      const z = p[o + 2] * k + F.da[2] * 1000 - z0
      const f = liscio(1.12, .53, y / h)
      p[o] -= Math.round((x - Math.sign(x) * w * .51) * .29 * f / k)
      p[o + 2] -= Math.round((z - .36 * L) * .23 * f / k)
    }
    for (const dito of [-1, 1]) griglia(16, 8, (u, t) => {
      const a = -u * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
      const smusso = .88 + .12 * liscio(0, .14, t) - .31 * liscio(.84, 1, t)
      const punta = s > 0 ? s * s : 0
      const y = .2 + h * t * (1.234 + .021 * c + .063 * s)
      const x = w * ((.56 - .105 * punta - .065 * t ** 3) * dito + (.54 - .093 * punta + .046 * t) * c * smusso)
      const z = L * (.435 - .149 * t + .055 * t * t + (.615 - .221 * t - .119 * t ** 3) * s * smusso)
      const solco = .086 * Math.sin(20.3 * t + .5 * s)
      const luce = .32 + .26 * (1 - t) + solco - .15 * liscio(.71, 1, -c * dito) + .25 * liscio(.62, .92, t)
      return [x0 + x, y, z0 + z, osso, 7, luce]
    })
  }
}

// Sotto le quattro dita il cuscinetto affiora quando si solleva il piede.
// Il profilo del suolo resta quello della pianta originale.
const ZAMPA = { lupo: [41, 46], volpe: [17.5, 21], cane: [49, 52], lepre: [15, 17], marmotta: [18, 16] }
export function cuscinetti(F, griglia) {
  const misure = ZAMPA[F.nome]
  if (!misure) return
  for (const [osso, sigla] of [[16, 'AS'], [21, 'AD'], [25, 'PS'], [29, 'PD']]) {
    const no = F.giunti['piede' + sigla], pu = F.giunti['punta' + sigla]
    const x0 = pu[0] * 1000, z0 = no[2] * 1000, L = (pu[2] - no[2]) * 1000
    const w = misure[0] * (osso > 21 ? .94 : 1), h = misure[1] * (osso > 21 ? .95 : 1)
    for (let i = 0; i < 4; i++) {
      const q = i * 2 / 3 - 1
      griglia(6, 4, (u, t) => {
        const a = -u * Math.PI * 2, l = .23 + .91 * Math.sin(Math.PI * t)
        const x = x0 + w * (.74 * q + .202 * l * Math.cos(a))
        const z = z0 + L * (.839 - .19 * q * q + .162 * l * Math.sin(a))
        return [x, .1 + h * t * .198, z, osso, 7, .31 + .19 * t + .05 * Math.cos(a)]
      })
    }
  }
}
