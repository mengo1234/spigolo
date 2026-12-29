import { padiglioni, gorgiera, unghioni, cuscinetti } from './animali-profili.js'
import { inverno } from './animali-inverno.js'
import { piume } from './animali-piume.js'

// I pezzi scolpiti a parte (occhi, orecchie e corna) seguono già il cranio.
// Nei .dat la pelle sotto di loro prende anche il movimento del torace.
// Rendila solidale dalle orbite in avanti e sfuma gradualmente verso la nuca.
const sat = x => Math.max(0, Math.min(1, x))
const liscio = x => { x = sat(x); return x * x * (3 - 2 * x) }
export function legaCranio(T, A, mat) {
  const p = A.position.array, b = A.osso.array, w = A.peso.array
  const { testa: t, muso: m, orecchioS: o } = T.giunti
  const k = T.scala / 65535, L = m[2] - t[2], dy = T.da[1] - t[1], dz = T.da[2] - t[2]
  for (let i = 0; i < T.n; i++) {
    if (mat[i] > 1) continue
    const y = p[i * 3 + 1] * k + dy, z = p[i * 3 + 2] * k + dz
    if (z < -L * .4 || y < -.96 * L) continue
    const radice = T.uccello ? .37 : (o[2] - t[2]) / L
    const f = liscio((z / L + .36 + Math.min(.09, y / L * .6)) / (radice + .40))
    if (f === 0) continue
    const j = i * 4
    let cranio = -1, max = j
    for (let h = j; h < j + 4; h++) {
      if (b[h] === 5 && w[h]) cranio = h
      if (w[h] > w[max]) max = h
    }
    if (b[max] > 5 || b[max] < 2) continue
    if (cranio < 0) {
      cranio = j
      for (let h = j + 1; h < j + 4; h++) if (w[h] < w[cranio]) cranio = h
      b[cranio] = 5
    }
    for (let h = j; h < j + 4; h++) {
      if (h === cranio || b[h] === 6 || b[h] === 31) continue
      const d = Math.round(f * w[h])
      w[h] -= d; w[cranio] += d
    }
  }
}

// Centro, semilarghezza, semialtezza e inclinazione del tartufo, in mm del modello già
// corretto da modellaMuso. Il bordo entra nel pelo. Nei cervidi le narici si aprono ai lati.
const NASI = {
  lupo: [763, 741, 27, 18, .07], volpe: [365, 385, 11, 8, .10], cane: [675, 696, 25, 20, .04],
  cervo: [1369, 1087, 42, 30, -.24], capriolo: [859, 618, 24, 17, -.22],
  camoscio: [875, 685, 25, 17, -.18], stambecco: [931, 798, 30, 20, -.18],
  lepre: [193, 271, 6, 4.5, .04], marmotta: [153, 312, 8, 6, .05],
}
function tartufo(F, A, M, griglia) {
  const [cy, cz, rx, ry, incl] = NASI[F.nome]
  const p = A.position.array, k = F.scala / 65.535, y0 = F.da[1] * 1000, z0 = F.da[2] * 1000
  // Arretra soltanto la vecchia superficie nascosta sotto gli incavi.
  for (let i = 0; i < F.n; i++) {
    if (M[i] > 1 || p[i * 3 + 2] * k + z0 < cz - rx) continue
    const x = (p[i * 3] * k + F.da[0] * 1000) / rx, y = (p[i * 3 + 1] * k + y0 - cy) / ry
    const w = liscio((1.12 - x * x - y * y) * 2)
    if (!w) continue
    p[i * 3 + 2] -= Math.round(.48 * rx * w / k)
    A.pelo.array[i * 4] = Math.round(A.pelo.array[i * 4] * (1 - w))
  }
  const alto = incl < 0, lato = alto ? .64 : .5
  griglia(32, 18, (u, v) => {
    const s = 2 * u - 1, t = 2 * v - 1, a = Math.abs(s)
    const x = s * (1 + t * .14), y = t + .13 * a * a - .08 * Math.exp(-100 * s * s)
    const sx = (a - lato) / (alto ? .20 : .24), sy = (t + .04 + .45 * (a - lato)) / (alto ? .43 : .31)
    const r2 = sx * sx + sy * sy, d = Math.sqrt(r2)
    const fossetta = Math.exp(-r2 * 1.65), ala = Math.exp(-((d - 1.04) ** 2) * 12)
    const solco = Math.exp(-130 * s * s) * liscio(.74 - t)
    const bordo = s ** 4 + t ** 4
    const z = .08 * ala - .34 * fossetta - .09 * solco - .28 * s * s - .11 * t * t - .57 * Math.min(1.05, bordo ** 2)
    const tinta = sat(.60 - .75 * fossetta + .18 * ala - .25 * solco - .21 * bordo)
    const rientro = 1 - .56 * liscio((bordo - .62) * 1.44)
    return [x * rx * rientro, cy + y * ry * rientro, cz + incl * y * ry + rx * z, 5, 1, tinta]
  })
}

