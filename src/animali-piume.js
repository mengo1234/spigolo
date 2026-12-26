// I .dat di animali_uccelli.py contengono già i due rami del becco e
// le singole penne. Risali alle loro superfici una volta sola al carico,
// saldando virtualmente le copie dei vertici sulle cuciture della mappa.
import { liscio } from './animali-corpo.js'

function superfici(F, M) {
  const { position: p, osso: b } = F.attributi, I = F.indici[0].array
  const radice = new Uint16Array(F.n), copie = new Map(), pezzi = new Map()
  function capo(i) {
    while (radice[i] !== i) { radice[i] = radice[radice[i]]; i = radice[i] }
    return i
  }
  for (let i = 0; i < F.n; i++) {
    radice[i] = i
    if (M[i] !== 11 && !(M[i] === 3 && b.array[4 * i] === 5)) continue
    const j = 3 * i, xyz = (p.array[j] * 65536 + p.array[j + 1]) * 65536 + p.array[j + 2]
    const primo = copie.get(xyz)
    if (primo === undefined) copie.set(xyz, i)
    else radice[i] = primo
  }
  for (let j = 0; j < I.length; j += 3) {
    const i = I[j]
    if (M[i] !== 11 && !(M[i] === 3 && b.array[4 * i] === 5)) continue
    const c = capo(i)
    radice[capo(I[j + 1])] = c
    radice[capo(I[j + 2])] = c
  }
  for (let i = 0; i < F.n; i++) {
    if (M[i] !== 11 && !(M[i] === 3 && b.array[4 * i] === 5)) continue
    const c = capo(i)
    if (!pezzi.has(c)) pezzi.set(c, [])
    pezzi.get(c).push(i)
  }
  return pezzi
}

function penne(F, M) {
  const A = F.attributi, p = A.position.array, b = A.osso.array, w = A.peso.array, v = A.verso.array
  const k = F.scala / 65535, aq = F.nome === 'aquila'
  for (const pezzo of superfici(F, M).values()) {
    const j = pezzo[0] * 4, coda = b[j] === 9
    if (b[j] === 5) {
      // La mandibola inferiore non sale oltre il piano della cera.
      let y = -1
      for (const i of pezzo) y = Math.max(y, p[3 * i + 1] * k + F.da[1])
      if (y < (aq ? .05 : .026)) for (const i of pezzo) b[4 * i] = 6
      continue
    }
    // Solo remiganti e timoniere. Le copritrici e le ali a riposo
    // sono superfici indipendenti.
    if (pezzo.length > 50 || pezzo.length < 15 || b[j] === 15 || b[j] === 20) continue
    let x = v[j] / 127, z = v[j + 2] / 127
    if (coda) {
      let punta = pezzo[0]
      for (const i of pezzo) if (p[3 * i + 2] < p[3 * punta + 2]) punta = i
      const t = (p[3 * punta] * k + F.da[0]) / (aq ? .156 : .052)
      const d = Math.min(255, Math.round(255 * Math.abs(t)))
      for (const i of pezzo) {
        b[i * 4 + 1] = t > 0 ? 10 : 11
        w[i * 4] = 255 - d; w[i * 4 + 1] = d
      }
      x = t * (aq ? .44 : .29); z = -Math.sqrt(1 - x * x)
    }
    // Nel campionamento originale l'ultima campata terminava a punta
    // per un sesto di tutta la penna. Addensa gli anelli verso l'apice.
    let a = Infinity, fine = -Infinity
    for (const i of pezzo) {
      const t = p[3 * i] * x + p[3 * i + 2] * z
      a = Math.min(a, t); fine = Math.max(fine, t)
    }
    const primaria = liscio(.15, .78, Math.abs(x)) * (coda ? 0 : 1)
    if (fine - a < .06 / k) continue
    for (const i of pezzo) {
      const q = 3 * i, h = p[q] * x + p[q + 2] * z, t = (h - a) / (fine - a)
      const spinta = liscio(.4, .85, t) * (fine - h) * (.79 - .30 * primaria)
      p[q] += Math.round(spinta * x)
      p[q + 2] += Math.round(spinta * z)
      // Tra spalla e gomito le penne si sovrappongono a ventaglio.
      // Due lembi a contatto devono piegarsi insieme anche in virata.
      if (!coda && Math.abs(x) < .24) {
        const distanza = p[q] * k + F.da[0], dx = Math.abs(distanza)
        const gomito = F.giunti.omeroS[0], meta = F.giunti.radioS[0] * .76
        if (dx >= meta) continue
        const base = distanza < 0 ? 17 : 12, d = Math.round(255 * liscio(.59 * gomito, meta, dx))
        b[i * 4] = base; b[i * 4 + 1] = base + 1
        w[i * 4] = 255 - d; w[i * 4 + 1] = d
        w[i * 4 + 2] = w[i * 4 + 3] = 0
      }
    }
  }
}

