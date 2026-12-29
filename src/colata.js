// Ghiaccio di fusione sul bordo del cubo. La stessa disposizione nelle due finezze.
import { caso } from './banco.js'

const PI = Math.PI, PI2 = PI * 2
/** Lungo il bordo: s 0–4 (un lato per unità) → punto sulla faccia, a distanza e fuori, e la sua normale. */
function orlo(s, y, e, h) { const q = ((s % 4) + 4) % 4, l = Math.floor(q), t = (q - l) * 2 - 1, a = 0.86, w = Math.abs(t) > a ? (Math.abs(t) - a) / (1 - a) * PI / 4 * Math.sign(t) : 0, r = (1 - a) * h, x = Math.max(-a, Math.min(a, t)) * h + Math.sin(w) * (r + e), z = (h - r) + Math.cos(w) * (r + e), g = l * PI / 2, c = Math.cos(g), d = Math.sin(g); return [x * c + z * d, y, z * c - x * d] }

// Le dieci famiglie di Claude. Tra due radici accavallate apriamo solo
// lo spazio di un fusto. Le spalle, più larghe, rimangono fuse insieme.
function gocce() {
  const gruppo = []
  for (let i = 0; i < 34; i++) {
    const m = Math.floor(i / 3.4)
    const s = m * 0.41 + 0.13 + (caso(m, 5) - 0.5) * 0.22 + (caso(i, 1) - 0.5) * 0.21
    const L = 0.03 + 0.33 * caso(i, 2) ** 3 + 0.05 * caso(m, 6)
    gruppo.push({ s, L, r: 0.0065 + 0.052 * L + 0.004 * caso(i, 3), i })
  }
  gruppo.sort((a, b) => a.s - b.s)
  for (let k = 0; k < 5; k++) for (let j = 1; j < gruppo.length; j++) {
    const a = gruppo[j - 1], b = gruppo[j]
    const manca = Math.max(0, (a.r + b.r) * 1.22 - (b.s - a.s))
    a.s -= manca / 2
    b.s += manca / 2
  }
  return gruppo
}

/** Una mensola continua. Il dorso entra nel blocco anche dove la neve è franata.
 * Le onde chiudono un numero intero di giri, senza taglio sul primo spigolo. */
function bordo(G, h, lontano, scala, gruppo) {
  const colonne = new Map()
  function sezione(s) {
    if (colonne.has(s)) return colonne.get(s)
    const a = s * PI / 2
    let giu = 0.032 + 0.012 * Math.sin(3 * a + 1) * Math.sin(7 * a) + 0.007 * Math.sin(24 * a)
    let spalla = 0
    for (const g of gruppo) {
      const d = Math.abs(s - g.s) % 4
      const acqua = Math.exp(-((Math.min(d, 4 - d) / (0.024 + g.r * 1.4)) ** 2))
      giu += (0.014 + 0.13 * g.L) * acqua
      spalla += 0.38 * g.r * acqua ** 2
    }
    const p = { a, giu, spalla }
    colonne.set(s, p)
    return p
  }
  G.stendi(lontano ? 64 : 260, lontano ? 2 : 6, (u, v) => {
    const s = -u * 4, { a, giu, spalla } = sezione(s)
    const arriccia = Math.sin(v * PI)
    const e = -0.063 + 0.068 * arriccia ** 0.56 + spalla * arriccia + 0.004 * Math.sin(15 * a + v * 3)
    const y = 0.003 - giu * v ** 1.3 - 0.023 * (1 - v) ** 10
    return orlo(s, h + scala * y, scala * e, h)
  }, 1, true)
}

// Chiude la sezione sul primo o sull'ultimo anello. I monconi hanno una
// faccetta di rottura obliqua, distinta dal riflesso liscio del fianco.
function chiudi(G, da, lati, centro, sopra, taglio = null) {
  const c = G.K.length
  G.P.push(...centro)
  G.N.push(...(taglio || [0, sopra ? 1 : -1, 0]))
  G.K.push(1)
  if (taglio) {
    for (let i = 0; i <= lati; i++) {
      const k = (da + i) * 3
      G.P.push(G.P[k], G.P[k + 1], G.P[k + 2])
      G.N.push(...taglio)
      G.K.push(1)
    }
    da = c + 1
  }
  for (let i = 0; i < lati; i++) {
    const a = da + i
    if (sopra) G.I.push(c, a + 1, a)
    else G.I.push(c, a, a + 1)
  }
}