// Gengiva continua attorno alle radici, sotto il labbro mobile. Gli incisivi e i
// canini rimangono sul cranio anche quando il lupo arriccia il labbro.
function palato(F, A, M, griglia) {
  const [ay, az, uy, uz] = F.muso, p = A.position.array, k = F.scala / 65.535
  for (let i = 0; i < F.n; i++) if (M[i] === 6 && A.osso.array[4 * i] === 5) {
    p[i * 3 + 1] += Math.round(uy * 8 / k)
    p[i * 3 + 2] += Math.round(uz * 8 / k)
  }
  const punti = [[0, 144, -33], [15, 143, -34], [27, 133, -38], [33, 105, -49], [34, 86, -54], [31, 62, -57], [24, 42, -59]]
  griglia(24, 10, (u, v) => {
    const t = Math.abs(u - .5) * 12, i = Math.min(5, Math.floor(t)), f = t - i, a = -v * Math.PI * 2
    const valore = j => punti[i][j] * (1 - f) + punti[i + 1][j] * f
    const h = valore(2) + 9 - 8 * Math.sin(a)
    const s = valore(1) + (1 - sat(t / 3)) * 6 * Math.cos(a)
    const x = valore(0) + sat(t / 3) * 6 * Math.cos(a)
    return [Math.sign(u - .5) * x, 817 + ay * s + uy * h, 581 + az * s + uz * h, 5, 8, .47 + .20 * Math.sin(a)]
  })
  // La radice del canino inferiore è a 18,5 mm dal centro, 129 mm
  // davanti agli occhi. L'arco segue prima gli incisivi, poi risale
  // verso la guancia passando attorno ai premolari.
  const sotto = [[0, 133], [13, 131], [19, 129], [23, 126], [25, 102], [26, 73], [24, 51]]
  griglia(24, 8, (u, v) => {
    const t = Math.abs(u - .5) * 12, i = Math.min(5, Math.floor(t)), f = t - i, a = v * Math.PI * 2
    const h = -80 - 2 * t / 6 + 8 * Math.sin(a)
    const s = sotto[i][1] * (1 - f) + sotto[i + 1][1] * f + (1 - sat((t - 2) / 2)) * 6 * Math.cos(a)
    const x = sotto[i][0] * (1 - f) + sotto[i + 1][0] * f + sat((t - 1) / 2) * 4.7 * Math.cos(a)
    return [Math.sign(u - .5) * x, 817 + ay * s + uy * h, 581 + az * s + uz * h, 6, 8, .54 + .14 * Math.sin(a)]
  })
}

