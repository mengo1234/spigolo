// I pezzi aggiunti sono parte dello stesso capo e della stessa chiamata
// di disegno. La carta del taglio è diversa per giacca, gambe e maniche.
// Per ogni punto riprendi dal triangolo della stoffa sia la superficie sia
// i pesi delle ossa. Si prepara tutto a riposo, prima della simulazione.
import { BufferAttribute } from 'three'

const PI = Math.PI, clamp = x => Math.max(0, Math.min(1, x))
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const diff = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const sum = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]
const unit = a => { const r = Math.hypot(...a) || 1; return [a[0] / r, a[1] / r, a[2] / r] }
const codifica = (tipo, x) => (tipo + .02 + .96 * x) / 8

// Sulla frontale la carta è il piano XY. Per polso e gamba apri il
// cilindro dietro e misura da davanti verso l'esterno. Le proiezioni
// sono riferite agli assi di sartoria.js e di PIEGHE in atleta.js.
export function carta(V, T, tipo, lato, atleta) {
  const passo = 42, mappa = new Map(), U = new Float32Array(V.length), H = new Float32Array(V.length)
  const R = new Float32Array(V.length), giro = tipo === 'petto' ? 0 : PI * .18
  U.fill(NaN)
  for (let j = 0; j < V.length; j++) {
    const d = V[j].d ?? V[j].p, x = d[0] * lato, y = d[1], z = d[2]
    if (atleta && d[3] !== (tipo === 'gamba' ? 0 : 1)) continue
    if (tipo === 'petto') {
      if (Math.abs(x) > .21 || z < .005) continue
      U[j] = x; H[j] = y; R[j] = z
    } else if (tipo === 'gamba') {
      if (x < 0 || y > .82) continue
      const dx = x - .105 - .036 * (.5 - y), dz = z - (atleta ? .014 + .026 * lato : 0)
      U[j] = Math.atan2(dx, dz) * .09; H[j] = y; R[j] = Math.hypot(dx, dz)
    } else {
      if (x < .355) continue
      const t = (x - .21) * .72 + (1.428 - y) * .69
      if (t < .31) continue
      const r = (x - .21) * .69 - (1.428 - y) * .72 + (atleta ? lato > 0 ? .003 + .13 * (t - .24) : .014 : .025)
      const f = z - (atleta ? lato > 0 ? .022 + .245 * t + .30 * (t - .285) : -.091 + .21 * (t - .43) : .032 + .57 * (t - .45))
      U[j] = Math.atan2(r, f) * .09; H[j] = t; R[j] = Math.hypot(r, f)
    }
  }
  function inscrit(i, a, b, c, lo, hi) {
    const A = H[T[i]], B = H[T[i + 1]], C = H[T[i + 2]]
    const den = (B - C) * (a - c) + (c - b) * (A - C)
    if (Math.abs(den) < 1e-10) return
    const tri = { i, c, C, au: (B - C) / den, av: (c - b) / den, bu: (C - A) / den, bv: (a - c) / den }
    const y0 = Math.floor(Math.min(A, B, C) * passo), y1 = Math.floor(Math.max(A, B, C) * passo)
    for (let x = Math.floor(lo * passo); x <= Math.floor(hi * passo); x++) for (let y = y0; y <= y1; y++) {
      const k = x * 128 + y, lista = mappa.get(k)
      if (lista) lista.push(tri)
      else mappa.set(k, [tri])
    }
  }
  for (let i = 0; i < T.length; i += 3) {
    let a = U[T[i]], b = U[T[i + 1]], c = U[T[i + 2]]
    if (!Number.isFinite(a + b + c)) continue
    const lo = Math.min(a, b, c), hi = Math.max(a, b, c)
    if (!giro || hi - lo < giro / 2) inscrit(i, a, b, c, lo, hi)
    else {
      if (a < 0) a += giro
      if (b < 0) b += giro
      if (c < 0) c += giro
      const l = Math.min(a, b, c), h = Math.max(a, b, c)
      if (h - l > giro / 2) continue
      inscrit(i, a, b, c, l, h)
      inscrit(i, a - giro, b - giro, c - giro, l - giro, h - giro)
    }
  }
  const peso = new Float32Array(64), ossa = new Uint8Array(12)
  return (u, v) => {
    if (giro && u > giro * .5) u -= giro
    if (giro && u < -giro * .5) u += giro
    const lista = mappa.get(Math.floor(u * passo) * 128 + Math.floor(v * passo))
    if (!lista) return
    let j, x, y, z, max = -Infinity
    for (const q of lista) {
      const r = u - q.c, s = v - q.C, a = q.au * r + q.av * s, b = q.bu * r + q.bv * s, c = 1 - a - b
      if (a < -.0001 || b < -.0001 || c < -.0001) continue
      const distanza = a * R[T[q.i]] + b * R[T[q.i + 1]] + c * R[T[q.i + 2]]
      if (distanza > max) { j = q.i; x = clamp(a); y = clamp(b); z = clamp(c); max = distanza }
    }
    if (j === undefined) return
    const a = V[T[j]], b = V[T[j + 1]], c = V[T[j + 2]]
    const media = (r, s, t) => r * x + s * y + t * z
    const interp = k => [media(a[k][0], b[k][0], c[k][0]), media(a[k][1], b[k][1], c[k][1]), media(a[k][2], b[k][2], c[k][2])]
    // Le tre facce che toccano una cucitura possono avere elenchi di
    // ossa diversi. Fondi per indice, poi conserva le quattro maggiori.
    let m = 0
    for (let l = 0; l < 3; l++) {
      const q = l === 0 ? a : l === 1 ? b : c, f = l === 0 ? x : l === 1 ? y : z
      for (let i = 0; i < 4; i++) {
        const d = q.w[i] * f
        if (!d) continue
        const k = q.o[i]
        if (!peso[k]) ossa[m++] = k
        peso[k] += d
      }
    }
    const o = [0, 0, 0, 0], w = [0, 0, 0, 0]
    for (let i = 0; i < m; i++) {
      const k = ossa[i], d = peso[k]; peso[k] = 0
      if (d <= w[3]) continue
      let l = 3
      while (l && w[l - 1] < d) { o[l] = o[l - 1]; w[l] = w[l - 1]; l-- }
      w[l] = d; o[l] = k
    }
    const tot = w[0] + w[1] + w[2] + w[3]
    let resto = atleta ? 1 : 255
    for (let i = 3; i > 0; i--) {
      w[i] = atleta ? w[i] / tot : Math.round(255 * w[i] / tot)
      resto -= w[i]
    }
    w[0] = resto
    const q = { p: interp('p'), n: unit(interp('n')), o, w, t: 0 }
    if (atleta) {
      q.d = interp('d'); q.d.push(a.d[3])
      const r = x >= y && x >= z ? a : y > z ? b : c
      q.uv = [r.uv[0], r.uv[1]]
      for (let l = 0; l < 2; l++) if (Math.max(a.uv[l], b.uv[l], c.uv[l]) - Math.min(a.uv[l], b.uv[l], c.uv[l]) < .12) {
        q.uv[l] = media(a.uv[l], b.uv[l], c.uv[l])
      }
    }
    return q
  }
}