function tarso(F) {
  const A = F.attributi, b = A.osso.array, w = A.peso.array, g = F.giunti, k = F.scala / 65535
  const y1 = g.tibiaS[1], y2 = g.piedePS[1], r = (y1 - y2) * .27
  for (let i = 0; i < F.n; i++) {
    const o = 4 * i, anca = b[o]
    if (anca !== 22 && anca !== 26) continue
    const y = A.position.array[3 * i + 1] * k + F.da[1]
    if (y > y1 + r) continue
    const dito = y < y2 + r
    b[o] = anca + (dito ? 1 : 0)
    b[o + 1] = anca + (dito ? 3 : 1)
    const t = dito ? liscio(y2 + r, y2 + .38 * r, y) : liscio(y1 + r, y1 - r, y)
    w[o + 1] = Math.round(t * 255); w[o] = 255 - w[o + 1]
  }
}

export function piume(F, M, griglia) {
  penne(F, M)
  tarso(F)
  guance(F, M, griglia, F.nome === 'aquila')
  const aq = F.nome === 'aquila', a = (aq ? 8 : 6) * Math.PI / 180
  const c = Math.cos(a), s = Math.sin(a), y = aq ? 62 : 31, z = aq ? 275 : 116
  // Cera attorno alle narici. Le quote in mm sono quelle del becco
  // superiore in strumenti/animali_uccelli.py, lungo l'asse del cranio.
  griglia(32, 16, (u, t) => {
    const theta = (.5 - u) * 4.65, q = (aq ? 86 : 38) + t * (aq ? 24 : 11)
    const dx = (t - .63) / .16, dy = (Math.abs(theta) - 1.14 + .09 * dx) / .235
    const d = Math.hypot(dx, dy), bordo = Math.exp(-((d - 1.04) ** 2) * 11)
    const f = liscio(0, .30, t) * liscio(1, .83, t) * liscio(2.32, 1.90, Math.abs(theta))
    const r = (aq ? 1 : .38) * (f * (3.4 + 1.1 * bordo - 1.15 * Math.exp(-d * d * 1.4)) - 1.2)
    const x = ((aq ? 16.32 - 3.78 * t : 5.74 - 1.23 * t) + r) * Math.sin(theta)
    const h = (aq ? -1 + 1.94 * t : -1.5 + .32 * t) + ((aq ? 16.65 - 2.42 * t : 6 - .88 * t) + r) * Math.cos(theta)
    const l = (.76 + .14 * Math.cos(theta) + .09 * bordo) * (.12 + .88 * liscio(.52, 1.09, d))
    return [x, y + c * h - s * q, z + s * h + c * q, 5, 3, Math.min(1, l)]
  })

  // L'arcata sopra l'occhio dell'aquila protegge l'iride anche
  // quando il collo si volta. Il piumaggio risale verso la nuca.
  if (aq) for (const lato of [-1, 1]) {
    griglia(14, 12, (u, t) => {
      const q = (2 * u - 1) * lato
      const r = -25 + 35.8 * Math.sin(Math.PI * t ** .345) * (1 - .46 * q * q) - 18 * Math.max(0, q) ** 2
      const x = 35.6 + q * 15 + .80 * r
      const y = 67.6 + q * 4.8 + 19 * t
      const z = 325.1 - 20 * q + .60 * r
      const l = .16 + .80 * liscio(.08, .50, t) + .03 * Math.sin(17 * q)
      return [x * lato, y, z, 5, 2, l]
    })
  }
}

