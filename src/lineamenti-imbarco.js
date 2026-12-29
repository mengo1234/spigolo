// Sagome ravvicinate dei passeggeri sulla banchina. Coordinate locali di
// testaCompleta, origine fra le orecchie, +z verso il naso. La pelle usa
// gli stessi quattro ritagli, senza una nuova texture per i primi piani.
import { capelliSciolti } from './pettine.js'

const PI = Math.PI
const caso = i => { const t = Math.sin(i * 37.41 + 9.31) * 41731.53; return t - Math.floor(t) }
const gobba = (x, r) => Math.exp(-((x / r) ** 2))
const lato = [0, 3.8, 7.5, 11, 15, 19, 23.5, 26.75, 30, 34, 38, 45, 54, 66, 78, 88, 94, 99, 105, 113, 127, 149, 180]
const angoli = [...lato.slice(1).reverse(), ...lato.map(a => -a)].map(a => a * PI / 180)
const quote = [-118, -115, -109, -102, -94, -83, -76, -70, -65, -61, -58, -55, -50, -45, -41,
  -37, -33, -29, -23, -15, -8, -2, 1, 5, 9, 12, 17, 24, 31, 40, 54, 72].map(y => y / 1000)

function viso(B, C, { griglia, Z, tab, TL, SY, uvViso }) {
  // A ogni riga corrisponde una quota della stessa foto. Addensiamo le
  // sezioni nei punti in cui cambiano i piani della bocca, del naso e delle
  // palpebre. Le dimensioni sui lati della fronte restano quelle del casco.
  const profili = quote.map(y => tab(TL, y)), righe = quote.map(y => tab(SY, y)[0])
  const morbido = C.donna ? 1 : .65
  griglia(B, quote.length - 1, angoli.length - 1, (i, j, v) => {
    const y = quote[i], a = angoli[j], u = Math.abs(a), c = Math.cos(a)
    const [w, da, di] = profili[i]
    // L'ultimo anello si richiude sotto il mento, dentro il collo.
    const fondo = i === 0 ? .12 : i === 1 ? .75 : 1
    const mascella = 1 - .078 * morbido * gobba(y + .089, .03) * Math.max(0, c)
    const zigomo = gobba(u - .73, .37) * gobba(y + .022, .025)
    let x = Math.sin(a) * (w * mascella + zigomo * .003) * fondo
    let z = (c > 0 ? da : di) * c * fondo
    if (c > 0) {
      // Punta, dorso, ali del naso e solco sopra il labbro.
      z += .010 * gobba(u, .178) * gobba(y + .011, .031)
      z += (C.donna ? .0165 : .0185) * gobba(u, .15) * gobba(y + .032, .011)
      z += .0068 * gobba(u - .165, .097) * gobba(y + .036, .007)
      z -= .0025 * gobba(u - .13, .065) * gobba(y + .041, .003)
      z -= .0016 * gobba(u, .048) * gobba(y + .048, .006)
      // Il bordo dell'occhio è più alto della rima. Il centro dell'iride
      // segue il punto (441 o 583, 291) tracciato dall'atlante di folla.
      const pupilla = u - 71 / 152, h = y - .005
      const palpebra = Math.hypot(pupilla / .178, h / .0055)
      z += .005 * zigomo + .0033 * gobba(pupilla, .28) * gobba(y - .023, .009)
      z -= .0073 * gobba(pupilla, .23) * gobba(h, .016)
      z += .0038 * gobba(pupilla, .137) * gobba(h, .006)
      z += .0017 * gobba(palpebra - 1, .41)
      // Arco del labbro superiore, labbro inferiore e mento.
      const sorriso = y + .059 - .0032 * Math.min(1, (u / .30) ** 2)
      z += gobba(u, .29) * (.0037 * gobba(sorriso - .004, .004)
        + .0044 * gobba(sorriso + .0055, .004) - .0013 * gobba(sorriso, .002))
      z += .0038 * gobba(u, .44) * gobba(y + .088, .013)
      z -= .0023 * gobba(u, .37) * gobba(y + .074, .006)
    }
    // L'orecchio è nella stessa superficie delle tempie, incluse piega
    // esterna e conca. L'orlo del berretto ne copre la parte superiore.
    const orecchio = Math.hypot((u - 1.73 - .9 * (y + .033)) / .166, (y + .033) / .025)
    x += Math.sign(a) * (.0049 * gobba(orecchio, 1.1) + .0071 * gobba(orecchio - .8, .31)
      + .0021 * gobba(u - 1.62, .05) * gobba(y + .042, .008))
    v.set(x, y, z)
  }, Z('viso'), (i, j) => uvViso(512 + angoli[j] * 152, righe[i]), -1)
}