// Incrocia le due curve della stoffa già sollevata. Lo smusso riceve
// luce anche con la trama disabilitata. L'orlo scende dentro la base.
export function pannello(capo, tipo, U, V, disegna) {
  const righe = V.map(v => U.map(u => {
    const [q, h, lung] = disegna(u, v)
    if (!q) return null
    return { q, p: sum(q.p, q.n, h * .001), lung, scarto: 0 }
  }))
  // Sulle pieghe profonde una corda fra due campioni esterni può entrare
  // nella stoffa. Verifica anche il centro di ogni lato e della diagonale.
  // Alza solo dove serve, senza infittire la geometria in partita.
  function solleva(a, b, u, v) {
    if (!a || !b || Math.hypot(...diff(a.p, b.p)) < .0045) return
    const [q] = disegna(u, v)
    if (!q) return
    const scarto = .00055 + .5 * dot(sum(diff(q.p, a.p), diff(q.p, b.p), 1), q.n)
    if (scarto <= 0) return
    const delta = Math.min(.0038, scarto * 1.18)
    a.scarto = Math.max(a.scarto, delta)
    b.scarto = Math.max(b.scarto, delta)
  }
  for (let j = 0; j < righe.length; j++) for (let i = 0; i < U.length; i++) {
    const a = righe[j][i], u = (U[i] + U[i - 1]) / 2, v = (V[j] + V[j - 1]) / 2
    if (i) solleva(a, righe[j][i - 1], u, V[j])
    if (j) solleva(a, righe[j - 1][i], U[i], v)
    if (i && j) solleva(a, righe[j - 1][i - 1], u, v)
  }
  for (const r of righe) for (const a of r) if (a?.scarto) a.p = sum(a.p, a.q.n, a.scarto)
  for (let j = 0; j < righe.length; j++) for (let i = 0; i < U.length; i++) {
    const r = righe[j], a = r[i]
    if (!a) continue
    const x = diff((r[i + 1] ?? a).p, (r[i - 1] ?? a).p)
    const y = diff((righe[j + 1]?.[i] ?? a).p, (righe[j - 1]?.[i] ?? a).p)
    const norm = unit(cross(x, y)), n = unit(sum(a.q.n, norm, dot(norm, a.q.n) < 0 ? -1.32 : 1.32))
    a.id = capo.punto(a.q, a.p, n, codifica(tipo, U[i]), a.lung * .5)
    if (!j || !i) continue
    const b = r[i - 1], c = righe[j - 1][i], d = righe[j - 1][i - 1]
    if (a && b && c && d) {
      capo.faccia(d.id, c.id, a.id)
      capo.faccia(a.id, b.id, d.id)
    }
  }
}
export const serie = n => Array.from({ length: n + 1 }, (_, i) => i / n)
export const bordo = (u, v, k = .04) => clamp(Math.min(u, 1 - u, v, 1 - v) / k)
export const bordoU = [0, .026, .065, .14, .26, .38, .5, .62, .74, .86, .935, .974, 1]
export const bordoV = [0, .04, .11, .26, .48, .72, .89, .96, 1]