// Indici soltanto nel primo livello della pelle. Restano invariati i gusci
// di pelo, le istanze, le ossa, gli atlanti e le geometrie a media distanza.
export function dettagliVicini(F, M) {
  if (!NASI[F.nome] && !F.uccello) return
  const A = F.attributi, V = [], I = []
  palpebre(F, M)
  // Porta la radice delle vibrisse dentro la guancia. Quando il labbro
  // si solleva il baffo segue la curva alla base, si flette verso la punta.
  const origine = { lupo: 45, cane: 47, volpe: 17, marmotta: 23, lepre: 16 }[F.nome]
  if (origine) {
    const k = F.scala / 65.535
    for (let i = 0; i < F.n; i++) if (M[i] === 10) {
      const x = A.position.array[3 * i] * k + F.da[0] * 1000
      const vicino = liscio((1.85 - Math.abs(x) / origine) / .77)
      const dx = (F.nome === 'lupo' ? 12 : 7) * vicino
      A.position.array[3 * i] -= Math.sign(x) * Math.round(dx / k)
      if (F.nome === 'lupo') {
        const d = Math.round(155 * vicino)
        A.osso.array[4 * i + 1] = 31
        A.peso.array[4 * i] = 255 - d; A.peso.array[4 * i + 1] = d
      }
    }
  }
  function griglia(nx, ny, campione) {
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const o = F.n + V.length
      V.push(campione(i / nx, j / ny))
      if (i < nx && j < ny) I.push(o, o + 1, o + nx + 1, o + 1, o + nx + 2, o + nx + 1)
    }
  }
  if (F.uccello) piume(F, M, griglia)
  else {
    padiglioni(F, M, griglia)
    gorgiera(F, M, griglia)
    unghioni(F, M, griglia)
    cuscinetti(F, griglia)
    mantello(F, A, M)
    tartufo(F, A, M, griglia)
    zampe(F, A, M, griglia)
    inverno(F, M, griglia)
    if (F.nome === 'lupo') palato(F, A, M, griglia)
  }
  const n = F.n + V.length, k = 65.535 / F.scala
  for (const a of Object.values(A)) {
    const attr = a.data ?? a, vecchi = attr.array, nuovo = new vecchi.constructor(n * (attr.stride ?? a.itemSize))
    nuovo.set(vecchi); attr.array = nuovo; attr.count = n
  }
  const nor = A.normal.array, ver = A.verso.array, N = new Float32Array(V.length * 3)
  for (let i = 0; i < I.length; i += 3) {
    const a = V[I[i] - F.n], b = V[I[i + 1] - F.n], c = V[I[i + 2] - F.n]
    const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], X = c[0] - a[0], Y = c[1] - a[1], Z = c[2] - a[2]
    for (let j = i; j < i + 3; j++) {
      const o = (I[j] - F.n) * 3
      N[o] += y * Z - z * Y; N[o + 1] += z * X - x * Z; N[o + 2] += x * Y - y * X
    }
  }
  for (let i = 0; i < V.length; i++) {
    const j = F.n + i, a = V[i], r = 127 / (Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1)
    for (let d = 0; d < 3; d++) {
      A.position.array[j * 3 + d] = Math.min(65535, Math.max(0, Math.round((a[d] - F.da[d] * 1000) * k)))
      nor[j * 4 + d] = Math.round(r * N[i * 3 + d])
    }
    ver[j * 4] = 127
    A.uv.array[j * 2] = a[6]?.[0] ?? 32768 + Math.round(a[0] * 140)
    A.uv.array[j * 2 + 1] = a[6]?.[1] ?? 32768 + Math.round((a[1] - (NASI[F.nome]?.[0] ?? F.giunti.muso[1] * 1000)) * 140)
    A.osso.array[j * 4] = a[3]; A.peso.array[j * 4] = 255
    A.pelo.array[j * 4 + 1] = a[4] * 20; A.pelo.array[j * 4 + 3] = 1 + Math.round(254 * a[5])
  }
  const attr = F.indici[0], idx = new Uint16Array(attr.count + I.length)
  idx.set(attr.array); idx.set(I, attr.count); attr.array = idx; attr.count = idx.length
  F.n = n; F.lod[0] = attr.count / 3
}

// Riprende il verso del bulbo e dei bordi già disegnati da palpebre() in
// strumenti/animali.py. Si sposta il bordo lungo la sfera, senza tagliare
// l'iride. Sulla pelle nuda il verso del pelo è libero per lo spostamento.
const OBLIQUO = { aquila: 0, gracchio: 0, cervo: .18, capriolo: .16, camoscio: .16, stambecco: .18, lupo: .36, volpe: .40, cane: -.10, lepre: .10, marmotta: .05 }
function palpebre(F, M) {
  const A = F.attributi, p = A.position.array, h = A.pelo.array, v = A.verso.array, k = F.scala / 65535
  const C = [0, 0, 0], R = [0, 0, 0], g = F.sguardo
  let bordo = -1
  for (let i = 0; i < F.n; i++) {
    if (M[i] === 9) bordo = i * 4
    if (M[i] !== 4) continue
    for (let d = 0; d < 3; d++) {
      const t = p[3 * i + d] * k + F.da[d], a = d ? t : Math.abs(t)
      C[d] = Math.max(C[d], a); R[d] = Math.min(R[d] || a, a)
    }
  }
  if (bordo < 0 || !C[0]) return
  const r = (C[0] - R[0] + C[1] - R[1] + C[2] - R[2]) / 6
  for (let d = 0; d < 3; d++) C[d] = (C[d] + R[d]) * .5
  const ay = -v[bordo + 1] / 127, az = -v[bordo + 2] / 127, q = g[1] * ay + g[2] * az
  const a = [-g[0] * q, ay - g[1] * q, az - g[2] * q], n = 1 / Math.hypot(...a)
  const u = [a[1] * g[2] - a[2] * g[1], a[2] * g[0] - a[0] * g[2], a[0] * g[1] - a[1] * g[0]]
  const ang = OBLIQUO[F.nome]
  for (let d = 0; d < 3; d++) u[d] = n * (u[d] * Math.cos(ang) + a[d] * Math.sin(ang))
  // Limbo sotto le palpebre. Il bordo esterno della cornea non deve
  // ricomparire come una seconda iride sotto la palpebra inferiore.
  for (let i = 0; i < F.n; i++) if (M[i] === 4) {
    const lato = p[i * 3] * k + F.da[0] < 0 ? -1 : 1
    for (let d = 0; d < 3; d++) {
      const o = 3 * i + d, segno = d === 0 ? lato : 1
      const rel = (p[o] * k + F.da[d]) * segno - C[d]
      p[o] -= Math.round((.09 * rel + .025 * g[d] * r) / k) * segno
    }
    h[i * 4 + 2] = Math.round(255 * .26 * r / .025)
  }
  for (let i = 0; i < F.n; i++) if (M[i] === 9) {
    const sx = p[3 * i] * k + F.da[0]
    const x = Math.abs(sx) - C[0], y = p[3 * i + 1] * k + F.da[1] - C[1], z = p[3 * i + 2] * k + F.da[2] - C[2]
    const alto = u[0] * x + u[1] * y + u[2] * z, av = g[0] * x + g[1] * y + g[2] * z
    const rr = Math.hypot(x, y, z) / r
    const su = -alto * (alto > 0 ? 1.29 : .91) * (1 - .5 * liscio((rr - 1.09) / .025))
    const verso = Math.sqrt(Math.max(0, av * av - su * (su + 2 * alto))) - av + .105 * r
    const l = Math.hypot(su, verso)
    h[i * 4 + 2] = Math.min(255, Math.round(255 * l / .025))
    for (let d = 0; d < 3; d++) v[i * 4 + d] = Math.round((su * u[d] + verso * g[d]) * 127 / l) * (!d && sx < 0 ? -1 : 1)
  }
}