function ghiacciolo(G, h, lontano, scala, { s, L, i, r }) {
  const [bx, , bz] = orlo(s, 0, 0, h), [fx, , fz] = orlo(s, 0, 1, h)
  const nx = fx - bx, nz = fz - bz, fase = i * 2.1
  const rotto = L < 0.25 && caso(i, 10) > 0.84
  const perla = !rotto && L > 0.14 && caso(i, 14) < 0.38
  const lungo = (L + 0.05) * (rotto ? 0.61 + 0.17 * caso(i, 11) : 1)
  const lati = lontano ? 5 : lungo > 0.27 ? 11 : lungo > 0.16 ? 9 : 8
  const anelli = lontano ? 4 : lungo > 0.27 ? 20 : lungo > 0.16 ? 15 : 10
  const tozzo = 0.5 + 0.35 * caso(i, 9), deriva = (caso(i, 8) - 0.5) * 0.24 * lungo
  const piega = (caso(i, 13) - 0.5) * 1.32 * r, fuori = 0.032 + caso(i, 12) * 0.018
  // La colata si stacca dal labbro e poi cresce quasi verticale. Le ultime
  // sezioni sono più ravvicinate, per la goccia ricongelata sulla punta.
  const sezioni = new Map()
  function sezione(v) {
    if (sezioni.has(v)) return sezioni.get(v)
    const t = rotto ? v : 0.994 * (1 - (1 - v) ** 1.4)
    const acqua = 1 - Math.exp(-t * lungo / (1.72 * r))
    const e = -0.012 + fuori * acqua + 0.008 * t * Math.sin(fase + t * 3)
    const d = deriva * t * (1.68 - 0.68 * t) + piega * 4 * t * (1 - t)
    const x = bx + scala * (nx * e + nz * d), z = bz + scala * (nz * e - nx * d)
    const y = h - scala * (0.009 + t * lungo)
    const onde = 1 + 0.10 * Math.sin(t * 13 + fase) + 0.06 * Math.sin(t * 31 + fase * 2)
    let raggio = r * ((1 - (rotto ? 0.6 : 1) * t) ** tozzo * onde + 0.80 * Math.exp(-t * lungo * 26)) + 0.0016 * (1 - t) + 0.0011
    if (perla && !lontano) {
      const mm = (1 - t) * lungo * 1000
      raggio += 0.0048 * Math.exp(-(((mm - 6) / 4.4) ** 2))
    }
    const p = { x, y, z, t, raggio: scala * raggio }
    sezioni.set(v, p)
    return p
  }
  const inizio = G.K.length
  G.stendi(lati, anelli - 1, (u, v) => {
    const { x, y, z, t, raggio } = sezione(v), a = u * PI2
    const k = 1 + 0.15 * Math.sin(a * 2 + fase) + 0.07 * Math.sin(a * 3 + t * 5 + fase)
    const w = raggio * k, p = w * Math.cos(a), q = w * Math.sin(a)
    const taglio = rotto ? w * 0.50 * Math.cos(a + fase) * t ** 5 : 0
    return [x + p * nz + q * nx, y + taglio, z + q * nz - p * nx]
  }, 1, true)
  const a = sezione(0), b = sezione(1)
  chiudi(G, inizio, lati, [a.x, a.y + 0.003 * scala, a.z], true)
  const c = Math.cos(fase), d = Math.sin(fase), l = Math.sqrt(5)
  const normale = rotto ? [(nz * c - nx * d) / l, -2 / l, (-nx * c - nz * d) / l] : null
  chiudi(G, inizio + (lati + 1) * (anelli - 1), lati,
    [b.x, h - scala * (0.009 + lungo), b.z], false, normale)
}

export function colata(G, h, lontano, scala) {
  const gruppo = gocce()
  bordo(G, h, lontano, scala, gruppo)
  for (const g of gruppo) if (!lontano || g.L >= 0.07) ghiacciolo(G, h, lontano, scala, g)
}

/** Rivoli rigelati rimasti aderenti al blocco. Si leggono i triangoli effettivi
 * della faccia dopo i tagli, con la stessa diagonale di G.stendi. */
export function rivoli(G, n, facce, scala) {
  const passo = n + 1
  // Una traccia su ogni spalla, fuori dalla vista del pacco centrale.
  for (const [lato, u0, lunghezza] of [[0, 0.173, 0.31], [1, 0.80, 0.21], [2, 0.74, 0.33], [3, 0.23, 0.19]]) {
    const normale = facce[lato][2], da = lato * passo * passo
    G.stendi(6, 18, (u, t) => {
      const bordo = Math.cos(PI * u), freno = Math.sin(PI * t)
      const vena = (0.012 * Math.sin(t * 7 + lato * 3) + 0.006 * Math.sin(t * 14 + 2)) * freno
      const goccia = Math.exp(-(((t - 0.94) / 0.055) ** 2))
      const larghezza = 0.005 + 0.009 * (1 - t) ** 4 + 0.005 * goccia
      const r = n * (u0 + vena + bordo * larghezza), s = n * (0.908 - t * lunghezza)
      const i = Math.floor(r), j = Math.floor(s), x = r - i, y = s - j
      const a = 3 * (da + j * passo + i), b = a + 3 * (x > y ? 1 : passo), c = a + 3 * (passo + 1)
      const z = scala * ((0.006 + 0.005 * goccia) * Math.sin(PI * u) * Math.min(1, 6 * freno) - 0.0025)
      return normale.map((d, k) => G.P[a + k] * (1 - Math.max(x, y)) + G.P[b + k] * Math.abs(x - y) + G.P[c + k] * Math.min(x, y) + d * z)
    }, 1)
  }
}