// La guancia ha due file di penne sovrapposte, dalla tempia al sottogola.
// Segui il profilo vero del cranio proiettando le barbe sui triangoli già
// legati alla testa. Al cambio di direzione restano aderenti alla pelle.
function guance(F, M, griglia, aq) {
  const A = F.attributi, p = A.position.array, I = F.indici[0].array, k = F.scala / 65.535
  const area = [], s = aq ? 1 : .40, cy = aq ? 64 : 32, cz = aq ? 325 : 139
  for (let j = 0; j < I.length; j += 3) {
    const i = I[j]
    if (M[i] !== 0 || A.osso.array[4 * i] > 5) continue
    const a = i * 3, b = 3 * I[j + 1], c = 3 * I[j + 2]
    const x = p[a] * k + F.da[0] * 1000, y = p[a + 1] * k + F.da[1] * 1000, z = p[a + 2] * k + F.da[2] * 1000
    if (x < 8 * s || z > cz + 10 * s || z < cz - 83 * s || y < cy - 53 * s) continue
    const uy = (p[b + 1] - p[a + 1]) * k, uz = (p[b + 2] - p[a + 2]) * k
    const vy = (p[c + 1] - p[a + 1]) * k, vz = (p[c + 2] - p[a + 2]) * k
    const d = uy * vz - uz * vy
    if (d > 0) area.push({ j, x, y, z, uy: uy / d, uz: uz / d, vy: vy / d, vz: vz / d, ux: (p[b] - p[a]) * k, vx: (p[c] - p[a]) * k })
  }
  for (const lato of [-1, 1]) for (let j = 0; j < 2; j++) for (let i = 0; i < 8; i++) {
    const radice = -25 + i * 8 + 4 * j, a = Math.sin(i * 7.24 + j * 2.71)
    const lunghezza = 28 + a * 5 - .006 * radice * radice
    let campione
    griglia(2, 4, (u, t) => {
      const bordo = 1 - 2 * u, v = lato * bordo * (1 - .95 * t ** 5)
      const y = cy + s * (radice + 6.3 * v + t * (-8 + .17 * radice + 2 * a))
      const z = cz - s * (12 + j * 15 + 1.8 * a + t * lunghezza + 3 * v)
      let x = 0, U = 0, V = 0
      for (let l = 0; l < area.length; l++) {
        const f = area[l], m = (y - f.y) * f.vz - (z - f.z) * f.vy, n = (z - f.z) * f.uy - (y - f.y) * f.uz
        if (m < 0 || n < 0 || m + n > 1 || x >= f.x + f.ux * m + f.vx * n) continue
        x = f.x + f.ux * m + f.vx * n
        const a = 2 * I[f.j], b = 2 * I[f.j + 1], c = 2 * I[f.j + 2], uv = A.uv.array
        U = uv[a] * (1 - m - n) + uv[b] * m + uv[c] * n
        V = uv[a + 1] * (1 - m - n) + uv[b + 1] * m + uv[c + 1] * n
      }
      const rilievo = 2.1 * Math.sin(t * 2.44) + .43 - .45 * j - 1.1 * Math.abs(v) - 1.4 * (1 - t) ** 4
      if (!campione) campione = [U, V]
      if (u === .5 && t === .50) { campione[0] = U; campione[1] = V }
      const luce = .68 + .065 * a - .18 * Math.abs(v) + .165 * t
      return [(x + rilievo * s) * lato, y, z, 5, 11, luce, campione]
    })
  }
}