// Il pelo di guardia si apre in due ventagli sulle guance dei canidi,
// poi converge verso il petto. Il verso è quello del modello, corretto
// sul piano tangente. La lunghezza si riduce sul labbro e fra le dita.
function mantello(F, A, M) {
  const { testa, muso, piedeAS } = F.giunti, lung = muso[2] - testa[2]
  const p = A.position.array, h = A.pelo.array, k = F.scala / 65535
  const v = A.verso.array, n = A.normal.array, canide = F.nome === 'lupo' || F.nome === 'volpe' || F.nome === 'cane'
  for (let i = 0; i < F.n; i++) {
    const b = i * 4
    if (M[i] !== 0 || !h[b]) continue
    const y = F.da[1] + p[i * 3 + 1] * k
    if (y < piedeAS[1]) h[b] = Math.round(h[b] * (.33 + .67 * liscio(y / piedeAS[1])))
    if (!canide) continue
    const z = (F.da[2] + p[i * 3 + 2] * k - testa[2]) / lung
    if (z < -.18 || z > .54) continue
    const x = (F.da[0] + p[i * 3] * k) / lung, alto = (y - testa[1]) / lung
    const guancia = liscio((Math.abs(x) - .11) * 8) * liscio((z + .18) * 5) * liscio((.51 - z) * 5)
      * liscio((.16 - alto) * 8) * liscio((alto + .32) * 7)
    if (!guancia) continue
    h[b] = Math.min(255, Math.round(h[b] * (1 + .21 * guancia)))
    const dx = Math.sign(x) * .45 * guancia, dy = -.72 * guancia, dz = -.58 * guancia
    const q = (dx * n[b] + dy * n[b + 1] + dz * n[b + 2]) / 127
    const vx = v[b] + dx * 127 - q * n[b], vy = v[b + 1] + dy * 127 - q * n[b + 1], vz = v[b + 2] + dz * 127 - q * n[b + 2]
    const inv = 127 / (Math.hypot(vx, vy, vz) || 1)
    v[b] = Math.round(vx * inv); v[b + 1] = Math.round(vy * inv); v[b + 2] = Math.round(vz * inv)
  }
}

// Le unghie ricurve esistono già. Cheratina più chiara sulla punta e
// sperone sul lato interno del metacarpo dei canidi, sopra la neve.
function zampe(F, A, M, griglia) {
  const p = A.position.array, h = A.pelo.array, k = F.scala / 65535
  const { piedeAS: piede, metaAS: meta } = F.giunti
  for (let i = 0; i < F.n; i++) if (M[i] === 7) {
    const y = p[i * 3 + 1] * k + F.da[1]
    h[i * 4 + 3] = 218 - Math.round(115 * liscio(y / (piede[1] * .36)))
  }
  const r = { lupo: 23, volpe: 11, cane: 26 }[F.nome]
  if (!r) return
  for (const lato of [-1, 1]) {
    const x0 = (piede[0] * .72 + meta[0] * .28) * 1000
    const y0 = (piede[1] * .72 + meta[1] * .28) * 1000
    const z0 = (piede[2] * .72 + meta[2] * .28) * 1000
    griglia(7, 5, (u, t) => {
      const a = u * Math.PI * 2 * lato, w = r * (.19 - .175 * t ** 2)
      const x = x0 - r * (.66 + .53 * t - .27 * t * t) + w * Math.cos(a)
      const y = y0 - r * t * .84, z = z0 + r * (.13 + .52 * t * t) + w * Math.sin(a)
      return [lato * x, y, z, lato === 1 ? 15 : 20, 7, .45 + .32 * t]
    })
  }
}