// La seconda coordinata è il percorso del filo sul pannello di misura
// media. Da 200 mm in poi identifica patta o linguetta sovrapposta.
// Le lunghezze e i punti di chiusura corrispondono a tute-tessuto.js.
// Patta a soffietto sulla coscia con bordo inferiore obliquo. Verso
// l'interno dello scarpone si alza lo strato che scherma la lamina.
function pantalone(capo, lato) {
  const su = carta(capo.V, capo.T, 'gamba', lato, capo.atleta)
  const gin = .497, ang = .132
  const U = capo.atleta ? bordoU : [0, .026, .065, .14, .26, .38, .5, .56, .62, .68, .74, .80, .86, .935, .974, 1]
  const punta = (u, v) => Math.abs(u - .5) * 2 * (1 - 2 * Math.min(v, 1 - v))
  for (let j = 0; j < 3; j++) {
    const altezze = [-.077, -.031, .031, .077]
    pannello(capo, 5, U, bordoV, (u, v) => {
      const t = altezze[j] * (1 - v) + altezze[j + 1] * v
      const x = u * 2 - 1, an = .09 * x * (1.04 - 15 * t * t - .057 * punta(u, v))
      const forma = 1 - Math.abs(t) / .077
      const y = gin + t + .006 * x * x + .085 * x * t - .011 * Math.pow(t / .077, 3) * Math.pow(x, 6)
      const h = (2.1 + 1.45 * forma + 1.9 * Math.sin(v * PI) * (1 - x * x)) * bordo(u, v, .077)
      return [su(an, y), h + .55, t + .077]
    })
  }
  const fondo = capo.atleta ? .618 : .615, altezza = capo.atleta ? .139 : .122
  pannello(capo, 7, bordoU, [0, .026, .071, ...serie(10).slice(1, -1), .963, 1], (u, v) => {
    const x = 2 * u - 1, an = ang + .058 * x * (1 - .067 * punta(u, v)) + .005 * (v - .5)
    const y = fondo + v * altezza + .007 * x * x + .007 * x
    const piega = .86 - .19 * Math.cos(PI * v * 3.5 + x) + .08 * Math.cos(PI * u * 4)
    const h = (.64 + .36 * Math.sin(v * PI)) * piega * (9.5 + (lato === 1 ? 2 : 0)) * bordo(u, v, .09)
    return [su(an, y), .4 + h, v * .130]
  })
  pannello(capo, 7, bordoU, bordoV, (u, v) => {
    const x = 2 * u - 1, an = ang + .062 * x * (1 - .079 * punta(u, v))
    const y = fondo + altezza - .034 + .044 * v + .011 * Math.abs(x) + .007 * x
    const h = (14.4 - 10.1 * v + 1.8 * Math.sin(PI * v)) * (1 - .26 * x * x) * bordo(u, v, .032)
    return [su(an, y), .6 + h, .2 + .044 * v]
  })
  const bas = capo.atleta ? .196 : .153
  pannello(capo, 6, serie(40), [0, .034, ...serie(10).slice(1, -1), .966, 1], (u, v) => {
    const an = 2 * PI * u
    const y = bas + v * (.239 - bas + .067 * clamp(-Math.sin(an) * 2 - .23))
    const h = 2.8 + .6 * Math.cos(an * 4) + 1.4 * Math.exp(-((v - .12) ** 2) * 370)
    return [su(.09 * an, y), .35 + h * clamp(Math.min(v, 1 - v) * 14), v * .12]
  })
}