function sciolti(B, C, { Z, griglia }) {
  const N = 19, tagli = 7, seme = C.berretto ? 3 : 6
  // Massa interna continua, più scura, visibile fra le ciocche. Si
  // assottiglia dietro il collo prima di toccare il bavero della giacca.
  griglia(B, 6, 32, (i, j, v) => {
    const t = 1 - i / 6, s = j / 32
    const a = PI + (.5 - s) * (3.03 + .13 * t)
    const r = .079 + .007 * Math.sin(t * PI) + .002 * Math.sin(j * 3.4 + t * 5)
    v.set(Math.sin(a) * r, -.012 - t * (.128 + .021 * Math.sin(s * PI) + .012 * caso(j)),
      Math.cos(a) * (r + .018 + .012 * t))
  }, Z('capelli', 1), null, 0, false)
  // Lo stesso pettine dei rifugi lavora in coordinate del manichino.
  // Da ciascuna guida ricaviamo una ciocca a dorso bombato, più larga
  // alla radice e con una punta indipendente all'altezza del bavero.
  for (let k = 0; k < N + 21; k++) {
    const sottile = k >= N, s = sottile ? (k - N + .5) / 21 : (k + .5) / N
    const a = PI + (.5 - s) * 2.98
    const radice = C.berretto ? -.012 : -.010
    const fine = -.135 - .037 * caso(k + seme) - .023 * Math.sin(s * PI)
    const ang = [], pt = []
    for (let i = 0; i <= tagli; i++) {
      const t = i / tagli
      const b = a + (.5 - s) * t * (sottile ? .67 : .32)
      const r = .081 + .011 * Math.sin(t * PI) + .004 * t + (sottile ? .005 * t : 0)
      pt.push([Math.sin(b) * r, 1.703 + radice + t * (fine - radice), .012 + Math.cos(b) * (r + .016 + .017 * t)])
      ang.push(b)
    }
    capelliSciolti(pt, k, seme)
    const n = sottile ? 1 : 3
    griglia(B, tagli, n, (i, j, v) => {
      const ix = tagli - i, t = ix / tagli, [x, y, z] = pt[ix], b = ang[ix]
      const u = j / n * 2 - 1
      const largo = (sottile ? .0019 : .0125) * (1 - .97 * t ** 4)
      const sp = (1 - u * u) * .0057 * (1 - .86 * t * t)
      v.set(x - u * largo * Math.cos(b) + sp * Math.sin(b), y - 1.703,
        z - .012 + u * largo * Math.sin(b) + sp * Math.cos(b))
    }, Z('capelli', 1 + (k * 7 + seme) % 5), null, 0, false)
  }
}

function nuca(B, { Z, griglia, tab, TL }) {
  griglia(B, 5, 28, (i, j, v) => {
    const a = PI + (.5 - j / 28) * 2.45
    const t = 1 - i / 5
    const y = -.009 - t * (.048 - Math.cos(a) * .025 + .007 * caso(j))
    const [w, , z] = tab(TL, y), sp = .006 + .002 * Math.cos(j * 3.5 + t * 2)
    v.set((w + sp) * Math.sin(a), y, (z + sp) * Math.cos(a))
  }, Z('capelli', 2), null, 0, false)
}

function coda(B, { Z, griglia }) {
  // La coda conserva la presa bassa sotto il casco e si divide in punte.
  // La sezione si raddrizza insieme alla guida. La stessa curva colloca
  // l'elastico nella strozzatura senza legarlo a un secondo perno.
  function guida(v, t, a, r, dy) {
    const pendenza = .183 * (1 - t) ** 2 / .172
    const z = r * Math.cos(a) / Math.hypot(1, pendenza)
    v.set(.015 * t * t + r * Math.sin(a), -.020 - .172 * t + dy + z * pendenza,
      -.098 - .061 * (1 - (1 - t) ** 3) - z)
  }
  for (let k = 0; k < 18; k++) {
    const sottile = k > 9, n = !k ? 12 : sottile ? 1 : 3
    griglia(B, 10, n, (i, j, v) => {
      const t = 1 - i / 10, u = j / n, treccia = Math.sin(t * PI)
      const largo = k ? (sottile ? .012 : .137) * (1 - .96 * t ** 5) : 1
      const a = (k / 9 + (u - .5) * largo) * PI * 2 + t * .94
      const base = (.011 + .023 * treccia) * (1 - .96 * t ** 5) * (1 - .17 * gobba(t - .20, .06))
      const onda = Math.sin(a * 2 + 8 * t) * .0035 * treccia
      const sbuffo = sottile ? .006 * treccia : .0034 * Math.sin(u * PI) * (1 - t)
      const r = k ? base + sbuffo + onda + (.005 + .009 * caso(k)) * t * t : base * .84
      guida(v, t, a, r, k ? (.018 - .036 * caso(k + 17)) * t * t : .016 * t * t)
    }, Z('capelli', 1 + k % 5), null, 0, !k)
  }
  griglia(B, 3, 14, (i, j, v) => {
    guida(v, .22 - i * .014, j * PI * 2 / 14, .025 + (i && i < 3 ? .002 : 0), 0)
  }, Z('maschera', 1))
}

const basi = new Map()
export function lineamenti(B, H, C, strumenti) {
  // Gli otto fotogrammi condividono la sagoma. Applichiamo la stessa
  // trasformazione del casco a ogni vertice e la sua rotazione alle normali.
  const chiave = [C.berretto, C.casco, C.capelli, C.donna].join(':')
  let G = basi.get(chiave)
  if (!G) {
    G = strumenti.nuovoBanco()
    viso(G, C, strumenti)
    if (C.capelli === 'lunghi') sciolti(G, C, strumenti)
    else nuca(G, strumenti)
    if (C.capelli === 'coda') coda(G, strumenti)
    basi.set(chiave, G)
  }
  const v = strumenti.V(), offset = B.Z.length
  for (let i = 0; i < G.P.length; i += 3) {
    v.fromArray(G.P, i).applyMatrix4(H)
    B.P.push(v.x, v.y, v.z)
    v.fromArray(G.N, i).transformDirection(H)
    B.N.push(v.x, v.y, v.z)
  }
  B.Z.push(...G.Z); B.U.push(...G.U); B.L.push(...G.L)
  for (const i of G.I) B.I.push(i + offset)
}
