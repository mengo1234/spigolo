// La biglietteria della stazione a valle, fra la cabinovia e la Ratschingser Stub'n, guardata in Street View: una lastra bianca col
// parapetto di vetro, sotto gli sportelli rientrati e la fascia delle cartine; a sinistra la scalinata con le due scale mobili e la
// parete di larice con gli oblò. Le masse semplici (che si vedono da lontano) stanno in stazioni.js, qui c'è tutto il resto.
import * as THREE from 'three'
import { materiali, faccia, cuscino, menuMuro, parapetto, rami } from './edile.js'

const PI = Math.PI
/** Misure comuni alle masse di stazioni.js: da x0 a x1, vano della scala fino a xs, fronte e retro, altezza della lastra. */
export const SALA = { x0: -11, x1: 8, xs: -2.6, zf: 10, zr: -10, muro: 6.2, scala: -3.4, h: 6.2 }

export function* biglietteria(C) {
  const M = materiali(), { x0, x1, xs, zf, muro, scala, h } = SALA, ferro = M.zinco, bianco = M.T('intonaco', 0xf6f5f1), bordo = h - 0.85, larice = M.T('legno', 0xb8743a, { vert: true, neve: 0 }), marmo = M.T('conci', 0xb9b7b0, { neve: 0.25 })
  // la lastra: fronte bianco liscio, faretti sotto, parapetto di vetro sul bordo
  C.in(1, () => { for (let x = x0 + 1.2; x < x1; x += 1.7) for (let z = muro + 0.9; z < zf; z += 1.5) C.tondo([x, bordo - 0.012, z], [x, bordo + 0.02, z], 0.08, M.luce, 8, 0.08) })
  for (let x = x0 + 0.1; x < x1 - 0.2; x += 1.9) { const b = Math.min(x + 1.86, x1 - 0.1); C.quad(M.lastra, [x, h + 0.1, zf - 0.1], [b, h + 0.1, zf - 0.1], [b, h + 1.02, zf - 0.1], [x, h + 1.02, zf - 0.1]); C.scatola(0.04, 1.05, 0.05, ferro, x, h + 0.5, zf - 0.14) }
  C.asta([x0, h + 1.06, zf - 0.12], [x1, h + 1.06, zf - 0.12], 0.05, 0.05, ferro)
  for (const x of [x0, x1]) { C.asta([x, h + 1.06, zf - 0.12], [x, h + 1.06, 0], 0.05, 0.05, ferro); for (let z = zf - 0.2; z > 0.5; z -= 1.9) C.quad(M.lastra, [x, h + 0.1, z - 1.84], [x, h + 0.1, z], [x, h + 1.02, z], [x, h + 1.02, z - 1.84]) }
  for (const [x, z] of [[1.0, zf - 0.7], [5.6, zf - 0.7], [xs - 0.1, zf - 0.7], [xs - 0.1, zf - 1.5]]) C.tondo([x, -0.4, z], [x, bordo, z], 0.12, ferro, 12)
  yield
  // la sala: gli sportelli in nicchia, la mensola, la fascia delle cartine, le finestre a nastro sopra
  C.entro((xs + x1) / 2, 0, muro, 0, () => {
    const L = x1 - xs
    faccia(C, M, { w: L, y0: 0, cima: [[-L / 2, bordo], [L / 2, bordo]], fasce: [{ a: null, m: bianco, sp: 0.04 }], ap: [{ x: -0.7, y: 1.02, w: L - 2.6, h: 1.15, tipo: 'buia', p: 0.5, spalla: bianco }, { x: L / 2 - 0.75, y: 0.02, w: 1.1, h: 2.2, tipo: 'porta', m: M.scuro, vetro: false }, { x: 0, y: 4.05, w: L - 0.8, h: 1.1, tipo: 'vetrata', n: 6, telaio: M.telaioScuro, luce: true }] })
    const a = -0.7 - (L - 2.6) / 2, n = 6, p = (L - 2.6) / n
    C.quad(M.T('intonaco', 0xe9e4d6, { neve: 0 }), [a, 1.02, -0.46], [a + n * p, 1.02, -0.46], [a + n * p, 2.17, -0.46], [a, 2.17, -0.46])
    C.scatola(L - 2.6, 0.06, 0.55, M.inox, -0.7, 1.02, 0.02)
    C.in(1, () => {
      for (let k = 0; k < n; k++) { const x = a + (k + 0.5) * p; C.quad(M.luce, [x - 0.42, 1.28, -0.44], [x + 0.42, 1.28, -0.44], [x + 0.42, 1.95, -0.44], [x - 0.42, 1.95, -0.44]); C.lista([x, 1.28, -0.42], [x, 1.95, -0.42], 0.03, 0.03, ferro); C.scatola(0.3, 0.34, 0.06, M.bianco, x + 0.62, 1.62, -0.41); C.scatola(0.2, 0.16, 0.07, M.antracite, x + 0.62, 1.66, -0.4) }
      // le transenne delle code
      for (let k = 0; k <= n; k++) { const x = a + k * p; for (const z of [0.55, 1.75]) C.tondo([x, -0.1, z], [x, 0.98, z], 0.022, M.inox, 6); C.asta([x, 0.98, 0.55], [x, 0.98, 1.75], 0.04, 0.04, M.inox); C.asta([x, 0.5, 0.55], [x, 0.5, 1.75], 0.025, 0.025, M.inox) }
      for (const [x, tinta] of [[a + 0.62, 0x2456a8], [a + 1.85, 0xb3282a]]) { const co = (h) => M.T('tinta', h, { neve: 0 }); C.scatola(1.05, 1.44, 0.06, ferro, x, 3.1, 0.06); C.quad(co(0xf4f5f3), [x - 0.48, 2.43, 0.095], [x + 0.48, 2.43, 0.095], [x + 0.48, 3.77, 0.095], [x - 0.48, 3.77, 0.095]); C.lista([x - 0.48, 3.64, 0.1], [x + 0.48, 3.64, 0.1], 0.22, 0.01, co(tinta)); for (let r = 0; r < 9; r++) { C.lista([x - 0.4, 3.4 - r * 0.105, 0.1], [x + 0.02 + 0.14 * ((r * 7) % 3), 3.4 - r * 0.105, 0.1], 0.03, 0.006, co(0x4a5058)); C.lista([x + 0.3, 3.4 - r * 0.105, 0.1], [x + 0.42, 3.4 - r * 0.105, 0.1], 0.035, 0.006, co(tinta)) } } // orari e prezzi
      // la grande cartina delle piste: monti dipinti, cielo, le linee rosse
      const c0 = a + 2.7, c1 = c0 + 4.3, q = (m, P, z) => C.quad(m, ...P.map(([u, v]) => [c0 + (c1 - c0) * u, 2.44 + 1.32 * v, z])); C.scatola(4.42, 1.44, 0.06, ferro, (c0 + c1) / 2, 3.1, 0.06); const co = (h) => M.T('tinta', h, { neve: 0 })
      q(co(0x8fbde0), [[0, 0], [1, 0], [1, 1], [0, 1]], 0.1); q(co(0xb9d3ea), [[0, 0], [1, 0], [1, 0.62], [0, 0.7]], 0.104)
      for (const [u, l, t, h] of [[0.12, 0.2, 0.82, 0xe8f0f8], [0.36, 0.24, 0.92, 0xf4f8fc], [0.62, 0.22, 0.86, 0xe4edf6], [0.86, 0.2, 0.8, 0xf2f6fb]]) { q(co(h), [[u - l, 0.06], [u, 0.06], [u, t], [u, t]], 0.108); q(co(0xb4cbe2), [[u, 0.06], [u + l, 0.06], [u, t], [u, t]], 0.108) }
      q(co(0x3d6b4c), [[0, 0], [1, 0], [1, 0.2], [0, 0.26]], 0.112)
      for (const [h, P] of [[0xc4242a, [[0.2, 0.12], [0.28, 0.4], [0.34, 0.74]]], [0x2456a8, [[0.44, 0.1], [0.4, 0.42], [0.37, 0.8]]], [0xc4242a, [[0.55, 0.12], [0.6, 0.44], [0.62, 0.72]]], [0x15181c, [[0.74, 0.1], [0.68, 0.36], [0.64, 0.7]]], [0x2456a8, [[0.8, 0.14], [0.84, 0.4], [0.86, 0.66]]]]) for (let k = 1; k < P.length; k++) { const X = ([u, v]) => [c0 + (c1 - c0) * u, 2.44 + 1.32 * v, 0.122]; C.lista(X(P[k - 1]), X(P[k]), 0.035, 0.01, co(h)) }
      for (const [x, w, h2] of [[c1 + 1.0, 1.35, 1.0]]) { C.scatola(w, h2, 0.08, M.antracite, x, 3.1, 0.08); C.quad(M.luce, [x - w / 2 + 0.05, 3.1 - h2 / 2 + 0.05, 0.125], [x + w / 2 - 0.05, 3.1 - h2 / 2 + 0.05, 0.125], [x + w / 2 - 0.05, 3.1 + h2 / 2 - 0.05, 0.125], [x - w / 2 + 0.05, 3.1 + h2 / 2 - 0.05, 0.125]) }
    })
  })
  yield
  // il vano della scala: diciotto gradini di pietra col corrimano, due scale mobili coi fianchi di vetro, la parete di larice cogli oblò
  const G = 20, z0 = zf - 2.6, dz = (z0 - scala - 0.6) / G, dy = h / G, xm = x0 + 4.1
  for (let k = 0; k < G; k++) C.scatola(xm - x0 - 0.2, dy + 0.02, dz + 0.03, marmo, (x0 + xm) / 2, dy * (k + 0.5), z0 - dz * (k + 0.5))
  const sali = (x, z) => [x, h * (z0 - z) / (z0 - scala - 0.6), z], fondo = scala + 0.6
  for (const x of [x0 + 0.24, (x0 + xm) / 2, xm - 0.1]) { const A = sali(x, z0), B = sali(x, fondo); C.asta([x, 0.95, z0], [x, B[1] + 0.95, fondo], 0.05, 0.05, M.inox); C.in(1, () => { for (let k = 0; k <= 5; k++) { const z = z0 + (fondo - z0) * k / 5, [, y] = sali(x, z); C.tondo([x, y, z], [x, y + 0.95, z], 0.022, M.inox, 6) } }); void A }
  for (const x of [xm + 0.95, xm + 2.65]) {
    const l = 0.55, gomma = M.T('metallo', 0x15171a, { neve: 0 }), Y = (z) => sali(0, z)[1]
    C.quad(M.T('metallo', 0x50565c, { neve: 0 }), [x - l, 0.06, z0 + 0.5], [x + l, 0.06, z0 + 0.5], [x + l, 0.06, z0 - 0.2], [x - l, 0.06, z0 - 0.2])
    for (let k = 0; k < G; k++) C.scatola(l * 2, dy, dz + 0.02, M.T('metallo', 0x3a3f45, { neve: 0 }), x, dy * (k + 0.55), z0 - dz * (k + 0.5) - 0.1)
    for (const s of [-1, 1]) { const u = x + s * (l + 0.13); C.quad(ferro, [u, -0.1, z0 + 0.7], [u, Y(fondo) - 0.5, fondo], [u, Y(fondo) + 0.28, fondo], [u, 0.28, z0 + 0.7]); C.quad(ferro, [u, 0.28, z0 + 0.7], [u, Y(fondo) + 0.28, fondo], [u, Y(fondo) - 0.5, fondo], [u, -0.1, z0 + 0.7])
      C.quad(M.lastra, [u, 0.28, z0 + 0.6], [u, Y(fondo) + 0.28, fondo], [u, Y(fondo) + 1.0, fondo], [u, 1.0, z0 + 0.6]); C.asta([u, 1.02, z0 + 0.6], [u, Y(fondo) + 1.02, fondo], 0.1, 0.07, gomma); C.asta([u, 0.3, z0 + 0.76], [u, 1.0, z0 + 0.72], 0.1, 0.07, gomma) }
  }
  C.quad(M.T('metallo', 0x33383d, { neve: 0 }), [xm + 0.2, 0.05, zf - 0.2], [xs - 0.4, 0.05, zf - 0.2], [xs - 0.4, 0.05, z0 + 0.7], [xm + 0.2, 0.05, z0 + 0.7])
  C.entro(x0, 0, 0, PI / 2, () => { // la parete di larice (guarda la scala)
    const a = -zf + 0.6, b = -scala; C.quad(larice, [a, 0, 0.06], [b, 0, 0.06], [b, bordo, 0.06], [a, bordo, 0.06])
    C.in(1, () => { for (let u = a + 0.12; u < b; u += 0.24) C.lista([u, 0.02, 0.07], [u, bordo, 0.07], 0.035, 0.03, larice); for (const [u, v, r] of [[a + 2.0, 4.0, 0.55], [a + 4.3, 3.1, 0.34], [a + 6.0, 3.5, 0.5]]) { C.tondo([u, v, 0.04], [u, v, 0.14], r, M.antracite, 24); C.tondo([u, v, 0.1], [u, v, 0.145], r * 0.84, M.T('metallo', 0x1a222b, { neve: 0 }), 24) } })
  })
  // in cima alla scala la luce della terrazza
  C.quad(M.luce, [x0 + 0.2, h - 1.4, scala + 0.05], [xs - 0.3, h - 1.4, scala + 0.05], [xs - 0.3, bordo, scala + 0.05], [x0 + 0.2, bordo, scala + 0.05])
  yield
  // davanti: la bacheca di legno col tettuccio, la torretta tonda del benvenuto, i cestini
  C.entro(x1 - 0.9, 0, zf - 0.4, 0, () => { for (const l of [-1, 1]) C.scatola(0.12, 2.6, 0.12, M.scuro, l * 0.72, 1.2, 0); C.scatola(1.5, 1.3, 0.1, M.scuro, 0, 1.45, 0); menuMuro(C, M, 0, 0.94, 0.03, 'carta', 0.72); for (const l of [-1, 1]) C.asta([l * 1.0, 2.35, 0.05], [0, 2.85, 0.05], 0.7, 0.07, M.scandoleScure); cuscino(C, M, 1.5, 0.2, 0.7, 0, 2.62, 0.05) })
  C.entro(-1.6, 0, zf + 2.2, 0, () => { C.tondo([0, -0.4, 0], [0, 4.7, 0], 0.13, ferro, 14); C.tondo([0, 4.6, 0], [0, 6.3, 0], 0.78, M.bianco, 26); C.tondo([0, 6.3, 0], [0, 6.36, 0], 0.82, ferro, 26); C.tondo([0, 4.56, 0], [0, 4.62, 0], 0.82, ferro, 26); cuscino(C, M, 1.35, 0.2, 1.35, 0, 6.33, 0)
    C.scritta('Willkommen', 1.25, 0, 5.98, 0.8, { colore: '#3a4650', alto: 0.17 }); C.scritta('Benvenuti', 1.1, 0, 4.92, 0.8, { colore: '#3a4650', alto: 0.17 }); const co = (h) => M.T('tinta', h, { neve: 0 }); C.quad(co(0x3f86bd), [-0.42, 5.2, 0.8], [0.02, 5.2, 0.81], [-0.2, 5.72, 0.805], [-0.2, 5.72, 0.805]); C.quad(co(0xc93a30), [-0.12, 5.2, 0.815], [0.44, 5.2, 0.81], [0.16, 5.84, 0.815], [0.16, 5.84, 0.815]) })
  yield
  // verso la Stub'n: la pietra chiara a mosaico della casa accanto continua fin qui, con l'arcata, la balconata e la sala dietro
  C.entro(x1, 0, 0, PI / 2, () => {
    const pietra = M.T('pietra', 0xffffff), p = 1.15, a = -(muro - 0.7), b = 9.9, L = b - a, m = (a + b) / 2, H = h + 0.12, archi = [-L / 2 + 3.1, L / 2 - 4.2]; pietra.c = new THREE.Color(1.75, 1.66, 1.5)
    C.entro(m, 0, p, 0, () => {
      faccia(C, M, { w: L, y0: -0.6, cima: [[-L / 2, H], [L / 2, H]], fasce: [{ a: null, m: pietra, sp: 0.02 }], ap: archi.map((x) => ({ x, y: 0, w: 3.9, h: 5.0, tipo: 'buia', arco: 0.62, p: p - 0.06, spalla: pietra })) })
      for (const [k, x] of archi.entries()) C.entro(x, 0, -p + 0.4, 0, () => {
        faccia(C, M, { w: 3.9, y0: 0, cima: [[-1.95, 5.0], [1.95, 5.0]], fasce: [{ a: null, m: M.panna }], ap: [k ? { x: 0, y: 0.05, w: 1.9, h: 2.2, tipo: 'porta', doppia: true, m: M.scuro, cornice: M.scuro } : { x: 0, y: 0.4, w: 3.0, h: 1.9, tipo: 'vetrata', n: 3, telaio: M.bianco, luce: true }, { x: 0, y: 3.05, w: 2.6, h: 1.5, tipo: 'vetrata', n: 3, telaio: M.telaioLegno, luce: !k }] })
        C.scatola(3.88, 0.24, 0.62, M.scuro, 0, 2.62, 0.33); parapetto(C, M, [[-1.94, 0.62], [1.94, 0.62]], 2.74, { m: M.miele, legno: M.miele, alto: 0.95, taglio: 'fessure', neve: false }); C.in(1, () => rami(C, M, -1.7, 1.7, 3.78, 0.69))
      })
    })
    for (const u of [a, b]) C.quad(pietra, ...((q) => (u === a ? q : q.reverse()))([[u, -0.6, 0], [u, -0.6, p + 0.02], [u, H, p + 0.02], [u, H, 0]]))
    C.scatola(L + 0.16, 0.12, p + 0.12, M.lastre, m, H + 0.05, p / 2 + 0.02); cuscino(C, M, L - 0.2, 0.2, p - 0.2, m, H + 0.1, p / 2)
  })
  // le tre bandiere a vela lungo la strada, azzurre e senza scritte, e le sdraio di legno davanti alla sala
  for (const [k, H] of [4.6, 4.1, 3.6].entries()) C.entro(x1 + 1.2 + k * 1.7, 0, zf + 8.2, 0.5 + 0.25 * k, () => {
    const B = 8, x = (t) => 0.62 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) ** 0.7 * (1 - 0.35 * t), y = (t) => 0.55 + (H - 0.55) * t, z = (t, u) => 0.09 * Math.sin(t * 6 + k) * u, tela = M.T('tinta', 0x3f5fae, { neve: 0 })
    C.tondo([0, -0.5, 0], [0, H + 0.02, 0], 0.028, M.bianco, 6, 0.012); C.in(1, () => { for (let i = 0; i < B; i++) { const t = i / B, e = (i + 1) / B, q = [[0, y(t), 0], [x(t), y(t) - 0.12, z(t, 1)], [i === B - 1 ? 0.02 : x(e), y(e) - 0.12, z(e, 1)], [0, y(e), 0]]; C.quad(tela, ...q); C.quad(tela, ...q.reverse()) } })
  })
  C.in(2, () => { for (const [x, g] of [[x1 + 1, 0.25], [x1 + 2.2, -0.2], [x1 + 3.4, 0.1]]) C.entro(x, 0.393, zf + 0.9, g, () => { const tela = M.T('tinta', 0xe9e2cf, { neve: 0 }); for (const l of [-0.3, 0.3]) { C.asta([l, 0.02, 0.55], [l, 0.95, -0.45], 0.05, 0.035, M.miele); C.asta([l, 0.02, -0.5], [l, 0.62, 0.35], 0.05, 0.035, M.miele) } C.asta([-0.3, 0.95, -0.45], [0.3, 0.95, -0.45], 0.05, 0.04, M.miele); C.asta([-0.3, 0.4, 0.42], [0.3, 0.4, 0.42], 0.05, 0.04, M.miele); const q = [[-0.27, 0.42, 0.42], [0.27, 0.42, 0.42], [0.27, 0.36, 0.0], [-0.27, 0.36, 0.0]], r = [[-0.27, 0.36, 0], [0.27, 0.36, 0], [0.27, 0.95, -0.44], [-0.27, 0.95, -0.44]]; for (const v of [q, r]) { C.quad(tela, ...v); C.quad(tela, ...v.reverse()) } }) })
  C.impronta((xs + x1 + 1.2) / 2, (muro - 10) / 2, x1 + 1.2 - xs, muro + 10); C.impronta((x0 + xs) / 2, -6.7, xs - x0, 6.6)
}
/** Le masse per stazioni.js: si vedono da ogni distanza e fanno da muri alla versione vicina. */
export function massa(scatola) {
  const { x0, x1, xs, zf, zr, muro, scala, h } = SALA, S = (a, b, y0, y1, c, d) => [scatola(b - a, y1 - y0, d - c, 0.02), (a + b) / 2, (y0 + y1) / 2, (c + d) / 2]
  const rampa = new THREE.BufferGeometry(), z0 = zf - 2.62, z1 = scala + 0.6, q = [x0 + 0.02, xs - 0.02].flatMap((x) => [[x, -0.5, z0], [x, -0.5, z1], [x, h - 0.12, z1]]); rampa.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); rampa.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); rampa.setIndex([0, 2, 5, 0, 5, 3, 0, 1, 2, 3, 5, 4]); rampa.computeVertexNormals()
  return { bianco: [S(xs, x1, -0.6, h - 0.8, zr, muro - 0.62), S(x0, xs, -0.6, h - 0.8, zr, scala), S(x0, x1, h - 0.85, h, zr, zf), S(x0 - 0.3, x0, -0.6, h - 0.8, scala, zf - 0.6), S(xs, xs + 0.25, -0.6, h - 0.8, muro, zf - 1.8)], grigio: [[rampa, 0, 0, 0]], neve: [S(x0 + 0.4, x1 - 0.4, h, h + 0.16, zr + 0.4, zf - 0.6)] }
}