function polsino(capo, lato, piumino) {
  const su = carta(capo.V, capo.T, 'polso', lato, capo.atleta)
  const orlo = capo.atleta ? .453 : .471, largo = piumino ? .044 : .036
  pannello(capo, 4, serie(26), bordoV, (u, v) => {
    const a = PI * 2 * u, t = orlo - largo * (1 - v) + .003 * Math.sin(a)
    const h = 3.3 + .7 * Math.cos(a * 2) + .95 * Math.sin(3 * PI * v)
    return [su(a * .09, t), .4 + h * clamp(Math.min(v, 1 - v) * 11), v * .040]
  })
  // Linguetta di regolazione che gira sul dorso della manica.
  pannello(capo, 4, bordoV, serie(12), (u, v) => {
    const a = .55 + 1.62 * v - .11 * (2 * u - 1) ** 2 * (v ** 5)
    const t = orlo - largo * (.87 - u * .74) + .003 * Math.sin(a)
    return [su(a * .09, t), 4 + (3.9 + 1.8 * v) * bordo(u, v, .095), .2 + .087 * v]
  })
}

export function lampo(capo, punto, L, verso, amp, guardia) {
  const profilo = [0, .054, .20, .31, .383, .49, .51, .617, .69, .80, .946, 1]
  pannello(capo, 0, profilo, serie(Math.ceil(L / .013)), (u, v) => {
    const x = 2 * u - 1, d = Math.abs(x)
    const h = d > .99 ? .45 : d > .3 ? 2.3 : d > .10 ? 4 : 3
    return [punto(amp * x, v), h, L * v]
  })
  const testa = verso ? .995 : .005, segno = verso ? -1 : 1
  pannello(capo, 1, bordoV, bordoV, (u, v) => {
    const x = 2 * u - 1
    return [punto(x * (.005 - .0015 * v), testa + segno * v * .015 / L), 2 + 5.2 * bordo(u, v, .15), .015 * v]
  })
  // Ponte snodato e asola passante, aperta sopra i denti della zip.
  // La lamina si ripiega su entrambi i lati. Il raggio cambia fra
  // attacco e fondo così si può afferrare anche coi guanti.
  pannello(capo, 1, bordoV, [0, .13, .36, .7, 1], (u, v) => {
    const x = 2 * u - 1, y = .006 + .0084 * v
    const h = 5.4 + (4.25 + .65 * Math.sin(PI * v)) * clamp(Math.min(u, 1 - u, v) * 7)
    return [punto(x * .0025 + .0007 * v, testa + segno * y / L), h, y]
  })
  const contorno = []
  for (let k = 0; k <= 6; k++) contorno.push([Math.cos(k * PI / 6), -Math.sin(k * PI / 6), 0])
  contorno.push([-1, 0, 1 / 3], [-1, 0, 2 / 3])
  for (let k = 0; k <= 6; k++) contorno.push([-Math.cos(k * PI / 6), Math.sin(k * PI / 6), 1])
  contorno.push([1, 0, 2 / 3], [1, 0, 1 / 3], contorno[0])
  pannello(capo, 1, [0, .16, .32, .68, .84, 1], serie(contorno.length - 1), (u, v) => {
    const [dx, dy, t] = contorno[Math.round(v * (contorno.length - 1))]
    const r = .00175 + .0021 * clamp((u - .16) / .68) + .0011 * t
    const y = .015 + .016 * t + dy * r, x = dx * r + .001 + .002 * t
    const h = 9.7 - 2.2 * t - (u === 0 || u === 1 ? 2.2 : u <= .16 || u >= .84 ? .55 : 0)
    return [punto(x, testa + segno * y / L), h, .060 * v]
  })
  if (guardia) paraspruzzi(capo, punto, L, 1)
}

export function paraspruzzi(capo, punto, L, segno) {
  const V = [0, .019, ...serie(Math.ceil(L / .012)).slice(1, -1), .981, 1]
  pannello(capo, 3, bordoV, V, (u, v) => {
    const x = .004 + .018 * u + .003 * (1 - v) * (1 - u)
    const h = 1.5 + 3.25 * (1 - u) + .55 * Math.cos(4 * PI * v + u)
    return [punto(segno * x, v), .6 + h * bordo(u, v, .036), v * .130]
  })
}

function parete(capo, M) {
  const su = carta(capo.V, capo.T, 'petto', 1, true)
  const filo = (x, y, dx, dy) => {
    const L = Math.hypot(dx, dy)
    return (u, v) => su(x + v * dx + u * dy / L, y + v * dy - u * dx / L)
  }
  const base = M.orlo + .013, alto = M.spalla + .024
  lampo(capo, filo(0, base, 0, alto - base), alto - base, true, .0105, false)
  lampo(capo, filo(.045, M.spalla - .212, .09, .054), .105, false, .0078, true)
  for (const lato of [-1, 1]) {
    const q = filo(lato * .101, M.orlo + .057, lato * .034, .132)
    lampo(capo, q, .136, true, .0084, false)
    paraspruzzi(capo, q, .136, -lato)
  }
}

// Capi degli sciatori in pista. Allinea le patte alle zip e ai cursori
// esistenti, sulle stesse coordinate UV adoperate da cuciCapo.
export function* foderaGente(V, T, nome, taglio, su, agg, lati) {
  if (nome === 'maglione') return
  const capo = { V, T, atleta: false, punto: (q, p, n, u, v) => agg(q, p, n, { t: 0, s: 13, u, v }), faccia: lati }
  if (nome === 'calzoni') {
    for (const lato of [-1, 1]) { pantalone(capo, lato); yield }
    return
  }
  for (const [a, b, d, e] of taglio.tasche ?? []) {
    const du = d - a, dv = e - b, L = Math.hypot(du, dv) * 1.28
    const punto = (x, v) => su(a + v * du + dv * x / L, b + v * dv - du * x / L)
    paraspruzzi(capo, punto, L, a < .25 ? 1 : -1)
  }
  yield
  for (const lato of [-1, 1]) { polsino(capo, lato, nome === 'piumino'); yield }
}

// Giocatore e maestro. Le coordinate del disegno non coincidono con
// quelle del modello Blender, che è girato sul suo asse verticale.
export function foderaAtleta(g, misure) {
  const A = g.attributes, n = A.position.count, T = g.index.array, V = new Array(n), X = []
  function prendi(a, i) { return Array.from(a.array.subarray(i * a.itemSize, (i + 1) * a.itemSize)) }
  for (let i = 0; i < n; i++) {
    V[i] = { d: prendi(A.disegno, i), p: prendi(A.position, i), n: prendi(A.normal, i),
      o: prendi(A.skinIndex, i), w: prendi(A.skinWeight, i), uv: prendi(A.uv, i) }
  }
  const capo = { V, T, atleta: true,
    punto: (q, p, normale, u, v) => { V.push({ ...q, p, n: normale, paramento: [u, v] }); return V.length - 1 },
    faccia: (a, b, c) => {
      const d = dot(cross(diff(V[b].p, V[a].p), diff(V[c].p, V[a].p)), V[a].n)
      if (d >= 0) X.push(a, b, c)
      else X.push(a, c, b)
    },
  }
  parete(capo, misure)
  for (const lato of [-1, 1]) { pantalone(capo, lato); polsino(capo, lato, false) }
  g.setAttribute('paramento', new BufferAttribute(new Uint16Array(n * 2), 2, true))
  const chiavi = { position: 'p', normal: 'n', disegno: 'd', skinIndex: 'o', skinWeight: 'w', uv: 'uv', paramento: 'paramento' }
  for (const [k, key] of Object.entries(chiavi)) {
    const a = A[k], q = a.itemSize, b = new a.array.constructor(V.length * q)
    b.set(a.array)
    for (let i = n; i < V.length; i++) for (let j = 0; j < q; j++) {
      const x = V[i][key][j]
      b[i * q + j] = k === 'paramento' ? Math.round(x * 65535) : x
    }
    g.setAttribute(k, new BufferAttribute(b, q, a.normalized))
  }
  const indici = V.length < 65536 ? new Uint16Array(T.length + X.length) : new Uint32Array(T.length + X.length)
  indici.set(T); indici.set(X, T.length)
  g.setIndex(new BufferAttribute(indici, 1))
}
